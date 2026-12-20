# Frequently asked questions

Answers to the questions about settings and configuration that come up most. Something drawn wrong is in [Troubleshooting](#troubleshooting), sorted by symptom. A question that is not answered here: ask in the [Q&A discussions](https://github.com/Sturmi77/heatpump-hydraulic-card/discussions/categories/q-a), where the answer stays with the question and helps the next person.

## Where do I ask what?

- **A question about settings, entities or YAML:** [Q&A discussions](https://github.com/Sturmi77/heatpump-hydraulic-card/discussions/categories/q-a).
- **Something is drawn wrong, missing, or the card does not load:** a [bug report](https://github.com/Sturmi77/heatpump-hydraulic-card/issues/new?template=bug_report.yml) with the diagnostic report.
- **A preset does not fit your heat pump, or your brand has none:** the [preset feedback form](https://github.com/Sturmi77/heatpump-hydraulic-card/issues/new?template=preset_feedback.yml).
- **Showing your setup, ideas and general talk:** the [Home Assistant Community thread](https://community.home-assistant.io/t/card-heatpump-flow-card-animated-hydraulic-schematic-for-heat-pumps-lambda-viessmann-vaillant-bosch-buderus-panasonic/1029598).

## Troubleshooting

The card editor checks the mapped entities and names most of these cases itself (*Check these fields*); the [diagnostic report](CONFIGURATION.md#diagnostic-report) lists the same checks and where each entity comes from (`[preset]` or `[own]`). For a value that stays empty, or water that does not move, the question-mark button in the card header says why: what the value needs, what is mapped and where to set it ([Why is something missing?](CONFIGURATION.md#why-is-something-missing)).

| Symptom | Usual cause | Fix |
|---|---|---|
| The card shows only a start hint ("pick a preset") | No supported heat pump integration was found. | Pick the preset in the editor, or map your entities ([any other heat pump](../README.md#any-other-heat-pump)). |
| The editor says "Not found" at the preset | The integration is missing, has another prefix or reports no entities yet. | Check the integration, set `prefix`, or pick the other preset the editor lists as detected. The report's *Detection* section says what the preset looked for ([diagnostic report](CONFIGURATION.md#diagnostic-report)). |
| Power, heat or another value is missing although the integration has it | The entity is disabled in Home Assistant (Luxtronik disables power and heat output by default). | The editor names disabled entities the preset would use: enable them under *Settings → Devices & services → Entities* ([Luxtronik](presets/luxtronik.md)). |
| No live COP | No electrical power, or neither heat output nor flow rate. | Map `power` and `heat`, or `volume` for an estimated heat output ([where the numbers come from](CONFIGURATION.md#where-the-numbers-come-from)). |
| PV, battery or grid flows are missing | The Energy dashboard has energy counters but no power sensors, or the heat pump has no `power`. | Add the power sensors in the Energy dashboard, or set `pv`, `battery`, `grid` yourself ([where the numbers come from](CONFIGURATION.md#where-the-numbers-come-from)). |
| Hot water shown while heating, or the other way round | The valve reports 1 or a text for heating. | Set the valve states in the editor (*Advanced*), saved as `valve_map` ([options](CONFIGURATION.md#options)). |
| No hot-water animation | `valve` maps a temperature, or the preset finds no hot-water signal. | Map the three-way valve or the hot-water state; the editor flags a temperature as the valve. |
| Always "ready": no spread, no flow and no colours in the timeline, although the heat pump runs | `mode` maps a select with the chosen operating mode ("Heat only", "Auto"), not what the heat pump does now. | Clear `mode` where the preset needs none (HeishaMon, Samsung, ESPAltherma), or map a sensor of the current operation; the editor flags a select there. |
| Heater rod always red | `heater` or `dhw_heater` maps a counter (starts, hours) or a one-time-charge switch. | Map the on/off state or the power (W) of the heater, or clear the field. |
| The primary pump runs while the compressor is off | `volume` maps the heating-circuit flow rate. | Map the flow rate of the heat pump loop; the circuit's flow rate goes to `hc_volume`. |
| A tank shows the heat pump flow temperature | `buffer_top` or `dhw_top` maps the flow sensor. | Map the tank sensor, or clear the field. |
| The room temperature shows a word | `room` maps a `select` or a text sensor. | Map a temperature sensor or the `climate` entity. |
| "Starts today" or "Energy today" is far too high | A lifetime counter is mapped to the daily field. | Map the daily counter, or the total counter to `starts_total` / `energy_total`; tiles take daily values from the long-term statistics ([stat tiles](CONFIGURATION.md#stat-tiles)). |
| Values jump or update slowly | Fields mixed from two integrations (local and cloud), or two entity sets of the same integration. | Take the fields from the preset's integration; the report marks entities of another integration as `[own · <integration>]`. |
| A heating circuit is missing | `hc_count` is lower than the number of circuits. | Raise *Heating circuits* in the editor ([options](CONFIGURATION.md#options)). |
| The card looks like an old version, options are missing | An old copy of the card is still loaded (the resource from before the rename). | Delete the old resource and folder ([upgrading](INSTALLATION.md#upgrading-an-installation-from-before-the-rename)); the card shows a notification when it notices this. |

## Can a part be moved, for example the boiler further to the right?

No. The card draws every installation from the same fixed slots, so each part has one place and the layout stays tested for all of them in every language and width. The drawing shows what role a part plays in the water circuit, not where it stands in the boiler room. What the card does change:

- a **layout bug**, such as a text that is covered or cut off: please report it with a screenshot and the diagnostic report;
- a **new hydraulic variant** that the card cannot draw yet: open an issue with a sketch; variants are built by how common they are.

Colours (`--hfc-*`), layouts, names and which values are shown are configurable ([Layout, actions and colours](CONFIGURATION.md#layout-actions-and-colours)). The rule is in [CONTRIBUTING](../CONTRIBUTING.md#scope-of-the-drawing).

## My integration has no entity for the diverter valve. Does the valve still work?

Yes. Without `valve` the card takes the hot-water side from the operating mode (`dhw` in `mode_map`), and presets whose integration has no valve entity, such as Lambda, do that without any setting. Map `valve` only if your integration reports the valve itself; a valve that reports texts other than on/off needs `valve_map` (or the valve states in the editor under *Advanced*).

## The editor lists disabled entities my installation does not need (hot water, brine)

The notice "The preset would use these entities, but they are disabled in Home Assistant" helps when a part is missing because its sensors are switched off. If your installation has no such part, for example no hot water or no ground loop, set those fields to `null` in the card's YAML (*Show code editor*). The editor cannot do this for you: a disabled entity has no state in Home Assistant, so its field is already empty and there is nothing to clear. With `null` the preset no longer fills the field, the notice is gone, and the diagnostic report stays clean:

```yaml
entities:
  valve: null
  dhw_target: null
  source_out: null
```

The card already leaves out the hot-water tank when no hot-water sensor exists, so there is no separate "without hot water" switch.

## The editor asks whether there is a buffer, or about the pump

Some things the integration cannot tell, and the drawing depends on them. Then the editor asks above the fields, from the most common question to the rarer ones:

- **Buffer:** no buffer sensor is reported. "Yes" draws a parallel buffer (`buffer: true`), "No" keeps the circuits on the heat pump (`buffer: false`).
- **Pump:** without a buffer and with one circuit, ViCare reports one pump that can be the heat pump's own pump in front of the diverter valve (it then runs for hot water too) or the circuit's pump (`primary_pump: true` or `false`).
- **Circuits:** the integration reports circuits from number 2 on, but no circuit 1 (Open3E). "Yes" starts the card at the first circuit it found (`index: { hc: 2 }` and the count).

The preview shows your answer at once; nothing is saved until you press *Save*, and *Cancel* keeps the saved card. "I don't know" leaves the card as the preset draws it. An answered question is not asked again; the same options are under *Advanced*.

## A stat tile stays empty or shows "–"

Tiles for today, the week, the month or the year read the period from the long-term statistics of a total counter. Home Assistant keeps those statistics only for sensors with a `state_class`; check the attributes of the counter under *Developer tools → States*. Energy counters need `total` or `total_increasing`. Start and hour counters also work with `measurement` (myPyllant reports them that way): since they only count up, the card takes the period from their highest and lowest value. Without a `state_class`, map a counter of the period itself, or a total counter that has one, with `tile_sources` ([Stat tiles](CONFIGURATION.md#stat-tiles)). A newly mapped counter fills its periods as Home Assistant collects statistics.

## How do I get a tile with a trend arrow?

In the editor, switch on *Own tile selection*, choose a statistic with *Add* (for example *COP total*), then set its *Period* below the list to *7 days · with trend* or *30 days · with trend*. The arrow compares with as many days before: ▲ or ▼ with the change, ▶ below 3 %. *COP vs. weather* compares the last 7 days with what was usual at the same outdoor temperatures. The editor offers the two periods as soon as the statistic has a total counter with `state_class: total` or `total_increasing` (start and hour counters also with `measurement`), whether or not there is history yet. If they are missing, check the counter, not the history; *COP vs. weather* also needs an `outdoor` sensor with `state_class: measurement`. The numbers come from the daily long-term statistics: the value needs most days of the window (6 of 7, 26 of 30) and shows "–" until then, the arrow needs as many days again before the window, and *COP vs. weather* needs about 14 usable days in the 4 weeks before ([Rolling windows and trends](CONFIGURATION.md#stat-tiles)). In YAML: `tiles: [cop_total:7d, energy:30d, cop_weather]`.

## Which sensor does the hot-water standby-loss tile need? Watts?

No watts and no loss sensor: the tile shows the cool-down of the tank in K/h and computes it itself from the recorder history. It needs a plain temperature sensor in the tank (`dhw_top`, or `dhw_loss_sensor` when `dhw_top` is an estimated value) and an operating-mode or compressor entity, so it can tell standby from charging. Over the last 48 hours it fits the standby windows of at least 3 hours and leaves out charging, draw-off and the heater rod. A sensor that already reports °C/h cannot be fed into the tile. It is a temperature measure, not an energy: kWh would need the tank volume ([Stat tiles](CONFIGURATION.md#stat-tiles)).

## How do I put switches or selects on the card, for example one per heating circuit?

In the editor, section **Tiles and quick controls**: **Add a quick control**, drag the entries to sort them and name them under **Names of the quick controls** ([Tiles](features/tiles.md#quick-controls)). In YAML, `controls` is a list of entity ids or `{entity, name}` ([Configuration](CONFIGURATION.md#options)):

```yaml
controls:
  - entity: select.hc1_operating_mode
    name: Circuit 1
  - entity: select.hc2_operating_mode
    name: Circuit 2
```

Switches, buttons, scripts, selects, numbers, climate and water heater entities work. The ids above are examples; use the entities of your installation.

## PV covers the heat pump, but the card shows grid power too

`pv`, `battery` and `grid` are the heat pump's own share from each source, not the house's meters. With whole-house sensors the card shows the house values: PV production and the grid import of the whole house flow into the heat pump. Remove `pv`, `battery` and `grid` from the card configuration: the card then takes the sources from the Energy dashboard (it needs power sensors there, not only kWh counters) and splits the heat pump's `power` by the house's current supply mix, marked with ≈. The split is proportional: while the house as a whole imports from the grid, part of the heat pump's power shows as grid too, even if the PV production alone would cover the heat pump ([Where the numbers come from](CONFIGURATION.md#where-the-numbers-come-from)).

## The card always shows "ready", although the heat pump runs

`mode` maps a select with the chosen operating mode ("Heat only", "Auto"), or the valve position, not what the heat pump does now. Clear `mode` where the preset needs none, or map a sensor of the current operation; the editor flags a select there ([Troubleshooting](#troubleshooting)).

With your own `mode`, `mode_map` translates its states into the card's modes: the state your entity reports on the left, the card's mode on the right (`heating`, `dhw`, `cooling`, `defrost`, `idle`, `blocked`, `frost`, `circulate`, `off`). The other way round the card never sees `heating`, and the water stands:

```yaml
mode_map:
  heat_compressor_active: heating
  hwc_compressor_active: dhw
  deicing_active: defrost
  standby: idle
```

## The card looks like an old version, or options are missing

There are two causes:

- **The browser still runs the old script after an update.** This is the common one. Reload the page; in the companion app use Settings → Companion app → Troubleshooting (Android) or Debugging (iOS) → Reset frontend cache. The card notices this when HACS installed it: administrators see a hint on the card ("This browser still runs version …"), the editor shows it at the top, and the diagnostic report has a line "Installed by HACS". The check needs the card's update entity from HACS; a card installed by hand is not compared.
- **An old copy of the card is still loaded**, usually the resource from before the rename. Delete the old resource and its folder ([Upgrading an installation from before the rename](INSTALLATION.md#upgrading-an-installation-from-before-the-rename)); the card shows a notification when it notices this.

## Which entities does the card use, and where do they come from?

The diagnostic report (document button in the card header) lists every mapped entity with its source: `[preset]` found by the preset, `[own]` set in your configuration, and `[own · <integration>]` for an entity of another integration ([Diagnostic report](CONFIGURATION.md#diagnostic-report)). It stays local until you paste it; review it for private names first.
