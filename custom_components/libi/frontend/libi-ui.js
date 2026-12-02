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
 * LIBI Panel - UI, the dashboards
 * v3.99.9
 */
//
// [CHANGED v3.99.8 | 2026-11-30] Purpose: The user (2026-11-30): "the NET's dashboard button goes to the UI design
//   screen; there, copy the YAML or ADD - then choose the dashboard to add the new card to, or an existing card to
//   replace". A NET's card has Copy and Add to a dashboard as it is (_asItIs), and so has the new card made of it; Add
//   asks where (_targetBox): a new card at the end of a view - still the view chosen, read back after it is saved
//   (_addTo) - or in place of one of the view's cards, named as LIBI's list names it, drawn, and asked once more
//   (_replaceOn): saved as Apply saves, the card it replaces kept as its original first.
// [CHANGED v3.99.9 | 2026-11-30] Purpose: The user (2026-11-30): "cancel my request to replace an existing card - it is
//   against the rules in CLAUDE.md". A NET's card - and the new card made of it - is only ever ADDED to a dashboard, at
//   the end of the view chosen (_targetBox, _addTo); no card already on a dashboard is changed or taken away by it. The
//   choice of a card to put it in the place of is taken out (_targetCards, _targetPreview, _replaceOn), and with it what
//   only that used: the dashboards scanned for their cards' names, Cancel back to the box (_confirm's back), _widthIn
//   and _keepNames' guard for a NET's card. And the release review (CLAUDE.md RULE 41): a card is added only to a
//   view that draws it (takesCard; a sections view with no section yet gets one) and with LIBI's card file in place
//   when it needs it, and the very same card already on that view is said first (it was added twice, 30 s apart, on
//   the user's Overview); an answer or a reading that comes back after the screen was opened again - on another NET's
//   card - is dropped (_shows, _scans); the days script's key is checked again just before it is written (RULE 38);
//   every dashboard save goes one way (_saveBoard: version, save, read back - a version put back is read back too).
//
// LIBI UI - the user (2026-11-19): "something that sees the UI as it is today and proposes design, layout, conversions
//   and anything else - on one condition: if LIBI is deleted, everything keeps working". The dashboards are read
//   through Home Assistant's own API and checked (libi/ui_scan); a value is fixed or converted by a template helper of
//   Home Assistant's own (libi/ui_fix_*); a card is made modern from Home Assistant's built-in cards (libi/ui_redesign)
//   or designed by the AI (libi/ui_design_ai), shown before and after, drawn by Home Assistant's own card engine; and
//   applied to the dashboard through Home Assistant's own API, after LIBI kept the version before it (libi/ui_record)
//   - one click puts it back. LIBI's days row becomes Home Assistant's parts (libi/ui_days). Nothing on a dashboard
//   needs LIBI.
//
// SECURITY: everything a dashboard, an entity or the model gives is put on the page as text (textContent), never as
// HTML (CLAUDE.md RULE 15). A card is drawn by Home Assistant's own engine (window.loadCardHelpers), as on a dashboard.

function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k in el && typeof v !== 'string') el[k] = v;
        else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of children.flat()) {
        if (c === null || c === undefined || c === false) continue;
        el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
}

/** [ADDED v3.99.5] The way the user's Home Assistant reads: the dir it sets on its document, 'rtl' in Hebrew. A card is
 *  drawn that way, as its dashboard draws it - a grid fills its row from the right - and the AI is told it. */
function haDir() {
    return String(document.dir || '').toLowerCase() === 'rtl' ? 'rtl' : 'ltr';
}

// Home Assistant's own colour names (its frontend's THEME_COLORS, ui.HA_COLORS).
const HA_COLORS = ['primary', 'accent', 'red', 'pink', 'purple', 'deep-purple', 'indigo', 'blue', 'light-blue', 'cyan',
    'teal', 'green', 'light-green', 'lime', 'yellow', 'amber', 'orange', 'deep-orange', 'brown', 'light-grey', 'grey',
    'dark-grey', 'blue-grey', 'black', 'white'];
const LEVELS = { error: 'Breaks', warning: 'Check', info: 'Note', idea: 'Idea' };
const FIX_KINDS = [
    { id: 'scale', sign: '÷', words: 'Divide by' },
    { id: 'multiply', sign: '×', words: 'Multiply by' },
    { id: 'offset', sign: '+', words: 'Add' },
    { id: 'round', sign: '≈', words: 'Round' },
];

/** JSON with every mapping's keys sorted: two configs are the same whatever order Home Assistant keeps their keys in. */
function stable(value) {
    return JSON.stringify(value, (k, v) => (v && typeof v === 'object' && !Array.isArray(v))
        ? Object.keys(v).sort().reduce((o, key) => { o[key] = v[key]; return o; }, {}) : v);
}

function getAt(config, path) {
    let node = config;
    for (const key of path || []) {
        if (node === null || node === undefined || typeof node !== 'object') return undefined;
        node = node[key];
    }
    return node;
}

/** A copy of config with the node at path replaced; null when the path is not there. */
function setAt(config, path, value) {
    const out = JSON.parse(JSON.stringify(config));
    if (!path || !path.length) return JSON.parse(JSON.stringify(value));
    const parent = getAt(out, path.slice(0, -1));
    const key = path[path.length - 1];
    if (!parent || typeof parent !== 'object' || !(key in parent)) return null;
    parent[key] = JSON.parse(JSON.stringify(value));
    return out;
}

/** [ADDED v3.99.6] A copy of a card: plain data, nothing shared with the card it was made from. */
function copyOf(value) {
    return JSON.parse(JSON.stringify(value));
}

/** [ADDED v3.99.8] A view as the user knows it: its title, else its address, else its place. */
function viewTitle(view, index) {
    return String((isCard(view) && (view.title || view.path)) || `View ${index + 1}`);
}

/** [ADDED v3.99.8] What tells a view from another, whatever cards it holds: its kind, its address and its title. */
function viewKey(view) {
    return isCard(view) ? JSON.stringify([view.type || '', view.path || '', view.title || '']) : '';
}

/** [ADDED v3.99.9] A sections view: its cards are in sections - one with no section yet too (Home Assistant draws a
 *  sections view's sections only). */
function isSections(view) {
    return isCard(view) && (view.type === 'sections' || Array.isArray(view.sections));
}

/** [ADDED v3.99.9] Whether a card added at the end of a view is drawn there - the release review: not in a view Home
 *  Assistant builds by itself (a strategy), and not in a panel view, which draws its first card only. */
function takesCard(view) {
    if (!isCard(view) || isCard(view.strategy)) return false;
    return !(view.type === 'panel' && Array.isArray(view.cards) && view.cards.length > 0);
}

// [ADDED v3.98.0] LIBI's thermostat card (libi-cards.js) and the keys that name its readings' sensors.
const LIBI_CARD = 'custom:libi-thermostat-card';
const LIBI_CARD_KEYS = ['current_temperature_entity', 'current_humidity_entity'];
// [ADDED v3.98.1] its own look, which Home Assistant's thermostat card has not ([CHANGED v3.99.0] its buttons too)
const LIBI_CARD_LOOK = ['background', 'buttons'];
const CARD_FILE_URL = '/local/libi/libi-cards.js';
// [ADDED v3.99.0] The name of LIBI's thermostat card in a card file of its version's own (libi-cards.js 1.2.0 on).
const OWN_CARD_TAG = /^libi-thermostat-card-[0-9]+(?:-[0-9]+)*$/;
// [ADDED v3.99.0] What the model is told of a design conversation: its last requests (ui.MAX_TURNS).
const MAX_TURNS = 10;

/** [ADDED v3.98.0] Home Assistant's own thermostat card of a LIBI thermostat card: every option kept, its readings the
 *  device's own again ([CHANGED v3.98.1] and the theme's background). */
function plainCard(card) {
    const out = { ...card, type: 'thermostat' };
    for (const key of [...LIBI_CARD_KEYS, ...LIBI_CARD_LOOK]) delete out[key];
    return out;
}

/** [ADDED v3.98.1] Whether a card is, or holds, LIBI's thermostat card - drawn by LIBI's card file. */
function usesLibiCard(card) {
    return !!card && JSON.stringify(card).includes(`"${LIBI_CARD}"`);
}

/** [ADDED v3.99.0] A card as LIBI's previews draw it: LIBI's thermostat card under the name the newest card file on the
 *  page gives it (window.LIBI_CARDS) - what this LIBI's file draws. A browser keeps the first card defined under a
 *  name: a dashboard that loaded an older copy first would draw the preview without its buttons' colour. Only what is
 *  drawn - never what is saved. */
function drawnAs(config) {
    const tag = window.LIBI_CARDS && window.LIBI_CARDS.tag;
    if (typeof tag !== 'string' || !OWN_CARD_TAG.test(tag)) return config;
    const swap = (node) => {
        if (Array.isArray(node)) return node.map(swap);
        if (!node || typeof node !== 'object') return node;
        const out = {};
        for (const [key, value] of Object.entries(node)) out[key] = key === 'type' && value === LIBI_CARD ? `custom:${tag}` : swap(value);
        return out;
    };
    return swap(config);
}

// ------------------------------------------------------------------------------------------ the card's size
// [ADDED v3.99.6] The user (2026-11-29): "show the card as the dashboard shows it - now it looks enlarged". A card is
// drawn as wide as its dashboard's view draws it in this window - Home Assistant's own rules, read in hass_frontend
// 20260930: hui-masonry-view (a column for each of 300/600/900/1200px the window reaches, one less beside a docked
// sidebar; each column 500px at most - 600 under 600px - its cards 4px from each side, none under 500px),
// hui-sidebar-view (two columns from 760px: the sidebar 380px at most, the main column 1620px), hui-sections-view
// (sections 320 to 500px wide, 32px apart - 8 under 600px - no more than max_columns, 4, nor than its sections' spans;
// in a section twelve columns 8px apart, a card on its grid_options' or its own share) and hui-panel-view (the width).

/** The columns of a section a card takes: its grid_options, else Home Assistant's own for its type (getGridOptions,
 *  hass_frontend 20260930), else all twelve - the default of a card that sets none (a stack, a grid, media control). */
function cardColumns(card) {
    const opts = card && card.grid_options;
    if (opts && opts.columns === 'full') return 'full';
    if (opts && Number(opts.columns) > 0) return Number(opts.columns);
    const legacy = card && card.layout_options && Number(card.layout_options.grid_columns);
    if (legacy > 0) return legacy * 3;
    const type = card && card.type;
    if (type === 'button') return card.show_icon !== false && (card.show_name !== false || card.show_state === true) ? 6 : 3;
    if (type === 'heading' || type === 'map') return 'full';
    return ['tile', 'entity', 'sensor', 'statistic', 'alert', 'shortcut', 'toggle-group'].includes(type) ? 6 : 12;
}

/** [ADDED v3.99.6] How wide Home Assistant draws a card in this window: {width, why}. view - the view's config (none: a
 *  card on no dashboard yet, drawn as in a masonry view, the default one); path - where the card is in the dashboard;
 *  viewWidth - the width the dashboard has here: the panel's, beside Home Assistant's sidebar; docked - its sidebar is. */
export function dashWidth(view, path, card, viewWidth, docked) {
    const mq = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
    const type = !view ? 'masonry' : view.type || (view.panel ? 'panel' : 'masonry');
    const side = mq('(max-width: 500px)') ? 0 : 4;
    if (type === 'panel') return { width: viewWidth, why: 'a panel view: its whole width' };
    if (type === 'sidebar') {
        const inner = viewWidth - 8;
        if (!mq('(min-width: 760px)')) return { width: inner - 2 * side, why: 'a sidebar view: one column in this window' };
        const bar = Math.min(380, inner / 3);
        return card && card.view_layout && card.view_layout.position === 'sidebar'
            ? { width: bar - 2 * side, why: 'the sidebar of a sidebar view' }
            : { width: Math.min(1620, inner - bar) - 2 * side, why: 'the main column of a sidebar view' };
    }
    if (type === 'sections') {
        const gap = mq('(max-width: 600px)') ? 8 : 32;
        const fit = Math.max(1, Math.floor((viewWidth - gap) / (320 + gap)));
        const sections = Array.isArray(view.sections) ? view.sections : [];
        const spans = sections.reduce((n, s) => n + (Number(s && s.column_span) || 1), 0);
        const count = Math.max(1, Math.min(fit, Number(view.max_columns) || 4, spans || 1));
        const wrap = Math.min(viewWidth - 2 * gap, count * 500 + (count - 1) * gap);
        const span = Math.min(Number((sections[(path || [])[3]] || {}).column_span) || 1, count);
        const width = (wrap - (count - 1) * gap) / count * span + (span - 1) * gap;
        const size = cardColumns(card);
        const cells = 12 * span;
        const n = size === 'full' ? cells : Math.min(size, cells);
        return { width: (width - (cells - 1) * 8) / cells * n + (n - 1) * 8,
            why: `${n} of the ${cells} columns of a section; ${count} column${count === 1 ? '' : 's'} of sections in this window` };
    }
    const matched = [300, 600, 900, 1200].filter(w => mq(`(min-width: ${w}px)`)).length;
    let cols = Math.max(1, matched - (!mq('(max-width: 870px)') && docked ? 1 : 0));
    const cards = view && Array.isArray(view.cards) ? view.cards.length : 0;
    if (cards) cols = Math.min(cols, cards);  // a column with no card in it takes no room
    return { width: Math.min(mq('(max-width: 599px)') ? 600 : 500, (viewWidth - 8) / cols) - 2 * side,
        why: `${cols} column${cols === 1 ? '' : 's'} of a masonry view in this window` };
}

// ------------------------------------------------------------------------------------------ a card edited by hand
// [ADDED v3.99.6] The user (2026-11-29): "edit the card by hand - a colour for each button, text in any language, move
// buttons from place to place, bigger, smaller". Each change is one of Home Assistant's own options, read in
// hass_frontend 20260930: the button card's name, icon, show_name, show_icon, icon_height and color (the colour of its
// icon: hui-button-card sets --state-color from it), a grid's columns and square (true unless false), a heading card for
// a text, a title, and the order of a stack's or a grid's cards. Nothing else of the card changes: its actions, its
// entities and every option the editor does not show are kept as they are.

/** The cards that hold cards: their parts are moved, added and taken away. */
const STACKS = ['vertical-stack', 'horizontal-stack', 'grid'];
const KINDS = { 'vertical-stack': 'Stack', 'horizontal-stack': 'Row', grid: 'Grid', button: 'Button', tile: 'Tile', heading: 'Text',
    markdown: 'Text', 'media-control': 'Media control', entities: 'Entities', entity: 'Entity', glance: 'Glance', gauge: 'Gauge',
    thermostat: 'Thermostat', [LIBI_CARD]: 'LIBI\'s thermostat' };
