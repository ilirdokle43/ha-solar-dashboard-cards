/*
 * HA Solar Dashboard Cards — loader
 *
 * This is the single entry point HACS installs as a Lovelace resource.
 * It just imports each individual card as an ES module, relative to this
 * file, so the browser fetches and registers all six sibling card files
 * from wherever this repo is served (HACS's /hacsfiles/ path, or /local/
 * if installed manually).
 *
 * Registering a card does NOT require you to use all of them -- entities
 * you never add to a dashboard simply never render.
 */
import "./grid-meter-lcd-card.js";
import "./billing-progress-card.js";
import "./yoy-monthly-card.js";
import "./solar-self-consumption-card.js";
import "./solar-records-card.js";
import "./solar-trend-card.js";
