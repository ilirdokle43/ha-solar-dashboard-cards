/*
 * Solar Self-Consumption Card for Home Assistant
 *
 * Registers:
 *   custom:solar-self-consumption-card
 *
 * Example:
 *   type: custom:solar-self-consumption-card
 *   production_entity: sensor.pv_energy_today
 *   self_consumption_entity: sensor.solar_self_consumption_energy
 *   export_entity: sensor.grid_energy_exported_daily
 *   percent_entity: sensor.solar_self_consumption_percent
 *   title: Solar Self-Consumption
 */

class SolarSelfConsumptionCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
  }

  setConfig(config) {
    for (const key of [
      "production_entity",
      "self_consumption_entity",
      "export_entity",
      "percent_entity",
    ]) {
      if (!config[key]) {
        throw new Error(`You must define ${key}.`);
      }
    }

    this.config = {
      title: "Solar Self-Consumption",
      unit: "kWh",
      decimals: 1,
      high_threshold: 80,
      mid_threshold: 50,
      ...config,
    };

    this._build();
  }

  static getConfigElement() {
    return document.createElement("solar-self-consumption-card-editor");
  }

  static getStubConfig() {
    return {
      production_entity: "",
      self_consumption_entity: "",
      export_entity: "",
      percent_entity: "",
    };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.config) return;
    this._update();
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 12 };
  }

  _build() {
    this.innerHTML = `
      <ha-card>
        <div class="ssc-card">
          <div class="ssc-title-row">
            <ha-icon icon="mdi:solar-power-variant"></ha-icon>
            <div class="ssc-title">${this._escape(this.config.title)}</div>
          </div>

          <div class="ssc-tiles">
            <div class="ssc-tile produced">
              <ha-icon icon="mdi:white-balance-sunny"></ha-icon>
              <div class="ssc-tile-label">Solar Produced</div>
              <div class="ssc-tile-value"><span class="produced-value"></span><span class="ssc-unit">${this._escape(this.config.unit)}</span></div>
            </div>

            <div class="ssc-tile consumed">
              <ha-icon icon="mdi:home-import-outline"></ha-icon>
              <div class="ssc-tile-label">Self Consumed</div>
              <div class="ssc-tile-value"><span class="consumed-value"></span><span class="ssc-unit">${this._escape(this.config.unit)}</span></div>
            </div>

            <div class="ssc-tile exported">
              <ha-icon icon="mdi:transmission-tower-export"></ha-icon>
              <div class="ssc-tile-label">Exported</div>
              <div class="ssc-tile-value"><span class="exported-value"></span><span class="ssc-unit">${this._escape(this.config.unit)}</span></div>
            </div>
          </div>

          <div class="ssc-percent-row">
            <div class="ssc-percent-label">
              <ha-icon icon="mdi:chart-line"></ha-icon>
              <span class="ssc-percent-label-text">Self Consumption</span>
            </div>
            <div class="ssc-percent-value"><span class="percent-value"></span><span class="ssc-percent-sign">%</span></div>
          </div>

          <div class="ssc-progress">
            <div class="ssc-progress-fill"></div>
          </div>
        </div>
      </ha-card>

      <style>
        ha-card {
          height: 100%;
          overflow: hidden;
        }

        .ssc-card {
          box-sizing: border-box;
          height: 100%;
          padding: 14px;
        }

        .ssc-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
          color: var(--primary-text-color);
        }

        .ssc-title-row ha-icon {
          width: 25px;
          height: 25px;
          color: #ff9800;
        }

        .ssc-title {
          font-size: 16px;
          font-weight: 700;
        }

        .ssc-tiles {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .ssc-tile {
          min-width: 0;
          padding: 12px 8px;
          border-radius: 14px;
          text-align: center;
          background: rgba(255, 255, 255, 0.035);
        }

        .ssc-tile ha-icon {
          width: 22px;
          height: 22px;
        }

        .ssc-tile.produced ha-icon {
          color: #ff9800;
        }

        .ssc-tile.consumed ha-icon {
          color: #8bc34a;
        }

        .ssc-tile.exported ha-icon {
          color: #42a5f5;
        }

        .ssc-tile-label {
          margin-top: 5px;
          font-size: 10.5px;
          color: var(--secondary-text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .ssc-tile-value {
          margin-top: 3px;
          font-size: 16px;
          font-weight: 700;
          color: var(--primary-text-color);
          white-space: nowrap;
        }

        .ssc-unit {
          margin-left: 2px;
          font-size: 10px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }

        .ssc-percent-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 14px;
        }

        .ssc-percent-label {
          display: flex;
          align-items: center;
          gap: 15px;
          font-size: 13.5px;
          color: var(--secondary-text-color);
        }

        .ssc-percent-label ha-icon {
          width: 16px;
          height: 16px;
        }

        .ssc-percent-label-text {
          position: relative;
          top: 4px;
        }

        .ssc-percent-value {
          font-size: 26px;
          font-weight: 800;
          line-height: 1;
          transition: color 0.35s ease;
        }

        .ssc-percent-sign {
          margin-left: 1px;
          font-size: 14px;
          font-weight: 700;
        }

        .ssc-percent-value.high {
          color: var(--success-color, #4caf50);
        }

        .ssc-percent-value.mid {
          color: var(--warning-color, #ffb300);
        }

        .ssc-percent-value.low {
          color: var(--error-color, #ef5350);
        }

        .ssc-progress {
          height: 8px;
          margin-top: 8px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.45);
        }

        .ssc-progress-fill {
          height: 100%;
          width: 0%;
          border-radius: inherit;
          transition: width 0.4s ease, background-color 0.35s ease;
        }

        .ssc-progress-fill.high {
          background: var(--success-color, #4caf50);
        }

        .ssc-progress-fill.mid {
          background: var(--warning-color, #ffb300);
        }

        .ssc-progress-fill.low {
          background: var(--error-color, #ef5350);
        }
      </style>
    `;

    this._els = {
      produced: this.querySelector(".produced-value"),
      consumed: this.querySelector(".consumed-value"),
      exported: this.querySelector(".exported-value"),
      percent: this.querySelector(".percent-value"),
      progressFill: this.querySelector(".ssc-progress-fill"),
    };
  }

  _update() {
    if (!this._hass || !this._els) return;

    const decimals = Math.max(0, Math.min(3, Number(this.config.decimals) || 0));

    const production = this._number(this.config.production_entity);
    const consumed = this._number(this.config.self_consumption_entity);
    const exported = this._number(this.config.export_entity);
    const percent = this._number(this.config.percent_entity);

    this._els.produced.textContent = Number.isFinite(production)
      ? production.toFixed(decimals)
      : "—";
    this._els.consumed.textContent = Number.isFinite(consumed)
      ? consumed.toFixed(decimals)
      : "—";
    this._els.exported.textContent = Number.isFinite(exported)
      ? exported.toFixed(decimals)
      : "—";

    const percentClass = this._percentClass(percent);

    this._els.percent.textContent = Number.isFinite(percent)
      ? percent.toFixed(1)
      : "—";
    this._els.percent.className = `percent-value ${percentClass}`;

    const width = Number.isFinite(percent)
      ? Math.max(0, Math.min(100, percent))
      : 0;

    this._els.progressFill.style.width = `${width}%`;
    this._els.progressFill.className = `ssc-progress-fill ${percentClass}`;
  }

  _percentClass(percent) {
    if (!Number.isFinite(percent)) return "";
    if (percent >= this.config.high_threshold) return "high";
    if (percent >= this.config.mid_threshold) return "mid";
    return "low";
  }

  _number(entityId) {
    const value = this._hass.states[entityId]?.state;
    if (value === null || value === undefined || value === "") return NaN;
    const number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }

  _escape(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
  }
}

