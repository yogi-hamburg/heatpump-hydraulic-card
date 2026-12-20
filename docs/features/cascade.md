# Cascade of outdoor units

With two or more outdoor units, the card pairs power and heat per unit, so the heat of one unit is never divided by the power of both. The details show power, heat and COP of each unit, and the heat pump box says how many run. A unit that feeds the parallel buffer on its own pipes is drawn as a second outdoor unit under the heat pump.

## What it needs

- For each unit its electrical power (`power`) and its heat output (`heat`), each one entity or a list that is added up.
- For the second unit drawn at the buffer: a parallel buffer (separate storage with `buffer: true` or buffer sensors) and `target: buffer` on that unit.
- Optional for each unit: its own `defrost`. For the unit at the buffer also its `mode`, `fan_speed`, `source_in`, `flow` and `return`.

## Set it up in the editor

Cascades are YAML only: open the card in the code editor and add `units`. The other options of the card stay in the visual editor.

## The same in YAML

```yaml
run_signal: units
units:
  - name: Unit 1
    power: sensor.unit1_power
    heat: sensor.unit1_heat
    defrost: sensor.unit1_mode        # its own defrost: no heat and no live COP while it defrosts
  - name: Unit 2
    power: sensor.unit2_power
    heat: sensor.unit2_heat
    target: buffer                    # drawn under the heat pump, its pipes into the buffer
    defrost: sensor.unit2_mode
    mode: sensor.unit2_mode           # status under the name: heating, defrost, standby
    fan_speed: sensor.unit2_fan_speed # its fan turns at its own speed
    source_in: sensor.unit2_air_inlet # air inlet under its box
    flow: sensor.unit2_flow           # VL at its lower pipe, also its colour
    return: sensor.unit2_return       # RL at its upper pipe, also its colour
```

The entity ids are examples: use those of your installation. The `mode` and `defrost` of a unit are read like the card's own: `mode_map` applies, and a text such as `defrost` means defrost.

What each key does:

- `defrost` (one entity or a list): while it says defrost and the unit runs, the unit adds no heat and shows no live COP, since its heat value is from before the defrost. The heat pump box shows the defrost of the units at the valve only; the box of the unit at the buffer shows its own. The timeline, the runs and the defrost counts take every unit.
- `mode`, `fan_speed`, `source_in`, `flow`, `return`: used for the unit at the buffer. The heat pump box keeps using the card's own `mode`, `fan_speed`, `source_in`, `flow` and `return` for the units at the valve.

## Check in the editor

With `units`, the editor shows **Units of the cascade** after the installation: one line per unit. A unit passes when its power and heat entities exist and report numbers; a running unit whose heat value is older than its limit is a warning that names `heat_max_age`. The diagnostic report lists the same lines under **Features**.

## When it does not appear

| What you see | Why | What to do |
|---|---|---|
| No second unit under the heat pump | No parallel buffer, or no unit with `target: buffer`. | Set `buffer: true` or map buffer sensors; give the unit `target: buffer`. |
| "heat not current" and no system COP | The heat value of a running unit is older than 10 minutes. | Set `heat_max_age` to about twice its read interval, or `0`. |
| A high COP while a unit defrosts | The unit has no `defrost` of its own. | Add its `defrost` entity to the unit. |
| The heat pump box says defrost while only the unit at the buffer defrosts | Its entity is in the card's `defrost` list. | Move it from `entities.defrost` to the unit's own `defrost`. |
| No status under the name of the unit at the buffer | It has neither `mode` nor `defrost`. | Add one of them. |
| The status of the unit at the buffer is a raw text such as `hwc` | The text of its `mode` is not in the card's mode words. | Add it to `mode_map`, for example `mode_map: { hwc: dhw }`. |
| The unit at the buffer shows no defrost while it stands | A unit shows defrost only while it runs, as the heat pump box does. | Nothing: the defrost shows once its power is above `power_threshold`. |

The diagnostic report lists every unit with its entities and the age of its heat value. The full reference is in the row `units` and the section [Cascades](../CONFIGURATION.md#cascades) of the configuration reference.
