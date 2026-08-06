/*
 * Billing Progress Card for Home Assistant
 *
 * Registers:
 *   custom:billing-progress-card
 *
 * Example:
 *   type: custom:billing-progress-card
 *   import_entity: sensor.grid_energy_imported_monthly
 *   export_entity: sensor.grid_energy_exported_monthly
 *   reset_day: 25
 */

class BillingProgressCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
  }

  setConfig(config) {
    if (!config.import_entity) {
      throw new Error("You must define import_entity.");
    }

    if (!config.export_entity) {
      throw new Error("You must define export_entity.");
    }

    this.config = {
      title: "Billing Progress",
      icon: "mdi:calendar-clock",
      reset_day: 25,
      unit: "kWh",
      decimals: 1,
      ...config,
    };

    this._build();
  }

  static getConfigElement() {
    return document.createElement("billing-progress-card-editor");
  }

  static getStubConfig() {
    return { import_entity: "", export_entity: "" };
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

  _billingPeriod() {
    const now = new Date();
    const resetDay = Math.min(28, Math.max(1, Number(this.config.reset_day) || 25));

    let start;
    let end;

    if (now.getDate() >= resetDay) {
      start = new Date(now.getFullYear(), now.getMonth(), resetDay, 2, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth() + 1, resetDay, 2, 0, 0);
    } else {
      start = new Date(now.getFullYear(), now.getMonth() - 1, resetDay, 2, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), resetDay, 2, 0, 0);
    }

    return { now, start, end };
  }

  _formatDate(date) {
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  }

  _build() {
    this.innerHTML = `
      <ha-card>
        <div class="billing-card">
          <div class="billing-title-row">
            <ha-icon icon="${this.config.icon}"></ha-icon>
            <div class="billing-title">${this.config.title}</div>
          </div>

          <div class="billing-period">
            <span class="period-start"></span>
            <span class="period-end"></span>
          </div>

          <div class="progress-track">
            <div class="progress-fill"></div>
          </div>

          <div class="billing-details">
            <span class="progress-label"></span>
            <span class="days-left"></span>
          </div>

          <div class="energy-summary">
            <span>Import: <strong class="import-value"></strong></span>
            <span>Export: <strong class="export-value"></strong></span>
            <span class="net-value">Net: <strong class="net-inner"></strong></span>
          </div>
        </div>
      </ha-card>

      <style>
        ha-card {
          height: 100%;
          overflow: hidden;
        }

        .billing-card {
          box-sizing: border-box;
          height: 100%;
          padding: 14px;
        }

        .billing-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
          color: var(--primary-text-color);
        }

        .billing-title-row ha-icon {
          width: 27px;
          height: 27px;
          color: var(--primary-color);
        }

        .billing-title {
          font-size: 16px;
          font-weight: 700;
        }

        .billing-period {
          display: flex;
          justify-content: space-between;
          width: 100%;
          font-size: 12px;
          opacity: 0.65;
          color: var(--primary-text-color);
          margin-bottom: 6px;
        }

        .progress-track {
          width: 100%;
          height: 12px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.22);
        }

        .progress-fill {
          height: 100%;
          width: 0%;
          border-radius: 999px;
          background: var(--primary-color);
          transition: width 0.5s ease;
        }

        .billing-details {
          display: flex;
          justify-content: space-between;
          width: 100%;
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          margin-top: 8px;
        }

        .energy-summary {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          width: 100%;
          padding-top: 5px;
          margin-top: 8px;
          font-size: 12px;
          color: var(--primary-text-color);
          border-top: 1px solid rgba(127, 127, 127, 0.2);
        }

        .net-value.positive strong {
          color: var(--success-color);
        }

        .net-value.negative strong {
          color: var(--error-color);
        }
      </style>
    `;

    this._els = {
      periodStart: this.querySelector(".period-start"),
      periodEnd: this.querySelector(".period-end"),
      progressFill: this.querySelector(".progress-fill"),
      progressLabel: this.querySelector(".progress-label"),
      daysLeft: this.querySelector(".days-left"),
      importValue: this.querySelector(".import-value"),
      exportValue: this.querySelector(".export-value"),
      netValue: this.querySelector(".net-value"),
      netInner: this.querySelector(".net-inner"),
    };
  }

  _update() {
    if (!this._hass || !this._els) return;

    const { now, start, end } = this._billingPeriod();
    const total = end - start;
    const elapsed = now - start;
    const progress = Math.min(100, Math.max(0, (elapsed / total) * 100));
    const daysLeft = Math.max(0, Math.ceil((end - now) / 86400000));

    this._els.periodStart.textContent = this._formatDate(start);
    this._els.periodEnd.textContent = this._formatDate(end);
    this._els.progressFill.style.width = `${progress.toFixed(1)}%`;
    this._els.progressLabel.textContent = `${progress.toFixed(0)}% complete`;
    this._els.daysLeft.textContent = `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;

    const decimals = Math.max(0, Math.min(3, Number(this.config.decimals) || 0));
    const unit = this.config.unit;

    const imported = Number(this._hass.states[this.config.import_entity]?.state);
    const exported = Number(this._hass.states[this.config.export_entity]?.state);

    if (!Number.isFinite(imported) || !Number.isFinite(exported)) {
      this._els.importValue.textContent = "—";
      this._els.exportValue.textContent = "—";
      this._els.netInner.textContent = "—";
      this._els.netValue.classList.remove("positive", "negative");
      return;
    }

    const difference = exported - imported;
    const sign = difference > 0 ? "+" : "";

    this._els.importValue.textContent = `${imported.toFixed(decimals)} ${unit}`;
    this._els.exportValue.textContent = `${exported.toFixed(decimals)} ${unit}`;
    this._els.netInner.textContent = `${sign}${difference.toFixed(decimals)} ${unit}`;

    this._els.netValue.classList.toggle("positive", difference >= 0);
    this._els.netValue.classList.toggle("negative", difference < 0);
  }
}

/*
 * Visual editor: lets you pick entities and options from the Lovelace UI
 * instead of hand-writing YAML. Uses Home Assistant's built-in <ha-form>.
 */
class BillingProgressCardEditor extends HTMLElement {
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
      { name: "import_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "export_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "title", selector: { text: {} } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "icon", selector: { icon: {} } },
          { name: "reset_day", selector: { number: { min: 1, max: 28, mode: "box" } } },
          { name: "unit", selector: { text: {} } },
          { name: "decimals", selector: { number: { min: 0, max: 3, mode: "box" } } },
        ],
      },
    ];
  }

  _computeLabel(schema) {
    const labels = {
      import_entity: "Import Entity",
      export_entity: "Export Entity",
      title: "Title",
      icon: "Icon",
      reset_day: "Billing Reset Day (1-28)",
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

if (!customElements.get("billing-progress-card-editor")) {
  customElements.define("billing-progress-card-editor", BillingProgressCardEditor);
}

if (!customElements.get("billing-progress-card")) {
  customElements.define("billing-progress-card", BillingProgressCard);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "billing-progress-card",
  name: "Billing Progress Card",
  description:
    "Displays monthly billing-cycle progress with import/export/net energy summary.",
});
