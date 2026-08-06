/*
 * Solar Records Card for Home Assistant
 *
 * Combines Best Solar Day and Best Solar Billing Month in one card.
 *
 * Card:
 *   custom:solar-records-card
 *
 * Example:
 *   type: custom:solar-records-card
 *   entity: sensor.pv_energy_lifetime
 *   today_entity: sensor.pv_energy_today
 *   cycle_day: 25
 */

class SolarRecordsCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._loading = false;
    this._error = null;
    this._bestDay = null;
    this._bestMonth = null;
    this._currentCycle = null;
    this._todayProduction = NaN;
    this._lastKey = "";
  }

  setConfig(config) {
    if (!config.entity) {
      throw new Error("You must define entity.");
    }

    this.config = {
      title: "Solar Records",
      icon: "mdi:trophy-award",
      entity: config.entity,
      today_entity: config.today_entity || "sensor.pv_energy_today",
      unit: config.unit || "kWh",
      decimals: Number.isFinite(Number(config.decimals))
        ? Math.max(0, Number(config.decimals))
        : 1,
      cycle_day: Number.isFinite(Number(config.cycle_day))
        ? Math.min(28, Math.max(1, Math.trunc(Number(config.cycle_day))))
        : 25,
      history_start:
        config.history_start || "2010-01-01T00:00:00",
      ...config,
    };

    this._build();
  }

  static getConfigElement() {
    return document.createElement("solar-records-card-editor");
  }

  static getStubConfig() {
    return { entity: "", today_entity: "" };
  }

  set hass(hass) {
    this._hass = hass;

    if (!this.config) {
      return;
    }

    if (this._lastKey) {
      return;
    }

    /*
     * Load Recorder statistics only once when the dashboard page opens.
     * The card will refresh again only after reopening or reloading
     * the dashboard.
     */
    this._lastKey = "loaded";
    this._load();
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
    };
  }

  _build() {
    this.innerHTML = `
      <ha-card>
        <div class="records-card">
          <div class="records-content">
            Loading solar history…
          </div>
        </div>
      </ha-card>

      <style>
        ha-card {
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .records-card {
          box-sizing: border-box;
          width: 100%;
          min-height: 250px;
          height: 100%;
          padding: 16px;
        }

        .records-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          font-size: 16px;
          font-weight: 700;
          color: var(--primary-text-color);
        }

        .records-header ha-icon {
          width: 25px;
          height: 25px;
          color: #8bc34a;
        }

        .records-content {
          min-height: 188px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          text-align: center;
        }

        .records-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .record-panel {
          min-width: 0;
          padding: 14px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.035);
        }

        .record-panel-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-bottom: 12px;
          font-size: 13px;
          font-weight: 700;
          color: var(--primary-text-color);
        }

        .record-panel-header ha-icon {
          width: 21px;
          height: 21px;
          color: var(--warning-color, #ffd35a);
        }

        .record-panel.day .record-panel-header ha-icon {
          color: var(--record-day-color, #ff9800);
        }

        .record-panel.month .record-panel-header ha-icon {
          color: var(--record-month-color, #42a5f5);
        }

        .record-main-value {
          line-height: 1.1;
          color: var(--primary-text-color);
          white-space: nowrap;
        }

        .record-main-number {
          font-size: 28px;
          font-weight: 700;
        }

        .record-main-unit {
          margin-left: 4px;
          font-size: 13px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }

        .record-date {
          min-height: 36px;
          margin-top: 7px;
          font-size: 12px;
          line-height: 1.45;
          color: var(--secondary-text-color);
        }

        .record-current {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--divider-color);
        }

        .record-current-label {
          font-size: 11px;
          color: var(--secondary-text-color);
        }

        .record-current-value {
          margin-top: 4px;
          color: var(--primary-text-color);
          white-space: nowrap;
        }

        .record-current-number {
          font-size: 20px;
          font-weight: 700;
        }

        .record-current-unit {
          margin-left: 3px;
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }

        .record-progress {
          height: 7px;
          margin-top: 9px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.45);
        }

        .record-progress-fill {
          height: 100%;
          border-radius: inherit;
          background: var(--warning-color, #ffd35a);
          transition: width 0.3s ease;
        }

        .record-panel.day .record-progress-fill {
          background: var(--record-day-color, #ff9800);
        }

        .record-panel.month .record-progress-fill {
          background: var(--record-month-color, #42a5f5);
        }

        .record-progress-text {
          margin-top: 6px;
          font-size: 11px;
          color: var(--secondary-text-color);
        }

        .records-error {
          color: var(--error-color);
        }

        @media (max-width: 650px) {
          .records-card {
            min-height: 450px;
            padding: 14px;
          }

          .records-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .record-main-number {
            font-size: 25px;
          }
        }
      </style>
    `;
  }

  async _load() {
    if (!this._hass || this._loading) {
      return;
    }

    this._loading = true;
    this._error = null;
    this._render();

    try {
      const start = new Date(this.config.history_start);
      const end = new Date();

      if (Number.isNaN(start.getTime())) {
        throw new Error("Invalid history_start date.");
      }

      const response = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        statistic_ids: [this.config.entity],
        period: "day",
        types: ["sum", "state"],
      });

      const statistics = Array.isArray(response?.[this.config.entity])
        ? response[this.config.entity]
        : [];

      const rows = this._prepareRows(statistics);

      this._todayProduction = this._number(
        this._hass.states[this.config.today_entity]?.state
      );

      this._bestDay = this._findBestDay(rows);

      const monthResult = this._calculateBillingMonths(rows);
      this._bestMonth = monthResult.best;
      this._currentCycle = monthResult.current;
    } catch (error) {
      console.error("Solar Records Card:", error);

      this._bestDay = null;
      this._bestMonth = null;
      this._currentCycle = null;
      this._error =
        error?.message || "Could not load Recorder statistics.";
    } finally {
      this._loading = false;
      this._render();
    }
  }

  _prepareRows(statistics) {
    return statistics
      .map((item) => ({
        time: new Date(item.start || item.end).getTime(),
        sum: this._number(item.sum),
        state: this._number(item.state),
      }))
      .filter((item) => Number.isFinite(item.time))
      .sort((a, b) => a.time - b.time);
  }

  _dailyProduction(previous, current) {
    if (
      Number.isFinite(previous.sum) &&
      Number.isFinite(current.sum)
    ) {
      return current.sum - previous.sum;
    }

    if (
      Number.isFinite(previous.state) &&
      Number.isFinite(current.state)
    ) {
      return current.state >= previous.state
        ? current.state - previous.state
        : current.state;
    }

    return NaN;
  }

  _findBestDay(rows) {
    if (rows.length < 2) {
      return null;
    }

    let best = null;

    for (let index = 1; index < rows.length; index += 1) {
      const previous = rows[index - 1];
      const current = rows[index];
      const production = this._dailyProduction(previous, current);

      if (!Number.isFinite(production) || production < 0) {
        continue;
      }

      if (!best || production > best.value) {
        best = {
          value: production,
          date: new Date(previous.time),
        };
      }
    }

    if (
      Number.isFinite(this._todayProduction) &&
      this._todayProduction >= 0 &&
      (!best || this._todayProduction > best.value)
    ) {
      best = {
        value: this._todayProduction,
        date: new Date(),
      };
    }

    return best;
  }

  _calculateBillingMonths(rows) {
    if (rows.length < 2) {
      return {
        best: null,
        current: null,
      };
    }

    const cycles = new Map();

    const addProduction = (date, value) => {
      if (!Number.isFinite(value) || value < 0) {
        return;
      }

      const start = this._cycleStartForDate(date);
      const key = this._dateKey(start);

      if (!cycles.has(key)) {
        cycles.set(key, {
          start,
          end: this._nextCycleStart(start),
          value: 0,
        });
      }

      cycles.get(key).value += value;
    };

    for (let index = 1; index < rows.length; index += 1) {
      const previous = rows[index - 1];
      const current = rows[index];
      const production = this._dailyProduction(previous, current);

      addProduction(new Date(previous.time), production);
    }

    /*
     * Add today's dedicated daily sensor to the active billing cycle.
     * This avoids relying on a lifetime-state subtraction for today.
     */
    if (
      Number.isFinite(this._todayProduction) &&
      this._todayProduction >= 0
    ) {
      addProduction(new Date(), this._todayProduction);
    }

    const currentStart = this._cycleStartForDate(new Date());
    const currentKey = this._dateKey(currentStart);

    const current = cycles.get(currentKey) || {
      start: currentStart,
      end: this._nextCycleStart(currentStart),
      value: 0,
    };

    let best = null;

    for (const cycle of cycles.values()) {
      if (!best || cycle.value > best.value) {
        best = cycle;
      }
    }

    return {
      best,
      current,
    };
  }

  _cycleStartForDate(date) {
    const day = this.config.cycle_day;
    const year = date.getFullYear();
    const month = date.getMonth();

    if (date.getDate() >= day) {
      return new Date(year, month, day, 0, 0, 0, 0);
    }

    return new Date(year, month - 1, day, 0, 0, 0, 0);
  }

  _nextCycleStart(start) {
    return new Date(
      start.getFullYear(),
      start.getMonth() + 1,
      start.getDate(),
      0,
      0,
      0,
      0
    );
  }

  _render() {
    const content = this.querySelector(".records-content");

    if (!content) {
      return;
    }

    if (this._loading) {
      content.textContent = "Loading solar history…";
      return;
    }

    if (this._error) {
      content.innerHTML = `
        <div class="records-error">
          ${this._escape(this._error)}
        </div>
      `;
      return;
    }

    if (
      !this._bestDay ||
      !this._bestMonth ||
      !this._currentCycle
    ) {
      content.textContent =
        "No usable long-term statistics were found.";
      return;
    }

    const dayProgress = this._percentage(
      this._todayProduction,
      this._bestDay.value
    );

    const monthProgress = this._percentage(
      this._currentCycle.value,
      this._bestMonth.value
    );

    const dayIsRecord =
      Number.isFinite(this._todayProduction) &&
      this._todayProduction >= this._bestDay.value;

    const monthIsRecord =
      this._dateKey(this._currentCycle.start) ===
      this._dateKey(this._bestMonth.start);

    content.innerHTML = `
      <div class="records-grid">
        ${this._renderDayPanel(dayProgress, dayIsRecord)}
        ${this._renderMonthPanel(monthProgress, monthIsRecord)}
      </div>
    `;
  }

  _renderDayPanel(progress, isRecord) {
    const bestValue = this._formatNumber(this._bestDay.value);
    const todayValue = this._formatNumber(
      Number.isFinite(this._todayProduction)
        ? this._todayProduction
        : 0
    );

    const date = this._bestDay.date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const label = isRecord
      ? "New record"
      : `${Math.round(progress)}% of record`;

    return `
      <section class="record-panel day">
        <div class="record-panel-header">
          <ha-icon icon="mdi:trophy"></ha-icon>
          <span>Best Solar Day</span>
        </div>

        <div class="record-main-value">
          <span class="record-main-number">${bestValue}</span>
          <span class="record-main-unit">${this._escape(this.config.unit)}</span>
        </div>

        <div class="record-date">${this._escape(date)}</div>

        <div class="record-current">
          <div class="record-current-label">Today's production</div>

          <div class="record-current-value">
            <span class="record-current-number">${todayValue}</span>
            <span class="record-current-unit">${this._escape(this.config.unit)}</span>
          </div>

          ${this._renderProgress(progress, label)}
        </div>
      </section>
    `;
  }

  _renderMonthPanel(progress, isRecord) {
    const bestValue = this._formatNumber(this._bestMonth.value);
    const currentValue = this._formatNumber(this._currentCycle.value);

    const label = isRecord
      ? "Current billing month is the record"
      : `${Math.round(progress)}% of record`;

    return `
      <section class="record-panel month">
        <div class="record-panel-header">
          <ha-icon icon="mdi:calendar-star"></ha-icon>
          <span>Best Solar Month</span>
        </div>

        <div class="record-main-value">
          <span class="record-main-number">${bestValue}</span>
          <span class="record-main-unit">${this._escape(this.config.unit)}</span>
        </div>

        <div class="record-date">
          ${this._escape(this._formatCycle(this._bestMonth))}
        </div>

        <div class="record-current">
          <div class="record-current-label">Current billing month</div>

          <div class="record-current-value">
            <span class="record-current-number">${currentValue}</span>
            <span class="record-current-unit">${this._escape(this.config.unit)}</span>
          </div>

          ${this._renderProgress(progress, label)}
        </div>
      </section>
    `;
  }

  _renderProgress(progress, label) {
    const width = Math.max(0, Math.min(100, progress));

    return `
      <div class="record-progress">
        <div
          class="record-progress-fill"
          style="width:${width.toFixed(1)}%;"
        ></div>
      </div>

      <div class="record-progress-text">
        ${this._escape(label)}
      </div>
    `;
  }

  _percentage(value, record) {
    if (
      !Number.isFinite(value) ||
      !Number.isFinite(record) ||
      record <= 0
    ) {
      return 0;
    }

    return Math.max(0, (value / record) * 100);
  }

  _formatNumber(value) {
    return Number(value).toLocaleString(undefined, {
      minimumFractionDigits: this.config.decimals,
      maximumFractionDigits: this.config.decimals,
    });
  }

  _formatCycle(cycle) {
    const endInclusive = new Date(cycle.end);
    endInclusive.setDate(endInclusive.getDate() - 1);

    const sameYear =
      cycle.start.getFullYear() === endInclusive.getFullYear();

    const startText = cycle.start.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: sameYear ? undefined : "numeric",
    });

    const endText = endInclusive.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    return `${startText} – ${endText}`;
  }

  _dateKey(date) {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  _number(value) {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return NaN;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }

  _escape(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
}

/*
 * Visual editor: lets you pick entities and options from the Lovelace UI
 * instead of hand-writing YAML. Uses Home Assistant's built-in <ha-form>.
 */
class SolarRecordsCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._updateForm();
  }

  set hass(hass) {
    this._hass = hass;
    this._updateForm();
  }

  connectedCallback() {
    this._updateForm();
  }

  _schema() {
    return [
      { name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "today_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "title", selector: { text: {} } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "icon", selector: { icon: {} } },
          { name: "cycle_day", selector: { number: { min: 1, max: 28, mode: "box" } } },
          { name: "unit", selector: { text: {} } },
          { name: "decimals", selector: { number: { min: 0, max: 3, mode: "box" } } },
        ],
      },
    ];
  }

  _computeLabel(schema) {
    const labels = {
      entity: "Lifetime Production Entity",
      today_entity: "Today's Production Entity",
      title: "Title",
      icon: "Icon",
      cycle_day: "Billing Reset Day (1-28)",
      unit: "Unit",
      decimals: "Decimals",
    };
    return labels[schema.name] || schema.name;
  }

  _updateForm() {
    if (!this._hass || !this._config) return;

    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (schema) => this._computeLabel(schema);
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._config = ev.detail.value;
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: this._config },
            bubbles: true,
            composed: true,
          })
        );
      });
      this.appendChild(this._form);
    }

    this._form.hass = this._hass;
    this._form.data = this._config;
    this._form.schema = this._schema();
  }
}

if (!customElements.get("solar-records-card-editor")) {
  customElements.define("solar-records-card-editor", SolarRecordsCardEditor);
}

if (!customElements.get("solar-records-card")) {
  customElements.define(
    "solar-records-card",
    SolarRecordsCard
  );
}

window.customCards = window.customCards || [];

window.customCards.push({
  type: "solar-records-card",
  name: "Solar Records Card",
  description:
    "Combines best solar day and best billing month in one card.",
});