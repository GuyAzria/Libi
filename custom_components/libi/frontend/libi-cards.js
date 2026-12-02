/*
 * LIBI for Home Assistant
 * Copyright (C) 2026 Guy Azria
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details. <https://www.gnu.org/licenses/>.
 */
/**
 * LIBI's cards - a dashboard resource of its own, as a HACS card is
 * v1.2.0
 */
// [CHANGED v1.1.0 | 2026-11-22] Purpose: The user (2026-11-22): "a yellow background". background: one of Home
//   Assistant's colour names - drawn in the shade the theme gives it - or #rrggbb; the card's words turn dark or light
//   to read on it. Anything else is refused, as Home Assistant refuses a card it cannot draw: nothing but those reaches
//   the card's style.
// [CHANGED v1.2.0 | 2026-11-25] Purpose: The user (2026-11-25): "the buttons in Home Assistant's light blue". buttons:
//   a colour LIBI checks as the background's - the + and -, the button of more information, and the chosen button of
//   each row of modes (only the rows: the dial keeps the device's colours). And a name of this version's own (OWN_TAG,
//   window.LIBI_CARDS): LIBI's previews draw what this file draws, also when a dashboard loaded an older copy first.
//
// The user (2026-11-19): "the original card, with the circle that sets the temperature, was nicer than the card made
// again - do it all in one card; code that stays in the background as mushroom's is fine, so the design stays if LIBI
// is deleted". custom:libi-thermostat-card IS Home Assistant's own thermostat card - every option of the card it
// replaces kept - whose current temperature (and humidity) is read from the sensor that holds it right: an AC that sends
// 230 for 23.0 shows 23.0 on its own dial. LIBI copies this file to /config/www/libi/ and adds it to the dashboard
// resources (libi/ui_card_file): it needs nothing of LIBI, so a card made with it keeps working when LIBI is deleted.
//
// Its VERSION changes with every change of this file: the dashboards load it by it (?v=), a browser keeps the old one
// otherwise.
// It is a plain script - no import, no export - so it runs as a dashboard resource of either kind and in Home
// Assistant's legacy build too, and twice loaded (by a dashboard and by LIBI's own previews) it defines its card once.
// SECURITY: nothing here is put on a page as HTML; the card is Home Assistant's own, created by its own card engine.
(() => {
    const VERSION = '1.2.0';
    const TAG = 'libi-thermostat-card';
    // [ADDED v1.2.0] The card under a name of this version's own. A browser keeps the first card defined under a name: a
    // dashboard that loaded an older copy of this file first keeps the older card under TAG for the page's life.
    const OWN_TAG = `${TAG}-${VERSION.replace(/\./g, '-')}`;
    // Each key of this card names the sensor that holds one reading of the device right.
    const READINGS = { current_temperature_entity: 'current_temperature', current_humidity_entity: 'current_humidity' };
    // [ADDED v1.1.0] The card's own look, which Home Assistant's thermostat card does not have ([CHANGED v1.2.0] buttons).
    const LOOK = ['background', 'buttons'];
    // [ADDED v1.1.0] Home Assistant's own colours, each in the shade its default theme draws (hass_frontend 20260930).
    const COLORS = { primary: '#009ac7', accent: '#ff9800', red: '#f44336', pink: '#e91e63', purple: '#926bc7',
        'deep-purple': '#6e41ab', indigo: '#3f51b5', blue: '#2196f3', 'light-blue': '#03a9f4', cyan: '#00bcd4',
        teal: '#009688', green: '#4caf50', 'light-green': '#8bc34a', lime: '#cddc39', yellow: '#ffeb3b', amber: '#ffc107',
        orange: '#ff9800', 'deep-orange': '#ff6f22', brown: '#795548', 'light-grey': '#bdbdbd', grey: '#9e9e9e',
        'dark-grey': '#606060', 'blue-grey': '#607d8b', black: '#000000', white: '#ffffff' };
    const HEX = /^#[0-9a-fA-F]{6}$/;
    const BASE = ':host { display: block; height: 100%; } :host > * { height: 100%; }';
    // [ADDED v1.2.0] The states whose colour the chosen button of a row takes - Home Assistant's stateColorCss: the
    // state's own colour, else its domain's active or inactive one, else the theme's (hass_frontend 20260930).
    const STATES = {
        climate: ['off', 'heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only', 'active', 'inactive'],
        water_heater: ['off', 'eco', 'electric', 'gas', 'heat_pump', 'high_demand', 'performance', 'active', 'inactive'],
    };
    const named = (value) => typeof value === 'string' && Object.prototype.hasOwnProperty.call(COLORS, value);

    /** [ADDED v1.1.0] How bright a colour looks (WCAG relative luminance, 0 to 1). */
    const luminance = (hex) => {
        const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
            .map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    /** [ADDED v1.2.0] A colour as the card draws it - a named one in the shade the theme gives it - and its #rrggbb. */
    const shade = (value) => (named(value) ? { css: `var(--${value}-color, ${COLORS[value]})`, hex: COLORS[value] }
        : { css: value, hex: value });

    /** [ADDED v1.2.0] A colour option: one of Home Assistant's or #rrggbb - nothing else is written into the card's
     *  style. An empty one (null) is none, as Home Assistant reads an empty option. */
    const colourOf = (config, key) => {
        const value = config[key] === null ? undefined : config[key];
        if (value !== undefined && !(named(value) || (typeof value === 'string' && HEX.test(value)))) {
            throw new Error(`${key} must be one of Home Assistant's colours (yellow, light-blue, green...) or #rrggbb`);
        }
        return value;
    };

    /** [ADDED v1.1.0] A background as the card draws it, and its words in the colour that reads better on it: Home
     *  Assistant's own dark words, or white. */
    const paint = (value) => {
        const { css, hex } = shade(value);
        const light = luminance(hex);
        const dark = (light + 0.05) / 0.057 >= 1.05 / (light + 0.05);  // #141414 is 0.007 bright, white 1
        const [words, softer] = dark ? ['#141414', '#5e5e5e'] : ['#ffffff', '#e1e1e1'];
        return ` :host { --ha-card-background: ${css}; --card-background-color: ${css};`
            + ` --primary-text-color: ${words}; --secondary-text-color: ${softer}; }`;
    };

    /** [ADDED v1.2.0] The buttons' colour on the card: Home Assistant draws the + and -, and the button of more
     *  information, in the colour of the secondary words - in this card the buttons' (no other words of the
     *  thermostat card have it but "Unavailable"). After the background's: it wins. */
    const tint = (value) => {
        const { css, hex } = shade(value);
        const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ');
        return ` :host { --secondary-text-color: ${css}; --rgb-secondary-text-color: ${rgb}; }`;
    };

    /** [ADDED v1.2.0] And the chosen button of each row of modes: Home Assistant colours it with the device's state
     *  (--feature-color, the state's --state-<domain>-<state>-color), as it colours the dial. Set on the rows alone -
     *  in the thermostat card's own styles - the dial keeps the device's colours. */
    const rows = (value) => {
        const { css } = shade(value);
        const vars = Object.entries(STATES).flatMap(([domain, states]) => states.map(s => `--state-${domain}-${s}-color: ${css};`));
        return `hui-card-features { ${vars.join(' ')} --state-active-color: ${css}; --state-inactive-color: ${css}; }`;
    };

    /** [ADDED v1.2.0] A style sheet to add to the thermostat card's own - none where the browser cannot (its rows keep
     *  the device's colours there). */
    const sheetOf = (text) => {
        try {
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(text);
            return sheet;
        } catch (e) {
            return null;
        }
    };

    let helpers = null;
    const cardHelpers = () => {
        if (!helpers && typeof window.loadCardHelpers === 'function') helpers = window.loadCardHelpers();
        return helpers;
    };

    /** A sensor's reading as a number - undefined when it has none now (unavailable, unknown, text). */
    const reading = (stateObj) => {
        if (!stateObj || stateObj.state === '' || stateObj.state === null || stateObj.state === undefined) return undefined;
        const n = Number(stateObj.state);
        return Number.isFinite(n) ? n : undefined;
    };

    class LibiThermostatCard extends HTMLElement {
        constructor() {
            super();
            this.attachShadow({ mode: 'open' });
            const style = document.createElement('style');
            style.textContent = BASE;
            this.shadowRoot.appendChild(style);
            this._style = style;
        }

        /** The thermostat card's own options, the sensors that hold its readings right, its background and buttons. */
        setConfig(config) {
            if (!config || typeof config.entity !== 'string' || !config.entity) {
                throw new Error('entity is required: the climate whose card this is');
            }
            for (const key of Object.keys(READINGS)) {
                if (config[key] !== undefined && typeof config[key] !== 'string') throw new Error(`${key} must be an entity id`);
            }
            // [CHANGED v1.2.0] Only a colour of Home Assistant's or #rrggbb: nothing else is written into the card's style.
            const background = colourOf(config, 'background');
            const buttons = colourOf(config, 'buttons');
            this._style.textContent = BASE + (background !== undefined ? paint(background) : '')
                + (buttons !== undefined ? tint(buttons) : '');
            this._rows = buttons !== undefined ? sheetOf(rows(buttons)) : null;
            this._config = config;
            this._memo = null;
            this._view = null;
            this._inner = null;
            this._make(config);
        }

        async _make(config) {
            const own = { ...config, type: 'thermostat' };
            for (const key of [...Object.keys(READINGS), ...LOOK]) delete own[key];
            const made = cardHelpers();
            if (!made) return;
            const engine = await made;
            if (config !== this._config) return;  // set again meanwhile: that one is drawn
            const el = engine.createCardElement(own);
            this._inner = el;
            this.shadowRoot.replaceChildren(this._style, el);
            if (this._hass) el.hass = this._seen(this._hass);
            this._dress(el, this._rows);
        }

        /** [ADDED v1.2.0] The rows' colour added to the thermostat card's own styles, once it has them: Home Assistant's
         *  card engine makes a card whose code is not loaded yet as an element of its name, upgraded later - and the card
         *  makes its styles when it is first shown. */
        _dress(el, sheet) {
            if (!sheet || !el || el.localName !== 'hui-thermostat-card') return;
            const put = () => {
                const root = el.shadowRoot;
                if (!root || !('adoptedStyleSheets' in root) || this._inner !== el) return;
                if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
            };
            if (el.shadowRoot) {
                put();
                return;
            }
            customElements.whenDefined(el.localName).then(() => el.updateComplete).then(put, put);
        }

        set hass(hass) {
            this._hass = hass;
            if (this._inner) this._inner.hass = this._seen(hass);
        }

        get hass() { return this._hass; }

        /** Home Assistant as the thermostat card sees it: the same, but the device's readings are the sensors'. The
         *  device's state is the same object while neither it nor its sensors changed, so the card draws only when they do. */
        _seen(hass) {
            const config = this._config;
            const stateObj = hass && hass.states ? hass.states[config.entity] : undefined;
            if (!stateObj) return hass;
            const sources = Object.keys(READINGS).filter(key => typeof config[key] === 'string' && config[key])
                .map(key => [READINGS[key], hass.states[config[key]]]);
            if (!sources.length) return hass;
            const key = [stateObj, ...sources.map(s => s[1])];
            if (!this._memo || this._memo.key.length !== key.length || this._memo.key.some((k, i) => k !== key[i])) {
                const attributes = { ...stateObj.attributes };
                for (const [attribute, source] of sources) {
                    const n = reading(source);
                    // Not shown rather than shown wrong: without its sensor's reading the device's own is left out.
                    if (n === undefined) delete attributes[attribute];
                    else attributes[attribute] = n;
                }
                this._memo = { key, state: { ...stateObj, attributes } };
                this._view = null;
            }
            if (this._view && this._view.from === hass) return this._view.hass;
            const seen = { ...hass, states: { ...hass.states, [config.entity]: this._memo.state } };
            this._view = { from: hass, hass: seen };
            return seen;
        }

        getCardSize() {
            return this._inner && typeof this._inner.getCardSize === 'function' ? this._inner.getCardSize() : 7;
        }

        getGridOptions() {
            if (this._inner && typeof this._inner.getGridOptions === 'function') return this._inner.getGridOptions();
            return { columns: 12, rows: 'auto', min_columns: 6 };
        }

        static getStubConfig(hass) {
            const entity = Object.keys((hass && hass.states) || {}).find(e => e.startsWith('climate.')) || '';
            return { entity, current_temperature_entity: '' };
        }
    }

    if (!customElements.get(TAG)) customElements.define(TAG, LibiThermostatCard);
    // [ADDED v1.2.0] A name is given one class: this version's own name is a class of its own, the same card.
    if (!customElements.get(OWN_TAG)) customElements.define(OWN_TAG, class extends LibiThermostatCard {});
    window.customCards = window.customCards || [];
    if (!window.customCards.some(c => c && c.type === TAG)) {
        window.customCards.push({ type: TAG, name: 'LIBI thermostat',
            description: "Home Assistant's thermostat card, its current temperature read from a sensor - for a device that sends it wrong - and a background and buttons of your colours. Works without LIBI." });
    }
    window.LIBI_CARDS_VERSION = VERSION;
    // [ADDED v1.2.0] The newest card file on this page and its own name: what LIBI's previews draw with.
    const newer = (a, b) => {
        const [x, y] = [a, b].map(v => String(v).split('.').map(n => Number(n) || 0));
        for (let i = 0; i < Math.max(x.length, y.length); i++) {
            if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
        }
        return false;
    };
    if (!window.LIBI_CARDS || newer(VERSION, window.LIBI_CARDS.version)) window.LIBI_CARDS = { version: VERSION, tag: OWN_TAG };
})();
