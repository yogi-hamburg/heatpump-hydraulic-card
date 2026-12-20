# Tiles

The row of tiles under the drawing shows statistics (COP, electricity, heat, starts, hours …), live values and any Home Assistant entity, each for a period you choose. Without a selection of your own the card shows the default tiles the installation can fill.

## What it needs

- **Today, month, year …** of electricity, heat and COP: the integration's own entity for that period, or a total counter with long-term statistics (`state_class: total_increasing`); the card takes the change over the period from the statistics.
- **7 and 30 days with trend**: the daily statistics of the same counters.
- **COP**: heat and electricity of the same use and period. Without a heat counter: environmental energy plus electricity, marked ≈.
- **Cost**: a price (a number or an entity) and an electricity counter.

## Set it up in the editor

1. **Tiles and quick controls**: switch on **Own tile selection**. The list offers only what this installation can fill: the statistics first, then the values of the drawing and the details by component.
2. Add tiles; drag them to sort. **Tile** and **Period** below the list change the period of a chosen statistic; **7 days · with trend** and **30 days · with trend** add the arrow.
3. **Add a Home Assistant entity as a tile** appends any entity.
4. **Building and costs**: the electricity price for the cost tile, a fixed number or an entity (a dynamic tariff is billed hour by hour).

Switching **Own tile selection** off returns to the default tiles.

### Quick controls

In the same section, above the tiles:

1. **Add a quick control** appends a switch, button, select, number, climate or water heater entity.
2. Drag an entry of **Quick controls** to change the order; the cross removes it.
3. **Names of the quick controls** gives each one a name of its own, for example "Silent" instead of "Heizung Silent mode". An empty field shows the name from Home Assistant.

The controls of a preset are listed as well; they are written to the configuration only once you change them.

## The same in YAML

```yaml
price: sensor.epex_spot_price
tiles:
  - cop_heating:month
  - energy:today
  - cop_total:7d          # with the trend against the 7 days before
  - cost:month
  - value: hc2_flow       # a value of the drawing
    name: Upstairs flow
  - entity: sensor.my_value
```

Counters the preset does not use go to the catalog tiles with `tile_sources` (YAML only):

```yaml
tile_sources:
  energy_heating: sensor.my_electricity_heating_total
  heat_heating: sensor.my_heat_heating_total
```

## When a tile does not appear

| What you see | Why | What to do |
|---|---|---|
| A tile is not offered in the list | The installation cannot fill it: no entity for the period and no total counter with statistics. | Give the counter with `tile_sources`; check its `state_class`. |
| COP marked ≈ | It is computed from heat and electricity, or from environmental energy plus electricity. | Nothing to do; an own COP entity of the integration shows without ≈. |
| 7 or 30 days without a value | Less than 85 % of the days have values for every counter. | Wait until the counters have enough days. |
| Cost not offered | No price set. | Set the price under **Building and costs**. |

With a price or a cost tile, the section **Building and costs** checks the cost: **Price** (a fixed price, a price entity with statistics, which is billed by the hour, or one without, which takes the price of now and marks the cost ≈) and **Electricity** (the counter of the period). The lowest brine and the COP per month are checked in **Timeline and details** ([timeline guide](timeline.md#check-in-the-editor)).

The full reference, with every tile key and period, is in [Stat tiles](../CONFIGURATION.md#stat-tiles).
