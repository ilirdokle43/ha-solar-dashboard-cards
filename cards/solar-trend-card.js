/*
 * Solar Trend Card for Home Assistant
 *
 * Compares today's cumulative PV production with the best solar day
 * at the same time of day and draws both cumulative curves.
 *
 * Card:
 *   custom:solar-trend-card
 *
 * Example:
 *   type: custom:solar-trend-card
 *   lifetime_entity: sensor.pv_energy_lifetime
 *   today_entity: sensor.pv_energy_today
 *   refresh_minutes: 15
 */

class SolarTrendCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._loading = false;
    this._loadedOnce = false;
    this._timer = null;
    this._result = null;
    this._error = null;
  }

  setConfig(config) {
    if (!config.lifetime_entity) {
      throw new Error("You must define lifetime_entity.");
    }

    if (!config.today_entity) {
      throw new Error("You must define today_entity.");
    }

    this.config = {
      title: "Solar Trend",
      icon: "mdi:chart-timeline-variant-shimmer",
      lifetime_entity: config.lifetime_entity,
      today_entity: config.today_entity,
      sun_entity: config.sun_entity || "sun.sun",
      refresh_minutes: Math.max(5, Number(config.refresh_minutes ?? 15)),
      history_start: config.history_start || "2020-01-01T00:00:00",
      close_tolerance_percent: Math.max(
        0,
        Number(config.close_tolerance_percent ?? 3)
      ),
      ...config,
    };

    this._loadedOnce = false;
    this._build();
    this._restartTimer();
  }

  static getConfigElement() {
    return document.createElement("solar-trend-card-editor");
  }

  static getStubConfig() {
    return { lifetime_entity: "", today_entity: "" };
  }

  set hass(hass) {
    this._hass = hass;

    if (!this.config || this._loadedOnce) {
      return;
    }

    this._loadedOnce = true;
    this._load();
  }

  connectedCallback() {
    this._restartTimer();
  }

  disconnectedCallback() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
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

  _restartTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }

    if (!this.config) {
      return;
    }

    this._timer = setInterval(() => {
      if (this.isConnected && this._hass) {
        this._load();
      }
    }, this.config.refresh_minutes * 60_000);
  }

  _build() {
    this.innerHTML = `
      <ha-card>
        <div class="solar-trend-card">
          <div class="trend-header">
            <div class="trend-title">
              <ha-icon icon="${this.config.icon}"></ha-icon>
              <span>${this._escape(this.config.title)}</span>
            </div>

            <div class="trend-header-pace">--</div>
          </div>

          <div class="trend-content">Loading…</div>
        </div>
      </ha-card>

      <style>
        ha-card {
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .solar-trend-card {
          box-sizing: border-box;
          width: 100%;
          min-height: 255px;
          height: 100%;
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
        }

        .trend-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }

        .trend-title {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 0;
          color: var(--primary-text-color);
          font-size: 16px;
          font-weight: 700;
        }

        .trend-title ha-icon {
          width: 24px;
          height: 24px;
          color: #8bc34a;
        }

        .trend-header-pace {
          flex: 0 0 auto;
          font-size: 14px;
          font-weight: 700;
          color: var(--secondary-text-color);
        }

        .trend-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          text-align: center;
        }

        .trend-body {
          width: 100%;
        }

        .trend-values {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .trend-value-box {
          min-width: 0;
          padding: 12px 10px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.035);
        }

        .trend-value-label {
          margin-bottom: 5px;
          font-size: 11px;
          color: var(--secondary-text-color);
        }

        .trend-value {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 22px;
          line-height: 1.1;
          font-weight: 700;
          color: var(--primary-text-color);
        }

        .trend-value-unit {
          margin-left: 2px;
          font-size: 11px;
          font-weight: 700;
          color: var(--secondary-text-color);
        }

        .trend-value.ahead {
          color: var(--success-color, #25a864);
        }

        .trend-value.behind {
          color: var(--error-color, #ef6685);
        }

        .trend-value.close {
          color: var(--warning-color, #ffd35a);
        }

        .curve-wrap {
          position: relative;
          margin-top: 13px;
          padding: 9px 10px 8px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.025);
        }

        .curve-legend {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          margin-bottom: 5px;
          font-size: 10px;
          color: var(--secondary-text-color);
        }

        .curve-legend-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .curve-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .curve-dot.today {
          background: var(--success-color, #25a864);
        }

        .curve-dot.best {
          background: var(--secondary-text-color);
        }
        .trend-curve {
          display: block;
          width: 100%;
          height: 86px;
          overflow: visible;
        }

        .curve-grid {
          stroke: rgba(255, 255, 255, 0.07);
          stroke-width: 1;
          vector-effect: non-scaling-stroke;
        }

        .curve-best {
          fill: none;
          stroke: var(--secondary-text-color);
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
          opacity: 0.65;
          vector-effect: non-scaling-stroke;
        }

        .curve-today {
          fill: none;
          stroke: var(--success-color, #25a864);
          stroke-width: 3;
          stroke-linecap: round;
          stroke-linejoin: round;
          vector-effect: non-scaling-stroke;
        }
        .curve-sun-marker {
          stroke: rgba(255, 211, 90, 0.45);
          stroke-width: 1;
          stroke-dasharray: 4 5;
          vector-effect: non-scaling-stroke;
        }

        .curve-sun-label {
          fill: var(--secondary-text-color);
          font-size: 19px;
          font-weight: 600;
        }

        .curve-hover-line {
          display: none;
          stroke: rgba(255, 255, 255, 0.4);
          stroke-width: 1;
          stroke-dasharray: 3 4;
          pointer-events: none;
          vector-effect: non-scaling-stroke;
        }

        .curve-now {
          fill: var(--success-color, #25a864);
          transform-box: fill-box;
          transform-origin: center;
          animation: curve-dot-pulse 1.6s ease-in-out infinite;
        }

        @keyframes curve-dot-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }

          50% {
            transform: scale(1.65);
            opacity: 0.55;
          }
        }

        .curve-hit-area {
          fill: transparent;
          cursor: crosshair;
        }

        .curve-tooltip {
          position: absolute;
          z-index: 3;
          display: none;
          min-width: 138px;
          padding: 8px 10px;
          border-radius: 9px;
          background: rgba(20, 21, 27, 0.96);
          box-shadow: 0 5px 18px rgba(0, 0, 0, 0.35);
          color: var(--primary-text-color);
          font-size: 11px;
          line-height: 1.5;
          text-align: left;
          pointer-events: none;
          transform: translate(-50%, calc(-100% - 8px));
        }

        .curve-tooltip-time {
          margin-bottom: 3px;
          font-weight: 700;
        }

        .curve-tooltip-today {
          color: var(--warning-color, #ffd35a);
        }

        .curve-tooltip-best {
          color: var(--secondary-text-color);
        }

        .curve-tooltip-diff.ahead {
          color: var(--success-color, #25a864);
        }

        .curve-tooltip-diff.behind {
          color: var(--error-color, #ef6685);
        }

        .trend-bottom {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          gap: 16px;
          margin-top: 12px;
        }

        .trend-progress-wrap {
          min-width: 0;
        }

        .trend-progress {
          height: 7px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.45);
        }

        .trend-progress-fill {
          height: 100%;
          min-width: 2px;
          border-radius: inherit;
          background: var(--warning-color, #ffd35a);
          transition: width 0.35s ease, background-color 0.35s ease;
        }

        .trend-progress-fill.on-pace {
          background: var(--success-color, #25a864);
        }

        .trend-progress-fill.off-pace {
          background: var(--error-color, #ef6685);
        }

        .trend-record {
          margin-top: 7px;
          font-size: 11px;
          color: var(--secondary-text-color);
          text-align: left;
        }

        .trend-target {
          min-width: 170px;
          padding-left: 16px;
          border-left: 1px solid rgba(255, 255, 255, 0.09);
          text-align: right;
        }

        .trend-target-label {
          font-size: 11px;
          color: var(--secondary-text-color);
        }

        .trend-target-value {
          margin-top: 3px;
          font-size: 20px;
          line-height: 1.15;
          font-weight: 700;
          color: var(--primary-text-color);
        }

        .trend-target-value.beaten {
          color: var(--success-color, #25a864);
        }

        .trend-error {
          color: var(--error-color);
          line-height: 1.45;
        }

        @media (max-width: 750px) {
          .solar-trend-card {
            padding: 14px;
          }

          .trend-values {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .trend-bottom {
            grid-template-columns: 1fr;
          }

          .trend-target {
            min-width: 0;
            padding: 11px 0 0;
            border-left: 0;
            border-top: 1px solid rgba(255, 255, 255, 0.09);
            text-align: left;
          }

          .trend-curve {
            height: 78px;
          }
        }

        @media (min-width: 751px) {
          .trend-title {
            font-size: 15px;
          }

          .trend-header-pace {
            font-size: 13px;
          }

          .trend-value-label {
            font-size: 10px;
          }

          .trend-value {
            font-size: 19px;
          }

          .trend-value-unit {
            font-size: 10px;
          }

          .curve-legend {
            font-size: 9px;
          }

          .curve-tooltip {
            font-size: 10px;
          }

          .trend-record {
            font-size: 10px;
          }

          .trend-target-label {
            font-size: 10px;
          }

          .trend-target-value {
            font-size: 18px;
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
      const bestDay = await this._findBestDay();

      if (!bestDay) {
        throw new Error("No daily production statistics were found.");
      }

      const now = new Date();
      const todayStart = this._startOfDay(now);
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);

      const bestStart = this._startOfDay(bestDay.date);
      const bestEnd = new Date(bestStart);
      bestEnd.setDate(bestEnd.getDate() + 1);

      const [todayHours, bestHours] = await Promise.all([
        this._fetchHourlyChanges(todayStart, tomorrowStart),
        this._fetchHourlyChanges(bestStart, bestEnd),
      ]);

      const todayValue = this._number(
        this._hass.states[this.config.today_entity]?.state
      );

      const bestPace = this._cumulativeAtCurrentTime(bestHours, now);
      const bestTotal = Number.isFinite(bestDay.value)
        ? bestDay.value
        : this._sumChanges(bestHours);

      const difference =
        Number.isFinite(todayValue) && Number.isFinite(bestPace)
          ? todayValue - bestPace
          : NaN;

      const pacePercent =
        Number.isFinite(todayValue) &&
        Number.isFinite(bestPace) &&
        bestPace > 0
          ? (todayValue / bestPace) * 100
          : NaN;

      const projected =
        Number.isFinite(todayValue) &&
        Number.isFinite(bestPace) &&
        bestPace > 0 &&
        Number.isFinite(bestTotal)
          ? (todayValue / bestPace) * bestTotal
          : NaN;

      const neededToBeat =
        Number.isFinite(todayValue) && Number.isFinite(bestTotal)
          ? Math.max(0, bestTotal - todayValue + 0.1)
          : NaN;

      const sunWindow = this._todaySunWindow(now);

      this._result = {
        todayValue,
        bestPace,
        difference,
        pacePercent,
        projected,
        bestTotal,
        bestDate: bestDay.date,
        neededToBeat,
        recordBeaten:
          Number.isFinite(todayValue) &&
          Number.isFinite(bestTotal) &&
          todayValue > bestTotal,
        todaySeries: this._buildTodaySeries(todayHours, now, todayValue),
        bestSeries: this._buildFullSeries(bestHours),
        sunriseHour: sunWindow.sunriseHour,
        sunsetHour: sunWindow.sunsetHour,
      };
    } catch (error) {
      console.error("Solar Trend Card:", error);
      this._result = null;
      this._error =
        error?.message || "Could not calculate solar trend.";
    } finally {
      this._loading = false;
      this._render();
    }
  }

  async _findBestDay() {
    const response = await this._hass.callWS({
      type: "recorder/statistics_during_period",
      start_time: new Date(this.config.history_start).toISOString(),
      end_time: new Date().toISOString(),
      statistic_ids: [this.config.lifetime_entity],
      period: "day",
      types: ["change"],
    });

    const rows =
      response?.[this.config.lifetime_entity] ??
      response?.statistics?.[this.config.lifetime_entity] ??
      [];

    const todayKey = this._dateKey(new Date());
    let best = null;

    for (const row of rows) {
      const value = this._number(row.change ?? row.sum ?? row.state);
      const date = this._parseTime(row.start ?? row.end ?? row.start_ts);

      if (
        !date ||
        !Number.isFinite(value) ||
        value < 0 ||
        this._dateKey(date) === todayKey
      ) {
        continue;
      }

      if (!best || value > best.value) {
        best = { value, date };
      }
    }

    return best;
  }

  async _fetchHourlyChanges(start, end) {
    const response = await this._hass.callWS({
      type: "recorder/statistics_during_period",
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      statistic_ids: [this.config.lifetime_entity],
      period: "hour",
      types: ["change"],
    });

    const rows =
      response?.[this.config.lifetime_entity] ??
      response?.statistics?.[this.config.lifetime_entity] ??
      [];

    return rows
      .map((row) => ({
        start: this._parseTime(row.start ?? row.start_ts ?? row.end),
        change: this._number(row.change ?? row.sum ?? row.state),
      }))
      .filter(
        (row) =>
          row.start &&
          Number.isFinite(row.change) &&
          row.change >= 0
      )
      .sort((a, b) => a.start - b.start);
  }

  _buildFullSeries(rows) {
    const byHour = new Map(
      rows.map((row) => [row.start.getHours(), row.change])
    );

    const series = [{ hour: 0, value: 0 }];
    let total = 0;

    for (let hour = 0; hour < 24; hour += 1) {
      total += byHour.get(hour) ?? 0;
      series.push({ hour: hour + 1, value: total });
    }

    return series;
  }

  _buildTodaySeries(rows, now, todayValue) {
    const currentDecimalHour =
      now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;

    const completedSeries = this._buildFullSeries(rows).filter(
      (point) => point.hour <= Math.floor(currentDecimalHour)
    );

    if (
      Number.isFinite(todayValue) &&
      currentDecimalHour > 0
    ) {
      completedSeries.push({
        hour: currentDecimalHour,
        value: todayValue,
      });
    }

    return completedSeries;
  }

  _cumulativeAtCurrentTime(rows, now) {
    const hour = now.getHours();
    const fraction =
      (now.getMinutes() * 60 + now.getSeconds()) / 3600;

    let total = 0;

    for (const row of rows) {
      const rowHour = row.start.getHours();

      if (rowHour < hour) {
        total += row.change;
      } else if (rowHour === hour) {
        total += row.change * fraction;
      }
    }

    return total;
  }

  _sumChanges(rows) {
    return rows.reduce((sum, row) => sum + row.change, 0);
  }

  _render() {
    const content = this.querySelector(".trend-content");
    const paceHeader = this.querySelector(".trend-header-pace");

    if (!content || !paceHeader) {
      return;
    }

    if (this._loading && !this._result) {
      content.textContent = "Loading…";
      paceHeader.textContent = "--";
      return;
    }

    if (this._error) {
      content.innerHTML = `
        <div class="trend-error">${this._escape(this._error)}</div>
      `;
      paceHeader.textContent = "--";
      return;
    }

    if (!this._result) {
      content.textContent = "No trend data";
      paceHeader.textContent = "--";
      return;
    }

    const result = this._result;
    const status = this._status(result);
    const progress = Number.isFinite(result.pacePercent)
      ? Math.max(0, Math.min(100, result.pacePercent))
      : 0;

    const paceKnown =
      Number.isFinite(result.projected) && Number.isFinite(result.bestTotal);
    const onPaceToBreakRecord =
      paceKnown && (result.recordBeaten || result.projected >= result.bestTotal);
    const progressPaceClass = paceKnown
      ? onPaceToBreakRecord
        ? "on-pace"
        : "off-pace"
      : "";

    paceHeader.textContent =
      `${this._formatPercent(result.pacePercent)} pace`;

    const curve = this._curveSvg(
      result.todaySeries,
      result.bestSeries,
      result.bestTotal,
      result.sunriseHour,
      result.sunsetHour
    );

    content.innerHTML = `
      <div class="trend-body">
        <div class="trend-values">
          ${this._valueBox("Today", result.todayValue, "normal")}
          ${this._valueBox("Best pace now", result.bestPace, "normal")}
          ${this._differenceBox(result, status)}
          ${this._valueBox("Projection", result.projected, "normal")}
        </div>

        <div class="curve-wrap">
          <div class="curve-legend">
            <span class="curve-legend-item">
              <span class="curve-dot today"></span>Today
            </span>
            <span class="curve-legend-item">
              <span class="curve-dot best"></span>Best day
            </span>
          </div>

          ${curve}

          <div class="curve-tooltip">
            <div class="curve-tooltip-time"></div>
            <div class="curve-tooltip-today"></div>
            <div class="curve-tooltip-best"></div>
            <div class="curve-tooltip-diff"></div>
          </div>
        </div>

        <div class="trend-bottom">
          <div class="trend-progress-wrap">
            <div class="trend-progress">
              <div
                class="trend-progress-fill ${progressPaceClass}"
                style="width:${progress}%"
              ></div>
            </div>

            <div class="trend-record">
              Record:
              ${this._formatEnergy(result.bestTotal)}
              ·
              ${this._formatDate(result.bestDate)}
            </div>
          </div>

          <div class="trend-target">
            <div class="trend-target-label">To beat the record today</div>
            <div class="trend-target-value ${
              result.recordBeaten ? "beaten" : ""
            }">
              ${
                result.recordBeaten
                  ? "🏆 Record beaten"
                  : `${this._formatEnergy(result.neededToBeat)} remaining`
              }
            </div>
          </div>
        </div>
      </div>
    `;

    this._attachCurveHover();
  }

  _valueBox(label, value, className) {
    return `
      <div class="trend-value-box">
        <div class="trend-value-label">${this._escape(label)}</div>
        <div class="trend-value ${className}">
          ${this._formatEnergyNumber(value)}
          <span class="trend-value-unit">kWh</span>
        </div>
      </div>
    `;
  }

  _differenceBox(result, status) {
    const value = Number.isFinite(result.difference)
      ? Math.abs(result.difference)
      : NaN;

    const arrow =
      result.difference > 0 ? "▲" :
      result.difference < 0 ? "▼" : "";

    return `
      <div class="trend-value-box">
        <div class="trend-value-label">Difference</div>
        <div class="trend-value ${status.className}">
          ${arrow} ${this._formatEnergyNumber(value)}
          <span class="trend-value-unit">kWh</span>
        </div>
      </div>
    `;
  }

  _curveSvg(
    todaySeries,
    bestSeries,
    bestTotal,
    sunriseHour,
    sunsetHour
  ) {
    const width = 1000;
    const height = 150;
    const padX = 6;
    const padY = 8;
    const recordTarget = Number.isFinite(bestTotal)
      ? bestTotal
      : 1;

    const maxY = Math.max(
      1,
      recordTarget,
      ...todaySeries.map((point) => point.value),
      ...bestSeries.map((point) => point.value)
    );

    const xForHour = (hour) =>
      padX + (hour / 24) * (width - padX * 2);

    const yForValue = (value) =>
      height - padY -
      (value / maxY) * (height - padY * 2);

    const points = (series) =>
      series
        .map(
          (point) =>
            `${xForHour(point.hour).toFixed(1)},${yForValue(
              point.value
            ).toFixed(1)}`
        )
        .join(" ");

    const lastToday = todaySeries[todaySeries.length - 1];
    const lastX = lastToday ? xForHour(lastToday.hour) : padX;
    const lastY = lastToday
      ? yForValue(lastToday.value)
      : height - padY;

    const sunriseX = xForHour(
      Number.isFinite(sunriseHour) ? sunriseHour : 6
    );

    const sunsetX = xForHour(
      Number.isFinite(sunsetHour) ? sunsetHour : 20
    );

    return `
      <svg
        class="trend-curve"
        viewBox="0 0 ${width} ${height}"
        preserveAspectRatio="none"
        aria-label="Today's production curve compared with the best day"
      >
        <line
          class="curve-grid"
          x1="0"
          y1="${height - padY}"
          x2="${width}"
          y2="${height - padY}"
        ></line>

        <line
          class="curve-grid"
          x1="0"
          y1="${height / 2}"
          x2="${width}"
          y2="${height / 2}"
        ></line>

        <line
          class="curve-sun-marker"
          x1="${sunriseX.toFixed(1)}"
          y1="${padY}"
          x2="${sunriseX.toFixed(1)}"
          y2="${height - padY}"
        ></line>

        <line
          class="curve-sun-marker"
          x1="${sunsetX.toFixed(1)}"
          y1="${padY}"
          x2="${sunsetX.toFixed(1)}"
          y2="${height - padY}"
        ></line>

        <text
          class="curve-sun-label"
          x="${(sunriseX + 7).toFixed(1)}"
          y="24"
        >☀ ${this._hourLabel(sunriseHour)}</text>

        <text
          class="curve-sun-label"
          x="${(sunsetX - 7).toFixed(1)}"
          y="24"
          text-anchor="end"
        >☾ ${this._hourLabel(sunsetHour)}</text>

        <polyline
          class="curve-best"
          points="${points(bestSeries)}"
        ></polyline>

        <polyline
          class="curve-today"
          points="${points(todaySeries)}"
        ></polyline>

        <line
          class="curve-hover-line"
          x1="0"
          y1="${padY}"
          x2="0"
          y2="${height - padY}"
        ></line>

        <circle
          class="curve-now"
          cx="${lastX.toFixed(1)}"
          cy="${lastY.toFixed(1)}"
          r="5"
        ></circle>

        <rect
          class="curve-hit-area"
          x="0"
          y="0"
          width="${width}"
          height="${height}"
        ></rect>
      </svg>
    `;
  }

  _attachCurveHover() {
    const wrap = this.querySelector(".curve-wrap");
    const svg = this.querySelector(".trend-curve");
    const hitArea = this.querySelector(".curve-hit-area");
    const hoverLine = this.querySelector(".curve-hover-line");
    const tooltip = this.querySelector(".curve-tooltip");

    if (
      !wrap ||
      !svg ||
      !hitArea ||
      !hoverLine ||
      !tooltip ||
      !this._result
    ) {
      return;
    }

    const hide = () => {
      tooltip.style.display = "none";
      hoverLine.style.display = "none";
    };

    hitArea.addEventListener("pointerleave", hide);

    hitArea.addEventListener("pointermove", (event) => {
      const rect = svg.getBoundingClientRect();

      if (!rect.width) {
        return;
      }

      const ratio = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width)
      );

      const hour = ratio * 24;
      const today = this._seriesValueAt(
        this._result.todaySeries,
        hour
      );

      const best = this._seriesValueAt(
        this._result.bestSeries,
        hour
      );

      const difference =
        Number.isFinite(today) && Number.isFinite(best)
          ? today - best
          : NaN;

      const xInWrap =
        event.clientX - wrap.getBoundingClientRect().left;

      tooltip.style.left = `${xInWrap}px`;
      tooltip.style.top = `${
        svg.offsetTop + Math.max(16, event.clientY - rect.top)
      }px`;
      tooltip.style.display = "block";

      const viewBoxX = ratio * 1000;
      hoverLine.setAttribute("x1", viewBoxX.toFixed(1));
      hoverLine.setAttribute("x2", viewBoxX.toFixed(1));
      hoverLine.style.display = "block";

      tooltip.querySelector(".curve-tooltip-time").textContent =
        this._hourLabel(hour);

      tooltip.querySelector(".curve-tooltip-today").textContent =
        `Today: ${this._formatEnergy(today)}`;

      tooltip.querySelector(".curve-tooltip-best").textContent =
        `Best day: ${this._formatEnergy(best)}`;

      const diffElement = tooltip.querySelector(
        ".curve-tooltip-diff"
      );

      diffElement.className = "curve-tooltip-diff";

      if (Number.isFinite(difference)) {
        const ahead = difference >= 0;
        diffElement.classList.add(ahead ? "ahead" : "behind");
        diffElement.textContent =
          `Difference: ${ahead ? "+" : "−"}` +
          `${Math.abs(difference).toFixed(1)} kWh`;
      } else {
        diffElement.textContent = "Difference: --";
      }
    });
  }

  _seriesValueAt(series, hour) {
    if (!Array.isArray(series) || !series.length) {
      return NaN;
    }

    if (hour < series[0].hour) {
      return 0;
    }

    const last = series[series.length - 1];

    if (hour > last.hour) {
      return NaN;
    }

    for (let index = 1; index < series.length; index += 1) {
      const previous = series[index - 1];
      const current = series[index];

      if (hour <= current.hour) {
        const span = current.hour - previous.hour;

        if (span <= 0) {
          return current.value;
        }

        const fraction = (hour - previous.hour) / span;

        return previous.value +
          (current.value - previous.value) * fraction;
      }
    }

    return last.value;
  }

  _todaySunWindow(now) {
    const sun = this._hass.states[this.config.sun_entity];
    const sunrise = this._moveOccurrenceToToday(
      this._parseTime(sun?.attributes?.next_rising),
      now
    );

    const sunset = this._moveOccurrenceToToday(
      this._parseTime(sun?.attributes?.next_setting),
      now
    );

    return {
      sunriseHour: sunrise
        ? sunrise.getHours() +
          sunrise.getMinutes() / 60 +
          sunrise.getSeconds() / 3600
        : 6,
      sunsetHour: sunset
        ? sunset.getHours() +
          sunset.getMinutes() / 60 +
          sunset.getSeconds() / 3600
        : 20,
    };
  }

  _moveOccurrenceToToday(date, today) {
    if (!date) {
      return null;
    }

    const shifted = new Date(date);

    while (this._dateKey(shifted) > this._dateKey(today)) {
      shifted.setDate(shifted.getDate() - 1);
    }

    while (this._dateKey(shifted) < this._dateKey(today)) {
      shifted.setDate(shifted.getDate() + 1);
    }

    return shifted;
  }

  _hourLabel(decimalHour) {
    if (!Number.isFinite(decimalHour)) {
      return "--:--";
    }

    let totalMinutes = Math.round(decimalHour * 60);
    totalMinutes = ((totalMinutes % 1440) + 1440) % 1440;

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}`;
  }

  _status(result) {
    if (!Number.isFinite(result.difference)) {
      return { className: "close" };
    }

    const tolerance =
      Math.max(0, this.config.close_tolerance_percent) / 100;
    const band = Number.isFinite(result.bestPace)
      ? result.bestPace * tolerance
      : 0;

    if (Math.abs(result.difference) <= band) {
      return { className: "close" };
    }

    return {
      className: result.difference > 0 ? "ahead" : "behind",
    };
  }

  _formatEnergy(value) {
    return Number.isFinite(value)
      ? `${value.toFixed(1)} kWh`
      : "--";
  }

  _formatEnergyNumber(value) {
    return Number.isFinite(value)
      ? value.toFixed(1)
      : "--";
  }

  _formatPercent(value) {
    return Number.isFinite(value)
      ? `${Math.round(value)}%`
      : "--";
  }

  _formatDate(date) {
    return date
      ? date.toLocaleDateString([], {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "--";
  }

  _startOfDay(date) {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      0, 0, 0, 0
    );
  }

  _dateKey(date) {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  _parseTime(value) {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    if (typeof value === "number") {
      const milliseconds =
        value < 10_000_000_000 ? value * 1000 : value;
      const date = new Date(milliseconds);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  _number(value) {
    if (value === null || value === undefined || value === "") {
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
class SolarTrendCardEditor extends HTMLElement {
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
      { name: "lifetime_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "today_entity", required: true, selector: { entity: { domain: "sensor" } } },
      { name: "title", selector: { text: {} } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "icon", selector: { icon: {} } },
          { name: "sun_entity", selector: { entity: { domain: "sun" } } },
          { name: "refresh_minutes", selector: { number: { min: 5, max: 120, mode: "box" } } },
          { name: "close_tolerance_percent", selector: { number: { min: 0, max: 20, mode: "box" } } },
        ],
      },
    ];
  }

  _computeLabel(schema) {
    const labels = {
      lifetime_entity: "Lifetime Production Entity",
      today_entity: "Today's Production Entity",
      title: "Title",
      icon: "Icon",
      sun_entity: "Sun Entity",
      refresh_minutes: "Refresh Interval (minutes)",
      close_tolerance_percent: "\"Close\" Tolerance (%)",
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

if (!customElements.get("solar-trend-card-editor")) {
  customElements.define("solar-trend-card-editor", SolarTrendCardEditor);
}

if (!customElements.get("solar-trend-card")) {
  customElements.define(
    "solar-trend-card",
    SolarTrendCard
  );
}

window.customCards = window.customCards || [];

window.customCards.push({
  type: "solar-trend-card",
  name: "Solar Trend Card",
  description:
    "Compares today's PV curve and projected production with the best solar day.",
});