# Timeline and runs

A strip under the drawing shows the operating mode of the last hours: heating, hot water, cooling, defrost, standby. A tap on an operating period opens its run: duration, phases, temperatures, electricity, heat and COP of that run, and for a heating run a comparison with earlier runs. On a phone, "Compare runs" beside the Details toggle selects the last complete heating run and opens its comparison. The legend under the timeline keeps one line there; "+N" at its end shows the entries that do not fit.

## What it needs

- The operating mode (`mode`), or the compressor (`compressor`) and, for hot water, the diverter valve (`valve`).
- The Home Assistant history of these entities (the recorder), for the length of the timeline.
- For electricity, heat and COP of a run: the history of `power` and `heat` (or flow rate and spread, then marked ≈).

## Set it up in the editor

**Timeline and details**:

1. Switch on **Timeline of the operating mode**.
2. **Timeline length (hours)**: 3 to 72 (default 24).
3. **Run details under the timeline**: on by default; off hides the panel.
4. **Heat sources bar**: `Automatic (with secondary heat source)`, `Always show`, or `Hide`. When active, draws a stacked bar of active generators (primary heat pump, secondary exhaust air HP or boiler, tertiary auxiliary heater) directly above the consumer bar (heating, hot water, cooling, pool, defrost). Active generators stack dynamically in height when running simultaneously.
5. **Show the badges (e.g. Boost) as extra lanes**: a lane for every badge showing when it was on.
6. **Details open by default** opens the details drawer when the dashboard loads.

## The same in YAML

```yaml
timeline:
  hours: 24
  details: true
  sources: auto               # auto (active with secondary source), true, or false
  marks:
    - entity: switch.heat_pump_boost
      label: Boost
run_target_tank: dhw_middle   # the tank sensor that "target reached" judges (YAML only)
```

A block turns the timeline on; `show: false` keeps it off with its settings. `timeline: true` and the flat keys `timeline_hours`, `timeline_details`, `timeline_sources`, `timeline_marks` work as well. The editor keeps the form your card uses: it writes the block only if the card already has it.

When `dhw_valve` or `status_cooling` is mapped, the consumer bar routes secondary-only periods (such as an exhaust air heat pump charging hot water while the primary compressor stands) accurately to hot water or heating, suppresses standby valve noise while no generator runs, and marks cooling periods from `status_cooling`. Tapping a secondary-only active period opens a compact detail panel with that generator's averaged values (without the primary heating-run comparison). Mapping raw states to `pool` in `mode_map` adds pool periods in cyan.

`run_signal` (YAML only) takes the runs from the power of the units or of the heat pump instead of the compressor, for integrations whose compressor state updates rarely.

## Check in the editor

The section **Timeline and details** ends with up to three checks, each **ready** or **not ready yet** with one line per prerequisite. A check stands there only for a feature the card is set up for:

| Check | Shown | Lines |
|---|---|---|
| Timeline | with the timeline on | **Mode or compressor**: the entity the strip reads, or that neither is mapped. **History**: recorded states in the window; none at all points at the recorder, none in the window names the hours. |
| COP per month | always (the table is in the details) | **Electricity counter** and **Heat counter**: each with `state_class: total` or `total_increasing`; heat from the counters of heating and hot water passes, heat from environmental energy is a warning (≈). **Months**: complete months in the statistics. |
| Lowest brine | for `source_type: brine` | **Brine inlet**: `source_in` with `state_class: measurement` (not a climate attribute). **Daily minimums**: one this season; only the season before is a warning. |

A line that loads says so and is replaced once Home Assistant answers. The diagnostic report lists the same lines under **Features**, read by the card that copied it.

## When it does not appear

| What you see | Why | What to do |
|---|---|---|
| No strip | `timeline` is off, or neither mode nor compressor is mapped. | Switch it on; map `mode` or `compressor`. |
| Runs without electricity or heat | Less than 95 % of the run has recorded values of `power` or `heat`. | Check that these entities are recorded. |
| No Compare button | Compare is offered for complete primary heating runs; hot-water runs, secondary-only phases and runs cut by the window have none. | Pick a complete primary heating run. |
| No heat sources bar | `timeline.sources` is `auto` and no secondary heat source (`exhaust_hp_pump`, `boiler_state`, `boiler_power`) is mapped, or it is set to `false`. | Set **Heat sources bar** to **Always show** (`sources: true`) or map a secondary source. |

The full reference is in the rows `timeline` to `run_signal` of [Options](../CONFIGURATION.md#timeline-and-details).
