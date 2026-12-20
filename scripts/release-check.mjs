import { access, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { buildRelease } from './build-release.mjs';

const root = process.cwd();
const readText = (path) => readFile(resolve(root, path), 'utf8');
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const [packageText, hacsText, distText, changelog] = await Promise.all([
  readText('package.json'),
  readText('hacs.json'),
  readText('dist/heatpump-hydraulic-card.js'),
  readText('CHANGELOG.md'),
]);

const packageJson = JSON.parse(packageText);
const hacs = JSON.parse(hacsText);
const failures = [];
const versionMatch = distText.match(/const HFC_VERSION = ['"]([^'"]+)['"]/);
const cardVersion = versionMatch?.[1];

if (!cardVersion) failures.push('HFC_VERSION is missing from the distribution file.');
if (cardVersion && cardVersion !== packageJson.version) {
  failures.push(`package.json is ${packageJson.version}, but HFC_VERSION is ${cardVersion}.`);
}

try {
  await access(resolve(root, 'dist', hacs.filename));
} catch {
  failures.push(`hacs.json points to missing dist/${hacs.filename}.`);
}

const versionHeading = new RegExp(`^## ${escapeRegExp(packageJson.version)}(?:\\s|$)`, 'm');
if (!versionHeading.test(changelog)) {
  failures.push(`CHANGELOG.md has no heading for ${packageJson.version}.`);
}

let tag;
if (process.env.GITHUB_REF_TYPE === 'tag') tag = process.env.GITHUB_REF_NAME;
else if (process.env.GITHUB_REF?.startsWith('refs/tags/')) tag = process.env.GITHUB_REF.slice(10);
if (tag && tag !== `v${packageJson.version}`) {
  failures.push(`Tag ${tag} does not match v${packageJson.version}.`);
}

// Changelog fragments must be bullet lists. A release must not leave any behind: they would be missing from the changelog.
const fragments = (await readdir(resolve(root, 'changelog.d'))).filter((n) => n.endsWith('.md') && n !== 'README.md');
for (const name of fragments) {
  if (!(await readText(`changelog.d/${name}`)).trim().startsWith('- ')) failures.push(`changelog.d/${name} must start with a bullet ("- ").`);
}
if (tag && fragments.length) failures.push(`changelog.d still has ${fragments.length} fragment(s); run npm run changelog:compile.`);

// The release asset (#695): the minified card the release attaches, built the way the release builds it. It must keep the version,
// the element names and the names the editor and the card picker look up, point to its source map and be clearly smaller.
const scratch = await mkdtemp(join(tmpdir(), 'hfc-release-'));
try {
  const { asset, map, sizes } = await buildRelease(root, scratch);
  const assetVersion = asset.match(/HFC_VERSION\s*=\s*['"]([^'"]+)['"]/)?.[1];
  if (assetVersion !== cardVersion) failures.push(`The release asset carries version ${assetVersion}, the card ${cardVersion}.`);
  for (const name of ['heatpump-hydraulic-card', 'heatpump-hydraulic-card-editor', 'heatpump-flow-card']) {
    if (!asset.includes(`'${name}'`) && !asset.includes(`"${name}"`)) failures.push(`The release asset lost the element name ${name}.`);
  }
  if (!asset.trimEnd().endsWith(`//# sourceMappingURL=${hacs.filename}.map`)) failures.push('The release asset does not point to its source map.');
  const parsed = JSON.parse(map);
  if (!parsed.sources?.includes(hacs.filename) || !parsed.sourcesContent?.[0]) failures.push('The source map does not carry the readable card.');
  if (sizes.assetGzip > sizes.sourceGzip * 0.75) {
    failures.push(`The release asset is ${sizes.assetGzip} bytes with gzip, not at least 25 % below the readable card (${sizes.sourceGzip}).`);
  }
} catch (error) {
  failures.push(`The release asset cannot be built: ${error.message}`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Release contract OK: v${packageJson.version}, dist/${hacs.filename} and its minified release asset`);
}
