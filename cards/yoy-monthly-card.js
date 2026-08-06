/*
 * Year-over-Year Monthly Comparison Card for Home Assistant
 *
 * Registers:
 *   custom:yoy-monthly-card
 *
 * Example:
 *   type: custom:yoy-monthly-card
 *   entity: sensor.solarnet_energy_monthly
 *   title: Solar Production — Year over Year
 *   unit: kWh
 *   decimals: 0
 */

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

class YoyMonthlyCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._loadedFor = null;
    this._loading = false;
  }

  setConfig(config) {
    if (!config.entity) {
      throw new Error("You must define entity.");
    }

    this.config = {
      title: "Year over Year",
      unit: "kWh",
      decimals: 0,
      current_color: "#ff9800",
      previous_color: "#787878",
      ...config,
    };

    this._build();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.config) return;

    const now = new Date();
    const signature = `${this.config.entity}:${now.getFullYear()}:${now.getMonth()}`;

    if (signature !== this._loadedFor && !this._loading) {
      this._loadedFor = signature;
      this._fetchAndRender();
    }
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return { columns: 12 };
  }

  async _fetchAndRender() {
    if (!this._hass) return;
    this._loading = true;

    try {
      const now = new Date();
      const currentYear = now.getFullYear();

      // Fetch from Dec of (currentYear - 2) so the first real data point
      // (Jan of currentYear - 1) has a clean baseline to diff against.
      const startFetch = new Date(Date.UTC(currentYear - 2, 11, 1));
      const endFetch = new Date(Date.UTC(currentYear + 1, 0, 1));

      const result = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: startFetch.toISOString(),
        end_time: endFetch.toISOString(),
        statistic_ids: [this.config.entity],
        period: "month",
      });

      const points = (result?.[this.config.entity] || [])
        .slice()
        .sort((a, b) => new Date(a.start) - new Date(b.start));

      const currentYearValues = new Array(12).fill(null);
      const previousYearValues = new Array(12).fill(null);

      for (let i = 1; i < points.length; i++) {
        const prevSum = points[i - 1].sum;
        const sum = points[i].sum;
        if (typeof sum !== "number" || typeof prevSum !== "number") continue;

        const delta = Math.max(0, sum - prevSum);
        const pointDate = new Date(points[i].start);
        const year = pointDate.getUTCFullYear();
        const month = pointDate.getUTCMonth();

        if (year === currentYear) {
          currentYearValues[month] = delta;
        } else if (year === currentYear - 1) {
          previousYearValues[month] = delta;
        }
      }

      this._render(currentYear, currentYearValues, previousYearValues);
    } catch (err) {
      console.error("[yoy-monthly-card] Failed to load statistics:", err);
      this._renderError();
    } finally {
      this._loading = false;
    }
  }

  _build() {
    this.innerHTML = `
      <ha-card>
        <div class="yoy-card">
          <div class="yoy-title"></div>

          <div class="yoy-legend">
            <span class="legend-item">
              <span class="legend-dot current"></span>
              <span class="legend-label current-label"></span>
            </span>
            <span class="legend-item">
              <span class="legend-dot previous"></span>
              <span class="legend-label previous-label"></span>
            </span>
          </div>

          <div class="yoy-chart"></div>
        </div>
      </ha-card>

      <style>
        ha-card {
          height: 100%;
          overflow: hidden;
        }

        .yoy-card {
          box-sizing: border-box;
          height: 100%;
          padding: 14px;
          display: flex;
          flex-direction: column;
        }

        .yoy-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--primary-text-color);
          margin-bottom: 10px;
        }

        .yoy-legend {
          display: flex;
          gap: 18px;
          margin-bottom: 10px;
          font-size: 12px;
          color: var(--secondary-text-color);
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 3px;
        }

        .legend-dot.current {
          background: var(--yoy-current-color);
        }

        .legend-dot.previous {
          background: var(--yoy-previous-color);
        }

        .yoy-chart {
          flex: 1;
          display: flex;
          align-items: flex-end;
          gap: 4px;
          min-height: 120px;
        }

        .yoy-month {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          height: 100%;
        }

        .yoy-bars {
          flex: 1;
          width: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 2px;
        }

        .yoy-bar {
          width: 40%;
          border-radius: 3px 3px 0 0;
          min-height: 2px;
          transition: height 0.4s ease;
        }

        .yoy-bar.current {
          background: var(--yoy-current-color);
        }

        .yoy-bar.previous {
          background: var(--yoy-previous-color);
        }

        .yoy-month-label {
          font-size: 10px;
          color: var(--secondary-text-color);
        }

        .yoy-error {
          color: var(--error-color);
          font-size: 13px;
        }
      </style>
    `;

    this.style.setProperty("--yoy-current-color", this.config.current_color);
    this.style.setProperty("--yoy-previous-color", this.config.previous_color);

    this.querySelector(".yoy-title").textContent = this.config.title;
    this.querySelector(".current-label").textContent = "This Year";
    this.querySelector(".previous-label").textContent = "Last Year";

    this._chartEl = this.querySelector(".yoy-chart");
  }

  _renderError() {
    if (!this._chartEl) return;
    this._chartEl.innerHTML = `<div class="yoy-error">Could not load statistics for ${this.config.entity}</div>`;
  }

  _render(currentYear, currentYearValues, previousYearValues) {
    if (!this._chartEl) return;

    const decimals = Math.max(0, Math.min(3, Number(this.config.decimals) || 0));
    const unit = this.config.unit;

    const currentTotal = currentYearValues.reduce((a, v) => a + (v || 0), 0);
    const previousTotal = previousYearValues.reduce((a, v) => a + (v || 0), 0);

    this.querySelector(".current-label").textContent =
      `${currentYear}: ${currentTotal.toFixed(decimals)} ${unit}`;
    this.querySelector(".previous-label").textContent =
      `${currentYear - 1}: ${previousTotal.toFixed(decimals)} ${unit}`;

    const maxValue = Math.max(
      1,
      ...currentYearValues.map((v) => v || 0),
      ...previousYearValues.map((v) => v || 0)
    );

    this._chartEl.innerHTML = MONTH_LABELS.map((label, index) => {
      const currentValue = currentYearValues[index];
      const previousValue = previousYearValues[index];

      const currentHeight = currentValue !== null ? Math.max(2, (currentValue / maxValue) * 100) : 0;
      const previousHeight = previousValue !== null ? Math.max(2, (previousValue / maxValue) * 100) : 0;

      const currentTitle = currentValue !== null
        ? `${currentYear} ${label}: ${currentValue.toFixed(decimals)} ${unit}`
        : "";
      const previousTitle = previousValue !== null
        ? `${currentYear - 1} ${label}: ${previousValue.toFixed(decimals)} ${unit}`
        : "";

      return `
        <div class="yoy-month">
          <div class="yoy-bars">
            <div class="yoy-bar previous" style="height:${previousHeight}%" title="${previousTitle}"></div>
            <div class="yoy-bar current" style="height:${currentHeight}%" title="${currentTitle}"></div>
          </div>
          <div class="yoy-month-label">${label}</div>
        </div>
      `;
    }).join("");
  }
}

if (!customElements.get("yoy-monthly-card")) {
  customElements.define("yoy-monthly-card", YoyMonthlyCard);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "yoy-monthly-card",
  name: "Year-over-Year Monthly Card",
  description:
    "Compares this year's monthly totals against the same months last year for a total_increasing energy sensor.",
});
