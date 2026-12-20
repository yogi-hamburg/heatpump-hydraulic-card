// Release asset (#695): the repository keeps the readable card in dist/; a release attaches a minified copy of it with a source map
// next to it. HACS downloads every asset of a release into the card's folder, so the map is served beside the card and stack traces
// in issues map back to the readable lines.
//
//   node scripts/build-release.mjs [out-dir]     (default: build/)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { transform } from 'esbuild';

export async function buildRelease(root = process.cwd(), outDir = 'build') {
  const { filename } = JSON.parse(await readFile(resolve(root, 'hacs.json'), 'utf8'));
  const source = await readFile(resolve(root, 'dist', filename), 'utf8');
  // A classic script, not a module: its top-level names (HFC_I18N, HeatpumpFlowCard …) stay as they are, because the demo and the
  // self-test read them; local names are shortened. No syntax is lowered, so the asset runs where the readable card runs.
  const { code, map, warnings } = await transform(source, {
    minify: true, legalComments: 'none', charset: 'utf8', sourcemap: 'external', sourcefile: filename,
  });
  if (warnings.length) throw new Error(`esbuild warnings:\n${warnings.map((w) => `- ${w.text}`).join('\n')}`);
  const asset = `${code}//# sourceMappingURL=${filename}.map\n`;
  const out = resolve(root, outDir);
  await mkdir(out, { recursive: true });
  await writeFile(resolve(out, filename), asset);
  await writeFile(resolve(out, `${filename}.map`), map);
  const gzip = (text) => gzipSync(text, { level: 9 }).length;
  return { filename, out, source, asset, map, sizes: { source: source.length, asset: asset.length, sourceGzip: gzip(source), assetGzip: gzip(asset) } };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { filename, out, sizes } = await buildRelease(process.cwd(), process.argv[2] || 'build');
  const kb = (n) => `${Math.round(n / 1024)} KB`;
  const saved = Math.round(100 * (1 - sizes.assetGzip / sizes.sourceGzip));
  console.log(`${join(out, filename)}: ${kb(sizes.asset)} (${kb(sizes.assetGzip)} gzip) from ${kb(sizes.source)} (${kb(sizes.sourceGzip)} gzip), ${saved} % smaller with gzip; map ${filename}.map`);
}
