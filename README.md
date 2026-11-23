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
curve_automation: input_boolean.my_curve_automation   # optional: pauses the recommendation while on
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
| Optimization | `heating_curve_slope`, `heating_curve_shift`, `normal_temp`, `pv_power`, `price`, `curve_automation` |
| Other | `condensation_protection` (badge shown in cooling) |

`room_temp`, `thermal_power`, `cop`, `pv_power`, `price` and `condensation_protection` are not ViCare entities: set them with `entities:`.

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
