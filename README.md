# Sankey Chart Card

A Home Assistant lovelace card to display a sankey chart. For example for energy/power/water consumption.

[![License][license-shield]](LICENSE.md)
[![marketplace_badge](https://img.shields.io/badge/Marketplace-Default-41BDF5.svg?style=for-the-badge)](https://www.home-assistant.io/integrations/marketplace/)
[![GitHub Activity][commits-shield]][commits]

[!["Buy Me A Coffee"](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://www.buymeacoffee.com/mindfreeze)

This card is intended to display connections between entities with numeric state. It is not a general graph card.

[![Example card](img/example.png)](https://mindfreeze.github.io/ha-sankey-chart/)

**[Try the live demo](https://mindfreeze.github.io/ha-sankey-chart/)**: the real card, running in your browser against a mocked Home Assistant.

## Installation

Install through the [Home Assistant Marketplace](https://www.home-assistant.io/integrations/marketplace/). On Home Assistant versions before 2026.11, which have no Marketplace, install through [HACS](https://hacs.xyz/) instead.

### Manual installation

The card is split into several files. The visual editor loads only when you open it.

1. Download every `.js` file of the [latest release](https://github.com/MindFreeze/ha-sankey-chart/releases/latest): `ha-sankey-chart.js` and all `ha-sankey-chart-*.js` files. `ha-sankey-chart.js` alone does not work.
2. Copy them into one folder, for example `config/www/ha-sankey-chart/`.
3. Add the dashboard resource `/local/ha-sankey-chart/ha-sankey-chart.js?v=<version>` as a JavaScript module.
4. On every update, copy all the new files and change `?v=` to the new version. Home Assistant caches these files for a month.

Once every browser and the companion app have reloaded, you can delete the previous version's `ha-sankey-chart-*.js` files. Keeping them does no harm.

## Visual editor

You can build the chart in the dashboard's card editor, directly on the preview:

- **Edit** a node or a link: click it in the preview.
- **Move** a node to another section: drag it there. Drop it between two sections, or after the last one, to create a new section.
- **Link** two nodes: drag the round handle on the edge of a node onto a node in a later section. Drop it on empty space to add a new node with that link.
- **Delete** the selected node or link with <kbd>Delete</kbd>. Undo with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Z</kbd>.

While you edit, the preview also draws what the card normally hides, so you can work with it: nodes the card hides (a value of 0 or below `min_state`) and links without a flow are dashed, and empty sections are drop areas. Editing in the preview needs Home Assistant 2026.2 or newer.

Using [autoconfig](#autoconfig)? Select **Customize** in the editor to turn the generated chart into nodes and links you can edit. If the chart has grid or battery nodes from the energy dashboard, you can still switch **Net flows** on or off afterwards. Your other changes stay as they are.

## Options

| Name              | Type    | Default             | Description                                 |
| ----------------- | ------- | ------------------- | ------------------------------------------- |
| type              | string  |                     | `custom:sankey-chart`
| autoconfig        | object  |                     | Experimental. See [autoconfig](#autoconfig)
| nodes             | list    |                     | List of entities/nodes to display. See [nodes object](#nodes-object). Required unless using autoconfig.
| links             | list    |                     | Connections between nodes. See [links object](#links-object)
| sections          | list    |                     | Section-level configuration (sorting, min_width). See [sections object](#sections-object)
| layout            | string  | auto                | Valid options are: 'horizontal' - flow left to right, 'vertical' - flow top to bottom & 'auto' - flips to vertical when the available width is smaller than the sum of all sections' `min_width` (default 150 each)
| energy_date_selection | boolean | false           | Integrate with the Energy Dashboard. Filters data based on a sibling [energy-date-selection](https://www.home-assistant.io/dashboards/energy/) card. Use only for accumulated sensors (energy/water/gas). You still need to declare your entities and links — the card just uses the date range from the sibling card. Not compatible with `time_period`. For automatic node/link generation, see [autoconfig](#autoconfig).
| energy_collection_key | string |                   | Key of the energy collection to bind to. Auto-detected by default. Set this if you have multiple energy dashboards and the chart binds to the wrong one. Use the same value as the `collection_key` of your `energy-date-selection` card (e.g. `energy_aquarium`). Without a custom key, HA uses `_energy_<dashboard_url>`, e.g. `_energy_energy-dashboard`
| title             | string  |                     | Optional header title for the card
| unit_prefix       | string  |                     | Metric prefix for the unit of measurement. Supported values are m, k, M, G, T, and 'auto'. With 'auto', the appropriate prefix is chosen per value based on its magnitude (m for values <1, k for ≥1000, M for ≥1,000,000, etc.). See <https://en.wikipedia.org/wiki/Unit_prefix>.
| round             | number  | 0                   | Round the value to at most N decimal places. May not apply to near zero values, see issue [#29](https://github.com/MindFreeze/ha-sankey-chart/issues/29)
| height            | number  | 200                 | The height of the card in pixels. Only matters while in horizontal layout. Vertical layout height is dynamic based on content
| show_icons        | boolean | false               | Display entity icons
| show_names        | boolean | false               | Display entity names
| show_states       | boolean | true                | Display entity states
| show_units        | boolean | true                | Display unit of measurement
| min_box_size      | number  | 3                   | Minimum size of an entity box
| min_box_distance  | number  | 5                   | Minimum space between entity boxes in the same section (perpendicular to flow)
| box_thickness     | number  | 15                  | Thickness in px of the colored bar on each entity box (its width in horizontal layout, height in vertical)
| connection_margin | number  | 0                   | Gap in px between a box and where its connection curves start/end (along the direction of flow). Increase to separate the curves from the box bars
| min_state         | number  | >0                  | Any entity below this value will not be displayed. Only positive numbers above 0 are allowed. The default is to show everything above 0.
| throttle          | number  |                     | Minimum time in ms between updates/rerenders
| static_scale      | number  |                     | State value corresponding to the maximum size (height for horizontal layout and width in vertical) of the card. For example, if this is set to 1000, then a box with state 500 will take up half of its section. If some section exceeds the value of `static_scale`, the card will dynamically rescale overriding this option. See [#153](https://github.com/MindFreeze/ha-sankey-chart/issues/153).
| convert_units_to  | string  |                     | If entities are electricity (kWh) or gas (ft³) usage, convert them to energy (MJ), cost (monetary) or carbon (gCO2). For cost, you must also specify `electricity_price` and/or `gas_price`, as well as the `monetary_unit` of the price(s). For gCO2, all kWh values will be multiplied by the varying grid CO2 intensity, as with the Energy Dashboard.
| co2_intensity_entity |string | sensor.co2_signal_co2_intensity | Entity providing carbon intensity of electricity (gCO2eq/kWh). If you have solar or storage, you may wish to create a template sensor to convert grid CO2 intensity to consumption CO2 intensity.
| gas_co2_intensity | number  | 66.6 g/ft³ or 2352 g/m³ | Carbon intensity of gas, e.g. in gCO2eq/ft³. Default value depends on locale; units must match those of gas entities.
| electricity_price | number  |                     | Unit price of electricity, e.g. in USD/kWh. Automatic conversion does not support varying electricity prices like the Energy Dashboard does.
| gas_price         | number  |                     | Unit price of gas, e.g. in USD/ft³.
| monetary_unit     | string  |                     | Currency of the gas or electricity price, e.g. 'USD'
| sort_by           | string  |                     | Sort the entities. Valid options are: 'state' (sort by current state) and 'none' (no sorting; useful in `sections[].sort_by` to override a top-level value). If your values change often, you may want to use the `throttle` option to limit update frequency
| sort_dir          | string  | desc                | Sorting direction. Valid options are: 'asc' for smallest first & 'desc' for biggest first
| time_period_from | string  |                      | Start of custom time period (e.g., "now-1d", "now/d"). Not compatible with `energy_date_selection`. See [Time period](#time-period)
| time_period_to   | string  | now                  | End of custom time period. Not compatible with `energy_date_selection`. See [Time period](#time-period)
| ignore_missing_entities | boolean | false         | If true, missing entities will be treated as having a state of 0 instead of throwing an error |

### Nodes object

| Name              | Type    | Requirement  | Default             | Description                                 |
| ----------------- | ------- | ------------ | ------------------- | ------------------------------------------- |
| id                | string  | **Required** |                     | Unique node id in the chart graph. Defaults to the entity to read, unless `entity_id` is set.
| entity_id         | string  | **Optional** | value of `id`       | Entity id to read state from. Lets a synthetic `id` (e.g. `sensor.foo__copy`) reference a real entity, so two nodes can render the same entity from different angles. See [filters](#filters).
| section           | number  | **Optional** |                     | Index of the section this node belongs to (0-based). Determines horizontal/vertical position
| attribute         | string  | **Optional** |                     | Use the value of an attribute instead of the state of the entity. unit_of_measurement and id will still come from the entity. For more complex customization, please use HA templates.
| type              | string  | **Optional** | entity              | Possible values are 'entity', 'passthrough', 'remaining_parent_state', 'remaining_child_state', 'high_carbon_energy', 'low_carbon_energy'. See [entity types](#entity-types)
| name              | string / list | **Optional** | entity name from HA | Custom label for this entity. Accepts a [structured name](#structured-names) on Home Assistant 2026.4 and later.
| icon              | string  | **Optional** | entity icon from HA | Custom icon for this entity
| unit_of_measurement| string  | **Optional** | unit_of_measurement from HA | Custom unit_of_measurement for this entity. Useful when using attribute. If it contains a unit prefix, that must be in latin. Ex GВт, not ГВт
| color             | string/object | **Optional** | var(--primary-color)| Color of the box. Can be a simple color string ('red', '#FFAA2C', 'rgb(255, 170, 44)', 'random') or a range object for state-based coloring. See [color ranges](#color-ranges)
| add_entities      | list    | **Optional** |                     | Experimental. List of entity ids. Their states will be added to this entity, showing a sum.
| subtract_entities | list    | **Optional** |                     | Experimental. List of entity ids. Their states will be subtracted from this entity's state
| filters           | list    | **Optional** |                     | List of value transforms applied before the positive clamp. See [filters](#filters).
| tap_action        | action  | **Optional** | more-info           | Home assistant action to perform on tap. Supported action types are `more-info`, `zoom`, `navigate`, `url`, `toggle`, `call-service`, `fire-dom-event`. Ex: `action: zoom`
| double_tap_action | action  | **Optional** |                     | Home assistant action to perform on double tap
| hold_action       | action  | **Optional** |                     | Home assistant action to perform on hold
| children_sum      | object  | **Optional** |                     | [reconcile config](#reconcile-config). Determines how to handle mismatches between parents & children. For example if the sum of the energy from all rooms shouldn't exceed the energy of the whole house. See [#37](https://github.com/MindFreeze/ha-sankey-chart/issues/37) and its related issues
| parents_sum       | object  | **Optional** |                     | [reconcile config](#reconcile-config). Determines how to handle mismatches between parents & children. For example if the sum of the energy from all rooms shouldn't exceed the energy of the whole house. See [#37](https://github.com/MindFreeze/ha-sankey-chart/issues/37) and its related issues

### Links object

| Name                 | Type    | Requirement  | Default             | Description                                 |
| -------------------- | ------- | ------------ | ------------------- | ------------------------------------------- |
| source               | string  | **Required** |                     | Entity id of the parent/source node
| target               | string  | **Required** |                     | Entity id of the child/target node
| value                | string  | **Optional** |                     | Entity id of a sensor that determines how much of the parent flows into the child (connection entity)

### Filters

Filters transform a node's raw state before the chart's automatic clamp to ≥ 0. Each entry is a single-key object naming the transform (ESPHome/Plotly style).

| Filter     | Argument | Effect                                                                  |
| ---------- | -------- | ----------------------------------------------------------------------- |
| `multiply` | number   | Multiplies the raw value. Use `-1` to flip the sign of a signed sensor. |
| `divide`   | number   | Divides the raw value.                                                  |
| `offset`   | number   | Adds the argument to the raw value (use a negative number to subtract). |

Filters apply in order, so `[{ multiply: 0.001 }, { offset: -5 }]` first scales then offsets.

Pair `filters` with `entity_id` to render the negative half of a signed sensor as its own node — the sibling node reads the same entity but applies `multiply: -1`, so positive readings collapse to 0 (via the chart's positive clamp) and negative readings flow as their absolute value. This is how power-mode [autoconfig](#autoconfig) surfaces grid export and battery charging from a single signed `stat_rate`.

```yaml
nodes:
  # Import flow: positive part of the signed sensor (negative readings clamp to 0).
  - id: sensor.grid_power
    section: 0
  # Export flow: flip sign first, then clamp — surfaces only the negative readings.
  - id: sensor.grid_power__export
    entity_id: sensor.grid_power
    filters:
      - multiply: -1
    section: 2
```

### Color ranges

You can color nodes based on their state value by using an object instead of a simple color string:

```yaml
nodes:
  - id: sensor.temperature
    color:
      red:
        from: 30  # red when >= 30
      orange:
        from: 20
        to: 30    # orange when >= 20 and <= 30
      green:
        to: 20    # green when <= 20
```

### Sections object

| Name              | Type    | Requirement  | Default             | Description                                 |
| ----------------- | ------- | ------------ | ------------------- | ------------------------------------------- |
| sort_by           | string  | **Optional** |                     | Sort the entities in this section. Overrides the top level option
| sort_dir          | string  | **Optional** | desc                | Sorting direction for this section. Overrides the top level option
| sort_group_by_parent | boolean | **Optional** | false            | Group entities by parent before sorting. See [#135](https://github.com/MindFreeze/ha-sankey-chart/issues/135)
| min_width         | number   | **Optional** |                     | Minimum section width in pixels. Only relevant while in horizontal layout

### Reconcile config

| Name                 | Type    | Requirement  | Default             | Description                                 |
| -------------------- | ------- | ------------ | ------------------- | ------------------------------------------- |
| should_be            | string  | **Required** |                     | Valid options are 'equal', 'equal_or_less', 'equal_or_more'
| reconcile_to         | string  | **Required** |                     | Which value to display in case of inconsistency. Valid options are 'min', 'max', 'mean', 'latest'

### Entity types

- `entity` - The default value, representing an entity from HA
- `passthrough` - A visual pass-through box in an intermediate section. Passthroughs are ordinary nodes in the link graph — you connect them with explicit `links` like any other node. Node ids must be unique, so a passthrough cannot reuse the id of the entity it represents. If you link across a section gap without declaring a passthrough, the card auto-inserts one (or more) in the intermediate sections. V3 configs are migrated on load; v3 passthroughs are renamed to `{entity_id}__passthrough_{section}` and wired with explicit links. See issue [#9](https://github.com/MindFreeze/ha-sankey-chart/issues/9). Example — a flow from `sensor.parent` to `sensor.child` that passes through a visual box in section 1:

```yaml
nodes:
  - id: sensor.parent
    section: 0
  - id: child_passthrough
    section: 1
    type: passthrough
  - id: sensor.child
    section: 2
links:
  - source: sensor.parent
    target: child_passthrough
  - source: child_passthrough
    target: sensor.child
```

- `remaining_parent_state` - Used for representing the unaccounted state from this entity's parent. Useful for displaying the unmeasured state as "Other". See issue [#2](https://github.com/MindFreeze/ha-sankey-chart/issues/2) & [#28](https://github.com/MindFreeze/ha-sankey-chart/issues/28). Only 1 is allowed per group. If you add 2, the state will not be split between them but an error will appear. Obviously it must be listed as a target in some link. Example:

```yaml
nodes:
  - id: other_consumption  # as long as it is unique
    type: remaining_parent_state
    name: Other
```

- `remaining_child_state` - Used for representing the unaccounted state in this entity's children. Like `remaining_parent_state` but in reverse. Useful for displaying discrepancies where the children add up to more than the parent. See issue [#2](https://github.com/MindFreeze/ha-sankey-chart/issues/2) & [#15](https://github.com/MindFreeze/ha-sankey-chart/issues/15). Example:

```yaml
nodes:
  - id: discrepancy  # as long as it is unique
    type: remaining_child_state
    name: Discrepancy
links:
  - source: discrepancy
    target: sensor.child1
  - source: discrepancy
    target: sensor.child2
```

- `high_carbon_energy` / `low_carbon_energy` - Split an energy flow into its carbon-intensive and low-carbon portions, computed for the selected period via Home Assistant's `energy/fossil_energy_consumption` API. Requires either `energy_date_selection: true` or `time_period_from` so a date range is available, plus a CO2 intensity source — either set `co2_intensity_entity` explicitly, or rely on auto-discovery from the energy dashboard's configured CO2 Signal entity. The source entities are taken from `entity_id` (or the node `id` if it's a real entity) plus any `add_entities`. See issue [#54](https://github.com/MindFreeze/ha-sankey-chart/issues/54). Example:

```yaml
type: custom:sankey-chart
energy_date_selection: true
# co2_intensity_entity: sensor.co2_signal_co2_intensity  # optional — auto-discovered from energy dashboard
nodes:
  - id: grid
    entity_id: sensor.grid_consumption
    section: 0
  - id: low_carbon
    type: low_carbon_energy
    entity_id: sensor.grid_consumption
    name: Low-carbon
    section: 1
  - id: high_carbon
    type: high_carbon_energy
    entity_id: sensor.grid_consumption
    name: High-carbon
    section: 1
links:
  - source: grid
    target: low_carbon
  - source: grid
    target: high_carbon
```

### Autoconfig

This card supports automatic configuration generation based on the HA energy dashboard. It will set default values for some config parameters and populate the `nodes` and `links` arrays. This is meant to show energy data and assumes you have configured your [Energy Dashboard in HA](https://my.home-assistant.io/redirect/config_energy). Use it like this:

```yaml
- type: energy-date-selection # you can put this anywhere you want but it is required for energy dashboard integration
- type: custom:sankey-chart
  # ...any other options
  autoconfig:
    print_yaml: false # optional
    # any additional autoconfig options (listed below)
```

or like this:

```yaml
- type: custom:sankey-chart
  autoconfig: true
  time_period_from: "now/d" # today
```

| Name              | Type    | Requirement  | Default             | Description                                 |
| ----------------- | ------- | ------------ | ------------------- | ------------------------------------------- |
| mode              | string  | **Optional** | `energy`            | One of `energy`, `power`, `water`, `water_flow`. `power` and `water_flow` are real-time and require HA 2025.12+ (they use the `stat_rate` fields exposed by the energy dashboard).
| print_yaml        | boolean | **Optional** | false               | Prints the auto generated configuration after the card so you can use it as a starting point for customization. It shows up like an error. Don't worry about it.
| group_by_floor    | boolean | **Optional** | true                | Display data per floor
| group_by_area     | boolean | **Optional** | true                | Display data per area
| net_flows         | boolean | **Optional** | true                | Show net energy flows. Set to `false` to show gross energy flows instead, making grid export and battery charge/discharge visible even for net importers
| carbon_split      | boolean | **Optional** | false               | Replace the grid source node with a `high_carbon_energy` / `low_carbon_energy` split (energy mode only). Requires a CO2 signal entity configured in the energy dashboard. See [entity types](#entity-types).

### Time Period

The `time_period_from` and `time_period_to` options allow you to specify a custom time period for data retrieval. The format is based on [Grafana's time range format](https://grafana.com/docs/grafana/latest/dashboards/use-dashboards/?pg=blog&plcmt=body-txt#set-dashboard-time-range).

Time units: s (seconds), m (minutes), h (hours), d (days), w (weeks), M (months), y (years)

Note that while seconds and minutes are supported, there is a delay in the statistics data in HA of up to 1 hour, so showing small periods like the last 30 mins probably won't work.

Examples:

- `now-5m`: 5 minutes ago
- `now-1h`: 1 hour ago
- `now-1d`: 1 day ago
- `now-1w`: 1 week ago
- `now-1M`: 1 month ago
- `now/d`: Start of the current day
- `now/w`: Start of the current week
- `now/M`: Start of the current month
- `now/y`: Start of the current year
- `now-1d/d`: Start of the previous day
- `now/d+7h`: Today at 07:00
- `now-1d/d+23h`: Yesterday at 23:00
- `now/d-1h`: Yesterday at 23:00 (equivalent)

Modifiers can be combined: offsets and roundings are applied left-to-right, so anchors like `now/d+7h` (round to today's midnight, then add 7 hours) are supported.

If `time_period_to` is not specified, it defaults to `now`.

Example configurations:

```yaml
type: custom:sankey-chart
title: Last 7 days up to the current moment
time_period_from: "now-7d"
```

```yaml
type: custom:sankey-chart
title: Yesterday
time_period_from: "now-1d/d"
time_period_to: "now/d"
```

```yaml
type: custom:sankey-chart
title: Quiet hours (23:00–07:00)
time_period_from: "now-1d/d+23h"
time_period_to: "now/d+7h"
```


### Structured names

*Requires Home Assistant 2026.4 or later. On earlier versions a structured `name` falls back to the entity's friendly name.*

Home Assistant composes an entity's display name out of its registry context
(entity, device, area, floor) rather than one `friendly_name` string. A node's
`name` can be a list of those parts instead of a plain string, so labels keep
following renames and match what the built-in cards show:

```yaml
nodes:
  - id: sensor.living_room_thermostat_power
    name:
      - type: area
      - type: entity
```

Available part types are `entity`, `device`, `area`, `floor`, and
`text` (a literal, written as `{type: text, text: 'Total'}`). Parts that resolve to
nothing are dropped, so the remaining parts still render. A plain string `name`
keeps working exactly as before, and the visual editor offers both modes on Home
Assistant 2025.11 and later.

Synthetic nodes (`remaining_parent_state`, carbon nodes and similar) have no
registry entity to resolve against, so they keep using a plain string `name`.

See the [Home Assistant developer documentation](https://developers.home-assistant.io/docs/frontend/data#hassformatentitynamestateobj-name-options) for details.

## Examples

### Simple

![Simple example card](img/example-simple.png)

```yaml
- type: custom:sankey-chart
  show_names: true
  nodes:
    - id: sensor.power
      section: 0
    - id: sensor.washing_machine_power
      section: 1
    - id: sensor.other_power
      section: 1
  links:
    - source: sensor.power
      target: sensor.washing_machine_power
    - source: sensor.power
      target: sensor.other_power
```

### Energy use

![Energy example card](img/example-energy.png)

```yaml
- type: custom:sankey-chart
  show_names: true
  unit_prefix: k
  round: 1
  nodes:
    # Section 0 - Sources
    - id: sensor.solar
      section: 0
      color: var(--warning-color)
    - id: sensor.grid
      section: 0
    - id: sensor.battery
      section: 0
      color: var(--success-color)
    # Section 1 - Total
    - id: sensor.total_energy
      section: 1
    # Section 2 - Distribution
    - id: sensor.garage
      section: 2
      color: purple
    - id: sensor.floor1
      section: 2
    - id: sensor.floor2
      section: 2
    # Section 3 - End consumers
    - id: sensor.ev_charger
      section: 3
      tap_action:
        action: toggle
    - id: garage_other
      section: 3
      type: remaining_parent_state
      name: Other
    - id: sensor.living_room
      section: 3
    - id: sensor.washer
      section: 3
  links:
    # Sources -> Total
    - source: sensor.solar
      target: sensor.total_energy
    - source: sensor.grid
      target: sensor.total_energy
    - source: sensor.battery
      target: sensor.total_energy
    # Total -> Distribution
    - source: sensor.total_energy
      target: sensor.floor1
    - source: sensor.total_energy
      target: sensor.floor2
    - source: sensor.total_energy
      target: sensor.garage
    # Distribution -> End consumers
    - source: sensor.garage
      target: sensor.ev_charger
    - source: sensor.garage
      target: garage_other
    - source: sensor.floor1
      target: sensor.living_room
    - source: sensor.floor1
      target: sensor.washer
      value: sensor.washer_energy_net  # connection entity
```

### Reconcile state

Example config where the state of the children must not exceed their parent. `reconcile_to: max` means to take the bigger of the two values. In other words, if the sum of the children is more than the state of the parent, the parent state will be set to the sum of its children within the card. `reconcile_to: min` would do the opposite and reduce the state of the children so they fully fit within the parent. `latest` just takes whichever value was updated last.

```yaml
- type: custom:sankey-chart
  show_names: true
  nodes:
    - id: sensor.power
      section: 0
      children_sum:
        should_be: equal_or_less
        reconcile_to: max
    - id: sensor.washing_machine_power
      section: 1
    - id: sensor.other_power
      section: 1
  links:
    - source: sensor.power
      target: sensor.washing_machine_power
    - source: sensor.power
      target: sensor.other_power
```

You can find more examples and help in the HA forum <https://community.home-assistant.io/t/anyone-using-the-sankey-chart-card/423125>

## Energy Dashboard

For automatic configuration from your Energy Dashboard setup, see [autoconfig](#autoconfig). To bind the chart's date range to an `energy-date-selection` card while keeping a manual config, see the [`energy_date_selection`](#options) option.

## FAQ

**Q: How do I migrate my config from the old format (v3) to the new format (v4)?**

**A:** See the [Migration Guide](MIGRATION.md) for step-by-step instructions on converting your configuration.

**Q: Do my entities need to be added to the energy dashboard first?**

**A:** This card doesn't know/care if an entity is in the energy dashboard. Unless you use `autoconfig` because that relies entirely on the energy dashboard.

**Q: How do I get total [daily] energy?**

**A:** There isn't a general Consumed Energy sensor in the HA Energy dashboard AFAIK. HA calculates it based on all the in/out kWh values. I can't tell you exactly how to calculate it because it depends on what values you can monitor. Some people already have a Total Consumption sensor, others have a Current Consumption and create an integration sensor from that, etc.

**Q: Can I group/sum entities in the chart?**

**A:** The easiest way is to do it with a template sensor in HA. However it can be done in the chart without a new HA entity. If you have an entity with `type: remaining_parent_state` and it is the only child of its parents, it will just be a sum of all the parents. Similarly if you have an entity with `type: remaining_child_state` and it is the only parent of all its children, it will be a sum of all the children.

**Q: How do I zoom back out after using the zoom action?**

**A:** Tap the same (currently top level) entity again to reset the zoom level.

**Q: My (template) sensor doesn't work with energy_date_selection!?**

**A:** Sensors should have a proper `state_class` in order for statistics to work. Most commonly `state_class: total`. See <https://developers.home-assistant.io/docs/core/entity/sensor/#long-term-statistics>

**Q: Can you add feature X, so I don't have to create template entities in HA?**

**A:** Most probably no. There is nothing wrong with template entities and they should be the preferred approach instead of duplicating HA functionality in every card. I do make exceptions for often required features like `remaining_parent_state` but prefer to rely on HA functionality whenever I can.

**Q: My entities are not rendered where I expected**

**A:** By default entities are displayed in the order in which they appear in the config. You can rearrange them in the YAML or use the sorting options.

**Q: Does the order of `links` matter, and how should I order them?**

**A:** Yes — but it matters _per shared source and per shared target_, not globally. The chart walks sections left-to-right, then nodes in `nodes[]` order, then each node's outgoing links in the order you wrote them. Each link subtracts from the remaining state of both its source and its target, so the first link out of a given source gets first claim on that source's value, and the first link into a given target gets first claim on that target's value. A flow routed through a `passthrough` keeps its place among its source's links, but competes for its target at the passthrough's own position, alongside the other nodes in the passthrough's section. If those two orders contradict each other, the source's link order wins. Passthroughs auto-inserted for links that skip a section are invisible here: such a link keeps its source's position. `remaining_parent_state` / `remaining_child_state` nodes absorb whatever is left after the earlier links are accounted for. Rule of thumb: for each source, list its outgoing links from highest priority to lowest, with any `remaining_*` sink last. If reordering to fix one flow keeps breaking another, the conflict usually isn't solvable by ordering alone — split the shared node or set the link's `value` (entity id) so the flow isn't inferred from "remaining."

**Q: The font size is too small sometimes**

**A:** The font size is determined by the available space, so you can increase the minimum font size by increasing `min_box_size` and/or `min_box_distance`

## Development

1. `npm i`
2. `npm start`
3. The compiled files will be accessible on
   `http://127.0.0.1:3000/`. `ha-sankey-chart.js` loads the other chunks.
4. On a running Home Assistant installation, add this to your Lovelace `resources:`. The `?v=` query matches how the Marketplace loads the card, so a chunk that wrongly imports `ha-sankey-chart.js` fails in development too.

```yaml
- url: 'http://127.0.0.1:3000/ha-sankey-chart.js?v=dev'
  type: module
```

[commits-shield]: https://img.shields.io/github/commit-activity/y/MindFreeze/ha-sankey-chart.svg?style=for-the-badge
[commits]: https://github.com//MindFreeze/ha-sankey-chart/commits/master
[license-shield]: https://img.shields.io/github/license/MindFreeze/ha-sankey-chart.svg?style=for-the-badge
