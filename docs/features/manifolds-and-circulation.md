# Floor heating manifolds and circulation

Installations with room-by-room floor heating manifolds (such as KNX or Homematic valve actuators per floor) can replace the standard right-side heating circuit rows with 1 to 5 manifold blocks, drive the circuit pump speed from `hc_pump`, route the 3-way valve from `dhw_valve` and trigger hot-water circulation directly from the drawing.

## What it needs

| Feature | Required entities / options |
|---|---|
| Floor heating manifolds | 1 to 5 entries (`manifold_1` to `manifold_5`), each with an optional `title`, one or more `temp` sensors/climates (averaged together) and one or more `valves` (`binary_sensor`, `switch`, `valve`, `0–100 %` numeric sensor or `climate`). |
| Circuit pump speed (`hc_pump`) | Optional binary or `%` speed sensor. When configured with manifolds, the heating circuit pump and manifold pipes animate directly from `hc_pump` (scaled proportionally to `%`) independently of DHW mode or room valve states. Without `hc_pump`, animation follows open manifold valves. |
| Closed circulation loop | `circulation` (plus `room` so the card draws the loop). In manifold layouts the loop closes cleanly into the circulation pump, vertically aligned with the heating circuit pump and adapting automatically to `storage_dhw_share`. |
| Clickable circulation trigger | Optional `circulation_trigger` (`input_button.*`, `script.*` or `switch.*`). Tapping the circulation label in the schematic triggers the service instead of opening `more-info`. |

## Set it up in the editor

Switch to **Expert view: all options** at the top of the editor:

1. **Heating circuits**:
   - Under **Floor heating manifolds (up to 5)**, add one entry per floor/manifold with its name, room temperature/climate entities and valve entities.
   - *(Advanced YAML objects `{ valve, climate, name }` for pairing non-matching valve and climate entities stay YAML-only and are preserved when saving in the editor.)*
2. **Heating circuit 1** (sensors):
   - Map `hc_flow`, `hc_return`, `hc_pump` and `room`.
3. **Storage** (sensors):
   - Map `circulation` and, if you want tap-to-start circulation, `circulation_trigger`.
4. **Heat pump** (sensors):
   - Optionally map `dhw_valve` if your system has a dedicated 3-way DHW diverter valve (such as NIBE QN10) whose state should override the operating mode.

## The same in YAML

```yaml
storage: combined
storage_dhw_share: 55
entities:
  dhw_valve: binary_sensor.nibe_qn10_warmwasserventil
  hc_flow: sensor.bt2_supply_temp_s1_40008
  hc_return: sensor.eb100_ep14_bt3_return_temp_40012
  hc_pump: sensor.supply_pump_speed_ep14_43437
  room: sensor.bt50_room_temp_s1_40033
  circulation: binary_sensor.ww_zirkulation_zeitplan
  circulation_trigger: input_button.zirkulation_5_minuten_starten
  manifold_1:
    title: OG
    temp:
      - climate.floor_upstairs_bedroom
      - climate.floor_upstairs_bath
    valves:
      - sensor.valve_upstairs_bedroom
      - sensor.valve_upstairs_bath
  manifold_2:
    title: EG
    temp:
      - climate.floor_ground_living
    valves:
      - sensor.valve_ground_living
```

## When it does not appear

| What you see | Why | What to do |
|---|---|---|
| Standard heating circuit shown instead of manifolds | No `manifold_1`–`manifold_5` entry has any `title`, `temp` or `valves` set. | Add at least one manifold under **Heating circuits** or in YAML. |
| Only the circulation text appears, no circulation pipe or pump | The circulation loop needs a `room` sensor (`room`, `room_target` or `room_humidity`). | Map a room temperature sensor under **Heating circuit 1** (`entities.room`). |
| Tapping the circulation label opens `more-info` instead of starting circulation | `circulation_trigger` is not mapped. | Map an `input_button.*`, `script.*` or `switch.*` to `circulation_trigger` under **Storage**. |
| Manifold editor field is hidden in the visual editor | At least one manifold uses `{ valve, climate, name }` object entries in YAML, which the plain entity picker cannot edit without losing the extra keys. | Edit those manifold entries in YAML; other editor changes preserve them untouched. |

Every entity key is listed in [Configuration reference](../CONFIGURATION.md#entity-keys).
