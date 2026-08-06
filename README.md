# HA Solar Dashboard Cards

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)

A set of custom Lovelace cards for [Home Assistant](https://www.home-assistant.io/), built for a solar + grid monitoring dashboard. No build step, no dependencies — each card is a single self-contained JavaScript file (plain `HTMLElement`, no framework).

Also includes a small template-sensor package (`packages/solar_self_consumption.yaml`) for calculating solar self-consumption.

## Cards

| File | Registers | What it does |
|---|---|---|
| [`grid-meter-lcd-card.js`](grid-meter-lcd-card.js) | `custom:grid-meter-lcd-card` | Digital utility-meter style LCD readout (DSEG7 font) for grid import/export totals. |
| [`billing-progress-card.js`](billing-progress-card.js) | `custom:billing-progress-card` | Progress bar showing how far through the current billing cycle you are, plus import/export/net summary. |
| [`yoy-monthly-card.js`](yoy-monthly-card.js) | `custom:yoy-monthly-card` | Year-over-year bar chart (Jan–Dec): this year vs. last year, month by month, for any cumulative energy sensor. |
| [`solar-self-consumption-card.js`](solar-self-consumption-card.js) | `custom:solar-self-consumption-card` | Solar produced / self-consumed / exported tiles, plus a color-coded self-consumption percentage bar. |
| [`solar-records-card.js`](solar-records-card.js) | `custom:solar-records-card` | Tracks your best solar day and best solar billing-cycle month, each with a progress bar toward the record. |
| [`solar-trend-card.js`](solar-trend-card.js) | `custom:solar-trend-card` | Compares today's cumulative solar production curve against your best day at the same time of day, with pace/projection stats. |

Every card also has a visual editor (entity pickers, etc.) — click a card's ⋮ menu → **Edit** in the dashboard UI instead of hand-writing YAML.

## Installation

### Option A — HACS (recommended)

This repo isn't in the default HACS store, so add it as a **custom repository**:

1. HACS → the **⋮** menu (top right) → **Custom repositories**.
2. Repository: `https://github.com/ilirdokle43/ha-solar-dashboard-cards`, Type: **Dashboard**.
3. Click **Add**, then find "HA Solar Dashboard Cards" in HACS and **Download** it.
4. HACS registers one Lovelace resource (`ha-solar-dashboard-cards.js`), which loads all 6 cards for you — you don't need to add each one separately. Add a card to a dashboard view using the YAML configs below (or the card's own visual editor).

### Option B — Manual

1. Copy the card file(s) you want into `<config>/www/` on your Home Assistant instance.
2. Go to **Settings → Dashboards → ⋮ → Resources**, and add each file as a **JavaScript module**:
   ```
   /local/<filename>.js?v=1
   ```
   The `?v=1` query string is a cache-buster — bump it (`v=2`, `v=3`, ...) any time you update the file, since browsers aggressively cache `/local/` files.
3. Add the card to a dashboard view using the YAML configs below (or the visual editor's "Manual card" option).

## Card configs

### Grid Meter LCD Card
```yaml
type: custom:grid-meter-lcd-card
import_entity: sensor.grid_import_total
export_entity: sensor.grid_export_total
# Optional:
title: "Grid Meter Readings"
import_label: "GRID IMPORT"
export_label: "GRID EXPORT"
import_obis: "1.8.0"
export_obis: "2.8.0"
unit: "kWh"
decimals: 1
digits: 10
animate: true
```

### Billing Progress Card
```yaml
type: custom:billing-progress-card
import_entity: sensor.grid_energy_imported_monthly
export_entity: sensor.grid_energy_exported_monthly
# Optional:
reset_day: 25          # day of month your billing cycle resets
title: "Billing Progress"
icon: mdi:calendar-clock
unit: kWh
decimals: 1
```

### Year-over-Year Monthly Card
```yaml
type: custom:yoy-monthly-card
entity: sensor.solar_energy_monthly   # any cumulative (total_increasing) energy sensor
# Optional:
title: "Solar Production — Year over Year"
unit: kWh
decimals: 0
current_color: "#ff9800"
previous_color: "#787878"
```
Pulls monthly statistics directly via `recorder/statistics_during_period` and computes each month's delta itself, so it needs no special sensor setup beyond long-term statistics already being recorded (the default for any `total_increasing`/`total` energy sensor).

### Solar Self-Consumption Card
```yaml
type: custom:solar-self-consumption-card
production_entity: sensor.pv_energy_today
self_consumption_entity: sensor.solar_self_consumption_energy
export_entity: sensor.solar_export_estimated
percent_entity: sensor.solar_self_consumption_percent
# Optional:
title: "Solar Self-Consumption"
unit: kWh
decimals: 1
high_threshold: 80   # % — progress bar turns green at/above this
mid_threshold: 50    # % — yellow between mid and high, red below mid
```
`self_consumption_entity` and `percent_entity` are expected to come from the included `packages/solar_self_consumption.yaml` (see below) — or your own equivalent template sensors.

### Solar Records Card
```yaml
type: custom:solar-records-card
entity: sensor.pv_energy_lifetime      # lifetime/cumulative production sensor
today_entity: sensor.pv_energy_today   # today's production sensor
cycle_day: 25                          # day of month your billing cycle resets
# Optional:
title: "Solar Records"
icon: mdi:trophy-award
unit: kWh
decimals: 1
history_start: "2010-01-01T00:00:00"   # don't search statistics before this date
```

### Solar Trend Card
```yaml
type: custom:solar-trend-card
lifetime_entity: sensor.pv_energy_lifetime
today_entity: sensor.pv_energy_today
# Optional:
title: "Solar Trend"
icon: mdi:chart-timeline-variant-shimmer
sun_entity: sun.sun
refresh_minutes: 15
history_start: "2020-01-01T00:00:00"
```

## Solar Self-Consumption package

`packages/solar_self_consumption.yaml` is a Home Assistant [package](https://www.home-assistant.io/docs/configuration/packages/) that creates three template sensors:

- `sensor.solar_self_consumption_energy` — `min(production, consumption)` for today, in kWh
- `sensor.solar_self_consumption_percent` — self-consumption as a percentage of today's production (0% if no production, no divide-by-zero errors)
- `sensor.solar_export_estimated` — `max(0, production - consumption)`, an estimate of today's grid export

**Before using it, edit the two source entity IDs near the top of the file** to match your own daily production and daily consumption sensors:
```yaml
sensor.pv_energy_today     # -> your daily solar production sensor
sensor.consuming_energy    # -> your daily house consumption sensor
```
Then enable packages in `configuration.yaml` if you haven't already:
```yaml
homeassistant:
  packages: !include_dir_named packages
```
...and place the file in a `packages/` folder next to `configuration.yaml`. A full Home Assistant restart is *not* required — template-only packages can be reloaded via **Developer Tools → YAML → All YAML configuration**.

## Notes

- All cards are dependency-free vanilla `HTMLElement`s — no Lit, no build step, no npm install. Just static files.
- Written for a dark Lovelace theme; colors use CSS custom properties (`--primary-color`, `--success-color`, etc.) with sensible fallbacks, so they should adapt reasonably to light themes too, though they were only tested on dark.
- Tested on a recent Home Assistant release; uses the `recorder/statistics_during_period` WebSocket call (stable API) for the trend and year-over-year cards.

## License

MIT — see [LICENSE](LICENSE).
