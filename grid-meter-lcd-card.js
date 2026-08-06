/*
 * Grid Meter LCD Card for Home Assistant
 *
 * Registers:
 *   custom:grid-meter-lcd-card
 *
 * Example:
 *   type: custom:grid-meter-lcd-card
 *   import_entity: sensor.sahati_import
 *   export_entity: sensor.sahati_eksport
 */

if (!window.__dseg7ClassicFontLoaded) {
  window.__dseg7ClassicFontLoaded = true;
  try {
    const dseg7Font = new FontFace(
      "DSEG7 Classic",
      "url(data:font/woff2;base64,d09GMgABAAAAABREAA4AAAAAWugAABPpAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP0ZGVE0cGhwGYACCcggEEQgKumCmLAuBEgABNgIkA4E2BCAF8AcHgTIbKk+joqSzqWAkQtg4ACLaycV/TNAkroVr80AlJkpPmR5EiaJzKWtiLkKldZvoaeZF/flrCw7h2R0Llj8uHOYYDY28mD78uv/Oxcw8UvEnLpTIthFsYCjrUNeNCuX/vJBBdjm39+9AqkRuLnElVgLaFGVKSDVYPw8fY+79P7Ek2oZrmmTE8m6VkllKHJ2SyJCpNI6SgIzdfl8JBhQgRRxEXpBQl7AwC/2woaIkHXCPC2AqEdr9a1C48v4v3etHvU21w/3MjCCf77h62MgxEwIO4LxL9UaGxegMEicJ+1y3Fyn+1/J7xbNPlcIrASLZHodMXYZKBJkAs7en+9670v33j36IU+PnkEc5dPdMv7yrkHe/Q94yMo5MISHHjERNgGXmMjVKxQ1YyMzUm0wt2/1/6OLAMYoRRjF649CxstoNzTbn1+t17ftK0nYxizFCDGJwhRiMCTx9bWp6jRlms4TXW/tnJZC0v0QACABv3oMC4LnVo3kAPg6/eYAAAEDFhAMogAAIgBfczHklsjyZC5yOvQD5cRIUoIQCEEj4NQHA3HNQPrYwcjcfWI4OAbKB0ImBz1hEXd0hsEOJ+GlycwAdHQbwy2hYRjXYpMAnLaeP4sSvn8M1V5xwwD4TwuWYlDEWNmwHKt0uYEX03y+UId1inqdTxs0MbZPZYn0s9Se9PxAMhSPRWDyRBICU9GE2ly8US+VKtVZvNFvtTrfn5x8QGBSMy//hqcu7+vMogPzDwWD21OeFDAHpD/nYK3YDGZSjuxMiSiC8qazmJHkhGlMiUhDfG7ChgA44NDxw4rob/LKV64SSKM6VRPloCInJhY9COIEh+gctGomjLiAq13Ia/p8fOhBlxDlhHGVOyj1yqclBTkJRH+Dqv0jMFaM/o0pBzecbfMX+MaNCZwb198vk6Gr3+vh008zERs/aWEqs0hxH0jsSlowj6Xvy8Vi5gr6UxuJZukMUlni2flsukSBfqSDdPQ0TsYG5ebigEbDsCXkPzXsFDkiQ5elompYNT0MmfEVqZTqr/MLn96unMt+vOXE17FEfW36jyi5MN+2VuRLaW5Rm6ULVXfT+xdnkImV3mm7XdU8FVTf+N8FiClYCuGKJdmykRynJ2Al74urzCt2fQHoWySvJ5P+672R53Ma5T36CraDZyY3JXJ5aS6P/RFYzVqY3ND+o8bR4/ho9Sd36+k8h/sHkSmtCRqteNhH7zrAcH/O6jp+92hccda9/PHhlj3+cfjyMPq4FOJe4r21IdYOAfW/G1iu3wfsdSjYMO3w8YfKBJpMI29UKz1Ku8mnq4NKUHsrXSDjBiHQ6Y1HGVuZrrW42MlAzpmySkx152w57CRHhtZOjLQYtq5218zbGnjY1cupK12SLF/aZ8YySHKU7ueNBjog6h4MMipRxdvoMv5XEzKmUCi3ho7BSb4NknO6e8c1oInWtZ7nG6slXd5kpM/wxg1Kf2TO/9MXNwnmG/sNcSXdJN6HJ6wlDE0Xm5Ad6skl34LXH/sl09qSa3vd2Mrp8unuh7Pi+sGDV/p6gfk44jfVo7Fqu8UdpjjbyR6KM8rkJAAc/ctivUTz/NScznp96g/+FfvVaGQqBYS7ohi1kJEbd9NzJr8UYOxgDQO4AT4EdR978vPyfY8upZA9ip+N8Z/c9trHZjYO3Lcvkbf2g7lPnYQAzdiSYc4zRU/dYAwDAFhGbm55mSUmofSspyd+SycfWkjPHk1Kgiu+lyJSZUi6QJ0oVa34u1U2L8KDUcFzeeGEj1eU5CkhRDuCYSErC4UFJaayWzObgl1wirpQCW3wpRbHkpdwoA0qVTN4s1auR5K/UKF1ufbGNbJds/N+aQQSHtNDBFXpHrJ50IijgQnJ6aENTXOwHN44Iuhe5hRZ6jjNZunGj0zil+9UiVieiECfgrSF7+3eyvTwJBUsfX2ijldtocyS8j25xsUR3o1Od7rpfYGS7SJELPC9R4d68QGsDwbKkhpfkby/vn3ZHzyuRoxnYGN5nKKzuTdmJLqGZBSGy13oOd56EHoTu3UYWeDbdf4n0LKSzrvzw3VP4EC5U3CrP9HIP8wfxvC/EsCRNQbcij555K4h8/G30+Jxf/ig5SFeZZqEW6khcs/TDCfjNKtpI+uXVq4mhBTwPsMWnhRxf/jjJqRFcX9Sv19fJ6MDzML1cbRM5FUJ65vkNFvnZKUD397fnrWmTK0M66jlooRFA927decUgPqATJPL4AKtBWoKvIsa51nEFfF2UE8bKd8sdfREAagPzVuuFK1rHuRAMgjAdHHgVUayhdqa0phXJoPdSK6kMKkyICucznIIlq1NxhwjTSxsXStowXsnbmBuSgXbBVkGO4TcUBpaOv+aZIA1f+GBAkEkVhOvYZ//zOUvgmtpqHPxCE8eKWNIgmsXveKOwkYGr/76wMwtOePkOl7+8kKvr1Fp1YhUe1CjsKtTqc4cnJgfGTDCuNP+/3nrx+cJgp8TFPqxk+P1NCTrSoSseRGc+lQ1axDgO4AQMHX1Ty5HG3DLHD5xfD1qS2haBr3Ymsp6MA8wZ8uTawCAQVPSGVoW1ZvgfrP0HaWibZVba2WTqYM5h4r5qqtcH2wLSNRUmQNMKDWFZRxA0OTRzqhLapHdrHnSEMFTkLonYg2yyAztD8ZOlnbGKLjRAB+IbfEZ5pPUJmgDH2huoepfexVUj4Tr3VyGrj2umNYSuHAVxZ50uNI6iH2bmpzRV/cO3BDnZEOQDIxvyprIxdCakGCdAfNjcZoyta2Yt+fd6pF+suwk4cuqDuaUhHcyCxZh1wGMiO1WHSX8lu7NXvgul7nWsDaLG7Tqa1QEjGDF8mQV/xvA2jcENj1XVzxcE/DzkneOmLtpcYUR2KJZqwAI6AIxb7UkGEo9Nb0ZFHiVqMbnA1l2aYmuRwIbg6iJTuA1QJC+2iCV0us8DE+I+B4m37i4OZw16Nn0KzRjA3g5h9h6KYZmocnEaTsNdkXM1oQRJEi+mKZr2XzP5UzKQUqhrMqjZxJTGUtFPApqWBs7+VGQj6oBB94DD3VpjNiQ5KQgqS+8SB5/s+3NY1x0DZ8bvUAluI5VL1VKFXAX4kmU+DO26CyCx9FiLimTYkTsSG2g8x8tQShuwnYqvFmIsWAF84dCawWZSR8e/VKcZNFtXuAUnRu5L3s9BcpDPt6/NjAYZywWTcxxLGNvqilpKkKLZpC/J/cIQouJZH1qTNXnd6R9SuDpS5J1AsyaYtS1zQ+GwAyuugLtCpOQthyJRD5AWOMRUTzal+IcTPUtptKMFCZxP4YWguF30UYD593mVY6PskEHIwroqHY2BJ3PnQwbMhGoHHRo7c5uikib1glNDRMZ5rugKGxZB7Yk7btwcsFAxn/BBFQfZpRQGH5JsfEWUMk7CDD4EvsJ9fYHWLziTTKVo5ng1hqf9uOwoCzs+UmVWkSejE65rO0pkNZ7e0SGNnjpqYZA8Na8AEoK45mwyNKOjo2gWKtLJdC4sQoDnYnctfUhVqlqo0Z8zAsmipC50Z+iakWQDpnWWTBvF5wGYMjfHdBt0hIfCbEMY7rT3q7QDV8eeiDEQyzaRm+texrEAxbr7mCvWmbTXyKYoX4cSQ6Ov+p3CDNV1xUGoqfTSLeFeYTXr+UKAk4LXtjQnRUeLA+ElwkBCcvlbspYAuBNAOSJxmj+bhVpsksbk5Jsc6gXX5iTpzB9jNb0Ek4fGZOU1kOJ1LblqeHMUmHXz8jG7FwyeEKdssNfq8Ze5ZGyGvTZECATPiQEvPJ/h4km7BF91ablgRSaRY+sieX1lHrJ4OYu0TazHlIoAmRvWhMQaapTM2//HCV7R6/hooZrPtvs56//uoy7QjJ0IhE1YEVUJk0JGSMXROQKBuRPEvEGlQCv76vuID7Gih1fejIm3/iu4abzxsBi2odCb1Gs9ty+5CJYkrJkJGjx8hDk9LxN+kZFysa9UnwLhikGIIMCmTQSqHE0VDUFC1bMGpfiSYGQWzCzpNuUsFVqekMbriu9ECZBQZ1MB8eK5g0TiTUzOjJwQIlklWKcBJ6ArKM2QuM2+Dh6tbplTyCngSWp4atWdR2mTtvxSlM0cFXGwgRA/6Z3heKSrfEC1Zl7ZXCO0u43Gkec+aTcHzBsjb3eDTBXdCo2TSbuk//yR87QCUtdOKFvgOYDNWZx3mzeVIhuI3Bm6UCB6TnnKkri0QLG17mNr2CrUMmBkQcjoVbU0FWPJbDezdxUz7FXGxSx2LrDZ27C+pbm1uP261OEtL0m8EMhdaE6px7l4den3i53HTqLJ9m3OB46qPdPkzxOTujVZhKdboGX7eg7wJc+7ud98qrKWiaU+cCVQ2+K/kl1WxYtN+1OsvEH7G0c7pcKXVIJLIF+salKfPf25zBVb3RMheqS6FBs47xsqSjHSdy41qRkN9/eSLTxTLLAoQbfdyaSGlcmHuXW9l0iueoNWRse5Ykkf3GQ13XGtMJ2kBnyr6Bmw06xtIW1sJUWFFUMGIalysrYRwxgCH8jt2l4mg6rY33SnUOFkLKGsuSXNRmmRchowr0DLP0+ud75hN32zVWPmrIZDqrVVmqDA9PgdY9IKV0MSYFnEqCdzS8R94Z4AFq7KZBBhGfQV3d1kEgPNCneAxUsmhSPpiRc6knUiJg3rl1VdwYwdsRQ8QcwAUXOMIlZm0y13uLVU7n2vTpXKmdq7yMe9+6uMSZ5bASc2n/Ywj7oAbKHaACuoJ2xbHK3Wtx3e98gEOZJJaW1+Wc2N/qx3Aw6HQ+a5UPAnKzimukiGuL7b3hergl7MMpkXcN7thCAKgXlw4zDBLaNpleFs9MdEvE0ctL8J2gLBK508FFysiXIwYGs68Tul4R3k3Pd0wao25v92LAelVXITz/ndNILXmR+v0uwTl90k9G4L9B0wr7iLrnyWtPvYpL2d2rbzoBGqfUdMabXJEwjcxJ8o3BKmiBoZWFs5vDr+ncUmg8tLKVSw4viO51vRgrZyTzS4BkO8f34YoAuKYXrHfQ7YlTz+WGUc6p7QOgFyNJ2b18dFsckCLIOndBqtk+M8CEeY7iL4CX2HY73Lz36BsK3dBFJMm7CnYRR0ANvxCYiO0CkvXoJwj/HLe6zaDzotYsnfUSA46X0sel/nw/7hsAZC7sDXVK8MQFoG7y02GTov4jrpD484UVDQpJTATkQRv/saAkYwVWiBskNEMmGUY6H6z3vqnuCYSXz144W6ooNFdyESSTcFo9Fx1Q7RuR6NB2rb2ejLR+/dN9rgRdXgoKxnwr5TYw32b8yxCBxpgn5T8fFRHyCOGG40tgzcbQrqRLgDNXTBvgnPPGnwWRL6qynl4UELEYtQBASCcF6j7Xf6RAxIEeAgjDcd+IA26lthMh4bAYy9+f7gi9a8T8cQ6OJgG77kNDyKmB6A7TVwejAbpADZSDioBApM/2LO947iCvXDX5KSO65zhUteUsV2rnYA8EVZUkJ55QpeSHGOwgxa+6xAF0emyWm/DU7BGiYscOFXIoCrOEMDgmssLNThrlw8BXFiVvF8K8nGQzSmJ86OOc0gxwZySbsYaINTEHEoDLV892vz4lRMsBSHJkkNok6LF0JGXMbyZTaNYM792ixFZ8n1MM4Sl4KPB0UXnXEkmZ0dJRLKzuHZSTzjNlggAdpRcJRL0G8Kz54ggV3oTxyzx0QAk6U68+dfHzMDiOp+aSn19ZD8zYa9FO8VNkWdIuABnN1SHUGoDMbP2BYSpGwEJ3AlH05hE3V+1BmPVHEHuMbA8MdSPcZZzRWYR45+CgQ0fQKQDKZ+5H0Ad9x3R4G+Q2lTb+4jnZOLoApdw0AqfNtWG6zaRywzbWQ4/Lg0PwOA+927s5UOKQZkYr3GIvYMKAve/UXAmoO3AsHwXnix6InQH7LUo+0FJTB/+92cSpGG4BjwHZI8h/y3oSHRntN5OgkN7LEg1QhdycpvsJVzpgzAx2PCnopyx8Gejh+kGo65IyaMeKMt7Ugx91C0nyT5IDjKL95EAA+Y66Lp90QcdizWawCjQUBa4Ok0KRgHVzGB2h/HJ7aEmpRSMi0pu5mADWnkUKEGH8ylMxToqiXYGk46+s0Dj8MCU5GnNCcj4NYYGC9utEO6NSreyAsakxV5uH59Uq02lg4oNBPq7ULI/IMMR410RDQK7l2WIoLYLIOYU0WOPkllkIYQyUI6BWCI9SmHUiIXSNR9tXlaygzRIQbal1HDZVKr68xC2TO2pYwM+9j0QCxunSvhAOwSgYuCA+jua9Zq/8dkxd/tCGCHc1XoGR6RnVkW6RGJdgPYNdg/khkNUI2Rfy/UW/6sjNv1Hm6Rm2N+XEkP+2y7Ba3DrihjnVO/8cMY5994MDQY7Hdsh4ryRFKWZubT/lEeNMceGXCGx1Jeib3Q1Ho6oktpV4C55utHraKnA6j8OeI8wbzI03xTpvlbi/Q3IJCDFWH/Lt699K7F89ia8etd1xx6t9+CtGmOebGNg9x2slmHVICErSO0rvPhFccsbQ89CuVscCzuYXtffVWhIzXZUQEPmIyOxmLayVvgyW9rLsfYh9OE57Vqf1E+snhXxT/3yetgg5yM7VH2IH4wzve7ejiDtyj9J9RFWe/PC7Slzi6HHTkf/Pq7x/cVD6MG9ztFuloACgwFbOyEo/PT/K3CDo1Hfskar9RYEXMe5K1Lz8talU9eQUNR6a1Kv6XWLr58oVEsARQA4D+nLvfOPp7yRcLp6BmZmFlY2dg5OLm4hYRFRMXEJSSlpGVk5fLH6Bspq6iqqWtoamkbrGw6DBF6x3ARIkWJfqnyu4kTL0GiJMlSpEqTLkOmLC0AAA==) format('woff2')",
      { weight: "400", style: "normal" }
    );
    dseg7Font.load().then((loaded) => {
      document.fonts.add(loaded);
    }).catch((err) => {
      console.error("[grid-meter-lcd-card] DSEG7 Classic font failed to load:", err);
    });
  } catch (err) {
    console.error("[grid-meter-lcd-card] Font setup error:", err);
  }
}

class GridMeterLcdCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._lastImport = null;
    this._lastExport = null;
  }

  setConfig(config) {
    if (!config.import_entity) {
      throw new Error("You must define import_entity.");
    }

    if (!config.export_entity) {
      throw new Error("You must define export_entity.");
    }

    this.config = {
      title: "Grid Meter Readings",
      import_label: "GRID IMPORT",
      export_label: "GRID EXPORT",
      import_obis: "1.8.0",
      export_obis: "2.8.0",
      unit: "kWh",
      decimals: 1,
      digits: 10,
      animate: true,
      ...config,
    };

    this._build();
  }

  static getConfigElement() {
    return document.createElement("grid-meter-lcd-card-editor");
  }

  static getStubConfig() {
    return { import_entity: "", export_entity: "" };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.config) return;

    const importValue = this._number(
      hass.states[this.config.import_entity]?.state
    );

    const exportValue = this._number(
      hass.states[this.config.export_entity]?.state
    );

    const importChanged = importValue !== this._lastImport;
    const exportChanged = exportValue !== this._lastExport;

    this._lastImport = importValue;
    this._lastExport = exportValue;

    if (importChanged || exportChanged) {
      this._render(importValue, exportValue);
    }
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
        <div class="meter-card">
          <div class="meter-title-row">
            <ha-icon icon="mdi:counter"></ha-icon>
            <div class="meter-title"></div>
          </div>

          <div class="meter-grid">
            <section class="meter-panel meter-import">
              <div class="meter-panel-head">
                <div>
                  <span class="meter-obis import-obis"></span>
                  <span class="meter-label import-label"></span>
                </div>
                <ha-icon class="meter-direction import-direction"
                  icon="mdi:tray-arrow-down"></ha-icon>
              </div>

              <div class="lcd-frame">
                <div class="lcd-reading import-reading"></div>
                <div class="lcd-unit"></div>
              </div>
            </section>

            <section class="meter-panel meter-export">
              <div class="meter-panel-head">
                <div>
                  <span class="meter-obis export-obis"></span>
                  <span class="meter-label export-label"></span>
                </div>
                <ha-icon class="meter-direction export-direction"
                  icon="mdi:tray-arrow-up"></ha-icon>
              </div>

              <div class="lcd-frame">
                <div class="lcd-reading export-reading"></div>
                <div class="lcd-unit"></div>
              </div>
            </section>
          </div>
        </div>
      </ha-card>

      <style>
        ha-card {
          height: 100%;
          overflow: hidden;
        }

        .meter-card {
          box-sizing: border-box;
          height: 100%;
          padding: 16px;
        }

        .meter-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          color: var(--primary-text-color);
        }

        .meter-title-row ha-icon {
          width: 25px;
          height: 25px;
          color: var(--warning-color, #ffb300);
        }

        .meter-title {
          font-size: 16px;
          font-weight: 700;
        }

        .meter-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }

        .meter-panel {
          min-width: 0;
          padding: 14px;
          border-radius: 18px;
          background:
            linear-gradient(
              180deg,
              rgba(255,255,255,0.025),
              rgba(0,0,0,0.12)
            );
          border: 1px solid rgba(255,255,255,0.06);
        }

        .meter-panel-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 12px;
        }

        .meter-obis {
          margin-right: 8px;
          font-size: 10px;
          font-weight: 800;
          color: var(--primary-text-color);
        }

        .meter-label {
          font-size: 13px;
          font-weight: 700;
          color: var(--primary-text-color);
        }

        .meter-direction {
          width: 22px;
          height: 22px;
        }

        .import-direction {
          color: var(--success-color, #2e9f62);
        }

        .export-direction {
          color: var(--error-color, #ef5350);
        }

        .lcd-frame {
          container-type: inline-size;
          min-width: 0;
          height: 52px;
          box-sizing: border-box;
          padding: 7px 10px 5px;
          border-radius: 7px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          gap: 8px;
          overflow: hidden;
          background:
            linear-gradient(
              180deg,
              #b7bd86 0%,
              #a7ae78 52%,
              #959d69 100%
            );
          box-shadow:
            inset 0 2px 5px rgba(0,0,0,0.35),
            inset 0 -1px 0 rgba(255,255,255,0.35),
            0 1px 0 rgba(255,255,255,0.05);
        }

        .lcd-reading {
          min-width: 0;
          overflow: hidden;
          text-align: right;
          white-space: nowrap;
          color: #10130b;
          font-family: "DSEG7 Classic", monospace;
          font-variant-numeric: tabular-nums;
          font-size: clamp(13px, 9cqw, 30px);
          line-height: 1;
          letter-spacing: -0.02em;
          text-shadow: 0 1px 0 rgba(255,255,255,0.18);
        }

        @media (min-width: 701px) {
          .lcd-frame {
            height: 66px;
            padding: 9px 12px 6px;
          }

          .lcd-reading {
            font-size: clamp(24px, 14cqw, 38px);
          }
        }

        .lcd-unit {
          padding-bottom: 4px;
          color: #1a1d12;
          font-size: 13px;
          font-weight: 800;
          white-space: nowrap;
        }

        .digit {
          display: inline-block;
          min-width: 0.6em;
          text-align: center;
          transition:
            transform 0.35s cubic-bezier(.2,.8,.2,1),
            opacity 0.25s ease;
        }

        .digit.changed {
          animation: digit-roll 0.42s ease;
        }

        .decimal {
          min-width: 0.35em;
        }

        @keyframes digit-roll {
          0% {
            transform: translateY(-35%);
            opacity: 0;
          }
          60% {
            transform: translateY(5%);
            opacity: 1;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @media (max-width: 700px) {
          .meter-card {
            padding: 12px;
          }

          .meter-title-row {
            margin-bottom: 12px;
          }

          .meter-grid {
            gap: 10px;
          }

          .meter-panel {
            padding: 12px;
          }

          .lcd-frame {
            height: 48px;
            padding: 6px 8px 5px;
          }
        }
      </style>
    `;

    this.querySelector(".meter-title").textContent = this.config.title;
    this.querySelector(".import-obis").textContent = this.config.import_obis;
    this.querySelector(".export-obis").textContent = this.config.export_obis;
    this.querySelector(".import-label").textContent = this.config.import_label;
    this.querySelector(".export-label").textContent = this.config.export_label;

    for (const element of this.querySelectorAll(".lcd-unit")) {
      element.textContent = this.config.unit;
    }
  }

  _render(importValue, exportValue) {
    this._renderReading(
      this.querySelector(".import-reading"),
      importValue
    );

    this._renderReading(
      this.querySelector(".export-reading"),
      exportValue
    );
  }

  _renderReading(container, value) {
    if (!container) return;

    if (!Number.isFinite(value)) {
      container.innerHTML = `<span class="digit">—</span>`;
      return;
    }

    const decimals = Math.max(
      0,
      Math.min(3, Number(this.config.decimals) || 0)
    );

    const totalDigits = Math.max(
      1,
      Math.min(16, Number(this.config.digits) || 10)
    );

    const formatted = value.toFixed(decimals);
    const [integerPart, decimalPart] = formatted.split(".");

    const paddedInteger = integerPart.padStart(
      Math.max(1, totalDigits - (decimals ? decimals + 1 : 0)),
      "0"
    );

    const display = decimals
      ? `${paddedInteger}.${decimalPart}`
      : paddedInteger;

    const previous = container.dataset.value || "";
    container.dataset.value = display;

    container.innerHTML = [...display]
      .map((char, index) => {
        const changed =
          this.config.animate &&
          previous &&
          previous[index] !== char;

        const classes = [
          "digit",
          char === "." ? "decimal" : "",
          changed ? "changed" : "",
        ].filter(Boolean).join(" ");

        return `<span class="${classes}">${char}</span>`;
      })
      .join("");
  }

  _number(value) {
    if (value === null || value === undefined || value === "") {
      return NaN;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }
}

/*
 * Visual editor: lets you pick entities and options from the Lovelace UI
 * instead of hand-writing YAML. Uses Home Assistant's built-in <ha-form>.
 */
class GridMeterLcdCardEditor extends HTMLElement {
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
          { name: "import_label", selector: { text: {} } },
          { name: "export_label", selector: { text: {} } },
          { name: "import_obis", selector: { text: {} } },
          { name: "export_obis", selector: { text: {} } },
        ],
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "unit", selector: { text: {} } },
          { name: "decimals", selector: { number: { min: 0, max: 3, mode: "box" } } },
          { name: "digits", selector: { number: { min: 1, max: 16, mode: "box" } } },
          { name: "animate", selector: { boolean: {} } },
        ],
      },
    ];
  }

  _computeLabel(schema) {
    const labels = {
      import_entity: "Import Entity",
      export_entity: "Export Entity",
      title: "Title",
      import_label: "Import Label",
      export_label: "Export Label",
      import_obis: "Import OBIS Code",
      export_obis: "Export OBIS Code",
      unit: "Unit",
      decimals: "Decimals",
      digits: "Digit Count",
      animate: "Animate Digits",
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

if (!customElements.get("grid-meter-lcd-card-editor")) {
  customElements.define("grid-meter-lcd-card-editor", GridMeterLcdCardEditor);
}

if (!customElements.get("grid-meter-lcd-card")) {
  customElements.define(
    "grid-meter-lcd-card",
    GridMeterLcdCard
  );
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "grid-meter-lcd-card",
  name: "Grid Meter LCD Card",
  description:
    "Displays grid import and export as digital utility-meter readings.",
});