// the option that holds a card's own words, by its type
const NAMED = ['button', 'tile', 'entity', 'sensor', 'gauge', 'light', 'thermostat', 'humidifier', 'statistic', LIBI_CARD];
const TITLED = ['grid', 'vertical-stack', 'horizontal-stack', 'entities', 'glance', 'markdown', 'history-graph', 'statistics-graph'];
const ICONED = ['button', 'tile', 'entity', 'heading'];
const COLOURED = ['button', 'tile'];
const ICON_SIZES = ['24px', '32px', '40px', '48px', '64px', '80px', '96px'];
const MDI_ICON = /^mdi:[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_WORDS = 120;  // a name or a title (ui.MAX_TEXT)
const MAX_UNDO = 50;

// [ADDED v3.99.7] Any colour - the user (2026-11-30): "a colour palette, not a few colours chosen". A colour is #rrggbb,
// as Home Assistant's button and tile cards draw it (computeCssColor, hass_frontend 20260930: a colour that is not one of
// its names is drawn as it is) and as its own card editor keeps it; ui.is_colour takes nothing else.
const HEX = /^#[0-9a-fA-F]{6}$/;
/** A colour of hue h (0-360), saturation s and lightness l (0-100) as #rrggbb. */
function hslHex(hue, sat, light) {
    const s = sat / 100;
    const l = light / 100;
    const k = (n) => (n + hue / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
    return `#${[f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}
// ten hues, each from light to deep, and ten greys from white to black
const PALETTE_HUES = [0, 28, 50, 80, 130, 170, 195, 220, 270, 325];
export const PALETTE = [
    ...[86, 72, 58, 45, 32].flatMap(light => PALETTE_HUES.map(hue => hslHex(hue, light > 80 ? 70 : 85, light))),
    ...[100, 89, 78, 67, 56, 44, 33, 22, 11, 0].map(light => hslHex(0, 0, light)),
];

// [ADDED v3.99.7] An icon chosen from a table of them - the user (2026-11-30): "show me the table of the icons to choose
// from, not only by text". Home Assistant's own list of its icons (hass_frontend's static/mdi/iconList.json, served by
// Home Assistant itself - no address outside it, CLAUDE.md RULE 16), each drawn by its own ha-icon. A remote's and the
// house's icons first (each checked in that list, MDI 7.4.47); the rest by a search of their names and keywords.
const ICON_LIST_URL = '/static/mdi/iconList.json';
const ICONS_SHOWN = 120;
const HOUSE_ICONS = ['power', 'power-standby', 'television', 'television-box', 'television-classic', 'remote-tv', 'cast',
    'volume-plus', 'volume-minus', 'volume-mute', 'volume-high', 'volume-off', 'microphone',
    'chevron-up', 'chevron-down', 'chevron-left', 'chevron-right', 'arrow-up-bold', 'arrow-down-bold', 'arrow-left-bold',
    'arrow-right-bold', 'circle-medium', 'checkbox-blank-circle-outline', 'arrow-left', 'arrow-u-left-top', 'keyboard-return',
    'home', 'menu', 'dots-horizontal', 'dots-vertical', 'information-outline', 'cog',
    'play', 'pause', 'play-pause', 'stop', 'skip-next', 'skip-previous', 'fast-forward', 'rewind', 'record',
    'numeric-0', 'numeric-1', 'numeric-2', 'numeric-3', 'numeric-4', 'numeric-5', 'numeric-6', 'numeric-7', 'numeric-8',
    'numeric-9', 'plus', 'minus', 'netflix', 'youtube', 'apple', 'spotify', 'music', 'movie-open', 'video-input-hdmi',
    'gamepad-variant', 'lightbulb', 'lightbulb-outline', 'fan', 'air-conditioner', 'thermometer', 'water-pump', 'fire',
    'lock', 'lock-open', 'garage', 'window-shutter', 'door', 'bell', 'alarm', 'check', 'close', 'star', 'heart', 'account',
    'weather-sunny', 'weather-night'];
const ICONS = { list: null, failed: false, loading: null };

/** Home Assistant's list of its icons, read once: [{name, words}]. null when it could not be read - asked again the next
 *  time the table of icons is drawn. */
function loadIcons() {
    if (ICONS.list) return Promise.resolve(ICONS.list);
    if (!ICONS.loading) {
        ICONS.loading = fetch(ICON_LIST_URL, { credentials: 'same-origin' })
            .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
            .then(list => {
                const icons = (Array.isArray(list) ? list : []).filter(i => i && typeof i.name === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i.name))
                    .map(i => ({ name: i.name, words: (Array.isArray(i.keywords) ? i.keywords : []).filter(w => typeof w === 'string').join(' ').toLowerCase() }));
                if (!icons.length) throw new Error('no icon in it');
                ICONS.list = icons;
                ICONS.failed = false;
                return icons;
            })
            .catch(err => {
                ICONS.failed = true;
                console.warn('[libi] UI: Home Assistant\'s list of icons could not be read', err);
                return null;
            })
            .finally(() => { ICONS.loading = null; });
    }
    return ICONS.loading;
}

/** The icons a search finds, the closest first: the name itself, a name it begins, every word a part of the name, in the
 *  name, in its keywords. No search: the house's icons, then every other. */
export function findIcons(list, query) {
    const words = String(query || '').toLowerCase().trim().replace(/^mdi:/, '').split(/[\s,]+/).filter(Boolean);
    if (!words.length) {
        const first = new Set(HOUSE_ICONS);
        return [...HOUSE_ICONS, ...(list || []).map(i => i.name).filter(n => !first.has(n))];
    }
    const whole = words.join('-');
    const found = [];
    for (const icon of list || HOUSE_ICONS.map(name => ({ name, words: '' }))) {
        const name = icon.name;
        const parts = name.split('-');
        const rank = name === whole ? 0 : name.startsWith(whole) ? 1 : words.every(w => parts.includes(w)) ? 2
            : words.every(w => name.includes(w)) ? 3 : words.every(w => name.includes(w) || icon.words.includes(w)) ? 4 : -1;
        if (rank >= 0) found.push([rank, name]);
    }
    found.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
    return found.map(f => f[1]);
}

function isCard(node) { return !!node && typeof node === 'object' && !Array.isArray(node); }
function samePath(a, b) { return a.length === b.length && a.every((k, i) => k === b[i]); }
function within(path, of) { return path.length >= of.length && of.every((k, i) => path[i] === k); }
function partAt(card, path) { return path.length ? getAt(card, path) : card; }
/** The stack or grid that holds the part at path, and its place among its cards; none for the card itself. */
function holderOf(card, path) {
    if (path.length < 2) return null;
    const holder = partAt(card, path.slice(0, -2));
    return isCard(holder) && Array.isArray(holder.cards) ? { holder, index: path[path.length - 1] } : null;
}
function setOpt(part, key, value) {
    if (value === '' || value === null || value === undefined) delete part[key];
    else part[key] = value;
}
/** A part's own words, else its icon or its entity: what the editor names it by. */
function partName(part) {
    if (!isCard(part)) return '';
    for (const key of ['name', 'title', 'heading']) if (typeof part[key] === 'string' && part[key].trim()) return part[key].trim();
    if (typeof part.icon === 'string') return part.icon.replace(/^mdi:/, '');
    return typeof part.entity === 'string' ? part.entity : '';
}
function kindName(part) { return KINDS[isCard(part) && part.type] || String((isCard(part) && part.type) || 'Card'); }
function gridColumns(part) { return part.type === 'grid' ? Math.max(1, Math.round(Number(part.columns) || 3)) : Math.max(1, (part.cards || []).length); }

/** The part at path swapped with the one at index to of the same stack or grid; the path it has then. */
function movePart(card, path, to) {
    const at = holderOf(card, path);
    if (!at || to < 0 || to >= at.holder.cards.length || to === at.index) return path;
    const list = at.holder.cards;
    [list[at.index], list[to]] = [list[to], list[at.index]];
    return [...path.slice(0, -1), to];
}

/** The part at path moved into another stack or grid of the card, as its last; the path it has then. */
function moveToGroup(card, path, group) {
    const at = holderOf(card, path);
    const target = partAt(card, group);
    if (!at || within(group, path) || !isCard(target) || !Array.isArray(target.cards) || target === at.holder) return path;
    const [part] = at.holder.cards.splice(at.index, 1);
    target.cards.push(part);
    // the group's own path, once the part is out of the list both are in
    const list = path.slice(0, -1);
    const moved = group.slice();
    if (moved.length > list.length && within(moved, list) && moved[list.length] > at.index) moved[list.length] -= 1;
    return [...moved, 'cards', target.cards.length - 1];
}

/** The part at path taken away - never the last card of a stack or a grid; the path of its holder. */
function removePart(card, path) {
    const at = holderOf(card, path);
    if (!at || at.holder.cards.length < 2) return path;
    at.holder.cards.splice(at.index, 1);
    return path.slice(0, -2);
}

/** A text - Home Assistant's heading card - above or below the part at path, in the vertical stack that holds it: a
 *  button of a grid gets it above or below its grid. The card itself, when no vertical stack holds it, is put in one
 *  under it. Returns the card (a new one when it was put in a stack) and the text's path. */
function addText(card, path, below, text) {
    const heading = { type: 'heading', heading: text, heading_style: 'title' };
    let at = path;
    for (let held = holderOf(card, at); held && held.holder.type !== 'vertical-stack'; held = holderOf(card, at)) at = at.slice(0, -2);
    if (!at.length || !holderOf(card, at)) {
        if (card.type === 'vertical-stack' && Array.isArray(card.cards)) {
            if (below) card.cards.push(heading); else card.cards.unshift(heading);
            return { card, path: ['cards', below ? card.cards.length - 1 : 0] };
        }
        return { card: { type: 'vertical-stack', cards: below ? [card, heading] : [heading, card] }, path: ['cards', below ? 1 : 0] };
    }
    const { holder, index } = holderOf(card, at);
    const to = below ? index + 1 : index;
    holder.cards.splice(to, 0, heading);
    return { card, path: [...at.slice(0, -1), to] };
}

/** Every stack and grid of the card, in its order: where a part can be moved to. */
function groupsOf(card) {
    const out = [];
    const walk = (node, path) => {
        if (!isCard(node) || !Array.isArray(node.cards) || !STACKS.includes(node.type)) return;
        out.push(path);
        node.cards.forEach((c, i) => walk(c, [...path, 'cards', i]));
    };
    walk(card, []);
    return out;
}

/** [ADDED v3.99.6] A card as YAML, for Home Assistant's raw editor: lists under their key, as Home Assistant writes them;
 *  a plain word stays plain, anything else is written in double quotes as JSON writes it - a JSON string is a YAML
 *  double-quoted one, and a name in any language stays as it is. */
export function toYaml(card) {
    const reserved = /^(?:true|false|yes|no|on|off|y|n|null|~)$/i;
    const plain = (s) => /^[A-Za-z_][A-Za-z0-9_./:+-]*$/.test(s) && !/:$/.test(s) && !reserved.test(s);
    const scalar = (v) => v === null || v === undefined ? 'null' : typeof v === 'boolean' ? String(v)
        : typeof v === 'number' ? (Number.isFinite(v) ? String(v) : 'null') : plain(String(v)) ? String(v) : JSON.stringify(String(v));
    const full = (v) => v && typeof v === 'object' && (Array.isArray(v) ? v.length > 0 : Object.keys(v).length > 0);
    const inline = (v) => Array.isArray(v) ? '[]' : v && typeof v === 'object' ? '{}' : scalar(v);
    const out = [];
    const pair = (key, value, first, pad) => {
        const k = plain(key) ? key : JSON.stringify(key);
        if (!full(value)) { out.push(`${first}${k}: ${inline(value)}`); return; }
        out.push(`${first}${k}:`);
        block(value, Array.isArray(value) ? pad : `${pad}  `);
    };
    const block = (value, pad) => {
        if (!Array.isArray(value)) { for (const key of Object.keys(value)) pair(key, value[key], pad, pad); return; }
        for (const item of value) {
            if (full(item) && !Array.isArray(item)) Object.keys(item).forEach((key, i) => pair(key, item[key], i ? `${pad}  ` : `${pad}- `, `${pad}  `));
            else if (full(item)) { out.push(`${pad}-`); block(item, `${pad}  `); } else out.push(`${pad}- ${inline(item)}`);
        }
    };
    if (!full(card)) return `${inline(card)}\n`;
    block(card, '');
    return `${out.join('\n')}\n`;
}

export class LibiUi {
    /** @param panel the LibiPanel: hass, the config API (_configApiSend), the redraw */
    constructor(panel) {
        this.panel = panel;
        this.root = h('div', { class: 'ui-screen' });
        this.open = false;
        this.report = null;
        this.boards = [];          // {url_path, title, mode, config}
        this.filter = 'all';  // [CHANGED v3.97.3] every card first - the user (2026-11-19): "All by default"
        this.selKey = '';
        this.after = null;         // {card, yaml, notes, kind}
        this.box = null;           // what the detail shows below the findings: fix, confirm, versions, style
        this.chat = null;          // [ADDED v3.99.0] the chosen card's design conversation: {turns: [{request, reply, ok}], text}
        this.busy = '';
        this.message = '';
        this.error = '';
        this.single = null;        // a card that is on no dashboard: a NET's card (show({ card }))
        // [ADDED v3.99.9] Each opening of the screen, and each reading, counted: an answer that comes back after the
        // screen was opened again - on another NET's card - or after a newer reading is not shown (CLAUDE.md RULE 39).
        this._shows = 0;
        this._scans = 0;
        this.groupBy = 'category';  // [ADDED v3.97.1] the list by category, room or dashboard
        this.result = null;        // [ADDED v3.97.2] what the last Apply or Back to the original did
        this.openGroups = null;    // the groups opened in a long list (null: none yet)
        this.detailOpen = false;   // a phone shows the list or one card
        this._els = new Map();     // the cards Home Assistant drew, by their config - moved, not redrawn
        // [ADDED v3.99.6] The card edited by hand: {sel: the chosen part's path, base: the new card before - Cancel puts
        // it back - undo: the cards before each change}. The card itself is this.after (kind 'manual').
        this.edit = null;
        // [ADDED v3.99.7] The chosen card's name and category in LIBI's list being given: {key, name, category, error}.
        this.naming = null;
        // [ADDED v3.99.6] A change made while a finger or the mouse is down - a name left by pressing a button - is drawn
        // once it is up: drawn at once, the button pressed would be gone and its press lost.
        this._pressing = false;
        this._whenFree = null;
        this.root.addEventListener('pointerdown', () => {
            this._pressing = true;
            clearTimeout(this._pressTimer);
            this._pressTimer = setTimeout(() => this._released(), 2000);  // a press whose end never came here
        }, true);
        this._onRelease = () => this._released();
        this._onResize = () => {
            clearTimeout(this._resizeTimer);
            this._resizeTimer = setTimeout(() => {
                // only a new width draws the cards again - a phone's keyboard changes the height alone
                if (!this.open || window.innerWidth === this._width) return;
                this._width = window.innerWidth;
                this._keepScroll = true;
                this.render();
            }, 200);
        };
    }

    /** [ADDED v3.99.6] The press is over: what waited for it is drawn now - after the press's own click. */
    _released() {
        clearTimeout(this._pressTimer);
        this._pressing = false;
        const next = this._whenFree;
        this._whenFree = null;
        if (next) setTimeout(next, 0);
    }

    get hass() { return this.panel._hass; }

    _ws(msg) { return this.hass.connection.sendMessagePromise(msg); }

    /** Called after every render of the panel: the screen keeps its own DOM and is moved, not rebuilt. */
    attach(mount) {
        if (mount && this.root.parentNode !== mount) mount.appendChild(this.root);
    }

    /** The cards drawn here follow Home Assistant's states. */
    setHass() {
        for (const el of this._els.values()) {
            try { el.hass = this.hass; } catch (e) { /* a card that was not drawn */ }
        }
    }

    isOpen() { return this.open; }

    /** Opens the screen: every dashboard, or one card that is on none (a NET's: opts.card, opts.label). */
    async show(opts = {}) {
        const shown = ++this._shows;  // [ADDED v3.99.9]
        this.open = true;
        this.error = '';
        this.message = '';
        this.after = null;
        this.edit = null;  // [ADDED v3.99.6]
        this.naming = null;  // [ADDED v3.99.7]
        this.box = null;
        this.chat = null;
        // [ADDED v3.99.6] the cards drawn as wide as their dashboard draws them: again when the window's width changes
        this._width = window.innerWidth;
        window.addEventListener('resize', this._onResize);
        window.addEventListener('pointerup', this._onRelease, true);
        window.addEventListener('pointercancel', this._onRelease, true);
        this.detailOpen = false;
        // [CHANGED v3.99.8] and its YAML as LIBI wrote it for the NET (libi/net_card), to copy
        this.single = opts.card ? { card: opts.card, label: opts.label || 'Card', yaml: typeof opts.yaml === 'string' ? opts.yaml : '' } : null;
        this.selKey = this.single ? this._key(null) : '';
        this.render();
        await this._scan();
        if (shown !== this._shows) return;  // [ADDED v3.99.9] opened again meanwhile: the request was this opening's
        // [ADDED v3.97.0] A card pasted in the AI chat with words: they are the AI's request - or, with no AI set up, the
        // modern card is shown (nothing is changed either way until the user applies).
        const request = String(opts.request || '').trim();
        const item = this._selected();
        if (request && item && this.report) {
            if (this.report.ai) { this.chat = { turns: [], text: request }; this.detailOpen = true; this.render(); }
            else { this.detailOpen = true; this.message = 'The AI is not set up: this is LIBI\'s modern card.'; await this._modern(item); }
        }
    }

    close() {
        this.open = false;
        this._els.clear();
        window.removeEventListener('resize', this._onResize);  // [ADDED v3.99.6]
        window.removeEventListener('pointerup', this._onRelease, true);
        window.removeEventListener('pointercancel', this._onRelease, true);
        this.render();
    }

    // ------------------------------------------------------------------------------------------ reading

    /** [CHANGED v3.99.9] Only the last reading asked for is shown: one that comes back after a newer one began - the
     *  dashboards read slowly, the screen opened again on a NET's card meanwhile - is dropped, never shown as that card's. */
    async _scan() {
        const scan = ++this._scans;
        this.busy = this.single ? 'Checking the card…' : 'Reading the dashboards…';
        this.error = '';
        this.render();
        try {
            if (this.single) {
                this.boards = [];
                const report = await this._ws({ type: 'libi/ui_scan', dashboards: [{ url_path: null, mode: 'none',
                    title: this.single.label, config: { views: [{ title: this.single.label, cards: [this.single.card] }] } }] });
                if (scan !== this._scans) return;
                this.report = report;
            } else {
                const boards = await this._readBoards();
                if (scan !== this._scans) return;
                this.boards = boards;
                let resources = [];
                try { resources = await this._ws({ type: 'lovelace/resources' }); } catch (e) { /* YAML resources */ }
                const precision = {};
                for (const [eid, entry] of Object.entries((this.hass && this.hass.entities) || {})) {
                    if (entry && entry.display_precision !== undefined && entry.display_precision !== null) precision[eid] = entry.display_precision;
                }
                const report = await this._ws({ type: 'libi/ui_scan', dashboards: boards, resources: Array.isArray(resources) ? resources : [],
                    precision });
                if (scan !== this._scans) return;
                this.report = report;
            }
        } catch (err) {
            if (scan !== this._scans) return;
            this.report = null;
            this.error = this.panel._staleBackend ? (this.panel._staleBackend(err) || this._err(err)) : this._err(err);
        }
        this.busy = '';
        this.render();
    }

    /** Every dashboard Home Assistant has: the default one and the others, each with its config as Home Assistant
     *  holds it. One Home Assistant generates by itself has no config yet - there is nothing of the user's on it. */
    async _readBoards() {
        let list = [];
        try { list = await this._ws({ type: 'lovelace/dashboards/list' }); } catch (e) { list = []; }
        const panelMode = (((this.hass.panels || {}).lovelace || {}).config || {}).mode;
        const listed = (Array.isArray(list) ? list : []).filter(d => d && d.url_path).map(d => ({ url_path: d.url_path,
            title: d.title || d.url_path, mode: d.mode === 'yaml' ? 'yaml' : 'storage' }));
        // [CHANGED v3.97.3] Home Assistant 2026.2 made the Overview a dashboard of its own, 'lovelace', and the default
        // (url_path null) is that same dashboard (its lovelace/config prefers 'lovelace'): read once - the user's list
        // had every card twice (141 on 3 dashboards). Before 2026.2 'lovelace' could not be a dashboard's address.
        const own = listed.filter(d => d.url_path === 'lovelace');
        const boards = own.length ? [...own, ...listed.filter(d => d.url_path !== 'lovelace')]
            : [{ url_path: null, title: 'Overview', mode: panelMode === 'yaml' ? 'yaml' : 'storage' }, ...listed];
        const out = [];
        for (const board of boards) {
            try {
                const config = await this._ws({ type: 'lovelace/config', url_path: board.url_path, force: true });
                if (config && typeof config === 'object' && Array.isArray(config.views)) out.push({ ...board, config });
            } catch (e) { /* generated by Home Assistant, or not readable: nothing of the user's to check */ }
        }
        return out;
    }

    _err(err) { return (err && err.message) ? err.message : String(err); }

    _items() {
        return (this.report && this.report.cards) || [];
    }

    // [CHANGED v3.99.9] A NET's card is known by the opening that showed it: an answer for NET A's card is never B's.
    _key(item) { return this.single ? `single#${this._shows}` : `${item.dashboard}|${(item.path || []).join('.')}`; }

    _selected() {
        return this._items().find(i => this._key(i) === this.selKey) || null;
    }

    _visible() {
        const items = this._items();
        if (this.filter === 'all' || this.single) return items;
        // [ADDED v3.97.2] The cards LIBI changed - each with its original kept.
        if (this.filter === 'changed') return items.filter(i => i.findings.some(f => f.code === 'libi_changed'));
        const want = this.filter === 'problems' ? ['error', 'warning'] : ['info', 'idea'];
        return items.filter(i => i.findings.some(f => want.includes(f.level)));
    }

    // ------------------------------------------------------------------------------------------ drawing

    render() {
        const root = this.root;
        root.classList.toggle('open', this.open);
        root.classList.toggle('detail-open', this.detailOpen);
        if (!this.open) { root.replaceChildren(); return; }
        const top = h('div', { class: 'ui-top' },
            h('div', { class: 'ui-title' }, h('b', { text: 'UI' }), h('span', { text: this.single ? ` · ${this.single.label}` : ' · the dashboards' })),
            h('div', { class: 'ui-top-acts' },
                this.single ? null : h('button', { class: 'btn btn-ghost', id: 'uiStyleBtn', text: 'House style', onclick: () => this._openStyle() }),
                h('button', { class: 'btn btn-ghost', id: 'uiRescan', text: this.single ? 'Check again' : 'Read again', onclick: () => this._scan(), disabled: !!this.busy }),
                h('button', { class: 'btn btn-ghost ui-close', id: 'uiClose', title: 'Close', 'aria-label': 'Close', text: '×', onclick: () => this.close() })));
        const body = h('div', { class: 'ui-body' }, this._listPane(), this._detailPane());
        // [ADDED v3.99.6] Drawn again for the window's new width: where the list and the card were scrolled to stays.
        const panes = ['.ui-list', '.ui-detail'];
        const scrolled = this._keepScroll ? panes.map(s => (root.querySelector(s) || {}).scrollTop || 0) : null;
        this._keepScroll = false;
        root.replaceChildren(top, this._statusLine(), body);
        if (scrolled) panes.forEach((s, i) => { const el = root.querySelector(s); if (el) el.scrollTop = scrolled[i]; });
        // [ADDED v3.97.2] A question opened by a button below - Apply - is shown where the eye is: it opened out of sight,
        // above the cards, and the user's card was never saved (2026-11-19).
        const ask = this.box && ['confirm', 'target'].includes(this.box.kind) ? root.querySelector('.ui-confirm, .ui-target') : null;
        if (ask && typeof ask.scrollIntoView === 'function') requestAnimationFrame(() => ask.scrollIntoView({ block: 'nearest' }));
        // [ADDED v3.99.0] The design conversation shows its newest words.
        const log = root.querySelector('#uiChat');
        if (log) log.scrollTop = log.scrollHeight;
        // [ADDED v3.97.3] And what a save did, once, when it is new - a refusal shown out of sight looked like nothing.
        const said = this.result && this._resultSeen !== this.result ? root.querySelector('#uiResult') : null;
        if (said) {
            this._resultSeen = this.result;
            if (typeof said.scrollIntoView === 'function') requestAnimationFrame(() => said.scrollIntoView({ block: 'nearest' }));
        }
    }

    _statusLine() {
        const r = this.report;
        const parts = [];
        if (this.busy) parts.push(h('span', { class: 'ui-busy', text: this.busy }));
        if (this.error) parts.push(h('span', { class: 'ui-error', text: this.error }));
        if (this.message) parts.push(h('span', { class: 'ui-ok', text: this.message }));
        if (r && !this.single) {
            const s = r.summary || {};
            parts.push(h('span', { class: 'ui-summary', text: `${s.cards || 0} cards on ${s.dashboards || 0} dashboard${s.dashboards === 1 ? '' : 's'}` +
                (s.libi ? ` · ${s.libi} would break without LIBI` : '') + ` · ${(s.error || 0) + (s.warning || 0)} to check · ${(s.info || 0) + (s.idea || 0)} ideas` }));
            if (r.record_unreadable) parts.push(h('span', { class: 'ui-error', text: 'ui.json could not be read: LIBI makes nothing until it can.' }));
        }
        return h('div', { class: 'ui-status' }, parts);
    }

    /** [CHANGED v3.97.1] The cards in groups - the user (2026-11-19): "all the cards in a mess; sort them by climate,
     *  lighting, locations": by category (the first way), by room, or by dashboard. A long list shows its groups folded,
     *  each with how many cards it holds and the worst of them; a tap opens one. */
    _listPane() {
        const pane = h('div', { class: 'ui-list' });
        if (!this.single) {
            const chips = h('div', { class: 'ui-filters' }, ...[['problems', 'To check'], ['ideas', 'Ideas'], ['changed', 'Changed by LIBI'], ['all', 'All']].map(([id, words]) =>
                h('button', { class: `ui-chip${this.filter === id ? ' on' : ''}`, 'data-filter': id, text: words, onclick: () => { this.filter = id; this.openGroups = null; this.render(); } })));
            pane.appendChild(chips);
            pane.appendChild(h('div', { class: 'ui-filters ui-groupby' }, h('span', { class: 'ui-note', text: 'Sort by' }),
                ...[['category', 'Category'], ['room', 'Room'], ['dashboard', 'Dashboard']].map(([id, words]) =>
                    h('button', { class: `ui-chip${this.groupBy === id ? ' on' : ''}`, 'data-group-by': id, text: words, onclick: () => { this.groupBy = id; this.openGroups = null; this.render(); } }))));
            const thermostats = this._items().filter(i => i.findings.some(f => f.code === 'old_card') && i.editable);
            if (thermostats.length > 1) {
                pane.appendChild(h('button', { class: 'btn ui-all', id: 'uiAllModern', text: `Make all ${thermostats.length} thermostat cards modern…`,
                    onclick: () => this._prepareAll(thermostats) }));
            }
        }
        const items = this._visible();
        if (!items.length && this.report) {
            pane.appendChild(h('div', { class: 'ui-empty', text: this.filter === 'problems' ? 'Nothing to check: every card reads right and works without LIBI.' : 'Nothing here.' }));
        }
        const groups = this.single ? [{ key: 'single', title: '', items }] : this._groups(items);
        const fold = !this.single && items.length > 12;
        for (const g of groups) {
            const open = !fold || !!(this.openGroups && this.openGroups.has(g.key));
            if (g.title) {
                pane.appendChild(h('button', { class: `ui-cat${open ? ' open' : ''}`, 'data-group': g.key, 'aria-expanded': String(open),
                    onclick: () => this._toggleGroup(g.key, open) },
                h('span', { class: `ui-dot lvl-${this._worst(g.items)}` }),
                h('span', { class: 'ui-cat-name', dir: 'ltr' }, h('bdi', { text: g.title })),
                h('span', { class: 'ui-cat-count', text: String(g.items.length) }),
                fold ? h('span', { class: 'ui-cat-fold', 'aria-hidden': 'true', text: open ? '▾' : '▸' }) : null));
            }
            if (open) for (const item of g.items) pane.appendChild(this._itemRow(item));
        }
        for (const res of (this.report && !this.single && this.filter !== 'ideas' && this.report.resources) || []) {
            for (const f of res.findings) {
                pane.appendChild(h('div', { class: 'ui-res' },
                    h('span', { class: `ui-dot lvl-${f.level}` }),
                    h('span', { class: 'ui-item-main' }, h('span', { class: 'ui-item-label', text: 'Dashboard resource' }), h('span', { class: 'ui-item-sub', dir: 'ltr', text: f.text })),
                    f.fix && f.fix.kind === 'resource_delete' ? h('button', { class: 'btn btn-ghost', 'data-res': res.id, text: 'Remove it…',
                        onclick: () => this._confirm(`Remove the resource ${res.url} from the dashboards? Home Assistant stops asking the browser for it; nothing else changes.`,
                            'Remove', () => this._removeResource(res), false, `res:${res.id}`) }) : null));
                // [CHANGED v3.98.0] its question under it - drawn beside a chosen card only, it was not drawn at all
                if (this.box && this.box.where === `res:${res.id}`) pane.appendChild(this._box(null));
            }
        }
        const file = this._cardFileRow();
        if (file) pane.appendChild(file);
        if (file && this.box && this.box.where === 'cardfile') pane.appendChild(this._box(null));
        return pane;
    }

    /** [ADDED v3.98.0] LIBI's card file: the cards it draws, what deleting LIBI leaves, the way back to the original cards. */
    _cardFileRow() {
        const lc = this.report && !this.single && this.filter !== 'ideas' ? this.report.libi_cards : null;
        const cf = (this.report && this.report.card_file) || {};
        if (!lc || !(lc.cards.length || (cf.installed && cf.ours))) return null;
        const n = lc.cards.length;
        const broken = n > 0 && (!cf.installed || !lc.resource);
        const old = !broken && cf.installed && cf.ours && cf.version !== cf.current;
        const words = [n ? `Used by ${n} card${n === 1 ? '' : 's'}.` : 'No card uses it now.',
            'It is /config/www/libi/libi-cards.js, a dashboard resource as a HACS card is: if LIBI is deleted, the cards keep their design.'];
        if (n && !cf.installed) words.push('The file is missing: Home Assistant shows an error in their place.');
        else if (n && !lc.resource) words.push('The dashboards do not load it: Home Assistant shows an error in their place.');
        else if (old) words.push(`It is version ${cf.version}; this LIBI has ${cf.current}.`);
        words.push('To delete the designs - before deleting LIBI, or any time - put the original cards back.');
        const back = n ? `Put ${n} card${n === 1 ? '' : 's'} back to Home Assistant's own thermostat card? They show the device's own reading again. Then LIBI's card file and its resource are removed. LIBI keeps each dashboard as it is now: Versions puts it back.`
            : "Remove LIBI's card file and its resource? No card uses it.";
        return h('div', { class: 'ui-res ui-cardfile', id: 'uiCardFile' },
            h('span', { class: `ui-dot lvl-${broken ? 'error' : 'info'}` }),
            h('span', { class: 'ui-item-main' }, h('span', { class: 'ui-item-label', text: "LIBI's card file" }),
                h('span', { class: 'ui-item-sub', dir: 'ltr', text: words.join(' ') })),
            h('span', { class: 'ui-box-acts' },
                broken || old ? h('button', { class: 'btn btn-ghost', id: 'uiCardFileLoad', text: broken ? 'Load it…' : 'Update it…', disabled: !!this.busy,
                    onclick: () => this._confirm(`${broken ? 'Load' : 'Update'} LIBI's card file? LIBI puts it in /config/www/libi and among the dashboard resources, as a HACS card is.`,
                        broken ? 'Load it' : 'Update it', () => this._loadCardFile(), false, 'cardfile') }) : null,
                h('button', { class: 'btn btn-ghost', id: 'uiPutBack', text: n ? 'Put the original cards back…' : 'Remove it…', disabled: !!this.busy,
                    onclick: () => this._confirm(back, n ? 'Put them back' : 'Remove it', () => this._putBack(), true, 'cardfile') })));
    }

    /** One card in the list: its name (as written, in any language - isolated in the line), its worst finding (an English
     *  sentence, left to right), and where it is. */
    _itemRow(item) {
        const worst = item.findings[0];
        const where = this.single || this.groupBy === 'dashboard' ? item.type : `${item.dashboard_title} ▸ ${item.view_title}`;
        return h('button', { class: `ui-item${this._key(item) === this.selKey ? ' sel' : ''}`, 'data-key': this._key(item),
            onclick: () => {
                if (this._key(item) !== this.selKey) this.chat = null;  // [ADDED v3.99.0] a conversation is one card's
                this.selKey = this._key(item); this.after = null; this.edit = null; this.naming = null; this.box = null; this.result = null; this.detailOpen = true; this.message = ''; this.error = ''; this.render();
            } },
        h('span', { class: `ui-dot lvl-${worst ? worst.level : 'ok'}` }),
        h('span', { class: 'ui-item-main' },
            h('span', { class: 'ui-item-label', dir: 'ltr' }, h('bdi', { text: item.label })),
            h('span', { class: 'ui-item-sub', dir: 'ltr', text: worst ? worst.text : `${item.type} · nothing to check` })),
        h('span', { class: 'ui-item-type', dir: 'ltr' }, h('bdi', { text: where })));
    }

    /** [ADDED v3.97.1] The groups of the list: by category in LIBI's order (ui.CATEGORIES, sent with the scan), by room
     *  (alphabetical, the cards in no room last), or by dashboard and view as they are. */
    _groups(items) {
        const map = new Map();
        const add = (key, title, item) => {
            if (!map.has(key)) map.set(key, { key, title, items: [] });
            map.get(key).items.push(item);
        };
        for (const item of items) {
            if (this.groupBy === 'room') add(`r:${item.area || ''}`, item.area || 'No room', item);
            else if (this.groupBy === 'dashboard') add(`d:${item.dashboard}|${item.view}`, `${item.dashboard_title} ▸ ${item.view_title}`, item);
            else add(`c:${item.category || 'Other'}`, item.category || 'Other', item);
        }
        const groups = [...map.values()];
        if (this.groupBy === 'category') {
            const order = (this.report && this.report.categories) || [];
            const rank = (g) => { const i = order.indexOf(g.title); return i === -1 ? order.length : i; };
            groups.sort((a, b) => rank(a) - rank(b));
        } else if (this.groupBy === 'room') {
            groups.sort((a, b) => ((a.key === 'r:') - (b.key === 'r:')) || a.title.localeCompare(b.title));
        }
        return groups;
    }

    _worst(items) {
        const order = ['error', 'warning', 'info', 'idea'];
        let best = order.length;
        for (const item of items) for (const f of item.findings) { const i = order.indexOf(f.level); if (i !== -1 && i < best) best = i; }
        return order[best] || 'ok';
    }

    _toggleGroup(key, open) {
        if (!this.openGroups) this.openGroups = new Set();
        if (open) this.openGroups.delete(key);
        else this.openGroups.add(key);
        this.render();
    }

    _detailPane() {
        const pane = h('div', { class: 'ui-detail' });
        const item = this._selected();
        if (!item) {
            pane.appendChild(h('div', { class: 'ui-empty', text: this.report ? 'Choose a card on the left.' : '' }));
            return pane;
        }
        pane.appendChild(h('button', { class: 'btn btn-ghost ui-back phone-only', id: 'uiBack', text: '‹ The list', onclick: () => { this.detailOpen = false; this.render(); } }));
        // [CHANGED v3.99.7] And a pencil by its name: its name and category in LIBI's list - the user (2026-11-30): "change
        // the card's name as the list shows it". A name LIBI keeps is said so.
        const naming = !this.single && !!this.naming && this.naming.key === this._key(item);
        const named = item.named ? (item.named.name ? ' · named in LIBI' : ' · sorted in LIBI') : '';
        pane.appendChild(h('div', { class: 'ui-detail-head', dir: 'ltr' },
            h('div', { class: 'ui-detail-name' }, h('b', {}, h('bdi', { text: item.label })),
                this.single || naming ? null : h('button', { class: 'btn btn-ghost ui-pencil', id: 'uiNameIt', text: '✎', disabled: !!this.busy,
                    title: 'Its name and category in LIBI\'s list', 'aria-label': 'Its name and category in LIBI\'s list', onclick: () => this._startNaming(item) })),
            h('span', { class: 'ui-item-sub' }, h('bdi', { text: this.single ? `${item.type} · a NET's card` : `${item.type} · ${item.dashboard_title} ▸ ${item.view_title}${named}${item.editable ? '' : ' · a YAML dashboard: copy the YAML'}` }))));
        if (naming) pane.appendChild(this._nameBox(item));
        // [CHANGED v3.99.5] The card as it is first, the new card beside it - the user (2026-11-29): "one next to the
        // other at the top" - and Apply under the two. Only the way back and the card's name are above them.
        pane.appendChild(this._stage(item));
        if (this.after) pane.appendChild(this._newCard(item));
        else if (this.single) pane.appendChild(this._asItIs(item));  // [ADDED v3.99.8] a NET's card: copied or added as it is
        // [ADDED v3.97.2] What Apply or Back to the original did, here - not only in the line at the top.
        if (this.result) pane.appendChild(h('div', { class: `ui-result ${this.result.ok ? 'ok' : 'bad'}`, id: 'uiResult', role: 'status', dir: 'ltr', text: this.result.text }));
        const list = h('div', { class: 'ui-findings' });
        for (const f of item.findings) list.appendChild(this._findingRow(item, f));
        if (!item.findings.length) list.appendChild(h('div', { class: 'ui-ok', text: 'This card reads right and works without LIBI.' }));
        pane.appendChild(list);
        pane.appendChild(h('div', { class: 'ui-acts' },
            h('button', { class: 'btn', id: 'uiModern', text: 'Modern card', disabled: !!this.busy, onclick: () => this._modern(item) }),
            h('button', { class: 'btn btn-ghost', id: 'uiConvert', text: 'Convert a value…', onclick: () => this._openConvert(item) }),
            this.report && this.report.ai ? h('button', { class: 'btn btn-ghost', id: 'uiAiOpen', text: 'Design with AI…', onclick: () => this._openChat() }) : null,
            !this.single && item.editable ? h('button', { class: 'btn btn-ghost', id: 'uiVersions', text: 'Versions', onclick: () => this._versions(item) }) : null));
        if (this.box && !this.box.where) pane.appendChild(this._box(item));
        if (this.chat && this.report && this.report.ai) pane.appendChild(this._chatBox(item));
        return pane;
    }

    // ------------------------------------------------------------------------------------------ its name in LIBI

    /** [ADDED v3.99.7] The card's name and category in LIBI's list - the user (2026-11-30): "the TV remote shows
     *  vertical-stack; I want it 'TV remote', under Media". The name LIBI keeps for it, if any, to change. */
    _startNaming(item) {
        const named = item.named || {};
        this.naming = { key: this._key(item), name: named.name || '', category: named.category || '', error: '' };
        this.render();
        const field = this.root.querySelector('#uiNameText');
        if (field && typeof field.focus === 'function') field.focus();
    }

    /** [ADDED v3.99.7] Its name - in any language, as typed: a value, never markup - and its category, or LIBI's own. */
    _nameBox(item) {
        const n = this.naming;
        const auto = item.auto_label || item.label;
        const field = h('input', { type: 'text', id: 'uiNameText', dir: 'auto', maxlength: MAX_WORDS, 'aria-label': 'Its name in LIBI\'s list', placeholder: auto });
        field.value = n.name;
        field.addEventListener('input', () => { n.name = field.value; });
        field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!this.busy) this._saveName(item); } });
        const cats = (this.report && Array.isArray(this.report.categories)) ? this.report.categories : [];
        const pick = h('select', { id: 'uiNameCategory', 'aria-label': 'Its category in LIBI\'s list' },
            h('option', { value: '', text: `As LIBI sorts it: ${item.auto_category || item.category || 'Other'}` }), ...cats.map(c => h('option', { value: c, text: c })));
        pick.value = cats.includes(n.category) ? n.category : '';
        pick.addEventListener('change', () => { n.category = pick.value; });
        return h('div', { class: 'ui-box ui-name-box', id: 'uiNameBox' },
            h('div', { class: 'ui-box-title', text: 'Its name and category in LIBI\'s list' }),
            h('label', { class: 'ui-prop' }, h('span', { text: 'Name - in any language' }), field),
            h('label', { class: 'ui-prop' }, h('span', { text: 'Category' }), pick),
            h('div', { class: 'ui-note', text: `LIBI's own: the card on the dashboard does not change. Empty, it is named as LIBI names it - ${auto}.` }),
            n.error ? h('div', { class: 'ui-error', id: 'uiNameError', role: 'alert', text: n.error }) : null,
            this.busy ? h('div', { class: 'ui-busy', role: 'status', text: this.busy }) : null,
            h('div', { class: 'ui-box-acts' },
                h('button', { class: 'btn', id: 'uiNameSave', text: 'Save', disabled: !!this.busy, onclick: () => this._saveName(item) }),
                item.named ? h('button', { class: 'btn btn-ghost', id: 'uiNameAuto', text: 'As LIBI names it', disabled: !!this.busy, onclick: () => this._saveName(item, true) }) : null,
                h('button', { class: 'btn btn-ghost', id: 'uiNameCancel', text: 'Cancel', disabled: !!this.busy, onclick: () => { this.naming = null; this.render(); } })));
    }

    /** [ADDED v3.99.7] Kept by LIBI (libi/ui_name), then shown: the list names and sorts the card so. Only what LIBI
     *  answered is shown as kept. auto: named and sorted as LIBI does it again. */
    async _saveName(item, auto = false) {
        const n = this.naming;
        if (!n || this.busy) return;
        let name = auto ? '' : String(n.name || '').split(/\s+/).filter(Boolean).join(' ');
        if (name && name === item.auto_label) name = '';  // LIBI's own name: it follows the card
        const category = auto ? '' : n.category || '';
        this.busy = 'Saving its name…';
        n.error = '';
        this.render();
        try {
            const res = await this._ws({ type: 'libi/ui_name', url_path: item.dashboard || null, path: item.path || [], card: item.card,
                name_id: (item.named && item.named.name_id) || '', name, category });
            const named = res && res.named && typeof res.named === 'object' ? res.named : null;
            if (item.auto_label === undefined) item.auto_label = item.label;
            if (item.auto_category === undefined) item.auto_category = item.category;
            item.named = named;
            item.label = (named && named.name) || item.auto_label;
            item.category = (named && named.category) || item.auto_category;
            this.naming = null;
            this.message = named ? `LIBI's list shows it as ${item.label}, under ${item.category}.` : 'LIBI names and sorts it as before.';
            // its group open in a long list - where it is now
            if (this.groupBy === 'category') { if (!this.openGroups) this.openGroups = new Set(); this.openGroups.add(`c:${item.category || 'Other'}`); }
        } catch (err) {
            n.error = this.panel._staleBackend ? (this.panel._staleBackend(err) || this._err(err)) : this._err(err);
        }
        this.busy = '';
        this.render();
    }

    /** [ADDED v3.99.7] The names the user gave the cards LIBI just saved go with them: given again with each card as Home
     *  Assistant read it back - so the list names it so after the card changed. What could not be kept is said. */
    async _keepNames(urlPath, changes, check) {
        const lost = [];
        for (const ch of changes) {
            const was = this._items().find(i => (i.dashboard || '') === (urlPath || '') && samePath(i.path || [], ch.path || []));
            const named = was && was.named;
            const now = getAt(check, ch.path);
            if (!named || !named.name_id || !isCard(now)) continue;
            try {
                await this._ws({ type: 'libi/ui_name', url_path: urlPath, path: ch.path, card: now, name_id: named.name_id,
                    name: named.name || '', category: named.category || '' });
            } catch (err) {
                console.warn('[libi] UI: a card\'s name in LIBI was not kept with it', err);
                lost.push(`${named.name || was.label} (${this._err(err)})`);
            }
        }
        if (lost.length) this._namesLost = `${this._namesLost || ''} The name LIBI's list gives ${lost.join(', ')} could not be kept with the card.`;
    }

    /** [ADDED v3.99.7] What _keepNames could not keep, said once with what the save did. */
    _lostNames() {
        const said = this._namesLost || '';
        this._namesLost = '';
        return said;
    }

    /** [ADDED v3.99.0] Design with AI opened - or, open, its words to type. */
    _openChat() {
        if (!this.chat) this.chat = { turns: [], text: '' };
        this.render();
        const area = this.root.querySelector('#uiAiText');
        if (area && typeof area.focus === 'function') area.focus();
    }

    /** [ADDED v3.99.0] The design conversation - the user (2026-11-25): "in the design chat I need the chat to go on". What
     *  was asked and what the AI said, the newest last; each request goes on from the new card ([CHANGED v3.99.5] at
     *  the top of the page). Everything in it is text (textContent): the user's words and the model's. */
    _chatBox(item) {
        const chat = this.chat;
        const going = chat.turns.length > 0;
        const log = going ? h('div', { class: 'ui-chat', id: 'uiChat', role: 'log' }, chat.turns.flatMap(turn => [
            h('div', { class: 'ai-msg user', dir: 'auto', text: turn.request }),
            h('div', { class: `ai-msg ${turn.ok ? 'ai' : 'error'}`, dir: 'auto', text: turn.reply })])) : null;
        const area = h('textarea', { class: 'ui-ai-text', id: 'uiAiText', rows: 3, dir: 'auto',
            placeholder: going ? 'What to change now - a lighter yellow, the buttons in light blue…' : 'A modern card in green, big and easy to read, with the modes and the fan…' });
        area.value = chat.text || '';
        area.addEventListener('input', () => { chat.text = area.value; });
        // as in LIBI's AI chat: Enter sends, Shift+Enter is a new line
        area.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!this.busy) this._designAi(item, area.value); }
        });
        return h('div', { class: 'ui-box ui-chat-box' }, h('div', { class: 'ui-box-title', text: 'Design with AI' }), log, area,
            h('div', { class: 'ui-note', text: 'The AI proposes a card of Home Assistant\'s own - or LIBI\'s thermostat card, for a background or buttons of a colour, or a reading LIBI fixed; LIBI checks it - cards Home Assistant can draw, this card\'s devices, their own actions - and shows it before anything changes.' }),
            going ? h('div', { class: 'ui-note', id: 'uiChatHow', text: 'Each request goes on from the new card at the top, with what you asked before. Start over: from the card as it is.' }) : null,
            this.busy ? h('div', { class: 'ui-busy', role: 'status', text: this.busy }) : null,
            h('div', { class: 'ui-box-acts' },
                h('button', { class: 'btn', id: 'uiAiGo', text: going ? 'Send' : 'Design', disabled: !!this.busy, onclick: () => this._designAi(item, area.value) }),
                going || this.after ? h('button', { class: 'btn btn-ghost', id: 'uiAiRestart', text: 'Start over', disabled: !!this.busy, onclick: () => this._restartChat() }) : null));
    }

    /** [ADDED v3.99.0] The conversation begun again: no request before, no new card - the card as it is. */
    _restartChat() {
        this.chat = { turns: [], text: '' };
        this.after = null;
        this.edit = null;  // [ADDED v3.99.6]
        this.error = '';
        if (this.box && this.box.where === 'after') this.box = null;
        this.render();
    }

    _findingRow(item, f) {
        const acts = [];
        const fix = f.fix || {};
        if (fix.kind === 'scale') acts.push(h('button', { class: 'btn btn-ghost', 'data-fix': f.code, text: `Fix it: ${f.fix.value} → ${f.fix.fixed}…`, onclick: () => this._openFix(item, f) }));
        if (fix.kind === 'precision') acts.push(h('button', { class: 'btn btn-ghost', 'data-fix': f.code, text: `Show ${fix.decimals} decimal${fix.decimals === 1 ? '' : 's'}`,
            onclick: () => this._confirm(`Show ${f.entity} with ${fix.decimals} decimal${fix.decimals === 1 ? '' : 's'} everywhere in Home Assistant? It is the sensor's own setting.`,
                'Set it', () => this._precision(f)) }));
        if (fix.kind === 'rename') acts.push(h('button', { class: 'btn btn-ghost', 'data-fix': f.code, text: 'Rename…', onclick: () => { this.box = { kind: 'rename', finding: f, name: fix.suggestion || '' }; this.render(); } }));
        if (fix.kind === 'days_row') acts.push(h('button', { class: 'btn btn-ghost', 'data-fix': f.code, text: 'Make it Home Assistant\'s own…', onclick: () => this._planDays(item, f) }));
        // [ADDED v3.97.2] A card LIBI changed: its original, kept for good.
        if (fix.kind === 'original') {
            acts.push(h('button', { class: 'btn btn-ghost', 'data-fix': f.code, text: 'Back to the original…',
                onclick: () => this._confirm('Put this card back as it was before LIBI changed it? LIBI keeps the dashboard as it is now: Versions puts it back.',
                    'Back to the original', () => this._restoreCard(item, f)) }));
            acts.push(h('button', { class: 'btn btn-ghost', 'data-yaml': f.code, text: 'Its YAML',
                onclick: () => { this.box = { kind: 'yaml', title: 'The original card', yaml: f.original_yaml || '' }; this.render(); } }));
        }
        if (fix.kind === 'faceplate') acts.push(h('button', { class: 'btn btn-ghost', 'data-fix': f.code, text: 'Show the modern card', onclick: () => this._modern(item) }));
        // [ADDED v3.98.0] The card as it is, in one card - and the file such a card needs, when the dashboards lack it.
        if (fix.kind === 'libi_card') acts.push(h('button', { class: 'btn', 'data-fix': f.code, text: 'Fix it in this card', disabled: !!this.busy, onclick: () => this._sameCard(item) }));
        if (fix.kind === 'card_file') acts.push(h('button', { class: 'btn', 'data-fix': f.code, text: "Load LIBI's card file…", disabled: !!this.busy,
            onclick: () => this._confirm("Load LIBI's card file? LIBI puts it in /config/www/libi and among the dashboard resources, as a HACS card is.", 'Load it', () => this._loadCardFile()) }));
        return h('div', { class: `ui-finding lvl-${f.level}`, 'data-code': f.code },
            h('span', { class: `ui-badge lvl-${f.level}`, text: LEVELS[f.level] || f.level }),
            h('span', { class: 'ui-finding-text', dir: 'ltr', text: f.text }),  // [CHANGED v3.97.1] an English sentence; a name in it keeps its own way
            acts.length ? h('span', { class: 'ui-finding-acts' }, acts) : null);
    }

    _box(item) {
        const b = this.box;
        if (b.kind === 'confirm') {
            return h('div', { class: 'ui-box ui-confirm' }, h('div', { dir: 'auto', text: b.text }),
                h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn btn-ghost', id: 'uiNo', text: 'Cancel', onclick: () => { this.box = null; this.render(); } }),
                    h('button', { class: `btn${b.danger ? ' danger' : ''}`, id: 'uiYes', text: b.yes, disabled: !!this.busy, onclick: () => { const run = b.run; this.box = null; run(); } })));
        }
        if (b.kind === 'rename') {
            const input = h('input', { type: 'text', id: 'uiRenameText', dir: 'auto', value: b.name || '' });
            input.addEventListener('input', () => { b.name = input.value; });
            return h('div', { class: 'ui-box' }, h('div', { class: 'ui-box-title', text: `Rename ${b.finding.entity} in Home Assistant` }), input,
                h('div', { class: 'ui-note', text: 'The name Home Assistant shows everywhere - its history and voice assistants too. The entity id stays.' }),
                h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn', id: 'uiRenameGo', text: 'Rename', disabled: !!this.busy, onclick: () => this._rename(b.finding, input.value) })));
        }
        if (b.kind === 'fix') return this._fixBox(item, b);
        if (b.kind === 'versions') return this._versionsBox(item, b);
        if (b.kind === 'style') return this._styleBox(b);
        if (b.kind === 'all') return this._allBox(b);
        if (b.kind === 'target') return this._targetBox(b);
        if (b.kind === 'yaml') return this._yamlBox(b);
        return h('div');
    }

    // ------------------------------------------------------------------------------------------ values

    _numericSources(item) {
        const out = [];
        for (const eid of item.entities || []) {
            const st = this.hass.states[eid];
            if (!st) continue;
            if (!isNaN(parseFloat(st.state)) && isFinite(st.state)) out.push({ entity: eid, attribute: null, label: `${st.attributes.friendly_name || eid}`, value: st.state });
            for (const [attr, value] of Object.entries(st.attributes || {})) {
                if (typeof value === 'number' && !['supported_features', 'supported_color_modes', 'min_temp', 'max_temp', 'target_temp_step', 'min', 'max', 'step'].includes(attr)) {
                    out.push({ entity: eid, attribute: attr, label: `${st.attributes.friendly_name || eid} · ${attr.replace(/_/g, ' ')}`, value: String(value) });
                }
            }
        }
        return out;
    }

    _openFix(item, f) {
        const fix = f.fix;
        this.box = { kind: 'fix', spec: { kind: 'scale', entity: fix.entity, attribute: fix.attribute, factor: fix.factor, above: fix.above, decimals: fix.decimals }, plan: null };
        this.render();
        this._planFix();
    }

    _openConvert(item) {
        const sources = this._numericSources(item);
        const first = sources[0];
        this.box = { kind: 'fix', convert: true, sources, spec: first ? { kind: 'multiply', entity: first.entity, attribute: first.attribute, rate: '', decimals: 2 } : null, plan: null };
        this.render();
    }

    _fixBox(item, b) {
        const box = h('div', { class: 'ui-box ui-fix' }, h('div', { class: 'ui-box-title', text: b.convert ? 'Convert a value' : 'Fix the value' }));
        if (!b.spec) {
            box.appendChild(h('div', { class: 'ui-note', text: 'This card shows no number LIBI can convert.' }));
            return box;
        }
        const spec = b.spec;
        if (b.convert) {
            const src = h('select', { id: 'uiFixSource' }, ...b.sources.map((s, i) => h('option', { value: String(i), text: `${s.label} (${s.value})`,
                selected: s.entity === spec.entity && (s.attribute || null) === (spec.attribute || null) })));
            src.addEventListener('change', () => { const s = b.sources[Number(src.value)]; spec.entity = s.entity; spec.attribute = s.attribute; b.plan = null; this.render(); });
            const kind = h('select', { id: 'uiFixKind' }, ...FIX_KINDS.map(k => h('option', { value: k.id, text: `${k.sign} ${k.words}`, selected: k.id === spec.kind })));
            kind.addEventListener('change', () => { spec.kind = kind.value; b.plan = null; this.render(); });
            const amount = h('input', { type: 'text', id: 'uiFixAmount', placeholder: spec.kind === 'multiply' ? '3.7, or input_number.usd_to_ils' : '10', dir: 'ltr',
                value: String(spec.kind === 'multiply' ? (spec.rate ?? '') : spec.kind === 'offset' ? (spec.offset ?? '') : (spec.factor ?? '')) });
            amount.addEventListener('change', () => {
                const raw = amount.value.trim();
                const num = Number(raw);
                const value = raw !== '' && isFinite(num) ? num : raw;
                if (spec.kind === 'multiply') spec.rate = value; else if (spec.kind === 'offset') spec.offset = value; else spec.factor = value;
                b.plan = null;
            });
            const unit = h('input', { type: 'text', id: 'uiFixUnit', placeholder: 'Unit: ILS, °C, kW…', dir: 'ltr', value: spec.unit || '' });
            unit.addEventListener('change', () => { spec.unit = unit.value.trim() || undefined; b.plan = null; });
            box.appendChild(h('div', { class: 'ui-fix-row' }, src));
            box.appendChild(h('div', { class: 'ui-fix-row' }, kind, spec.kind === 'round' ? null : amount, unit));
            box.appendChild(h('div', { class: 'ui-note', text: 'A rate that changes - the dollar - is best kept in a helper you set: Make a rate helper, then multiply by it.' }));
            box.appendChild(h('button', { class: 'btn btn-ghost', id: 'uiRateHelper', text: 'Make a rate helper…', onclick: () => this._makeRate(b) }));
        }
        const decimals = h('select', { id: 'uiFixDecimals' }, ...[0, 1, 2, 3, 4].map(n => h('option', { value: String(n), text: `${n} decimal${n === 1 ? '' : 's'}`, selected: Number(spec.decimals) === n })));
        decimals.addEventListener('change', () => { spec.decimals = Number(decimals.value); b.plan = null; });
        box.appendChild(h('div', { class: 'ui-fix-row' }, decimals, h('button', { class: 'btn btn-ghost', id: 'uiFixPlan', text: 'Show the result', onclick: () => this._planFix() })));
        const p = b.plan;
        if (p && p.ok) {
            const name = h('input', { type: 'text', id: 'uiFixName', dir: 'auto', value: b.name ?? p.name });
            name.addEventListener('input', () => { b.name = name.value; });
            box.appendChild(h('div', { class: 'ui-fix-result', dir: 'auto', text: `${p.before} → ${p.now}${p.unit_of_measurement ? ' ' + p.unit_of_measurement : ''}` }));
            box.appendChild(h('div', { class: 'ui-note', text: p.existing
                ? `${p.existing} already holds this value - LIBI uses it, and makes nothing.`
                : 'A template sensor of Home Assistant\'s own (Settings ▸ Helpers): cards, history and automations see this value, and it keeps working without LIBI.' }));
            if (!p.existing) box.appendChild(h('div', { class: 'ui-fix-row' }, h('label', { for: 'uiFixName', text: 'Name' }), name));
            box.appendChild(h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn', id: 'uiFixMake', text: p.existing ? 'Use it' : 'Make the helper', disabled: !!this.busy, onclick: () => this._makeFix(item) })));
        } else if (p && !p.ok) {
            box.appendChild(h('div', { class: 'ui-error', text: p.error }));
        }
        return box;
    }

    async _planFix() {
        const b = this.box;
        if (!b || b.kind !== 'fix' || !b.spec) return;
        try {
            b.plan = await this._ws({ type: 'libi/ui_fix_plan', spec: b.spec });
        } catch (err) {
            b.plan = { ok: false, error: this._err(err) };
        }
        this.render();
    }

    async _makeFix(item) {
        const b = this.box;
        if (!b || !b.plan || !b.plan.ok) return;
        this.busy = 'Making the helper…';
        this.render();
        try {
            const spec = { ...b.plan.spec, name: (b.name ?? b.plan.name) || b.plan.name };
            const res = await this._ws({ type: 'libi/ui_fix_create', spec });
            this.message = res.created ? `Made ${res.entity_id}: ${res.now}` : `Uses ${res.entity_id}: ${res.now}`;
            if (res.created && res.recorded === false) this.error = 'The helper was made, but LIBI could not record it in ui.json.';
            this.box = null;
            this.busy = '';
            await this._waitFor(res.entity_id);
            // [CHANGED v3.98.1] The value fixed - and the card as it is. Never the modern card here: the user (2026-11-22)
            // "only asked to fix the decimal point", and it showed a new card in the house colour, light green. A
            // thermostat card reads it from the helper in its own look (Fix it in this card); any other card says what
            // is left to do, its modern card one choice among them.
            await this._scan();
            const now = this._selected();
            if (now && now.findings.some(f => f.fix && f.fix.kind === 'libi_card')) await this._sameCard(now);
            return;
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    async _makeRate(b) {
        const name = 'Exchange rate';
        this.busy = 'Making the rate helper…';
        this.render();
        try {
            const res = await this._ws({ type: 'input_number/create', name, min: 0, max: 100000, step: 0.0001, mode: 'box', initial: 1 });
            const eid = `input_number.${res.id || res.object_id}`;
            await this._waitFor(eid);
            b.spec.kind = 'multiply';
            b.spec.rate = eid;
            b.plan = null;
            this.message = `Made ${eid}: set today's rate on it (its card, or Settings ▸ Helpers), then show the result.`;
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    async _waitFor(eid, ms = 5000) {
        const end = Date.now() + ms;
        while (Date.now() < end) {
            if (this.hass && this.hass.states && this.hass.states[eid]) return true;
            await new Promise(r => setTimeout(r, 150));
        }
        return false;
    }

    async _precision(f) {
        try {
            await this._ws({ type: 'config/entity_registry/update', entity_id: f.entity, options_domain: 'sensor', options: { display_precision: f.fix.decimals } });
            this.message = `${f.entity} shows ${f.fix.decimals} decimal${f.fix.decimals === 1 ? '' : 's'} now.`;
            await this._scan();
        } catch (err) {
            this.error = this._err(err);
            this.render();
        }
    }

    async _rename(f, name) {
        const value = String(name || '').trim();
        if (!value) { this.error = 'A name, please.'; this.render(); return; }
        try {
            await this._ws({ type: 'config/entity_registry/update', entity_id: f.entity, name: value });
            this.box = null;
            this.message = `${f.entity} is named ${value} now.`;
            await this._scan();
        } catch (err) {
            this.error = this._err(err);
            this.render();
        }
    }

    // ------------------------------------------------------------------------------------------ cards

    /** [ADDED v3.99.0] Whether the card a request was made for is still the one shown. An answer that comes back after
     *  another card was chosen is not that card's: offered there, Apply would put it in the other card's place. */
    _stillOn(key) {
        return this.open && this.selKey === key;
    }

    async _modern(item) {
        const key = this._key(item);
        this.busy = 'Making the modern card…';
        this.error = '';
        this.render();
        try {
            const res = await this._ws({ type: 'libi/ui_redesign', card: item.card });
            if (!this._stillOn(key)) { this.busy = ''; this.render(); return; }  // [ADDED v3.99.0]
            // [CHANGED v3.99.6] base: the card it was made from - Apply checks it is still the one on the dashboard
            if (res.ok) { this.after = { card: res.card, yaml: res.yaml, notes: res.notes || [], kind: 'modern', base: stable(item.card) }; this.edit = null; }
            else this.error = (res.notes || []).join(' ') || 'LIBI has no modern form for this card.';
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    async _designAi(item, text) {
        const request = String(text || '').trim();
        if (!request) { this.error = 'Say how the card should look.'; this.render(); return; }
        const chat = this.chat || (this.chat = { turns: [], text: '' });
        const key = this._key(item);
        // [ADDED v3.99.0] The design goes on from the new card - the AI's last, or the one Modern card made - with
        // what was asked before it. The card stays the dashboard's: what the AI may use, and what has nothing to apply.
        const msg = { type: 'libi/ui_design_ai', card: item.card, request };
        // [ADDED v3.99.1] the way this user's Home Assistant reads - it lays a grid's row that way (a remote's arrows)
        msg.rtl = haDir() === 'rtl';
        if (this.after && this.after.card) msg.draft = this.after.card;
        if (chat.turns.length) msg.history = chat.turns.slice(-MAX_TURNS).map(t => ({ request: t.request, reply: t.reply }));
        this.busy = 'The AI is designing the card…';
        this.error = '';
        this.render();
        try {
            const res = await this._ws(msg);
            // [ADDED v3.99.0] another card chosen meanwhile, or the conversation begun again: not this one's answer
            if (!this._stillOn(key) || this.chat !== chat) { this.busy = ''; this.render(); return; }
            const said = (Array.isArray(res.said) ? res.said : (res.notes || [])).filter(n => typeof n === 'string');
            // [CHANGED v3.98.1] The card as it is has nothing to apply; refused, what the AI said is shown with why.
            if (res.ok) {
                // what the AI said is in the conversation; LIBI's own notes under its card
                const own = new Set(Array.isArray(res.said) ? res.said : []);
                this.after = { card: res.card, yaml: res.yaml, notes: (res.notes || []).filter(n => !own.has(n)), kind: 'ai', unchanged: !!res.unchanged,
                    base: stable(item.card) };  // [CHANGED v3.99.6]
                this.edit = null;  // [ADDED v3.99.6] the AI's card beside the card now, as any new card
                chat.turns.push({ request, reply: said.join(' ') || 'The card is at the top.', ok: true });  // [CHANGED v3.99.5]
                if (this.box && this.box.where === 'after') this.box = null;  // an Apply asked of the card before
            } else {
                this.error = `LIBI did not take the AI's card: ${(res.errors || []).join(' ')}${(res.notes || []).length ? ` The AI said: ${res.notes.join(' ')}` : ''}`;
                chat.turns.push({ request, reply: this.error, ok: false });
            }
            chat.text = '';
        } catch (err) {
            this.error = this._err(err);  // the words stay in the box, to send again
        }
        this.busy = '';
        this.render();
    }

    /** A card Home Assistant draws, as on a dashboard - by its own engine. None where the engine is not there. */
    async _cardEl(config) {
        const key = stable(config);
        if (this._els.has(key)) return this._els.get(key);
        try {
            if (typeof window.loadCardHelpers !== 'function') return null;
            // [ADDED v3.98.1] LIBI's thermostat card is drawn by LIBI's card file: loaded first - the AI's card, and the
            // card now after a reload, when no dashboard has loaded it on this page yet.
            if (usesLibiCard(config)) await this._cardsScript().catch(() => null);
            const helpers = await window.loadCardHelpers();
            // [CHANGED v3.97.2] A copy: what LIBI later compares and saves is never handed to the card engine.
            // [CHANGED v3.99.0] LIBI's thermostat card as this LIBI's card file draws it (drawnAs).
            const el = helpers.createCardElement(drawnAs(JSON.parse(JSON.stringify(config))));
            el.hass = this.hass;
            this._els.set(key, el);
            // [ADDED v3.99.6] a card edited by hand is drawn anew at each change: the oldest not on the screen go
            for (const [k, old] of this._els) {
                if (this._els.size <= 30) break;
                if (!old.isConnected && k !== key) this._els.delete(k);
            }
            return el;
        } catch (e) {
            return null;
        }
    }

    /** A card Home Assistant draws, under its title: the card now ('before'), or the new one ('after').
     *  [CHANGED v3.99.5] Drawn the way the user's Home Assistant reads (haDir), as its dashboard draws it: the panel
     *  itself reads left to right, and a Hebrew remote's rows were drawn mirrored.
     *  [CHANGED v3.99.6] As wide as its dashboard draws it in this window (dashWidth) - the user (2026-11-29): "now the
     *  card looks enlarged" - its width in its title; and a pencil on it: "an edit mode, by a pencil on the NOW". */
    _preview(item, title, config, cls) {
        const size = this._dashSize(item);
        const width = Math.max(0, Math.round(size.width * 100) / 100);
        const slot = h('div', { class: 'ui-card-slot', dir: haDir() }, h('div', { class: 'ui-note', dir: 'ltr', text: 'Drawing…' }));
        this._drawInto(slot, config, cls);
        const pencil = this.edit ? null : h('button', { class: 'btn btn-ghost ui-pencil', id: cls === 'before' ? 'uiEditNow' : 'uiEditNew',
            title: 'Edit this card by hand', 'aria-label': 'Edit this card by hand', text: '✎', disabled: !!this.busy,
            onclick: () => this._startEdit(item, cls === 'after') });
        return h('div', { class: `ui-preview ${cls}`, style: `width: ${width}px` },
            h('div', { class: 'ui-preview-title' }, h('span', { class: 'ui-preview-name', title: `As wide as its dashboard draws it in this window: ${size.why}.`,
                text: `${title} · ${Math.round(width)}px` }), pencil), slot);
    }

    /** [ADDED v3.99.6] A card drawn into its place by Home Assistant's own engine; the card there before stays until it is -
     *  and a card asked for before it never takes its place. */
    _drawInto(slot, config, cls) {
        slot._libiConfig = config;
        this._cardEl(config).then(el => {
            if (slot._libiConfig !== config) return;
            if (el) slot.replaceChildren(el);
            else slot.replaceChildren(h('pre', { class: 'ui-yaml-mini', dir: 'ltr', text: JSON.stringify(config, null, 2) }));
            // [ADDED v3.98.1] Home Assistant could not draw the new card - its "Configuration error": not applied.
            const after = this.after;
            if (cls === 'after' && el && el.localName === 'hui-error-card' && after && after.card === config && !after.broken) {
                after.broken = true;
                this.render();
            }
        });
    }

    /** [ADDED v3.99.6] How wide the card's dashboard draws it in this window (dashWidth): the dashboard is as wide as this
     *  panel - beside Home Assistant's sidebar. A NET's card, on no dashboard yet: as a masonry view draws it. */
    _dashSize(item) {
        let view = null;
        if (!this.single && item) {
            const board = this.boards.find(b => (b.url_path || '') === (item.dashboard || ''));
            const views = board && board.config && Array.isArray(board.config.views) ? board.config.views : [];
            view = isCard(views[item.view]) ? views[item.view] : null;
        }
        const host = typeof this.root.getRootNode === 'function' ? this.root.getRootNode().host : null;
        const width = host && typeof host.getBoundingClientRect === 'function' ? host.getBoundingClientRect().width : 0;
        return dashWidth(view, item ? item.path || [] : [], item ? item.card : null, width || window.innerWidth, !!(this.hass && this.hass.dockedSidebar === 'docked'));
    }

    /** [ADDED v3.99.5] The card now and the new card - the AI's, the modern one, the card as it is in one card - side by
     *  side at the top of the page: the user (2026-11-29), "one next to the other at the top". Where two do not fit, a
     *  phone, the new card comes under the card now (.ui-stage).
     *  [CHANGED v3.99.6] Editing: the card as it is being made, and the editor beside it - the user (2026-11-29): "an
     *  edit mode on the right of the NOW". The card draws each change; it acts on no device meanwhile. */
    _stage(item) {
        const after = this.after;
        if (this.edit && after) return h('div', { class: 'ui-stage editing' }, this._preview(item, 'Editing', after.card, 'after'), this._editor(item));
        const names = { ai: 'The AI\'s card', manual: 'Edited by hand' };
        return h('div', { class: 'ui-stage' }, this._preview(item, 'Now', item.card, 'before'),
            after ? this._preview(item, names[after.kind] || 'After', after.card, 'after') : null);
    }

    /** [CHANGED v3.99.5] What comes with the new card, under the two cards: what LIBI says of it, then Apply - the user
     *  (2026-11-29): the button that applies it under the NOW - with the question it asks, and the card's YAML last. */
    _newCard(item) {
        const yaml = h('textarea', { class: 'ui-yaml', id: 'uiYaml', readonly: true, dir: 'ltr', rows: 10 });
        yaml.value = this.after.yaml || '';
        // [ADDED v3.98.1] A card Home Assistant cannot draw, or the card as it is now: nothing to apply.
        const can = !this.after.broken && !this.after.unchanged;
        // [CHANGED v3.99.5] Apply first in its row: under the card now.
        const acts = h('div', { class: 'ui-box-acts' },
            !this.single && item.editable && can ? h('button', { class: 'btn', id: 'uiApply', text: 'Apply to the dashboard…', disabled: !!this.busy,
                onclick: () => this._confirm(`Replace this card on ${item.dashboard_title} ▸ ${item.view_title}? LIBI keeps the dashboard as it is now: Versions puts it back.${this._needsFile() ? ' It needs LIBI\'s card file: LIBI puts it in /config/www/libi and among the dashboard resources, as a HACS card is - it stays and keeps working if LIBI is deleted.' : ''}`,
                    'Apply', () => this._apply(item, this.after.card), false, 'after') }) : null,
            this.single && can ? h('button', { class: 'btn', id: 'uiAddTo', text: 'Add to a dashboard…', disabled: !!this.busy, onclick: () => this._chooseTarget(this.after.card) }) : null,
            h('button', { class: 'btn btn-ghost', id: 'uiCopy', text: 'Copy the YAML', onclick: (e) => this._copy(yaml, e.currentTarget) }));
        const notes = (this.after.notes || []).map(n => h('div', { class: 'ui-note', dir: 'auto', text: n }));
        // [ADDED v3.99.6] edited by hand, and nothing changed yet: nothing to apply
        if (this.after.kind === 'manual' && this.after.unchanged) notes.push(h('div', { class: 'ui-note', id: 'uiEditSame', text: 'No change yet: this is the card as it is on the dashboard.' }));
        const broken = this.after.broken ? h('div', { class: 'ui-error', id: 'uiBroken', text: 'Home Assistant cannot draw this card - it shows "Configuration error" in its place - so LIBI does not put it on a dashboard.' }) : null;
        // [ADDED v3.97.3] Under the buttons: the question they asked, and what is being done now.
        const asked = this.box && this.box.where === 'after' ? this._box(item) : null;
        const doing = this.busy ? h('div', { class: 'ui-busy', role: 'status', text: this.busy }) : null;
        // [CHANGED v3.98.1] LIBI's thermostat card is said as what it is: drawn by LIBI's card file, which stays.
        const own = usesLibiCard(this.after.card)
            ? 'It is Home Assistant\'s own thermostat card, drawn by LIBI\'s card file - which stays, and keeps working, if LIBI is deleted.'
            : 'Everything in it is Home Assistant\'s own - it keeps working without LIBI.';
        // [CHANGED v3.99.6] while it is edited, the card acts on nothing
        const live = this.edit ? `While you edit, the card shows each change as its dashboard will draw it, and its buttons do nothing. ${own}`
            : `The preview is live: its buttons work on your devices. ${own}`;
        return h('div', { class: 'ui-after-yaml' }, h('div', { class: 'ui-note', text: live }),
            broken, ...notes, acts, asked, doing, yaml);
    }

    /** [ADDED v3.99.8] A NET's card as LIBI made it - the user (2026-11-30): "copy the YAML, or ADD: then choose the
     *  dashboard to add it to". Under the card, as a new card's Apply is; the YAML as LIBI wrote it for the NET. */
    _asItIs(item) {
        const yaml = h('textarea', { class: 'ui-yaml', id: 'uiYaml', readonly: true, dir: 'ltr', rows: 10 });
        yaml.value = (this.single && this.single.yaml) || toYaml(item.card);
        const asked = this.box && this.box.where === 'after' ? this._box(item) : null;
        const doing = this.busy ? h('div', { class: 'ui-busy', role: 'status', text: this.busy }) : null;
        return h('div', { class: 'ui-after-yaml' },
            h('div', { class: 'ui-note', text: 'The NET\'s card as LIBI made it: put it on a dashboard as it is - or make it modern, or design it with the AI, first.' }),
            h('div', { class: 'ui-box-acts' },
                h('button', { class: 'btn', id: 'uiAddTo', text: 'Add to a dashboard…', disabled: !!this.busy, onclick: () => this._chooseTarget(item.card) }),
                h('button', { class: 'btn btn-ghost', id: 'uiCopy', text: 'Copy the YAML', onclick: (e) => this._copy(yaml, e.currentTarget) })),
            asked, doing, yaml);
    }

    // ------------------------------------------------------------------------------------------ edited by hand

    /** [ADDED v3.99.6] Edit mode - the user (2026-11-29): "an edit mode for the card on the right of the NOW, by a pencil".
     *  The card now - or, by its own pencil, the new card - edited by hand beside it. Every change is a new card (kind
     *  'manual') applied, or not, as the AI's is: on the dashboard only by Apply. */
    _startEdit(item, fromNew) {
        const before = this.after;
        const from = fromNew && before ? before : null;
        // [CHANGED v3.99.7] icons: the table of icons open ({q: its search, n: how many shown}); themes: Home Assistant's
        // own colours opened, by option
        this.edit = { sel: [], base: before, undo: [], error: '', icons: null, themes: {} };
        this.after = { card: copyOf(from ? from.card : item.card), notes: [], kind: 'manual',
            base: from && from.base !== undefined ? from.base : stable(item.card) };
        this._dressDraft(item);
        if (this.box && this.box.where === 'after') this.box = null;  // a question asked of the card before
        this.render();
    }

    /** [ADDED v3.99.6] The YAML of the card edited by hand, and whether it has anything to apply. */
    _dressDraft(item) {
        this.after.yaml = toYaml(this.after.card);
        this.after.unchanged = stable(this.after.card) === stable(item.card);
        this.after.broken = false;
    }

    /** [ADDED v3.99.6] One change: made on a copy - the card before it kept for Undo - then drawn. change(card) changes the
     *  copy and gives the part chosen after it (a path), or {card, path} - a card put in a stack - or nothing. */
    _editOp(item, change) {
        if (!this.edit || !this.after) return;
        this.edit.error = '';
        const card = copyOf(this.after.card);
        const res = change(card);
        const next = res && isCard(res.card) ? res.card : card;
        const sel = res && Array.isArray(res.path) ? res.path : Array.isArray(res) ? res : this.edit.sel;
        if (stable(next) !== stable(this.after.card)) {
            this.edit.undo.push(this.after.card);
            if (this.edit.undo.length > MAX_UNDO) this.edit.undo.shift();
            this.after.card = next;
            this._dressDraft(item);
        }
        this.edit.sel = sel;
        this._refreshEdit(item);
    }

    _select(item, path) {
        if (!this.edit) return;
        this.edit.sel = path;
        this.edit.error = '';
        this._refreshEdit(item);
    }

    _editUndo(item) {
        if (!this.edit || !this.edit.undo.length) return;
        this.after.card = this.edit.undo.pop();
        if (!isCard(partAt(this.after.card, this.edit.sel))) this.edit.sel = [];
        this.edit.error = '';
        this._dressDraft(item);
        this._refreshEdit(item);
    }

    /** [ADDED v3.99.6] Done: the card edited by hand stays beside the card now, to compare and to apply - or, nothing
     *  changed, the page as it was before. */
    _editDone() {
        if (!this.edit) return;
        if (this.after && this.after.unchanged) this.after = this.edit.base;
        this.edit = null;
        this.render();
    }

    /** [ADDED v3.99.6] Cancel: what was edited is gone, and the new card from before - if there was one - is back. */
    _editCancel() {
        if (!this.edit) return;
        this.after = this.edit.base;
        this.edit = null;
        this.render();
    }

    /** [ADDED v3.99.6] The card edited by hand drawn again where it is - its editor, the card, Apply and its YAML - the rest
     *  of the page as it was, scrolled where it was. Waits for a press to end: the button pressed stays to be clicked. */
    _refreshEdit(item) {
        if (this._pressing) { this._whenFree = () => this._refreshEdit(item); return; }
        const editor = this.root.querySelector('#uiEditor');
        const slot = this.root.querySelector('.ui-stage.editing .ui-card-slot');
        const block = this.root.querySelector('.ui-after-yaml');
        if (!this.edit || !this.after || !editor || !slot || !block) { this.render(); return; }
        const shadow = this.root.getRootNode();
        const active = shadow && shadow.activeElement;
        const focused = active && editor.contains(active) && active.id ? active.id : '';
        // [ADDED v3.99.7] the parts and the icons scrolled where they were: an icon chosen far down stays in sight
        const scrolled = [...editor.querySelectorAll('[data-keep-scroll]')].filter(el => el.id).map(el => [el.id, el.scrollTop]);
        editor.replaceWith(this._editor(item));
        block.replaceWith(this._newCard(item));
        this._drawInto(slot, this.after.card, 'after');
        for (const [id, top] of scrolled) { const el = this.root.querySelector(`#${id}`); if (el) el.scrollTop = top; }
        const again = focused ? this.root.querySelector(`#${focused}`) : null;
        if (again && typeof again.focus === 'function') again.focus({ preventScroll: true });
    }

    /** [ADDED v3.99.6] The editor beside the card: the card's parts as Home Assistant lays them out - a grid's cards in its
     *  rows, the way the user's Home Assistant reads - and the chosen part's options under them. Every word in it is text
     *  (textContent, value): the names of the dashboard, and those the user types in any language. */
    _editor(item) {
        const edit = this.edit;
        const card = this.after.card;
        if (!isCard(partAt(card, edit.sel))) edit.sel = [];
        return h('div', { class: 'ui-editor', id: 'uiEditor' },
            h('div', { class: 'ui-editor-head' }, h('b', { text: 'Edit the card' }),
                h('div', { class: 'ui-box-acts' },
                    h('button', { class: 'btn btn-ghost', id: 'uiEditUndo', text: 'Undo', disabled: !edit.undo.length, onclick: () => this._editUndo(item) }),
                    h('button', { class: 'btn btn-ghost', id: 'uiEditCancel', text: 'Cancel', onclick: () => this._editCancel() }),
                    h('button', { class: 'btn', id: 'uiEditDone', text: 'Done', onclick: () => this._editDone() }))),
            h('div', { class: 'ui-note', text: 'Choose a part of the card, then change it. Nothing changes on the dashboard until Apply.' }),
            h('div', { class: 'ui-outline', id: 'uiOutline', 'data-keep-scroll': true }, this._outline(item, card, [], 0)),
            this._props(item, card, edit.sel),
            edit.error ? h('div', { class: 'ui-error', id: 'uiEditError', role: 'alert', text: edit.error }) : null);
    }

    _outline(item, card, path, depth) {
        const part = partAt(card, path);
        const rows = [this._partRow(item, part, path, depth)];
        if (!isCard(part) || !STACKS.includes(part.type) || !Array.isArray(part.cards)) return rows;
        if (part.type === 'vertical-stack') part.cards.forEach((c, i) => rows.push(...this._outline(item, card, [...path, 'cards', i], depth + 1)));
        else {
            rows.push(this._miniGrid(item, part, path, depth + 1));
            part.cards.forEach((c, i) => { if (isCard(c) && STACKS.includes(c.type)) rows.push(...this._outline(item, card, [...path, 'cards', i], depth + 1)); });
        }
        return rows;
    }

    _partRow(item, part, path, depth) {
        const sel = samePath(path, this.edit.sel);
        const what = `${path.length ? '' : 'The card · '}${kindName(part)}${isCard(part) && part.type === 'grid' ? ` · ${gridColumns(part)} columns` : ''}`;
        return h('button', { class: `ui-part${sel ? ' sel' : ''}`, 'data-part': path.join('.') || 'card', 'aria-pressed': sel ? 'true' : 'false',
            style: `--depth: ${depth}`, onclick: () => this._select(item, path) },
            h('span', { class: 'ui-part-kind', text: what }), h('bdi', { class: 'ui-part-name', dir: 'auto', text: partName(part) }));
    }

    /** A grid's (or a row's) cards in its rows, laid the way the user's Home Assistant reads - as its dashboard lays them. */
    _miniGrid(item, part, path, depth) {
        return h('div', { class: 'ui-mini-grid', dir: haDir(), style: `--cols: ${gridColumns(part)}; --depth: ${depth}` },
            part.cards.map((c, i) => {
                const at = [...path, 'cards', i];
                const sel = samePath(at, this.edit.sel);
                const words = isCard(c) && typeof c.name === 'string' && c.name.trim() && c.show_name !== false ? c.name.trim() : partName(c) || kindName(c);
                return h('button', { class: `ui-cell${sel ? ' sel' : ''}`, 'data-part': at.join('.'), 'aria-pressed': sel ? 'true' : 'false', title: words,
                    onclick: () => this._select(item, at) },
                    isCard(c) && typeof c.icon === 'string' && MDI_ICON.test(c.icon) ? this._icon(c.icon) : null,
                    h('bdi', { dir: 'auto', text: words }));
            }));
    }

    _icon(name) {
        const el = document.createElement('ha-icon');
        el.icon = name;
        return el;
    }

    /** [ADDED v3.99.6] The chosen part's options - each Home Assistant's own for its kind - and its place in the card.
     *  [CHANGED v3.99.7] In the user's order (2026-11-30): "the buttons that move it under the choice of the buttons, then
     *  the colour, then the name" - then its icon and its size; a text to add, and taking it away, last. */
    _props(item, card, path) {
        const part = partAt(card, path);
        const type = part.type;
        const op = (fn) => this._editOp(item, (c) => fn(partAt(c, path)));
        const box = h('div', { class: 'ui-props', id: 'uiProps' },
            h('div', { class: 'ui-props-title' }, h('span', { text: path.length ? kindName(part) : `The card · ${kindName(part)}` }),
                partName(part) ? h('bdi', { dir: 'auto', text: ` ${partName(part)}` }) : null));
        const at = holderOf(card, path);
        if (at) box.appendChild(this._moves(item, card, path, at));
        if (COLOURED.includes(type)) box.appendChild(this._colours(item, op, part, 'color', type === 'button' ? 'Colour - of its icon' : 'Colour'));
        if (type === LIBI_CARD) box.append(this._colours(item, op, part, 'background', 'Background'), this._colours(item, op, part, 'buttons', 'Its buttons'));
        const words = type === 'heading' ? 'heading' : NAMED.includes(type) ? 'name' : TITLED.includes(type) ? 'title' : '';
        if (words) box.appendChild(this._words(op, part, words, { heading: 'Text', name: 'Name', title: 'Title - written on the card' }[words]));
        if (type === 'button') box.appendChild(h('div', { class: 'ui-ticks' }, this._tick(op, part, 'show_name', 'Show its name', true)));
        if (type === 'heading') box.appendChild(this._choice(op, part, 'heading_style', 'Style', [['title', 'Title'], ['subtitle', 'Subtitle']], 'title'));
        if (ICONED.includes(type)) box.appendChild(this._iconField(item, op, part));
        if (type === 'button') box.appendChild(h('div', { class: 'ui-ticks' }, this._tick(op, part, 'show_icon', 'Show its icon', true)));
        if (type === 'button' || type === 'entity') box.appendChild(this._iconSize(item, op, part, card, path));
        if (type === 'grid') box.appendChild(this._gridSize(op, part));
        box.appendChild(this._addText(item, path));
        if (at) box.appendChild(h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn btn-ghost', id: 'uiEditRemove', text: 'Take it away',
            disabled: at.holder.cards.length < 2, title: at.holder.cards.length < 2 ? 'The last card of a stack or a grid stays' : '',
            onclick: () => this._editOp(item, (c) => removePart(c, path)) })));
        return box;
    }

    /** A name, a title or a heading's text - in any language: set as it is typed, when the field is left. */
    _words(op, part, key, label) {
        const field = h('input', { type: 'text', class: 'ui-edit-text', id: `uiEdit-${key}`, dir: 'auto', maxlength: MAX_WORDS, 'aria-label': label });
        field.value = typeof part[key] === 'string' ? part[key] : '';
        field.addEventListener('change', () => op((p) => setOpt(p, key, field.value.trim())));
        return h('label', { class: 'ui-prop' }, h('span', { text: label }), field);
    }

    _choice(op, part, key, label, options, dflt) {
        const pick = h('select', { id: `uiEdit-${key}`, 'aria-label': label }, ...options.map(([value, text]) => h('option', { value, text })));
        pick.value = typeof part[key] === 'string' ? part[key] : dflt;
        pick.addEventListener('change', () => op((p) => setOpt(p, key, pick.value)));
        return h('label', { class: 'ui-prop' }, h('span', { text: label }), pick);
    }

    _tick(op, part, key, label, dflt) {
        const box = h('input', { type: 'checkbox', id: `uiEdit-${key}` });
        box.checked = typeof part[key] === 'boolean' ? part[key] : dflt;
        box.addEventListener('change', () => op((p) => { p[key] = box.checked; }));
        return h('label', { class: 'ui-tick' }, box, h('span', { text: label }));
    }

    /** Its icon: its name typed - [CHANGED v3.99.7] or chosen from a table of Home Assistant's own icons, each drawn - the
     *  user (2026-11-30): "show me the table of the icons to choose from, not only by text". */
    _iconField(item, op, part) {
        const now = typeof part.icon === 'string' ? part.icon : '';
        const field = h('input', { type: 'text', class: 'ui-edit-text', id: 'uiEdit-icon', dir: 'ltr', maxlength: 64, 'aria-label': 'Icon', placeholder: 'mdi:television' });
        field.value = now;
        field.addEventListener('change', () => {
            const icon = field.value.trim();
            if (icon && !MDI_ICON.test(icon)) {
                this.edit.error = 'An icon is mdi: and its name, as Home Assistant\'s icons are named: mdi:television, mdi:chevron-up.';
                this._refreshEdit(item);
                return;
            }
            op((p) => setOpt(p, 'icon', icon));
        });
        const open = !!this.edit.icons;
        const toggle = h('button', { class: 'btn btn-ghost', id: 'uiIconPick', text: open ? 'Close the icons' : 'Choose an icon…', 'aria-expanded': open ? 'true' : 'false',
            onclick: () => { this.edit.icons = open ? null : { q: '', n: ICONS_SHOWN }; this._refreshEdit(item); } });
        return h('div', { class: 'ui-prop' }, h('span', { text: 'Icon' }),
            h('div', { class: 'ui-color-row' }, MDI_ICON.test(now) ? h('span', { class: 'ui-icon-now', 'aria-hidden': 'true' }, this._icon(now)) : null, field, toggle),
            open ? this._iconPicker(item, op, now) : null);
    }

    /** [ADDED v3.99.7] The table of icons: the house's first, the rest found by a search of their names and keywords - each
     *  drawn by Home Assistant's own ha-icon (its name written too where the page has none), chosen by a tap. */
    _iconPicker(item, op, now) {
        const state = this.edit.icons;
        const search = h('input', { type: 'search', id: 'uiIconSearch', class: 'ui-edit-text', dir: 'ltr', maxlength: 64, 'aria-label': 'Search Home Assistant\'s icons',
            placeholder: 'Search in English: tv, volume, arrow, light…' });
        search.value = state.q;
        const grid = h('div', { class: 'ui-icon-grid', id: 'uiIconGrid', role: 'group', 'aria-label': 'Home Assistant\'s icons', 'data-keep-scroll': true });
        const said = h('div', { class: 'ui-note', id: 'uiIconSaid', role: 'status' });
        const more = h('button', { class: 'btn btn-ghost', id: 'uiIconMore', text: 'More icons', onclick: () => { state.n += ICONS_SHOWN; draw(); } });
        const named = !customElements.get('ha-icon');  // no Home Assistant to draw them: their names
        const draw = () => {
            const list = ICONS.list;
            const found = findIcons(list, state.q);
            grid.replaceChildren(...found.slice(0, state.n).map(name => {
                const icon = `mdi:${name}`;
                return h('button', { class: `ui-icon-cell${icon === now ? ' on' : ''}`, 'data-icon': icon, title: name, 'aria-label': name, 'aria-pressed': icon === now ? 'true' : 'false',
                    onclick: () => op((p) => setOpt(p, 'icon', icon)) }, this._icon(icon), named ? h('span', { class: 'ui-icon-name', text: name }) : null);
            }));
            more.hidden = found.length <= state.n;
            said.textContent = !list && ICONS.loading ? 'Reading Home Assistant\'s icons…'
                : !list ? 'Home Assistant\'s list of its icons could not be read: here are the remote\'s and the house\'s - or type an icon\'s name above.'
                    : !found.length ? `No icon is called so - search in English. Home Assistant has ${list.length}.`
                        : state.q.trim() ? `${found.length} icon${found.length === 1 ? '' : 's'} found.`
                            : `The remote's and the house's first - ${list.length} in all: search for the rest.`;
        };
        search.addEventListener('input', () => { state.q = search.value; state.n = ICONS_SHOWN; draw(); grid.scrollTop = 0; });
        const reading = ICONS.list ? null : loadIcons();  // asked again each time the table is drawn, until it is read
        draw();
        if (reading) reading.then(() => { if (grid.isConnected && this.edit && this.edit.icons === state) draw(); });
        return h('div', { class: 'ui-icon-picker', id: 'uiIconPicker' }, search, grid, said, more);
    }

    /** About how big Home Assistant draws a button's icon when its size is not set: 40% of the button's width. */
    _autoIcon(item, card, path) {
        let width = this._dashSize(item).width;
        let node = card;
        for (let i = 0; i < path.length; i += 2) {
            if (isCard(node) && (node.type === 'grid' || node.type === 'horizontal-stack')) {
                const n = gridColumns(node);
                width = (width - (n - 1) * 8) / n;
            }
            node = getAt(node, path.slice(i, i + 2));
        }
        return width > 0 ? 0.4 * width : 40;
    }

    /** Bigger or smaller: Home Assistant's icon_height, a size at a time from the size it is drawn at now. */
    _iconSize(item, op, part, card, path) {
        const now = typeof part.icon_height === 'string' ? part.icon_height : '';
        const sizes = !now || ICON_SIZES.includes(now) ? ICON_SIZES : [...ICON_SIZES, now].sort((a, b) => parseFloat(a) - parseFloat(b));
        const auto = this._autoIcon(item, card, path);
        const pick = h('select', { id: 'uiEdit-icon_height', 'aria-label': 'Icon size' },
            h('option', { value: '', text: `As Home Assistant sizes it - about ${Math.round(auto)}px` }), ...sizes.map(s => h('option', { value: s, text: s })));
        pick.value = now;
        pick.addEventListener('change', () => op((p) => setOpt(p, 'icon_height', pick.value)));
        const drawn = now ? parseFloat(now) : auto;
        const px = sizes.map(s => parseFloat(s));
        const bigger = px.find(v => v > drawn + 0.5);
        const smaller = [...px].reverse().find(v => v < drawn - 0.5);
        return h('div', { class: 'ui-prop' }, h('span', { text: 'Icon size' }),
            h('div', { class: 'ui-moves' },
                h('button', { class: 'btn btn-ghost', id: 'uiEditSmaller', text: 'Smaller', disabled: smaller === undefined, onclick: () => op((p) => setOpt(p, 'icon_height', `${smaller}px`)) }),
                pick,
                h('button', { class: 'btn btn-ghost', id: 'uiEditBigger', text: 'Bigger', disabled: bigger === undefined, onclick: () => op((p) => setOpt(p, 'icon_height', `${bigger}px`)) })));
    }

    /** A colour, or none: as the theme draws it. [CHANGED v3.99.7] Any colour - the user (2026-11-30): "a colour palette,
     *  not a few colours chosen": the browser's own colour picker, a #rrggbb typed, LIBI's palette - and Home Assistant's
     *  own colours under them, which follow the theme, light and dark. A colour is a value of the card, never markup. */
    _colours(item, op, part, key, label) {
        const now = typeof part[key] === 'string' ? part[key] : '';
        const hex = HEX.test(now) ? now.toLowerCase() : '';
        const pick = (c) => op((p) => setOpt(p, key, c));
        // the picker starts at the colour it has - a name of Home Assistant's as its theme draws it here
        const drawn = now && !hex ? String(getComputedStyle(this.root).getPropertyValue(`--${now}-color`) || '').trim() : '';
        const primary = String(getComputedStyle(this.root).getPropertyValue('--primary-color') || '').trim();
        const any = h('input', { type: 'color', id: `uiEdit-${key}-any`, class: 'ui-color-any', title: 'Any colour', 'aria-label': `${label}: any colour` });
        any.value = hex || (HEX.test(drawn) ? drawn.toLowerCase() : HEX.test(primary) ? primary.toLowerCase() : '#03a9f4');
        any.addEventListener('change', () => { if (HEX.test(any.value)) pick(any.value.toLowerCase()); });
        const typed = h('input', { type: 'text', id: `uiEdit-${key}-hex`, class: 'ui-edit-text ui-hex', dir: 'ltr', maxlength: 7, placeholder: '#ff8800', 'aria-label': `${label}: #rrggbb` });
        typed.value = hex;
        typed.addEventListener('change', () => {
            const text = typed.value.trim();
            if (!text) { pick(''); return; }
            if (!/^#?[0-9a-fA-F]{6}$/.test(text)) {
                this.edit.error = 'A colour is # and six of 0-9 and a-f: #ff8800.';
                this._refreshEdit(item);
                return;
            }
            pick(`#${text.replace(/^#/, '').toLowerCase()}`);
        });
        const open = !!this.edit.themes[key] || HA_COLORS.includes(now);
        const themes = h('details', { class: 'ui-theme-colors', open },
            h('summary', { text: 'Home Assistant\'s own colours - they follow the theme, light and dark' }),
            h('div', { class: 'ui-colors', role: 'group', 'aria-label': `${label}: Home Assistant's own colours` },
                ...HA_COLORS.map(c => h('button', { class: `ui-swatch${now === c ? ' on' : ''}`, 'data-edit-color': c, 'data-key': key, title: c, 'aria-label': c,
                    style: `--sw: var(--${c}-color, ${c})`, onclick: () => pick(c) }))));
        themes.addEventListener('toggle', () => { if (this.edit) this.edit.themes[key] = themes.open; });
        return h('div', { class: 'ui-prop' }, h('span', { text: label }),
            h('div', { class: 'ui-color-row' },
                h('button', { class: `ui-swatch none${now ? '' : ' on'}`, 'data-edit-color': '', 'data-key': key, title: 'As the theme', 'aria-label': 'As the theme', text: '×', onclick: () => pick('') }),
                any, typed),
            h('div', { class: 'ui-palette', role: 'group', 'aria-label': `${label}: a palette` },
                ...PALETTE.map(c => h('button', { class: `ui-pal${c === hex ? ' on' : ''}`, 'data-edit-color': c, 'data-key': key, title: c, 'aria-label': c,
                    style: `--sw: ${c}`, onclick: () => pick(c) }))),
            themes);
    }

    /** A grid's columns - fewer make each of its cards bigger - and whether its cards are square. */
    _gridSize(op, part) {
        const n = gridColumns(part);
        return h('div', { class: 'ui-prop' }, h('span', { text: 'Columns - fewer make each one bigger' }),
            h('div', { class: 'ui-moves' },
                h('button', { class: 'btn btn-ghost', id: 'uiEditFewer', text: '−', 'aria-label': 'Fewer columns', title: 'Fewer columns', disabled: n <= 1, onclick: () => op((p) => { p.columns = n - 1; }) }),
                h('span', { class: 'ui-count', id: 'uiEditColumns', text: String(n) }),
                h('button', { class: 'btn btn-ghost', id: 'uiEditMore', text: '+', 'aria-label': 'More columns', title: 'More columns', disabled: n >= 6, onclick: () => op((p) => { p.columns = n + 1; }) })),
            this._tick(op, part, 'square', 'Square', true));
    }

    /** Its place: a step in its grid or stack - left and right as the dashboard lays a row, from the right in Hebrew - or
     *  into another grid or stack of the card. */
    _moves(item, card, path, at) {
        const { holder, index } = at;
        const count = holder.cards.length;
        const go = (to) => this._editOp(item, (c) => movePart(c, path, to));
        const step = (id, text, label, to, ok) => h('button', { class: 'btn btn-ghost', id, text, 'aria-label': label, title: label, disabled: !ok, onclick: () => go(to) });
        const arrows = [];
        if (holder.type === 'vertical-stack') {
            arrows.push(step('uiEditUp', '↑', 'Up', index - 1, index > 0), step('uiEditDown', '↓', 'Down', index + 1, index < count - 1));
        } else {
            const cols = gridColumns(holder);
            const row = Math.floor(index / cols);
            const rtl = haDir() === 'rtl';
            const left = rtl ? index + 1 : index - 1;
            const right = rtl ? index - 1 : index + 1;
            const inRow = (to) => to >= 0 && to < count && Math.floor(to / cols) === row;
            arrows.push(step('uiEditLeft', '←', 'Left', left, inRow(left)), step('uiEditRight', '→', 'Right', right, inRow(right)));
            if (holder.type === 'grid') arrows.push(step('uiEditUp', '↑', 'Up', index - cols, index - cols >= 0), step('uiEditDown', '↓', 'Down', index + cols, index + cols < count));
        }
        const all = groupsOf(card);
        const groups = all.filter(g => !samePath(g, path.slice(0, -2)) && !within(g, path));
        const name = (g) => { const p = partAt(card, g); return g.length ? `${kindName(p)} ${all.findIndex(x => samePath(x, g)) + 1}${partName(p) ? ` · ${partName(p)}` : ''}` : 'The card itself'; };
        const to = groups.length ? h('select', { id: 'uiEditGroup', 'aria-label': 'Move it into' }, h('option', { value: '', text: 'Move it into…' }),
            ...groups.map((g, i) => h('option', { value: String(i), text: name(g) }))) : null;
        if (to) to.addEventListener('change', () => { const g = groups[Number(to.value)]; if (g) this._editOp(item, (c) => moveToGroup(c, path, g)); });
        return h('div', { class: 'ui-prop' }, h('span', { text: 'Its place' }), h('div', { class: 'ui-moves' }, ...arrows), to);
    }

    /** A text of its own - Home Assistant's heading card, in any language - above or below the part (a button: its grid). */
    _addText(item, path) {
        const field = h('input', { type: 'text', class: 'ui-edit-text', id: 'uiEditNewText', dir: 'auto', maxlength: MAX_WORDS, 'aria-label': 'A text to add',
            placeholder: 'A title - in any language' });
        const add = (below) => {
            const text = field.value.trim();
            if (!text) { this.edit.error = 'Write the text first.'; this._refreshEdit(item); return; }
            this._editOp(item, (c) => addText(c, path, below, text));
        };
        return h('div', { class: 'ui-prop' }, h('span', { text: 'Add a text above or below it (a button: above or below its grid)' }), field,
            h('div', { class: 'ui-moves' },
                h('button', { class: 'btn btn-ghost', id: 'uiEditTextAbove', text: 'Above', onclick: () => add(false) }),
                h('button', { class: 'btn btn-ghost', id: 'uiEditTextBelow', text: 'Below', onclick: () => add(true) })));
    }

    _copy(area, btn) {
        const done = () => { btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = 'Copy the YAML'; }, 1500); };
        const byHand = () => { area.select(); try { if (document.execCommand('copy')) done(); } catch (e) { /* selected: the user copies it */ } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(done, byHand);
        else byHand();
    }

    /** where: 'after' - [ADDED v3.97.3] the question opens under the button that asked it, beside the new card (Apply),
     *  not above the cards: the user (2026-11-19) pressed Apply and saw nothing happen, twice. */
    _confirm(text, yes, run, danger = false, where = '') {
        this.box = { kind: 'confirm', text, yes, run, danger, where };
        this.render();
    }

    // ------------------------------------------------------------------------------------------ the dashboard

    /** Replaces cards on one dashboard: read again first - a card changed since LIBI read it is not replaced - then the
     *  version kept (no version, no save), then Home Assistant's own save, then read back. changes: [{path, before, card}]. */
    async _saveCards(urlPath, changes, label, kind = 'change') {
        // [ADDED v3.97.3] Each step in the browser's console (F12), so a save that did not happen says where it stopped.
        console.info('[libi] UI: saving', { dashboard: urlPath, kind, cards: changes.map(c => (c.path || []).join('.')) });
        let fresh;
        try {
            fresh = await this._ws({ type: 'lovelace/config', url_path: urlPath, force: true });
        } catch (err) {
            console.error('[libi] UI: the dashboard could not be read again', err);
            throw new Error(`The dashboard could not be read again: ${this._err(err)}. Nothing was saved.`);
        }
        let after = fresh;
        // [CHANGED v3.97.2] Each card is compared with the dashboard as LIBI read it from Home Assistant (this.boards) - a
        // copy no one else held - not with the card the scan and the preview handled.
        const read = (this.boards.find(b => (b.url_path || '') === (urlPath || '')) || {}).config;
        for (const ch of changes) {
            const expected = read ? getAt(read, ch.path) : ch.before;
            if (stable(getAt(fresh, ch.path)) !== stable(expected)) {
                console.warn('[libi] UI: the card is not as LIBI read it', { path: ch.path, now: getAt(fresh, ch.path), read: expected });
                throw new Error('This card was changed since LIBI read the dashboard - in Home Assistant\'s editor, or on another page. Nothing was saved: read again.');
            }
            after = setAt(after, ch.path, ch.card);
            if (!after) throw new Error('The card is no longer where it was. Nothing was saved: read again.');
        }
        const { same, check } = await this._saveBoard(urlPath, fresh, after, { label, cards: changes.map(c => c.path), kind });
        await this._keepNames(urlPath, changes, check);  // [ADDED v3.99.7] a name in LIBI goes with its card
        return same;
    }

    /** [ADDED v3.99.9] Every save of a dashboard goes this one way (CLAUDE.md RULE 33d - the release review found it
     *  written four times, and a dashboard put back to a version was never read back): the version before it kept
     *  first - no version, no save - then Home Assistant's own save, then read back; LIBI then holds the dashboard as
     *  Home Assistant read it back. record: the version's {label, cards, kind}. Returns whether it reads back as it was
     *  sent, and what was read. */
    async _saveBoard(urlPath, fresh, after, record) {
        const kept = await this._ws({ type: 'libi/ui_record', url_path: urlPath, before: fresh, after, label: record.label, cards: record.cards, kind: record.kind });
        console.info('[libi] UI: the version before it is kept', kept && kept.stamp);
        await this._ws({ type: 'lovelace/config/save', url_path: urlPath, config: after });
        const check = await this._ws({ type: 'lovelace/config', url_path: urlPath, force: true });
        const board = this.boards.find(b => (b.url_path || '') === (urlPath || ''));
        if (board) board.config = check;  // what LIBI read now
        const same = stable(check) === stable(after);
        console.info(`[libi] UI: saved by Home Assistant; read back ${same ? 'as sent' : 'otherwise than sent'}`);
        return { same, check };
    }

    async _apply(item, card) {
        this.busy = 'Saving the dashboard…';
        this.error = '';
        this.render();
        try {
            // [ADDED v3.99.6] The card on the dashboard is still the one the new card was made from: one made before Read
            // again never replaces a card changed in Home Assistant since (CLAUDE.md RULE 38, 39).
            if (this.after && this.after.base !== undefined && this.after.base !== stable(item.card)) {
                throw new Error('This card changed on the dashboard after the new card was made from it. Nothing was saved: make it again from the card as it is now.');
            }
            // [ADDED v3.98.0] A card drawn by LIBI's card file: the file in place, and loaded by the dashboards, first.
            const restart = this._needsFile() || (this.after && this.after.card_file) ? await this._ensureCardFile() : '';
            const kinds = { ai: 'the AI\'s card', same: 'fixed in the card', manual: 'edited by hand' };  // [CHANGED v3.99.6]
            const kind = (this.after && kinds[this.after.kind]) || 'modern card';
            const same = await this._saveCards(item.dashboard || null, [{ path: item.path, before: item.card, card }], `${item.label}: ${kind}`);
            this.message = same ? 'Saved on the dashboard. Versions puts the card back.' : 'Saved - but the dashboard reads back differently: look at it.';
            this.result = { ok: same, text: (same ? 'Saved on the dashboard: open it to see the new card. Back to the original puts the old one back - after a restart too.'
                : 'Saved - but the dashboard reads back differently: look at it.') + restart + this._lostNames() };
            this.after = null;
            this.edit = null;  // [ADDED v3.99.6]
            this.busy = '';
            await this._scan();
            return;
        } catch (err) {
            console.error('[libi] UI: not saved', err);
            this.error = this.panel._staleBackend ? (this.panel._staleBackend(err) || this._err(err)) : this._err(err);
            this.result = { ok: false, text: `Not saved: ${this.error}` };
        }
        this.busy = '';
        this.render();
    }

    /** [ADDED v3.98.0] Whether the card about to be applied is drawn by LIBI's card file. */
    _needsFile() {
        return !!this.after && usesLibiCard(this.after.card);
    }

    /** [ADDED v3.98.0] LIBI's card file, loaded here for the previews - from LIBI's own folder (the dashboards load the
     *  copy in /config/www/libi). It defines its card once, whichever loads it first. */
    _cardsScript() {
        if (!this._cardsLoading) {
            const url = new URL('./libi-cards.js', import.meta.url);
            const v = new URL(import.meta.url).searchParams.get('v');
            if (v) url.searchParams.set('v', v);
            this._cardsLoading = import(url.href).catch((err) => { this._cardsLoading = null; throw err; });
        }
        return this._cardsLoading;
    }

    /** [ADDED v3.98.0] The card as it is, in one card: Home Assistant's own thermostat card - every option kept - its
     *  reading from LIBI's helper. The user (2026-11-19): "the original card with the circle was nicer; in one card". */
    async _sameCard(item) {
        const key = this._key(item);
        this.busy = 'Making the card…';
        this.error = '';
        this.render();
        try {
            const res = await this._ws({ type: 'libi/ui_redesign', card: item.card, same: true });
            if (!this._stillOn(key)) { this.busy = ''; this.render(); return; }  // [ADDED v3.99.0]
            if (res.ok) {  // [CHANGED v3.99.6] base, and the editor closed
                this.after = { kind: 'same', card: res.card, yaml: res.yaml, notes: res.notes || [], card_file: !!res.card_file, base: stable(item.card) };
                this.edit = null;
            }
            else this.error = (res.notes || []).join(' ') || 'Nothing to fix in this card.';
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    /** [ADDED v3.98.0] LIBI's card file in /config/www/libi and among the dashboard resources - as a HACS card is - before
     *  a card that needs it is saved. Returns what to add to the result: '' or the restart Home Assistant needs. */
    async _ensureCardFile() {
        console.info('[libi] UI: LIBI\'s card file');
        const was = (this.report && this.report.card_file) || {};
        const file = await this._ws({ type: 'libi/ui_card_file', action: 'install' });
        let list = [];
        try { list = await this._ws({ type: 'lovelace/resources' }); } catch (e) { list = []; }
        const mine = (Array.isArray(list) ? list : []).find(r => r && String(r.url || '').split('?')[0] === CARD_FILE_URL);
        try {
            if (!mine) await this._ws({ type: 'lovelace/resources/create', res_type: 'module', url: file.url });
            else if (mine.url !== file.url) await this._ws({ type: 'lovelace/resources/update', resource_id: mine.id, res_type: 'module', url: file.url });
        } catch (err) {
            console.error('[libi] UI: the card file is not a dashboard resource', err);
            throw new Error(`LIBI's card file is in /config/www/libi, but Home Assistant did not add it to the dashboard resources (${this._err(err)}). Resources kept in YAML are added by hand: ${file.url}, as a module. The card was not saved.`);
        }
        console.info('[libi] UI: the card file is a dashboard resource', file.url);
        // [ADDED v3.99.0] A newer card file over an older one: a page that already drew a dashboard keeps the older card
        // until it is loaded again - the new card's buttons would not show there.
        const newer = file.written && was.installed && was.version && file.version && was.version !== file.version
            ? ` LIBI's card file is version ${file.version} now: a browser tab or the phone app that already shows the dashboard draws the new look once it is loaded again.` : '';
        return (file.www_existed ? '' : ' Home Assistant serves /config/www only from a folder it found when it started: restart it once, then the card shows.') + newer;
    }

    /** [ADDED v3.98.0] The card file put back in place - for cards that show an error without it. */
    async _loadCardFile() {
        this.busy = 'Loading LIBI\'s card file…';
        this.render();
        try {
            const restart = await this._ensureCardFile();
            this.message = `LIBI's card file is in place: open the dashboard again.${restart}`;
            this.result = { ok: true, text: this.message };
        } catch (err) {
            this.error = this._err(err);
            this.result = { ok: false, text: `Not loaded: ${this.error}` };
        }
        this.busy = '';
        await this._scan();
    }

    /** [ADDED v3.98.0] Every LIBI thermostat card back to Home Assistant's own thermostat card - the designs deleted, as the
     *  user may want before deleting LIBI - each dashboard saved once, its version kept first; then the card file and its
     *  resource removed. A dashboard that cannot be saved stops it: the file stays while a card needs it. */
    async _putBack() {
        const lc = (this.report && this.report.libi_cards) || { cards: [] };
        this.busy = 'Putting the original cards back…';
        this.render();
        try {
            const boards = new Map();
            for (const c of lc.cards) {
                if (!c.editable) throw new Error(`${c.dashboard_title} is a YAML dashboard: change its cards by hand (custom:libi-thermostat-card to thermostat). Nothing was changed.`);
                const key = c.dashboard || '';
                if (!boards.has(key)) boards.set(key, []);
                boards.get(key).push(c);
            }
            for (const [key, cards] of boards) {
                await this._saveCards(key || null, cards.map(c => ({ path: c.path, before: c.card, card: plainCard(c.card) })),
                    `${cards.length} card${cards.length === 1 ? '' : 's'} back to Home Assistant's own thermostat card`);
            }
            if (lc.resource) await this._ws({ type: 'lovelace/resources/delete', resource_id: lc.resource });
            await this._ws({ type: 'libi/ui_card_file', action: 'remove' });
            const n = lc.cards.length;
            this.message = (n ? `${n} card${n === 1 ? ' is' : 's are'} Home Assistant's own thermostat card again; LIBI's card file and its resource are removed. Versions puts each dashboard back.`
                : 'LIBI\'s card file and its resource are removed.') + this._lostNames();
            this.result = { ok: true, text: this.message };
        } catch (err) {
            console.error('[libi] UI: not put back', err);
            this.error = this._err(err);
            this.result = { ok: false, text: `Not put back: ${this.error}${this._lostNames()}` };  // [CHANGED v3.99.7] and a name not kept
        }
        this.busy = '';
        await this._scan();
    }

    async _prepareAll(items) {
        this.busy = `Making ${items.length} modern cards…`;
        this.render();
        const ready = [];
        for (const item of items) {
            try {
                const res = await this._ws({ type: 'libi/ui_redesign', card: item.card });
                if (res.ok) ready.push({ item, card: res.card });
            } catch (e) { /* this one stays as it is */ }
        }
        this.busy = '';
        if (!this.selKey && items.length) { this.selKey = this._key(items[0]); }
        this.box = { kind: 'all', ready };
        this.detailOpen = true;
        this.render();
    }

    _allBox(b) {
        return h('div', { class: 'ui-box' }, h('div', { class: 'ui-box-title', text: `${b.ready.length} cards in the house style` }),
            ...b.ready.map(r => h('div', { class: 'ui-note', dir: 'auto', text: `${r.item.label} · ${r.item.dashboard_title} ▸ ${r.item.view_title}` })),
            h('div', { class: 'ui-note', text: 'Each dashboard is read again, each card checked that it did not change, and the version kept before it is saved.' }),
            h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn btn-ghost', text: 'Cancel', onclick: () => { this.box = null; this.render(); } }),
                h('button', { class: 'btn', id: 'uiAllGo', text: `Apply all ${b.ready.length}`, disabled: !b.ready.length || !!this.busy, onclick: () => this._applyAll(b.ready) })));
    }

    async _applyAll(ready) {
        this.busy = 'Saving the dashboards…';
        this.box = null;
        this.render();
        const byBoard = new Map();
        for (const r of ready) {
            const key = r.item.dashboard || '';
            if (!byBoard.has(key)) byBoard.set(key, []);
            byBoard.get(key).push(r);
        }
        let saved = 0;
        const problems = [];
        for (const [key, list] of byBoard) {
            try {
                await this._saveCards(key || null, list.map(r => ({ path: r.item.path, before: r.item.card, card: r.card })), `${list.length} cards in the house style`);
                saved += list.length;
            } catch (err) {
                problems.push(this._err(err));
            }
        }
        this.message = `${saved} card${saved === 1 ? '' : 's'} saved.`;
        this.error = `${problems.join(' ')}${this._lostNames()}`.trim();
        this.busy = '';
        await this._scan();
    }

    async _versions(item) {
        try {
            const res = await this._ws({ type: 'libi/ui_versions', url_path: item.dashboard || null });
            this.box = { kind: 'versions', list: res.versions || [], original: res.original || null };
        } catch (err) {
            this.error = this._err(err);
        }
        this.render();
    }

    _versionsBox(item, b) {
        const box = h('div', { class: 'ui-box' }, h('div', { class: 'ui-box-title', text: `What LIBI changed on ${item.dashboard_title}` }));
        if (!b.list.length) box.appendChild(h('div', { class: 'ui-note', text: 'LIBI has changed nothing on this dashboard.' }));
        // [ADDED v3.97.2] The dashboard before LIBI's first change: kept for good, whatever came after - a restart too.
        if (b.original) {
            box.appendChild(h('div', { class: 'ui-version ui-original' },
                h('span', { dir: 'ltr', text: `The original - before LIBI's first change (${String(b.original.stamp || '').split('#')[0].replace('T', ' ').replace('+00:00', ' UTC')})` }),
                h('span', { class: 'ui-box-acts' },
                    h('button', { class: 'btn btn-ghost', id: 'uiOriginalYaml', text: 'Its YAML', onclick: () => this._originalYaml(item) }),
                    h('button', { class: 'btn danger', id: 'uiOriginal', text: 'The whole dashboard back…',
                        onclick: () => this._confirm('Put the whole dashboard back as it was before LIBI\'s first change? Everything changed on it since - by LIBI and in Home Assistant\'s editor - is put back too. LIBI keeps the dashboard as it is now: Versions puts it back.',
                            'Back to the original', () => this._restoreOriginal(item), true) }))));
        }
        for (const v of b.list) {
            box.appendChild(h('div', { class: 'ui-version' }, h('span', { dir: 'auto', text: `${String(v.stamp).replace('T', ' ').replace('+00:00', ' UTC')} · ${v.label}` }),
                h('button', { class: 'btn btn-ghost', 'data-stamp': v.stamp, text: 'Put back…',
                    onclick: () => this._confirm('Put the dashboard back as it was before this change?', 'Put it back', () => this._restore(item, v.stamp), true) })));
        }
        return box;
    }

    /** Puts a dashboard back as it was before one of LIBI's changes. When it was changed again since - by Home
     *  Assistant's editor, or another change of LIBI's - that is said first, and asked again (force). */
    async _restore(item, stamp, force = false) {
        this.busy = 'Putting the dashboard back…';
        this.render();
        try {
            const res = await this._ws({ type: 'libi/ui_versions', url_path: item.dashboard || null, stamp });
            const version = res.version;
            const fresh = await this._ws({ type: 'lovelace/config', url_path: item.dashboard || null, force: true });
            if (!force && stable(fresh) !== stable(version.after)) {
                this.busy = '';
                this._confirm('The dashboard was changed again after this change of LIBI\'s. Putting it back also undoes those later changes. Put it back anyway?',
                    'Put it back anyway', () => this._restore(item, stamp, true), true);
                return;
            }
            // [CHANGED v3.99.9] saved the one way (_saveBoard) - and read back: said put back only when it reads back so
            const { same } = await this._saveBoard(item.dashboard || null, fresh, version.before, { label: `Put back: ${version.label}`, cards: version.cards || [], kind: 'restore_version' });
            this.result = { ok: same, text: same ? 'The dashboard is as it was before that change.' : 'Put back - but the dashboard reads back differently: look at it.' };
            this.message = this.result.text;
            this.busy = '';
            await this._scan();
            return;
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    /** [ADDED v3.97.2] One card back as it was before LIBI changed it - the user (2026-11-19): "the original kept, so that
     *  if something breaks I go back with one click, even after a restart". Found by what LIBI put there; read again,
     *  kept as a version, saved through Home Assistant's own API. */
    async _restoreCard(item, f) {
        this.busy = 'Putting the card back…';
        this.render();
        try {
            const same = await this._saveCards(item.dashboard || null, [{ path: item.path, before: item.card, card: f.original }],
                `${item.label}: back to the original`, 'restore_card');
            this.result = { ok: same, text: (same ? 'The card is back to its original.' : 'Put back - but the dashboard reads back differently: look at it.') + this._lostNames() };
            this.message = this.result.text;
            this.after = null;
            this.edit = null;  // [ADDED v3.99.6]
            this.busy = '';
            await this._scan();
            return;
        } catch (err) {
            console.error('[libi] UI: not put back', err);  // [ADDED v3.97.3]
            this.error = this._err(err);
            this.result = { ok: false, text: `Not put back: ${this.error}` };
        }
        this.busy = '';
        this.render();
    }

    /** [ADDED v3.97.2] The whole dashboard back as it was before LIBI's first change. */
    async _restoreOriginal(item) {
        this.busy = 'Putting the dashboard back…';
        this.render();
        try {
            const urlPath = item.dashboard || null;
            const res = await this._ws({ type: 'libi/ui_versions', url_path: urlPath, original: true });
            const fresh = await this._ws({ type: 'lovelace/config', url_path: urlPath, force: true });
            const { same } = await this._saveBoard(urlPath, fresh, res.original.config, { label: 'The whole dashboard back to its original', cards: [], kind: 'restore_dashboard' });  // [CHANGED v3.99.9]
            this.result = { ok: same, text: same ? 'The dashboard is back to its original. Versions puts it back as it was a moment ago.'
                : 'Put back - but the dashboard reads back differently: look at it.' };
            this.message = this.result.text;
            this.box = null;
            this.busy = '';
            await this._scan();
            return;
        } catch (err) {
            console.error('[libi] UI: not put back', err);  // [ADDED v3.97.3]
            this.error = this._err(err);
            this.result = { ok: false, text: `Not put back: ${this.error}` };
        }
        this.busy = '';
        this.render();
    }

    async _originalYaml(item) {
        try {
            const res = await this._ws({ type: 'libi/ui_versions', url_path: item.dashboard || null, original: true });
            this.box = { kind: 'yaml', title: `${item.dashboard_title}: the original dashboard`, yaml: res.original.yaml || '' };
        } catch (err) {
            this.error = this._err(err);
        }
        this.render();
    }

    /** A YAML to keep or paste by hand - Home Assistant's raw configuration editor takes it, LIBI or not. */
    _yamlBox(b) {
        const area = h('textarea', { class: 'ui-yaml', id: 'uiOriginalText', readonly: true, dir: 'ltr', rows: 12 });
        area.value = b.yaml || '';
        return h('div', { class: 'ui-box' }, h('div', { class: 'ui-box-title', text: b.title }), area,
            h('div', { class: 'ui-note', text: 'Without LIBI too: a dashboard\'s menu ▸ Edit ▸ Raw configuration editor takes it.' }),
            h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn btn-ghost', text: 'Copy the YAML', onclick: (e) => this._copy(area, e.currentTarget) }),
                h('button', { class: 'btn btn-ghost', text: 'Close', onclick: () => { this.box = null; this.render(); } })));
    }

    async _removeResource(res) {
        try {
            await this._ws({ type: 'lovelace/resources/delete', resource_id: res.id });
            this.message = 'The resource is removed.';
            await this._scan();
        } catch (err) {
            this.error = this._err(err);
            this.render();
        }
    }

    // ------------------------------------------------------------------------------------------ the days

    _dayNames() {
        const lang = (this.hass && ((this.hass.locale && this.hass.locale.language) || this.hass.language)) || 'en';
        let fmt;
        try { fmt = new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' }); } catch (e) { fmt = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }); }
        return [0, 1, 2, 3, 4, 5, 6].map(i => fmt.format(new Date(Date.UTC(2023, 0, 1 + i))));  // 1 January 2023 was a Sunday
    }

    async _planDays(item, f) {
        try {
            const plan = await this._ws({ type: 'libi/ui_days', entity: f.fix.entity, names: this._dayNames() });
            const todo = plan.days.filter(d => !d.entity_id).length;
            const words = `LIBI makes this row of Home Assistant's own: ${todo ? `${todo} template binary sensor${todo === 1 ? '' : 's'} - one for each day of ${f.fix.entity} - ` : ''}`
                + `${plan.script.exists ? `the script script.${plan.script.key} it already has` : `the script script.${plan.script.key} that switches a day`}, and a row of seven buttons. `
                + 'The automation does not change: it reads the same helper. You see the card before it is saved.';
            this._confirm(words, 'Make them', () => this._makeDays(item, f, plan));
        } catch (err) {
            this.error = this._err(err);
            this.render();
        }
    }

    async _makeDays(item, f, plan) {
        this.busy = 'Making the days…';
        this.render();
        try {
            if (!plan.script.exists) {
                // [ADDED v3.99.9] CLAUDE.md RULE 38: the key planned when the question was asked is checked again just
                // before Home Assistant writes it - a script made there since, in its editor or on another page, is
                // never written over: nothing is sent, and the user asks again.
                const check = async (op) => {
                    const again = await this._ws({ type: 'libi/ui_days', entity: f.fix.entity, names: this._dayNames() });
                    return again && again.script && again.script.key === op.key && !again.script.exists ? { ok: true }
                        : { ok: false, error: `script.${op.key} was made in Home Assistant after LIBI asked. Nothing was saved - make the days again.` };
                };
                const { failure } = await this.panel._configApiSend([{ domain: 'script', key: plan.script.key, op: 'upsert', config: plan.script.config, label: 'Days - switch a day' }], check);
                if (failure) throw new Error(failure.stopped ? failure.message : `Home Assistant refused the script: ${failure.message}`);
            }
            const res = await this._ws({ type: 'libi/ui_days', entity: f.fix.entity, names: this._dayNames(), create: true, card: item.card, at: f.fix.at });
            if (!res.card) throw new Error('The row could not be put in the card.');
            this.after = { card: res.card, yaml: res.yaml, notes: ['The days are Home Assistant\'s own now: seven sensors and one script. Apply the card to put it on the dashboard.'], kind: 'modern',
                base: stable(item.card) };  // [CHANGED v3.99.6]
            this.edit = null;
            this.message = 'The days are made. Look at the card, then apply it.';
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    // ------------------------------------------------------------------------------------------ the house style

    _openStyle() {
        const style = { ...((this.report && this.report.style) || { color: 'green', modes: 'icons', heading: true, gauge: true, history: 0 }) };
        this.box = { kind: 'style', style };
        if (!this.selKey && this._items().length) this.selKey = this._key(this._items()[0]);
        this.detailOpen = true;
        this.render();
    }

    _styleBox(b) {
        const s = b.style;
        const colors = h('div', { class: 'ui-colors' }, ...HA_COLORS.map(c => h('button', { class: `ui-swatch${s.color === c ? ' on' : ''}`, 'data-color': c, title: c, 'aria-label': c,
            style: `--sw: var(--${c}-color, ${c})`, onclick: () => { s.color = c; this.render(); } })));
        const modes = h('select', { id: 'uiStyleModes' }, h('option', { value: 'icons', text: 'Modes as icons', selected: s.modes === 'icons' }),
            h('option', { value: 'dropdown', text: 'Modes as a list', selected: s.modes === 'dropdown' }));
        modes.addEventListener('change', () => { s.modes = modes.value; });
        // [ADDED v3.97.1] The history under a reading LIBI fixed - the user: "the last 6 hours, at the bottom".
        const history = h('select', { id: 'uiStyleHistory' }, ...[[0, 'No history under it'], [6, 'History: 6 hours'], [12, 'History: 12 hours'], [24, 'History: 24 hours']]
            .map(([n, words]) => h('option', { value: String(n), text: words, selected: Number(s.history || 0) === n })));
        history.addEventListener('change', () => { s.history = Number(history.value); });
        const tick = (id, key, words) => {
            const box = h('input', { type: 'checkbox', id, checked: !!s[key] });
            box.addEventListener('change', () => { s[key] = box.checked; });
            return h('label', { class: 'ui-tick' }, box, words);
        };
        return h('div', { class: 'ui-box' }, h('div', { class: 'ui-box-title', text: 'House style' }),
            h('div', { class: 'ui-note', text: `Colour: ${s.color}. Every card LIBI makes uses it - a NET's card too. Home Assistant's own colours, so a card keeps them without LIBI.` }),
            colors, modes, tick('uiStyleHeading', 'heading', 'A heading with the room'), tick('uiStyleGauge', 'gauge', 'A gauge for a temperature LIBI fixed'),
            history,
            h('div', { class: 'ui-box-acts' }, h('button', { class: 'btn', id: 'uiStyleSave', text: 'Save the style', onclick: () => this._saveStyle(s) })));
    }

    async _saveStyle(style) {
        try {
            const res = await this._ws({ type: 'libi/ui_style', style });
            if (this.report) this.report.style = res.style;
            this.box = null;
            this.message = 'The house style is saved.';
        } catch (err) {
            this.error = this._err(err);
        }
        this.render();
    }

    // ------------------------------------------------------------------------------------------ a NET's card

    /** Where the card goes: the dashboards LIBI can save, each of their views. [CHANGED v3.99.8] card: the NET's as it is,
     *  or the new card made of it. */
    async _chooseTarget(card) {
        this.busy = 'Reading the dashboards…';
        this.error = '';
        this.result = null;
        this.render();
        try {
            const boards = (await this._readBoards()).filter(b => b.mode === 'storage');
            const options = [];
            // [CHANGED v3.99.9] only a view that draws a card added to it (takesCard)
            boards.forEach((b, bi) => (b.config.views || []).forEach((v, vi) => { if (takesCard(v)) options.push({ bi, vi, words: `${b.title} ▸ ${viewTitle(v, vi)}` }); }));
            if (!options.length) this.error = 'No dashboard LIBI can add to: they are YAML dashboards. Copy the YAML.';
            else this.box = { kind: 'target', card: copyOf(card), boards, options, index: 0, where: 'after' };  // [CHANGED v3.97.3] under its button
        } catch (err) {
            this.error = this._err(err);
        }
        this.busy = '';
        this.render();
    }

    /** [CHANGED v3.99.9] The dashboard and its view, and the card added at its end - never put in the place of a card:
     *  the user (2026-11-30), "cancel my request to replace an existing card - it is against the rules in CLAUDE.md".
     *  Every name is text (textContent): a dashboard's own, in any language. */
    _targetBox(b) {
        const o = b.options[b.index] || b.options[0];
        const board = b.boards[o.bi];
        const view = board.config.views[o.vi];
        const where = h('select', { id: 'uiTarget', 'aria-label': 'The dashboard and its view' },
            ...b.options.map((x, i) => h('option', { value: String(i), text: x.words, selected: i === b.index })));
        where.addEventListener('change', () => { b.index = Number(where.value); this.render(); });
        // [ADDED v3.99.9] said here, as Apply's question says it: a card drawn by LIBI's card file needs it on the dashboards
        const file = usesLibiCard(b.card) ? ' It needs LIBI\'s card file: LIBI puts it in /config/www/libi and among the dashboard resources, as a HACS card is - it stays and keeps working if LIBI is deleted.' : '';
        // [ADDED v3.99.9] The very same card already on that view: said, and the button says it adds another copy - the
        // user's Overview got a NET's card twice, 30 s apart (2026-11-30), and one was taken away by hand.
        const onView = [...(Array.isArray(view.cards) ? view.cards : []),
            ...(Array.isArray(view.sections) ? view.sections : []).flatMap(s => (isCard(s) && Array.isArray(s.cards) ? s.cards : []))];
        const twice = onView.some(c => stable(c) === stable(b.card));
        return h('div', { class: 'ui-box ui-target', id: 'uiTargetBox' }, h('div', { class: 'ui-box-title', text: 'Add the card to a dashboard' }),
            h('label', { class: 'ui-prop' }, h('span', { text: 'The dashboard and its view' }), where),
            h('div', { class: 'ui-note', id: 'uiTargetWhere', text: `${isSections(view) ? 'A new card, in a section of its own, at the end of the view' : 'A new card, at the end of the view'}: the cards already there stay as they are. LIBI keeps the dashboard as it is now: Versions puts it back.${file}` }),
            twice ? h('div', { class: 'ui-error', id: 'uiTargetTwice', role: 'alert', text: 'This view already has this very card. Adding it puts a second copy there.' }) : null,
            h('div', { class: 'ui-box-acts' },
                h('button', { class: 'btn btn-ghost', id: 'uiTargetCancel', text: 'Cancel', onclick: () => { this.box = null; this.render(); } }),
                h('button', { class: 'btn', id: 'uiAddGo', text: twice ? 'Add another copy' : 'Add it', disabled: !!this.busy, onclick: () => { this.box = null; this._addTo(board, o.vi, b.card); } })));
    }

    /** A new card at the end of a view - in a sections view, a section of its own. [CHANGED v3.99.8] Still the view chosen
     *  (one put before it since would take the card elsewhere), and read back after Home Assistant saved it. */
    async _addTo(board, viewIndex, card) {
        this.busy = 'Adding the card…';
        this.error = '';
        this.render();
        try {
            const fresh = await this._ws({ type: 'lovelace/config', url_path: board.url_path, force: true });
            const after = copyOf(fresh);
            const view = after && Array.isArray(after.views) ? after.views[viewIndex] : null;
            if (!isCard(view) || viewKey(view) !== viewKey((board.config.views || [])[viewIndex])) {
                throw new Error('That view is not where it was: the dashboard changed since LIBI read it. Nothing was added - choose again.');
            }
            // [ADDED v3.99.9] a view that would not draw it now (a strategy, a panel view's one card): not added
            if (!takesCard(view)) throw new Error('That view no longer draws a card added to it: Home Assistant builds it by itself, or it is a panel view with its one card. Nothing was added - choose another view.');
            // [ADDED v3.99.9] A card drawn by LIBI's card file: the file in place, and loaded by the dashboards, first - as
            // Apply does; without it Home Assistant draws an error in the card's place.
            const restart = usesLibiCard(card) ? await this._ensureCardFile() : '';
            // [CHANGED v3.99.9] a sections view with no section yet gets its first one
            if (isSections(view)) (view.sections = Array.isArray(view.sections) ? view.sections : []).push({ type: 'grid', cards: [copyOf(card)] });
            else (view.cards = Array.isArray(view.cards) ? view.cards : []).push(copyOf(card));
            const { same } = await this._saveBoard(board.url_path, fresh, after, { label: `Added: ${this.single ? this.single.label : 'a card'}`, cards: [['views', viewIndex]], kind: 'add' });
            const where = `${board.title} ▸ ${viewTitle(view, viewIndex)}`;
            this.message = same ? `Added to ${where}.` : `Added to ${where} - but the dashboard reads back differently: look at it.`;
            this.result = { ok: same, text: (same ? `Added to ${where}: open it to see the card. Versions puts the dashboard back.` : this.message) + restart };
        } catch (err) {
            console.error('[libi] UI: not added', err);
            this.error = this._err(err);
            this.result = { ok: false, text: `Not added: ${this.error}` };
        }
        this.busy = '';
        this.render();
    }
}
