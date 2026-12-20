# Exhaust air HP, indoor unit and overlays

Systems that combine an outdoor heat pump with a secondary exhaust air heat pump (for example NIBE F2120 + F135 + VVM320E) or an integrated indoor hydraulic unit can draw the stacked exhaust air unit, an indoor unit enclosure, a multi-stage supply heater with utility-lock indicator, a charge pump, an on-demand refrigerant circuit overlay and an interactive control-logic flowchart modal.

## What it needs

| Feature | Required entities / options |
|---|---|
| Exhaust air heat pump | Any `exhaust_hp_*` sensor (`exhaust_hp_pump`, `exhaust_hp_fan`, `exhaust_hp_flow`, `exhaust_hp_return`, `exhaust_hp_air_in`, `exhaust_hp_evap`, optional `exhaust_hp_air_out`, `exhaust_hp_hours`, `exhaust_hp_starts`, `exhaust_hp_alarm`). |
| Indoor unit enclosure | `indoor_unit` set to `true` or a unit label (for example `VVM320E`). |
| Supply heater with stages and utility lock | `heater` and/or `heater_power` (kW or W) with `heater_position: supply` (automatic when `supply_heater_temp` or `indoor_unit` is set); optional `heater_blocked` for the diagonal red utility-lock slash. |
| Indoor charge pump | `charge_pump` (speed in `%`). Scales its impeller and the charging-loop flow speed (together with `volume`). |
| Refrigerant overlay (header toggle) | Any refrigerant sensors: `evap_temp`, `low_pressure`, `hot_gas_temp`, `compressor_frequency`, `cond_temp`, `high_pressure`, `time_to_defrost`, `charge_pump` (primary HP) and `exhaust_hp_evap`, `exhaust_hp_hours`, `exhaust_hp_starts` (exhaust HP). Hidden by default; toggled via the layers icon in the card header. |
| Control logic flowchart (header modal) | Available via the sitemap icon in the card header. Reads `outdoor`, `avg_outdoor_temp`, `mode`, `exhaust_hp_fan`, `fan_mode`, `degree_minutes`, `gm_start_heat`, `gm_start_heater`, `cool_degree_minutes`, `gm_start_cool`, `compressor`, `compressor_frequency`, `target_flow`, `defrost`, `heater` and `dhw_top`/`dhw_bottom`. |
| Event-driven defrost vapour & cooling badge | `defrost` (shows rising vapour over the primary unit while active) and `status_cooling` (shows the cooling high-flow badge on the heating supply while active). |

## Set it up in the editor

Switch to **Expert view: all options** at the top of the editor:

1. **Installation and drawing**:
   - Set **Heat pump box label** (`hp_name`), **Exhaust air HP label** (`exhaust_hp_name`) and **Indoor unit enclosure label** (`indoor_unit`).
   - Set **Backup heater position** to **On common supply pipe** (`supply`).
2. **Heat pump** (and **More fields** inside it):
   - Map `dhw_valve`, `charge_pump`, `heater`, `heater_power`, `heater_blocked`, `supply_heater_temp`, `defrost` and `status_cooling`.
3. **Exhaust air heat pump**:
   - Map `exhaust_hp_pump`, `exhaust_hp_fan`, `exhaust_hp_flow`, `exhaust_hp_return`, `exhaust_hp_air_in`, `exhaust_hp_evap` and optional counters (`exhaust_hp_hours`, `exhaust_hp_starts`, `exhaust_hp_alarm`).
4. **Details: Operation** and **Details: Refrigerant circuit**:
   - Map diagnostic keys (`degree_minutes`, `compressor_frequency`, `target_flow`, `fan_mode`, `avg_outdoor_temp`, `cool_degree_minutes`, `gm_start_heat`, `gm_start_heater`, `gm_start_cool`) and refrigerant keys (`evap_temp`, `cond_temp`, `hot_gas_temp`, `low_pressure`, `high_pressure`, `time_to_defrost`).

## The same in YAML

```yaml
hp_name: F2120-12
exhaust_hp_name: F135
indoor_unit: VVM320E
storage: combined
storage_dhw_share: 55
heater_position: supply
entities:
  mode: sensor.prio_43086
  compressor: sensor.eb101_ep14_compressor_state_44457
  dhw_valve: binary_sensor.nibe_qn10_warmwasserventil
  charge_pump: sensor.eb101_speed_charge_pump_44396
  heater: binary_sensor.aux_heater
  heater_power: sensor.int_el_add_power_43084
  heater_blocked: sensor.blocking_43427
  supply_heater_temp: sensor.bt63_add_supply_temp_40121
  defrost: sensor.eb101_ep14_defrosting_outdoor_unit_44703
  status_cooling: binary_sensor.status_cooling_43024
  exhaust_hp_pump: sensor.f135_az10_pump_speed_40961
  exhaust_hp_fan: sensor.f135_az10_fan_speed_40962
  exhaust_hp_flow: sensor.f135_az10_bt12_cond_out_40947
  exhaust_hp_return: sensor.f135_az10_bt13_cond_in_40948
  exhaust_hp_air_in: sensor.f135_az10_bt77_air_in_temp_40951
  exhaust_hp_evap: sensor.f135_az10_bt16_evaporator_temp_40949
  degree_minutes: number.degree_minutes_16_bit_43005
  compressor_frequency: sensor.eb101_ep14_actual_cpr_frequency_outdoor_unit_44701
  target_flow: sensor.calc_supply_s1_43009
```

## When it does not appear

| What you see | Why | What to do |
|---|---|---|
| No exhaust air HP box | No `exhaust_hp_*` entity is mapped. | Map at least one `exhaust_hp_*` sensor under **Exhaust air heat pump**. |
| Refrigerant pipes are not shown inside the boxes | The refrigerant overlay starts hidden by default to keep the schematic tidy. | Tap the layers toggle button in the card header. |
| Heater lock slash is always shown while heating | `heater_blocked` is accidentally mapped to the active heater sensor instead of the blocking sensor. | Map `heater_blocked` to your utility-lock / blocking entity (for example `sensor.blocking_43427`). |
| Live COP is hidden while the compressor coasts down | COP is suppressed below 300 W electrical draw (and capped at 8.0) to avoid unrealistic shutdown spikes. | Expected behaviour during pump run-on. |

Every entity key is listed in [Configuration reference](../CONFIGURATION.md#entity-keys).
