# Heat loss of the building

The card works out how the house loses heat from the daily statistics that Home Assistant already keeps, and shows it in three tiles and a chart:

- **Heat loss** (`building_loss`): the heat loss coefficient H in W/K, how many watts the house needs per kelvin between inside and outside, with its uncertainty and R².
- **Heating limit** (`building_limit`): the outdoor temperature at which the house needs no more heating, beside the limit set in the controller.
- **Heating load** (`building_load`): the heating power at the design outdoor temperature, with the loss of the house beside it, the value to compare with a heat load calculation to EN 12831.
- **Energy signature**: a chart in the details, section "Building", button "Energy signature": one point per heating day, the line through them, the loss of the house and the free heat between them. On a phone, "Energy signature" beside the closed Details toggle opens it directly.

![The three building tiles and the energy signature in the details of the card (demo data)](../energy-signature.png)

## What it needs

| | Needed | Where |
|---|---|---|
| Heat for heating | A heat counter for heating with long-term statistics (`state_class: total_increasing`). Without one: the heat total less the hot-water heat counter, or the heat total alone (then the hot water is in it). | Most presets map it. Otherwise `tile_sources: { heat_heating: sensor.… }` (YAML). |
| Outdoor temperature | `outdoor` with `state_class: measurement`, so that it keeps daily means. | Editor, section of the heat pump. |
| Room temperature | Recommended: `room` (and `hc2_room` … for further circuits) with `state_class: measurement`. A climate entity keeps no statistics of its temperature; without a room sensor 20 °C stands for the room. | Editor, section of each circuit. |
| Heating days | At least 21 days with heating, at least 8 K between the coldest and the mildest of them, and days that follow one line (R² 0.7 or more). | Comes with time. |
| Boiler | Optional: `boiler_power` leaves out the days on which the boiler ran. A boiler known only by its state makes the values a guide. | Editor, section of the boiler. |

The chart appears in the details as soon as the heat counter and the outdoor temperature are there; the tiles are chosen like any other tile.

## Set it up in the editor

1. **Tiles and quick controls**: switch on **Own tile selection** and add **Heat loss**, **Heating limit** and **Heating load**.
2. **Building and costs**:
   - **Design outdoor temperature**: from the national tables for the location (DIN/TS 12831-1, ÖNORM B 8110-5, SIA 2028 and others). Without it the heating load stands at the coldest day in the statistics.
   - **Energy signature from**: the first day after a change that altered the heat the heat pump delivers: a new heat pump, its commissioning, a new heating curve. Days of different settings do not follow one line. Empty: the last 365 days.
   - **Heating limit set in the controller**: one per circuit. Many presets fill it (Lambda, Luxtronik, EMS-ESP, myPyllant, HeishaMon); it is a reference line only.

## Check in the editor

The section **Building and costs** ends with a check of the energy signature: **ready**, or **not ready yet** with one line per prerequisite. Each line names the entity it reads and, where something is missing, what to set:

| Line | What it checks |
|---|---|
| Heat for heating | A heat counter with long-term statistics: for heating, or the heat total (less the hot-water counter, where there is one). |
| Outdoor temperature | The `outdoor` sensor keeps statistics (`state_class: measurement`); a climate or weather entity does not. |
| Room temperature | The room sensors of the circuits keep statistics; otherwise the line takes 20 °C (a warning, not a failure). |
| Boiler | Shown with a boiler: its power keeps statistics, so its days can be left out. |
| Heating days, outdoor range, one line | Once the prerequisites are met, the editor reads the same daily statistics as the card: at least 21 heating days, 8 K between the coldest and the mildest, R² 0.7. |

When the days scatter because the heat pump or its settings changed, the check names the first day from which they follow one line: set **Energy signature from** to that day. The diagnostic report (document button on the card) has the same check, with the heating days of the card.

## The same in YAML

```yaml
tiles:
  - cop_heating
  - building_loss
  - building_limit
  - building_load
building:
  design_outdoor_temperature: -14   # from the table for your location
  start: 2026-11-16                 # first day after commissioning or a new heating curve
entities:
  heating_limit: number.my_controller_heating_limit   # only if the preset does not fill it
```

The flat keys `design_outdoor_temperature` and `building_start` work as well. The editor keeps the form your card uses: it writes the block only if the card already has it.

## When it does not appear

Start with the check in the editor: it names the line that is missing. The table explains what you then see on the card.

| What you see | Why | What to do |
|---|---|---|
| No "Building" section in the details | The card finds no heat counter for heating with statistics, or the outdoor temperature keeps no statistics. | Check the counter's `state_class` (`total_increasing`) and the outdoor sensor's (`measurement`); for your own counter set `tile_sources.heat_heating`. |
| Tiles show "–" and "8 of 21 heating days" | Too few heating days so far. | Wait; mild days above 14 °C and days below 0.5 kWh are not heating days. |
| Tiles show "–" and "days scatter (R² …)" | The days do not follow one line, mostly because the heat pump or its settings changed in the period. | Set **Energy signature from** to the first day after the change; the check in the editor names it where the days show it. |
| Heating limit marked as a guide value | The limit lies more than 5 K above the mildest heating day, so the line is extended that far. | Becomes a value as milder days come in spring. |
| Tiles say "guide value", the chart "The boiler has no power reading" | A boiler is mapped without its power, so the days on which it ran cannot be left out. | Map `boiler_power` with statistics. |
| Room shown as 20 °C | No room temperature with statistics. | Map a room sensor; a climate entity does not keep statistics of its temperature. |

How every number is computed is in [Where the numbers come from](../CONFIGURATION.md#where-the-numbers-come-from) (rows "Heat loss, heating limit, heating load" and "Energy signature").
