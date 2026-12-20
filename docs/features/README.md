# Feature guides

Each guide explains one feature from start to finish: what it shows, what it needs, where to set it in the editor, the same in YAML, and what to check when it does not appear. The full list of options is in the [configuration reference](../CONFIGURATION.md).

| Guide | Editor section |
|---|---|
| [Installation and drawing](installation.md) | Installation and drawing |
| [Exhaust air HP, indoor unit and overlays](exhaust-hp-and-indoor-unit.md) | Installation and drawing, Exhaust air HP, Heat pump |
| [Floor heating manifolds and circulation](manifolds-and-circulation.md) | Heating circuits, Storage |
| [Tiles](tiles.md) | Tiles and quick controls, Building and costs (price) |
| [Heat loss of the building](building.md) | Building and costs |
| [Timeline and runs](timeline.md) | Timeline and details |
| [Cascade of outdoor units](cascade.md) | YAML only |

The editor has two views. The switch **Expert view: all options** at the top chooses between them; the browser remembers the choice, the card does not change.

- **Simple** (the default): the basics (preset, title, circuits, layout), **Installation and circuits**, **Tiles and quick controls**, **Building and costs**, **Display** (theme, language, timeline) and **Sensors**, which lists the mapped areas and has **Add a sensor** for one the preset does not fill. An option the card already sets is always shown, in Simple as well.
- **Expert**: every option, top to bottom: the basics (preset, title, circuits, layout, theme), **Installation and drawing**, **Heating circuits**, the sensors of each component, **Tiles and quick controls**, **Building and costs**, **Timeline and details**, **Display** and **Expert settings**.

Under **Expert settings**, each state map (operating mode, hot-water mode, buffer mode, circuit mode) lists the states its entity reports, with one choice each: what the card shows for that state. The title shows the state now and what the card makes of it, e.g. "Operating mode · Warmwasser → As reported". A choice equal to the preset writes nothing; a map written the wrong way round (`heating: Heizen`) is named above the form.

Under **Expert settings**, **Use the new keys** writes a card in the grouped form (`circuits`, `pumps`, `storage`, `timeline` …); the card stays the same. It is offered while the card still uses flat keys that have a grouped form. Version 0.23 and older cannot read the grouped form.

A sensor field the card does not need, because it works the value out itself, says so while it is empty: for example the diverter valve "from the operating mode".