/*
 * Visual editor: lets you pick entities and options from the Lovelace UI
 * instead of hand-writing YAML. Uses Home Assistant's built-in <ha-form>.
 */
class SolarSelfConsumptionCardEditor extends HTMLElement {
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
      { name: "production_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "self_consumption_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "export_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "percent_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "title", selector: { text: {} } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "unit", selector: { text: {} } },
          { name: "decimals", selector: { number: { min: 0, max: 3, mode: "box" } } },
          { name: "high_threshold", selector: { number: { min: 0, max: 100, mode: "box" } } },
          { name: "mid_threshold", selector: { number: { min: 0, max: 100, mode: "box" } } },
        ],
      },
    ];
  }

  _computeLabel(schema) {
    const labels = {
      production_entity: "Production Entity",
      self_consumption_entity: "Self Consumption Entity",
      export_entity: "Export Entity",
      percent_entity: "Self Consumption % Entity",
      title: "Title",
      unit: "Unit",
      decimals: "Decimals",
      high_threshold: "Green Threshold (%)",
      mid_threshold: "Yellow Threshold (%)",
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

if (!customElements.get("solar-self-consumption-card-editor")) {
  customElements.define(
    "solar-self-consumption-card-editor",
    SolarSelfConsumptionCardEditor
  );
}

if (!customElements.get("solar-self-consumption-card")) {
  customElements.define(
    "solar-self-consumption-card",
    SolarSelfConsumptionCard
  );
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "solar-self-consumption-card",
  name: "Solar Self-Consumption Card",
  description:
    "Shows solar production, self-consumed and exported energy, plus a color-coded self-consumption percentage bar.",
});
