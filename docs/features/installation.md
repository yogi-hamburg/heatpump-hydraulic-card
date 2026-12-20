# Installation and drawing

The drawing follows how the installation is built: the heat source, the storage, a buffer, a boiler, the pumps and the outdoor unit. Most presets set the usual build of their heat pump; the section **Installation and drawing** of the editor changes it where your installation differs.

## Set it up in the editor

**Installation and drawing**:

| Field | When to change it |
|---|---|
| **Heat source** | Ground loop (`brine`), groundwater wells (`water`) or exhaust air instead of outside air. |
| **Storage and hydraulic separation** | One choice for how the heat pump reaches the circuits: **Automatic** (from the sensors and the preset; the field says what it finds), **No buffer** (also hides a buffer whose sensors the preset maps), **Parallel buffer** (also without sensors), **Series buffer in the return** with or without bypass valve, **Hydraulic separator**, or **Combined storage** (one layered tank); with the combined storage also **Hot-water share of the combined storage** and **Condenser**. |
| **Hot-water preparation** | Coil, fresh-water station, or tank in tank in the combined storage. |
| **Pumps that do not exist** | Lists every pump the card finds an entity for (circuit pumps up to the number of circuits, primary, hot-water charging and circulation pump). A ticked pump is not drawn (`pumps: { hide: [...] }`, or its entities `null` on a card in the flat form). Untick it to get it back. |
| **Boiler beside the heat pump with its own flow and return** | The boiler with its own flow and return instead of in series on the flow; then the switch points (bivalence, alternative point). Shown once a boiler entity is mapped. |
| **Primary pump**, **Charging pump on the hot-water flow** | Pumps the drawing should show, with optional names. |
| **Heat pump / Exhaust air HP box label** | Optional unit names (for example `F2120-12` and `F135`) shown inside the heat pump boxes. |
| **Indoor unit enclosure label** | Draws a subtle dashed enclosure around the indoor components (diverter valve, supply heater, storage) and centers the grid power feed above it. See [Exhaust air HP, indoor unit and overlays](exhaust-hp-and-indoor-unit.md). |
| **Backup heater position** | Places the auxiliary electric heater either inside the heat pump (`inline`, default) or on the common supply pipe upstream of the 3-way diverter valve (`supply`). |
| **Show / Combined storage heading** | Optional heading above a combined storage tank (shown when `storage: combined`). |
| **Unit drawing**, **Size of the unit drawing** | The look of the outdoor unit. |

The older keys `buffer: true`, `series_buffer: true`, `series_bypass: false` and `hydraulic_separator: true` keep working and mean the same as `storage: buffer`, `series_buffer`, `series_buffer_direct` and `separator`. The editor writes the form your card uses. Version 0.23 and older do not know the new values of `storage`.

Where the editor cannot tell how the installation is built (a buffer without sensors, the pump of a ViCare installation), it asks at the top of the editor; the answer sets the same options.

## The same in YAML

```yaml
source_type: brine
storage: combined          # or auto, direct, buffer, series_buffer, series_buffer_direct, separator
storage_dhw_share: 40
dhw_type: fresh_water
boiler_parallel: true
primary_pump: true
```

## When the drawing does not match

| What you see | Why | What to do |
|---|---|---|
| A buffer is drawn that does not exist | Buffer entities of the preset draw it. | Choose **No buffer** (`storage: direct`). It leaves out the buffer sensors as well. |
| A pump is drawn that does not exist | The preset maps an entity for it. | Tick it under **Pumps that do not exist**. |
| "storage: ... applies; ... is ignored" in the editor | The configuration has `storage` and one of the older keys `buffer`, `series_buffer`, `series_bypass`, `hydraulic_separator`. | Nothing: `storage` wins, and saving in the editor leaves the older key out. |
| The boiler option is missing | It is shown once a boiler entity (`boiler_state`, `boiler_power`, `boiler_flow`) is mapped. | Map the boiler under its section. |

Every option with its details is in [Options: Installation and drawing](../CONFIGURATION.md#installation-and-drawing); how the drawing is laid out for each combination is in [TOPOLOGY](../TOPOLOGY.md).
