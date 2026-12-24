# Vitocal Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
[![Release](https://img.shields.io/github/v/release/Flost42600/vitocal-card)](https://github.com/Flost42600/vitocal-card/releases)
![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.1%2B-41BDF5)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Animated Lovelace card for **Viessmann Vitocal** heat pumps, built on Home Assistant's official **ViCare** integration. It shows a live diagram of the whole system and an **Optimization** tab that analyzes your history and recommends heating curve settings.

🇫🇷 [Version française](README.fr.md)

![Floor heating](images/heating.png)

| DHW heating | Cooling |
|---|---|
| ![DHW](images/dhw.png) | ![Cooling](images/cooling.png) |
| **Defrost** | **Phone** |
| ![Defrost](images/defrost.png) | <img src="images/mobile.png" width="260"> |

## Features

- **Live animated diagram**: room temperature and setpoint in a house icon colored by comfort, flow/return temperatures shown on the active circuit (floor or DHW tank), outdoor unit, refrigerant circuit (evaporator, compressor, condenser, expansion valve), circulation pump, 3-way valve, DHW tank and underfloor heating/cooling loop.
- **Animations per operating mode**: floor heating, DHW heating, cooling (reversed cycle), active/passive defrost, preparing/circulation, standby. Fan speed follows compressor modulation, water flow speed follows the volumetric flow.
- **Optimization tab**: heating curve recommendation with a one-click *Apply* button, daily consumption vs average outdoor temperature, energy signature, COP vs outdoor temperature, compressor starts and cycle length, heat pump vs solar production, monthly summary in kWh and €.
- **Domestic hot water**: showers available now and before the next reheat, average full charge time and end time of the current charge, detected draw-off habits and preheating tips. Can be turned on or off.
- **Cooling**: house dew point (average across room sensors) shown on the diagram with the margin to the floor flow temperature, EER, and a cooling version of the Optimization tab (cooling flow vs dew point, cooling signature, EER vs outdoor temperature).
- **Explained automations** (Home Assistant package included): condensation protection that stops the heat pump for 1 h and restarts it, forecast-anticipated heating curve (disabled by default). The card shows the state of each automation and why it acted.
- **Expert mode (R290)**: refrigerant circuit state points placed on the diagram (suction, discharge, liquid line, after expansion), saturation temperatures computed from pressures, superheat and subcooling.
- **Mini card** for compact dashboards.
- **Auto-discovery** of ViCare entities (`translation_key`), every entity can be overridden.
- **English and French**, following your Home Assistant language. Click any element to open its entity.
- Single JavaScript file, no dependencies, responsive down to phone width.

## Installation

### HACS (recommended)

1. HACS → ⋮ → **Custom repositories** → URL `https://github.com/Flost42600/vitocal-card`, category **Dashboard**.
2. Search for **Vitocal Card** → **Download**.
3. Reload your browser (clear the cache in the mobile app).

### Manual

1. Copy `vitocal-card.js` to `/config/www/`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/vitocal-card.js`, type **JavaScript module**.
3. Reload your browser.

## Usage

```yaml
type: custom:vitocal-card
title: Vitocal
```

```yaml
type: custom:vitocal-mini-card
title: Vitocal
navigation_path: /lovelace/heat-pump   # optional: tapping the diagram opens this view
```

![Mini card](images/mini.png)

In a **Sections** view the main card spans the full width; the mini card takes half a width over 2 rows.

## Optimization tab

![Optimization](images/optimization.png)

The card reads Home Assistant's **long-term statistics** (recorder) directly, so no extra integration is needed. Choose a 14, 30 or 90-day period.

### Heating curve recommendation

The card rebuilds your curve with Viessmann's formula:

```
flow = setpoint + shift − slope × Δ × (1.4347 + 0.021 Δ + 247.9·10⁻⁶ Δ²),  Δ = outdoor − setpoint
```

Since the last curve change, it looks at:

| Signal | What it tells |
|---|---|
| Room temperature vs setpoint, by outdoor temperature | Too warm in all weather → lower the **shift**. Too warm only when cold → lower the **slope**. Too cool when cold → raise the slope. |
| Compressor runtime per day in cold weather | Running almost continuously while the room stays below setpoint → curve too low. |
| Starts per day and average cycle length in mild weather | Short cycles with a warm room → flow too hot in mild weather, lower the shift. |

The recommendation changes **one parameter at a time** (slope ±1 step, shift ±2 K at most), shows the estimated gain (about 2.5% COP per kelvin of lower flow temperature) and a confidence level based on how much data is available. After a change, the card **waits 4 days** before recommending anything else, because underfloor heating reacts slowly.

**Apply** asks for confirmation, then calls `number.set_value` on the ViCare slope/shift entity. Nothing changes without your confirmation. These are rules of thumb, not a guarantee: watch your comfort for a few days after each change.

### Other charts

- **Consumption and outdoor temperature**: heating and DHW electricity per day (stacked bars) with the day's average outdoor temperature aligned underneath.
- **Energy signature**: daily heating electricity vs average outdoor temperature, with a trend line, kWh per °C and the balance temperature (where heating stops).
- **COP vs outdoor temperature**: daily COP (heat produced / electricity). Heat comes from `thermal_power`, or from flow × 1.163 × ΔT when that sensor is missing.
- **Daily heat produced vs outdoor temperature**: kWh of heat produced each day (heating + DHW) vs the day's average outdoor temperature. For each hour the card takes the higher of `thermal_power` and flow × 1.163 × (flow − return temperature), so a sensor that reports 0 under some condition does not undercount. The trend (fitted on heating, plus average DHW) is extended to the design temperature (`base_temp`, −10 °C by default): kWh/day and continuous kW needed in the coldest weather; with `heat_pump_power`, comparison with the heat pump. In cooling: kWh of cooling per day.
- **Starts and cycles**: starts per day and average cycle length (two charts, no dual axis), runtime per day, short-cycling warning under 20 min.
- **Heat pump and solar**: average hourly profile of heat pump power vs PV production, share of heat pump electricity used during PV production, and a suggestion to move DHW heating into the solar peak.
- **Monthly summary**: heating / DHW / cooling electricity per month, cost at the current price, kWh per heating degree-day (base 17 °C).

Statistics need a `state_class` on the sensors (ViCare sensors have one) and a few weeks of history for meaningful results. When a sensor has no long-term statistics (for example a template room sensor or an inverter power sensor without `state_class`), the card falls back to raw recorder history (10 days by default) and says so. To keep full history, add a `state_class`:

```yaml
homeassistant:
  customize:
    sensor.my_room_temperature:
      state_class: measurement
    sensor.vitocal_inverter_power:
      state_class: measurement
```

If an automation drives your heating curve, set `curve_automation` to its `input_boolean`: while it is on, the recommendation is paused and the Apply button is hidden.

## Cooling and dew point

![Cooling and automations](images/automations.png)

In cooling mode the card shows the **house dew point** next to the floor loop and in the header, with the **margin** between flow temperature and dew point:

| Margin | State |
|---|---|
| ≥ threshold + 1 K | OK (green) |
| threshold to threshold + 1 K | tight (yellow) |
| 0 to threshold | low (orange) |
| < 0 | condensation (red) |

The threshold is `dew_margin` (2 K by default). The dew point comes from `dew_point` (the package sensor or your own entity); otherwise the card computes it (Magnus formula) for every sensor pair in `dew_rooms` and averages them (`dew_method: max` uses the most humid room). Hovering shows each room. The COP tile becomes **EER**.

In the Optimization tab, the **Heating / Cooling** switch offers in cooling:

- **Cooling flow and dew point**: cooling hours with flow temperature, house dew point and dew point + margin; hours under the margin are flagged. A recommendation on the cooling flow temperature (raise it when the margin is low, lower it when the house stays warm with margin to spare). The card never changes the cooling flow temperature itself.
- **Cooling consumption vs outdoor temperature**, **cooling signature** (kWh per °C hotter, temperature where cooling starts), **EER vs outdoor temperature**, starts and cycles, heat pump and solar, monthly summary.
- **Summer** period (May 1 – Sep 30): out of season, the cooling view shows last summer.

![Optimization, cooling](images/optimization-cooling.png)

## Automations (Home Assistant package)

The [`ha/`](ha/) folder contains a documented package (comments in French) to copy into your configuration: [detailed guide](ha/README.md).

| Automation | What it does |
|---|---|
| **House dew point** | `sensor.pac_point_de_rosee_maison`: average (or maximum) of temperature + humidity sensors; `sensor.pac_marge_rosee`: flow − dew point |
| **Condensation protection** | margin under 2 K for 3 min while cooling → heat pump set to Off for 60 min, then the previous mode is restored; daily counter, notification at the 3rd stop |
| **Forecast-anticipated heating curve** | **disabled by default**. When the 2 h forecast drops by 2 °C or more, adds 1 to 2 K to the heating curve shift to charge the floor before the cold, then removes it |

Every action writes its reason in plain words (`input_text.pac_*_etat`, Logbook) and the card shows it in the **Automations** panel, with an Enable/Disable button. All thresholds are helpers in **Settings → Helpers** ("PAC · …"). Disable any older condensation or heating curve automation to avoid conflicts.

## Domestic hot water

Below the tiles, the **Domestic hot water** panel shows:

- **showers available** now (icons), litres of mixed water at 40 °C and how many showers remain before the next reheat (setpoint − switch-on hysteresis);
- **average full charge time** (from reheat to setpoint), measured from the tank sensor history, and during a charge **when the tank will be at temperature**;
- the most important tip, linking to the Optimization tab.

The **Optimization** tab adds a DHW panel: charges per day and average duration, litres drawn and showers per day, standby loss, **hourly draw-off profile** and charge starts, 3-day tank curve with charges and draw-offs, and **tips**:

| Tip | When |
|---|---|
| Water too cold on some days | a draw-off took the tank below the shower temperature |
| Preheat before showers | most charges start right after the shower peak: a charge slot ending before the peak is suggested |
| Heat water in the daytime | many charges at night: a solar slot (with `pv_power`) or afternoon slot is suggested |
| A lower setpoint is possible | the busiest day fits easily in the tank at setpoint − 5 K |
| Many small charges | more than 2.5 charges a day with a small rise: larger hysteresis |
| High tank losses | more than 0.45 K/h at rest |
| Periodic high-temperature cycle | the tank never exceeded 55 °C in the period |

Showers and draw-offs are **estimated** from the single tank sensor: mixed water available ≈ efficiency × volume × (T − cold water) / (40 − cold water). Tips are simple rules, not a guarantee.

```yaml
dhw_showers: true          # DHW panel (false hides it and the Optimization panel)
dhw_advisor: true          # tips (false hides them)
tank_volume: 190           # L
cold_water_temp: 12        # °C
shower_temp: 40            # °C, mixed water
shower_liters: 50          # L per shower
dhw_efficiency: 0.8        # usable share of the tank (stratification)
dhw_hysteresis: 10         # K, when the ViCare hysteresis entity is not enabled
dhw_history_days: 14       # days of history analysed
```

To read the real hysteresis, enable the ViCare entity **DHW hysteresis switch on** (`dhw_hysteresis_switch_on`).

## Expert mode (refrigerant circuit, R290)

![Expert mode](images/expert.png)

The **Expert** button in the header shows refrigerant data; the choice is remembered in the browser.

| State point | Content |
|---|---|
| **Suction** | LP, saturated evaporation temperature, suction temperature, superheat (SH) |
| **Discharge** | HP, saturated condensation temperature, discharge temperature |
| **Liquid line** | Condenser liquid temperature, subcooling (SC) |
| **After expansion** | Evaporator liquid temperature, gap to outdoor air (or to water return when cooling) |

Labels swap sides when the cycle is reversed (cooling, defrost) and stay visible in compact width (Sections views, phones) with the key values only. Without HP or subcooling sensors, the condenser liquid temperature gives a lower bound for the condensing pressure, shown as `HP ≥ x bar`. Saturation uses the propane curve (CoolProp, −40 to 80 °C, ln P interpolation, error < 0.05 K). When LP is missing, the evaporator liquid temperature is used and LP is estimated (shown with ≈). Superheat is diagnosed: < 2 K low (floodback risk), 2–10 K normal, > 10 K high (low charge?).

## Configuration

```yaml
type: custom:vitocal-card
title: Vitocal
language: en               # optional: en or fr (default: Home Assistant language)
dhw_threshold: 40          # °C: flow temperature above which the pump is considered heating DHW
max_power: 4500            # W: inverter max power, used to estimate modulation
show_header: true
show_stats: true
show_optimization: true    # Diagram / Optimization tabs
optimization_days: 30      # default period: 14, 30 or 90
hdd_base: 17               # °C: base for heating degree-days
base_temp: -10             # °C: design outdoor temperature for your area (heat output chart)
heat_pump_power: 6         # kW: your heat pump's output, optional (comparison line)
curve_automation: input_boolean.my_curve_automation   # optional: pauses the recommendation while on
optimization_season: auto  # heat, cool or auto (from the current mode and season)
dew_margin: 2              # K: safety margin flow − dew point
dew_method: avg            # avg (room average) or max (most humid room)
dew_rooms:                 # optional: sensor pairs for the card's own calculation (false disables)
  - { name: Bedroom, temperature: sensor.bedroom_temperature, humidity: sensor.bedroom_humidity }
show_automations: true     # Automations panel (when the package is installed)
expert_mode: false         # expert mode shown by default
show_expert_toggle: true   # false hides the button and forces expert_mode
refrigerant: R290
pressure_type: absolute    # or "relative" if ViCare pressures are gauge pressures
device_id: abc123          # optional: limit auto-discovery to one ViCare device
entities:                  # optional: override any entity (null hides it)
  room_temp: sensor.living_room_temperature
  pv_power: sensor.inverter_active_power
  price: sensor.electricity_price
```

### Entity keys

Resolution order: `entities:` in the card → default entity ID → ViCare auto-discovery via `translation_key`.

| Group | Keys |
|---|---|
| Core | `climate`, `water_heater`, `compressor`, `compressor_phase`, `circulation_pump`, `frost_protection`, `one_time_charge`, `dhw_charging`, `dhw_active` |
| Temperatures | `outside_temp`, `primary_supply`, `secondary_supply`, `supply_temp`, `return_temp`, `dhw_temp`, `dhw_target`, `room_temp` |
| Hydraulics | `flow`, `pressure`, `pump_rotation`, `dhw_mode` |
| Power and energy | `power`, `thermal_power`, `cop`, `spf_total`, `spf_heating`, `spf_dhw`, `energy_today`, `energy_heating_today`, `energy_dhw_today`, `energy_cooling_today` |
| Compressor | `compressor_hours`, `compressor_starts`, `compressor_modulation`, `heating_rod_hours` |
| Refrigerant | `compressor_inlet_temp`, `compressor_outlet_temp`, `compressor_inlet_pressure`, `compressor_outlet_pressure`, `liquid_temp`, `evaporator_liquid_temp`, `overheat`, `subcooling` |
| Optimization | `heating_curve_slope`, `heating_curve_shift`, `normal_temp`, `normal_cooling_temp`, `pv_power`, `price`, `curve_automation` |
| Cooling | `humidity`, `dew_point`, `condensation_protection` (badge shown in cooling) |
| Automations | `auto_cond_switch`, `auto_cond_text`, `auto_cond_timer`, `auto_cond_count`, `auto_cond_margin`, `auto_cond_threshold`, `auto_cond_duration`, `auto_ant_switch`, `auto_ant_text`, `auto_ant_bonus`, `auto_ant_threshold`, `auto_ant_horizon` (package entities by default) |

`room_temp`, `thermal_power`, `cop`, `pv_power`, `price`, `humidity`, `dew_point` and the automation keys are not ViCare entities: set them with `entities:`.

### Recommended ViCare entities to enable

Some ViCare entities are disabled by default. In **Settings → Devices & services → ViCare → your heat pump → Entities**, show disabled entities and enable: compressor modulation, compressor inlet/outlet temperature and pressure, condenser liquid temperature, evaporator liquid temperature, evaporator overheat, primary circuit pump rotation. The card picks them up automatically.

## DHW detection

ViCare does not expose the 3-way valve position. By default the card considers the heat pump is heating DHW when the flow temperature exceeds `dhw_threshold` (3 K hysteresis) or when the one-time charge is active. For finer detection, create a template sensor and pass it as `dhw_active`:

```yaml
template:
  - binary_sensor:
      - name: "Heat pump DHW heating"
        unique_id: heat_pump_dhw_heating
        state: >
          {{ is_state('binary_sensor.vitocal_compressor', 'on')
             and states('sensor.vitocal_supply_temperature') | float(0) >
                 states('sensor.vitocal_dhw_storage_temperature') | float(0) - 2 }}
```

## Notes

- The ViCare API is polled about every 60 s, so the diagram updates at that pace.
- If saturation temperatures look about 3 K off, your pressures are probably gauge pressures: set `pressure_type: relative`.
- Tested with a Vitocal (E3 platform, R290). Other Vitocal models should work with the entities they expose; labels without data are hidden.

## License

[MIT](LICENSE)
