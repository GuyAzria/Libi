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
 * LIBI Panel - Main View
 * v3.99.9
 */
// [CHANGED v3.99.8 | 2026-11-30] Purpose: LIBI_BUILD 3.99.8, every module a new ?v= - 3.99.7 is on H:. A NET's
//   Dashboard card opens on LIBI UI (the user: "the NET's dashboard button goes to the UI design screen") - in Traces,
//   read only, the card is shown in the sidebar to copy, as before; its Design button there is gone (libi-ui.js too).
// [CHANGED v3.99.9 | 2026-11-30] Purpose: LIBI_BUILD 3.99.9, every module a new ?v= - 3.99.8 is on H:. A NET's card is
//   only added to a dashboard, never put in the place of a card (the user, 2026-11-30): the Traces note says so
//   (libi-ui.js, libi-css.js too).
import { LibiCore } from './libi-core.js?v=3.99.9';
import { getStyles } from './libi-css.js?v=3.99.9';
import { LIBI_ICONS, MDI } from './libi-svg.js?v=3.99.9';
import { LibiOnline, LIVE_ROOM } from './libi-online.js?v=3.99.9';
import { LibiAiChat } from './libi-ai.js?v=3.99.9';
import { LibiUi } from './libi-ui.js?v=3.99.9';  // [ADDED v3.97.0] LIBI UI: the dashboards

// [ADDED v3.15.2] Printed once when the file loads. If the number in the console is not the number
// of the release you installed, the browser is running an older file and nothing else matters.
export const LIBI_BUILD = '3.99.9';
// [ADDED v3.97.0] mdi:view-dashboard, for LIBI UI in the menu.
const UI_ICON = 'M13,3V9H21V3M13,21H21V11H13M3,21H11V15H3M3,13H11V3H3V13Z';
// [ADDED v3.35.0] Resolved against this module, so it follows the static path it is served from.
const LOGO_URL = new URL(`./libi-logo.png?v=${LIBI_BUILD}`, import.meta.url).href;

// [ADDED v3.16.0] Every helper Home Assistant can create from a stored collection, which is what a
// ladder programmer means by a local variable: a bit, a word, a timer, a counter. The other kind of
// helper in Home Assistant, a template sensor or a min max, is built by a config flow of its own and
// cannot be made from here, so it is not offered rather than offered and then failing.
// Each entry carries the defaults the create command demands, so a name and a type are enough.
export const HELPER_TYPES = [
    { domain: 'input_boolean',  label: 'Toggle  ·  input_boolean',   defaults: {} },
    { domain: 'input_number',   label: 'Number  ·  input_number',    defaults: { min: 0, max: 100, step: 1, mode: 'box' }, extra: 'number' },
    { domain: 'input_text',     label: 'Text  ·  input_text',        defaults: { min: 0, max: 100, mode: 'text' } },
    { domain: 'input_select',   label: 'Dropdown  ·  input_select',  defaults: { options: ['Option 1'] }, extra: 'options' },
    { domain: 'input_datetime', label: 'Date and time  ·  input_datetime', defaults: { has_date: true, has_time: true } },
    { domain: 'input_button',   label: 'Button  ·  input_button',    defaults: {} },
    { domain: 'counter',        label: 'Counter  ·  counter',        defaults: { initial: 0, step: 1, minimum: 0, restore: true } },
    { domain: 'timer',          label: 'Timer  ·  timer',            defaults: { duration: '00:01:00', restore: true }, extra: 'duration' },
    { domain: 'schedule',       label: 'Schedule  ·  schedule',      defaults: {} },
];
const HELPER_DOMAINS = HELPER_TYPES.map(h => h.domain);

// [ADDED v3.17.0] The ladder view of what a variable is. Home Assistant has no notion of a data
// type, it has domains, so this table is the bridge: a bit, a whole number, a real number, text and
// time. Anything that is not a helper at all is an ordinary Home Assistant entity.
export const VAR_TYPES = {
    BOOL:  { label: 'BOOL',  domain: 'input_boolean', title: 'A bit. On or off.' },
    INT:   { label: 'INT',   domain: 'input_number',  title: 'A whole number.',  defaults: { min: 0, max: 100, step: 1, mode: 'box' } },
    FLOAT: { label: 'FLOAT', domain: 'input_number',  title: 'A real number.',   defaults: { min: 0, max: 100, step: 0.1, mode: 'box' } },
    TEXT:  { label: 'TEXT',  domain: 'input_text',    title: 'A string.',        defaults: { min: 0, max: 100, mode: 'text' } },
    TIME:  { label: 'TIME',  domain: 'timer',         title: 'A timer or a date and time.', defaults: { duration: '00:01:00', restore: true } },
};
const VAR_TYPE_KEYS = Object.keys(VAR_TYPES);

// [ADDED v3.77.0] What IN1 of a CMP TIME and of a CMP DAY is, written the way the user reads it (as C#'s DateTime.Now):
// the clock now and the day now. The text only - the element keeps sourceA 'time' / 'weekday', which the compiler reads.
const CLOCK_IN1 = Object.freeze({ time: 'datetime.time.now', weekday: 'datetime.day.now' });
const clockIn1 = (side) => (side === 'time' || side === 'weekday') ? CLOCK_IN1[side] : '';

// Which of the five a given entity is. A counter and an input_number both hold a number, and the
// step is what says whether it counts in whole numbers or in fractions.
// [ADDED v3.96.0] What a MOVE sets on each kind of thing (libi_to_yaml._MOVE_SERVICES): the values it can give it, the
// first the default. A light takes several - the block says which (valueKey). Anything else has no value a MOVE can
// set: a switch is turned on and off by a coil.
export const MOVE_SETS = {
    light: ['brightness_pct', 'brightness', 'brightness_step_pct', 'color_temp_kelvin', 'rgb_color', 'color_name', 'effect'],
    fan: ['percentage'], cover: ['position'], valve: ['position'], climate: ['temperature'],
    water_heater: ['temperature'], humidifier: ['humidity'], media_player: ['volume_level'],
    input_number: ['value'], number: ['value'], counter: ['value'], input_text: ['value'], text: ['value'],
    input_select: ['option'], select: ['option'], input_datetime: ['time'],
};
// Every value of a light a MOVE read from Home Assistant may set (yaml_to_libi.LIGHT_VALUE_KEYS).
const LIGHT_VALUE_KEYS = ['brightness_pct', 'brightness', 'brightness_step_pct', 'brightness_step', 'rgb_color',
    'color_name', 'hs_color', 'xy_color', 'rgbw_color', 'rgbww_color', 'color_temp_kelvin', 'effect'];
const HELPER_SET_DOMAINS = new Set(['input_number', 'number', 'counter', 'input_text', 'text', 'input_select', 'select',
    'input_datetime']);
// [ADDED v3.96.0] Domains whose state is a value - a number, a choice, a text, a date or a time, a button's last press -
// and not on or off (yaml_to_libi.VALUE_DOMAINS): a P contact starting a rung on one is the moment its value changes.
// Those of them never on or off whatever they hold (NEVER_ON_DOMAINS): a contact waiting for on or off on one never
// holds, and the compiler refuses it.
export const VALUE_DOMAINS = new Set(['input_number', 'number', 'counter', 'input_select', 'select', 'input_text', 'text',
    'input_datetime', 'date', 'time', 'datetime', 'input_button', 'button', 'event', 'timer', 'sensor']);
export const NEVER_ON_DOMAINS = new Set(['input_number', 'number', 'counter', 'input_datetime', 'date', 'time',
    'datetime', 'input_button', 'button', 'event', 'timer']);
const COLOR_MODES = ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'];
// [ADDED v3.96.0] What a RAND or a MOD sets: a number kept in a helper (yaml_to_libi.NUMBER_OUT_DOMAINS) - a counter
// is the one LIBI's card does not show. The variables a pin of RAND, MOD or MUX's K reads: a whole number.
export const NUMBER_OUT_DOMAINS = ['input_number', 'number', 'counter', 'input_text', 'text'];
// [ADDED v3.96.0] An IN pin takes a value typed - 20 - or a variable of a kind that holds one, never on or off: what the
// entity browser offers for a pin, by the kind of value it takes (_inField, _epFits).
const PIN_DOMAINS = {
    number: ['input_number', 'counter', 'number', 'sensor'],
    word: ['input_select', 'input_text', 'select', 'text', 'sensor'],
    any: ['input_number', 'counter', 'number', 'input_select', 'input_text', 'select', 'text', 'input_datetime', 'sensor',
        'date', 'time', 'datetime', 'climate', 'water_heater', 'humidifier', 'media_player', 'cover', 'lock', 'vacuum',
        'alarm_control_panel', 'weather', 'person', 'device_tracker', 'zone', 'sun', 'timer', 'event'],
};
// The helpers by kind, the browser's first tab for a pin.
// [ADDED v3.96.2] What an OUT can take: the result of MATH, MOD or RAND is a number set into a helper or a device's
// number (NUMBER_OUT_DOMAINS); MUX and MOVE set a value as MOVE_SETS has it - a helper, or a light, a fan ... A sensor
// cannot be set, and a switch takes no value.
const OUT_DOMAINS = { number: NUMBER_OUT_DOMAINS, value: Object.keys(MOVE_SETS) };
const HELPER_KINDS = [['input_number', 'Number helpers', '#'], ['counter', 'Counters', '123'], ['input_select', 'Lists', '☰'],
    ['input_text', 'Texts', 'T'], ['input_datetime', 'Dates and times', '◷']];
// ADD, SUB, MUL and DIV take IN3, IN4 ... up to IN8 (more); MOD and RAND two; MUX its own list, up to eight.
const MORE_INPUTS = new Set(['math_add', 'math_sub', 'math_mul', 'math_div']);
const MAX_INPUTS = 8;
// A pin that is one input of a list - inputs.2 of a MUX, more.0 (IN3) of a MATH - is read and written as that input.
const LIST_PIN_RE = /^(inputs|more)\.(\d+)$/;
export const pinGet = (el, prop) => {
    const m = LIST_PIN_RE.exec(String(prop));
    return m ? (Array.isArray(el[m[1]]) ? el[m[1]][Number(m[2])] : undefined) : el[prop];
};
export const pinSet = (el, prop, value) => {
    const m = LIST_PIN_RE.exec(String(prop));
    if (!m) { el[prop] = value; return; }
    const list = Array.isArray(el[m[1]]) ? [...el[m[1]]] : [];
    list[Number(m[2])] = value;
    el[m[1]] = list;
};
const pinId = (prop) => String(prop).replace('.', '');
const INT_TEXT_RE = /^-?\d+$/;
// [ADDED v3.96.0] EVERY, a time pattern as its block holds it (yaml_to_libi.pattern_parts): "seconds=/10".
const PATTERN_PART_RE = /^(hours|minutes|seconds)=(\*|\/\d+|\d+)$/;
const PATTERN_MAX = { hours: 23, minutes: 59, seconds: 59 };
const PATTERN_SHORT = { seconds: 's', minutes: 'min', hours: 'h' };
export function patternParts(text) {
    const words = String(text === undefined || text === null ? '' : text).trim().split(/\s+/).filter(Boolean);
    const parts = {};
    for (const word of words) {
        const m = PATTERN_PART_RE.exec(word);
        if (!m || m[1] in parts) return null;
        parts[m[1]] = m[2];
    }
    return Object.keys(parts).length ? parts : null;
}
/** [ADDED v3.96.0] { n, unit } of a pattern that is one "every N" - seconds=/10 - or null. */
export function patternEvery(text) {
    const parts = patternParts(text);
    const keys = parts ? Object.keys(parts) : [];
    return keys.length === 1 && parts[keys[0]].startsWith('/') ? { n: Number(parts[keys[0]].slice(1)), unit: keys[0] } : null;
}
const NUMBER_VARS = ['input_number', 'number', 'sensor'];
const WORD_VARS = ['input_select', 'select', 'input_text', 'text'];
// [ADDED v3.96.0] Each value: its name, how it is picked - a slider, a number, a palette, a word - and the kinds of
// variable that can give it when the action runs (a light gives its own brightness, colour temperature or colour).
export const MOVE_VALUES = {
    brightness_pct: { name: 'Brightness (%)', kind: 'range', min: 0, max: 100, step: 1, vars: [...NUMBER_VARS, 'light'] },
    brightness: { name: 'Brightness (0-255)', kind: 'range', min: 0, max: 255, step: 1, vars: [...NUMBER_VARS, 'light'] },
    brightness_step_pct: { name: 'Dim up or down by (%)', kind: 'range', min: -100, max: 100, step: 5, vars: NUMBER_VARS },
    brightness_step: { name: 'Dim up or down by (0-255)', kind: 'range', min: -255, max: 255, step: 5, vars: NUMBER_VARS },
    color_temp_kelvin: { name: 'Color temperature (K)', kind: 'range', min: 2000, max: 6500, step: 100, vars: [...NUMBER_VARS, 'light'] },
    rgb_color: { name: 'Color', kind: 'color', vars: ['input_text', 'text', 'light'] },
    color_name: { name: 'Color by name', kind: 'word', names: true, vars: [...WORD_VARS, 'light'] },
    effect: { name: 'Effect', kind: 'word', vars: WORD_VARS },
    percentage: { name: 'Speed (%)', kind: 'range', min: 0, max: 100, step: 1, vars: NUMBER_VARS },
    position: { name: 'Position (%)', kind: 'range', min: 0, max: 100, step: 1, vars: NUMBER_VARS },
    temperature: { name: 'Temperature', kind: 'number', step: 0.5, vars: NUMBER_VARS },
    humidity: { name: 'Humidity (%)', kind: 'range', min: 0, max: 100, step: 1, vars: NUMBER_VARS },
    volume_level: { name: 'Volume (0 to 1)', kind: 'range', min: 0, max: 1, step: 0.05, vars: NUMBER_VARS },
};
// [ADDED v3.96.0] The colours offered beside the palette, as a light takes them.
export const COLOR_SWATCHES = [
    ['Warm white', [255, 180, 107]], ['White', [255, 255, 255]], ['Red', [255, 0, 0]], ['Orange', [255, 128, 0]],
    ['Yellow', [255, 220, 0]], ['Green', [0, 255, 0]], ['Cyan', [0, 255, 255]], ['Blue', [0, 0, 255]],
    ['Purple', [160, 32, 240]], ['Pink', [255, 105, 180]],
];
// Colour names Home Assistant knows (CSS), offered for Color by name.
const COLOR_NAMES = ['red', 'orange', 'gold', 'yellow', 'lime', 'green', 'turquoise', 'cyan', 'blue', 'navy', 'purple',
    'violet', 'magenta', 'pink', 'coral', 'white'];
const ENTITY_ID_RE = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/;

/** [ADDED v3.96.0] A colour as a block holds it - [255, 136, 0], 255, 136, 0 or #ff8800 - as [r, g, b], or null. */
export function colorOf(value) {
    const s = String(value === undefined || value === null ? '' : value).trim();
    let m = s.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (m) return m.slice(1).map(x => parseInt(x, 16));
    m = s.match(/^\[?\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\]?$/);
    if (!m) return null;
    const rgb = m.slice(1).map(Number);
    return rgb.every(x => x <= 255) ? rgb : null;
}
const hexOf = (rgb) => '#' + rgb.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const listOf = (rgb) => `[${rgb.join(', ')}]`;

// [ADDED v3.96.0] The blocks a + point adds, in groups with their names: one row of seventeen symbols ran out of the menu.
// [CHANGED v3.96.0] The user (2026-11-18): the categories first, then every block of the one chosen - each with its
// symbol and its name - and back to the categories in one tap. A pseudo kind (move_notify, every) is a block made
// ready: a MOVE that sends a message, an EVERY - a time pattern - that starts the rung (libi-core.js mkEl).
const INSERT_CATEGORIES = [
    { id: 'contacts', name: 'Contacts', icon: 'contact_no', types: ['contact_no', 'contact_nc', 'contact_p', 'contact_n'] },
    { id: 'compare', name: 'Compare', icon: 'cmp_eq', types: ['cmp_eq', 'cmp_ne', 'cmp_gt', 'cmp_lt', 'cmp_ge', 'cmp_le', 'cmp_rng'] },
    { id: 'coils', name: 'Coils', icon: 'coil', types: ['coil', 'coil_s', 'coil_r', 'coil_t'] },
    { id: 'move', name: 'MOVE', icon: 'move', types: ['move', 'move_notify', 'move_tts', 'move_both'] },
    { id: 'timers', name: 'Timers', icon: 'timer_ton', types: ['timer_ton', 'timer_toff', 'every'] },
    { id: 'counter', name: 'Counter', icon: 'ctu', types: ['ctu'] },
    { id: 'math', name: 'Math', icon: 'math_div', types: ['math_add', 'math_sub', 'math_mul', 'math_div', 'math_mod', 'math_rand', 'mux'] },
    { id: 'structure', name: 'Structure', icon: 'repeat', types: ['repeat', 'parallel'] },
];
// [ADDED v3.96.0] What each block is, in words: the menus' buttons showed a symbol and, on hover, its internal name.
const BLOCK_NAMES = {
    contact_no: 'Contact NO - true while it is on', contact_nc: 'Contact NC - true while it is off',
    contact_p: 'Rising edge (P) - the moment it turns on, or a value changes', contact_n: 'Falling edge (N) - the moment it turns off',
    cmp_eq: 'Compare =', cmp_ne: 'Compare not =', cmp_gt: 'Compare >', cmp_lt: 'Compare <', cmp_ge: 'Compare >=',
    cmp_le: 'Compare <=', cmp_rng: 'Compare: within a range',
    math_add: 'ADD - IN1 plus IN2', math_sub: 'SUB - IN1 minus IN2', math_mul: 'MUL - IN1 times IN2',
    math_div: 'DIV - IN1 divided by IN2',
    math_mod: 'MOD - the remainder of IN1 divided by IN2', math_rand: 'RAND - a random whole number from IN1 to IN2',
    mux: 'MUX - input number K of a list, K from 0',
    coil: 'Coil - on while the rung is true', coil_s: 'Set (S) - turn on', coil_r: 'Reset (R) - turn off',
    coil_t: 'Toggle (T)', move: 'MOVE - set a value (brightness, color ...), or send a message',
    timer_ton: 'Timer TON - a delay, or true after a time', timer_toff: 'Timer TOF - an off delay',
    ctu: 'Counter CTU - count up', repeat: 'Repeat - a loop', parallel: 'Parallel branch',
    move_notify: 'MESSAGE - a notification to a phone', move_tts: 'TTS - a text a speaker says',
    move_both: 'MESSAGE + TTS - a notification, and the text spoken', every: 'EVERY - every N seconds, minutes or hours',
};

export function varTypeOf(entityId, hass) {
    const domain = String(entityId || '').split('.')[0];
    if (domain === 'input_boolean' || domain === 'input_button') return 'BOOL';
    if (domain === 'input_text' || domain === 'input_select') return 'TEXT';
    if (domain === 'input_datetime' || domain === 'timer' || domain === 'schedule') return 'TIME';
    if (domain === 'counter') return 'INT';
    if (domain === 'input_number') {
        const st = hass && hass.states && hass.states[entityId];
        const step = st && st.attributes ? Number(st.attributes.step) : 1;
        return (!isFinite(step) || step >= 1) ? 'INT' : 'FLOAT';
    }
    return 'HA';
}

// [ADDED v3.94.0] Traces is read only - the user's rule (2026-11-07): while it is on, a click follows the run or FORCEs a
// block, and nothing edits - no element chosen or changed, no Inspector, nothing moved, added or deleted, no undo, no
// save, no project opened, no AI draft. Editing comes back when Traces is turned off. One guard (_traceGuard) sits in
// front of every handler of the panel, and lets through only what is allowed here, so a way to edit added later is
// closed in Traces too (CLAUDE.md RULE 39). DENIED wins over ALLOWED: a "+" inside a parallel block is in the block.
const TRACE_DENIED = [
    '.wire-ins', '.pal-btn', '.net-name-input', '.net-level-select', '.load-net-btn', '#addRungBtn', '.rung-comment-input',
    '.link-cut', '.versions-net-btn', '.ver-badge', '.ver-use', '.duplicate-net-btn', '.delete-net-btn',
].join(', ');
const TRACE_ALLOWED = [
    // Traces itself: on and off, Simulate or Real, Release all; a block's Online menu and what it offers (FORCE, a real
    // run); a NET's monitor and its buttons; the question a real run asks.
    '#onlineBtn', '#mOnline', '.online-bar', '.libi-el', '#fmOverlay', '#fmBox', '.net-monitor', '.ask-answer', '.ask-modal',
    // Looking: fold a NET or all of them, choose a NET for the Variables bar, a NET's YAML and dashboard card and the
    // menus that offer them, the logs, the sizes and tabs of the sidebar and the Variables bar, the search of variables.
    '#haMenuBtn', '#hdrMenuBtn', '#mCollapse', '#collapseAllBtn', '#logsBtn', '#closeModalBtn', '[data-tog]',
    '.net-name[data-sel]', '.net-kebab', '.show-yaml-btn', '.card-net-btn', '#closeYamlSidebar', '#copyNetCard',
    '.rung-note-num', '.net-notice-x', '#sidebarToggle', '#sidebarGrip', '#varsFold', '#varsGrip', '#varsTabHelper',
    '#varsTabVars', '#varsTabSearch', '#varsTabGlobal', '#varsScopeNet', '#varsScopeAll', '#varsScopeProject',
    '#projectChip', '.vars-filter', '#varsQuery', '#varsClear',
    // A command, not an edit: the NET's automation on or off in Home Assistant.
    '.net-state-toggle',
].join(', ');
// The fields that still take input in Traces.
const TRACE_FIELDS = '#varsQuery, .net-state-toggle';
const TRACE_EVENTS = ['click', 'dblclick', 'contextmenu', 'pointerdown', 'mousedown', 'dragstart', 'dragenter', 'dragover',
    'drop', 'input', 'change', 'beforeinput', 'paste', 'cut', 'keydown'];
// What a user means to use - a blocked one says why nothing happened (_traceToast).
const TRACE_INTERACTIVE = 'button, input, select, textarea, a, label, [draggable], [role="button"], [tabindex], [data-action], '
    + '[data-prop], .libi-el, .el-lbl, .pin-val, .helper-row, .glob-row, .glob-tag-row, .auto-item, .project-item, .level-item';

class LibiPanel extends HTMLElement {
    constructor() {
        super(); 
        this.attachShadow({ mode: 'open' }); 
        // [ADDED v3.94.0] Traces is read only: one guard, before every handler of the panel (_traceGuard).
        for (const type of TRACE_EVENTS) this.shadowRoot.addEventListener(type, (e) => this._traceGuard(e), true);
        this.core = new LibiCore();
        this.online = new LibiOnline();
        this.online.core = this.core;  // [ADDED v3.71.0] which rungs hang from a trigger, and from which
        // [ADDED v3.36.0] The AI chat keeps its own DOM, so a render of the panel never loses what
        // the user typed or ticked; it is only moved into the new sidebar.
        this.aiChat = new LibiAiChat(this);
        // [ADDED v3.97.0] LIBI UI: the dashboards as they are, fixed with Home Assistant's own parts (libi-ui.js).
        this.ui = new LibiUi(this);
        this._editMode = true; 
        this._initialized = false; 
        this._astLoaded = false;
        this._inspectedEl = null; 
        // [ADDED v3.12.0] The sidebar remembers how wide it was and whether it was closed. The 320
        // below is only the very first run, before anything has been saved.
        this.SIDEBAR_MIN = 260;
        this.SIDEBAR_MAX = 900;
        this._sidebarW = this._readNum('libi_sidebar_w', 320, this.SIDEBAR_MIN, this.SIDEBAR_MAX);
        this._sidebarH = this._readNum('libi_sidebar_h', 320, 160, 900);
        this._sidebarRail = this._readFlag('libi_sidebar_rail');
        this._inspectedNetYaml = null;
        this._netYamlKind = 'yaml';  // [ADDED v3.63.0] 'yaml' or 'card': what the YAML panel shows
        this._hdrMenu = false;
        // [ADDED v3.14.0] The workspace that is open. A project holds a set of nets, each one
        // remembering which automation it was loaded from, and it is stored as its own .libi file.
        // [ADDED v3.16.0] The drawer of local variables at the foot of the sidebar.
        // [CHANGED v3.17.0] The variables live in a bar of their own along the bottom, with the same
        // fold and resize behaviour as the sidebar and a remembered height.
        this._varsOpen = this._readFlag('libi_vars_open');
        this._varsH = this._readNum('libi_vars_h', 280, 120, 900);
        // [CHANGED v3.20.0] Helper comes first and is what the bar opens on. It is the helpers page
        // of Home Assistant itself, frame and all, so its own Create helper button is right there.
        this._varsTab = 'helper';      // helper | vars | search | global
        // [ADDED v3.88.0] LIBI Global: whether its list was read (loaded - only then is a recipient not in it gone), why
        // not, the changes not saved yet per recipient key ('+new' for a new one), the one being saved, and what to say.
        // [ADDED v3.88.1] editing: the one open in the editor ('' - the table); said['+table']: what the table says.
        // [CHANGED v3.92.0] nameUsers: for each entity named in LIBI only, who uses it (libi/global); null until read.
        this._global = { loaded: false, ok: true, errors: [], drafts: {}, busy: '', said: {}, editing: '', nameUsers: null };
        // [ADDED v3.89.0] The question to replace a phone with a global variable: { key, picked, busy, said }, while it is open.
        this._globalMove = null;
        this._helperQuery = '';
        this._ctx = null;              // the right click menu on a block name
        this._ep = null;               // the entity chooser: what it is picking for
        this._epTab = 'target';        // target | type
        this._epQuery = '';
        this._epOpen = {};             // which groups are unfolded
        this._renameFor = '';          // the entity being renamed
        this._renameTo = '';
        this._renameFrom = 'label';    // [ADDED v3.86.0] label | pin: what the right click was on
        this._hkPick = null;           // the kind chosen in the Create helper dialog
        this._hkForm = {};
        this._hkQuery = '';
        this._varsScope = 'net';       // net | project | all
        // [ADDED v3.86.0] The NET whose variables the bar lists: its title or one of its elements clicked last.
        this._selectedNetId = null;
        this._varsFilter = 'ALL';      // ALL | BOOL | INT | FLOAT | TEXT | TIME | HA
        this._varsQuery = '';
        this._varsNewName = '';
        this._varsNewType = 'BOOL';
        this._helperIds = {};          // domain -> { objectId: collectionId }
        this._draggedVar = null;
        this._project = null;          // { slug, name }
        this._projectList = [];
        this._projectDirty = false;
        this._previewYamlContent = '';
        this._floatingMenu = null; 
        this._draggedEl = null; 
        this._modal = null; 
        this._automationList = []; 
        this._activeNetForLoad = null;
    }

    // [ADDED v3.45.0] Home Assistant tells every panel whether the screen is narrow (its sidebar is then
    // hidden); the hamburger in the header follows it.
    set narrow(value) {
        const narrow = !!value;
        if (narrow === this._narrow) return;
        this._narrow = narrow;
        this.toggleAttribute('narrow', narrow);
    }

    get narrow() { return !!this._narrow; }

    set hass(hass) { 
        this._hass = hass; 
        // [ADDED v3.35.0] The colour tokens in libi-css.js switch on [dark]. It follows the theme the
        // user picked in Home Assistant, which can differ from the operating system's setting.
        this.toggleAttribute('dark', !!(hass && hass.themes && hass.themes.darkMode));
        // [ADDED v3.9.0] The core resolves names while it measures the label boxes, so it needs the
        // same hass the panel has.
        if (this.core) this.core.hass = hass; 
        if (this.ui) this.ui.setHass();  // [ADDED v3.97.0] the cards drawn on the UI screen
        if (!this._astLoaded && this._hass && this._hass.connection) { 
            this._astLoaded = true; 
            this._loadFromBackend(); 
            this._loadSchedules();  // [ADDED v3.71.0] the days and hours the CMP DATETIME blocks show
        } 
        
        if (this._inspectedEl && this.shadowRoot) { 
            this.shadowRoot.querySelectorAll('ha-entity-picker, ha-selector, ha-device-picker, ha-area-picker').forEach(picker => { 
                picker.hass = this._hass; 
            }); 
        } 

        if (this.online && this.online.enabled && this._initialized) this._paintOnline();
    }

    connectedCallback() { 
        this.tabIndex = 0; 
        this._keyHandler = (e) => {
            // [ADDED v3.97.0] The UI screen over the panel: Escape closes it, and no key of the ladder works under it - a
            // Delete or a Ctrl+Z typed in one of its fields reaches no block.
            if (this.ui && this.ui.isOpen()) {
                if (e.key === 'Escape') { e.preventDefault(); this.ui.close(); }
                return;
            }
            // [ADDED v3.96.0] Escape in the + point's menu: back to the categories, and from them the menu closes.
            if (e.key === 'Escape' && this._floatingMenu && this._floatingMenu.type === 'dot') {
                e.preventDefault();
                if (this._floatingMenu.category) { this._floatingMenu.category = ''; this._floatingMenu.tall = 0; } else this._floatingMenu = null;
                this._render();
                return;
            }
            // [ADDED v3.94.0] No undo or redo in Traces: it is read only.
            if (this.online && this.online.enabled) return;
            if (e.ctrlKey && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) { if (this.core.redo()) this._render(); }
                else { if (this.core.undo()) this._render(); }
            }
            if (e.ctrlKey && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                if (this.core.redo()) this._render();
            }
        };
        window.addEventListener('keydown', this._keyHandler);
        // [ADDED v3.85.0] Closing or reloading the browser tab with changes not saved: the browser's own warning. A page
        // that closes cannot save, so it cannot ask Yes or No.
        this._unloadHandler = (e) => { if (this._hasUnsavedChanges(true)) { e.preventDefault(); e.returnValue = ''; } };
        window.addEventListener('beforeunload', this._unloadHandler);
        
        if (typeof this._render !== 'function') {
            console.error("❌ CRITICAL ERROR: _render method is missing!");
            this.innerHTML = `<div style="padding:20px; color:red; font-size:18px;"><b>Error:</b> File libi-panel.js is incomplete.</div>`;
            return;
        }
        this._render(); 
    }

    disconnectedCallback() {
        clearInterval(this._onlineTimer);
        if (this._keyHandler) window.removeEventListener('keydown', this._keyHandler);
        if (this._unloadHandler) window.removeEventListener('beforeunload', this._unloadHandler);
        // [ADDED v3.85.0] Leaving the editor for another page of Home Assistant with changes not saved - the user's rule
        // (2026-11-04): asked Yes or No. Home Assistant has already moved on, so the browser's dialog asks (OK is Yes), and
        // the save runs from here. A panel only moved in the page is back at once and asks nothing.
        setTimeout(() => {
            if (this.isConnected || !this._initialized || !this._hasUnsavedChanges(true)) return;
            if (!window.confirm('LIBI: the changes were not saved. Save them now?\n\nOK saves them (SAVE & COMPILE). Cancel leaves them unsaved.')) return;
            this._saveProject().then(r => { if (!(r.complete && r.status === 'ok')) alert(this._saveResultText(r)); });
        }, 0);
    }

    async _loadFromBackend() { 
        // [ADDED v3.14.0] Come back to the workspace that was open last. Its nets return exactly as
        // they were left, so a half drawn rung is still half drawn.
        let remembered = null;
        try { remembered = JSON.parse(localStorage.getItem('libi_project') || 'null'); } catch (err) { remembered = null; }
        // [ADDED v3.86.0] The names given in LIBI only, before anything is drawn with a name.
        await this._loadLocalNames();
        // [ADDED v3.87.0] And the phones, whose two ids share one name.
        await this._loadPhones();
        // [ADDED v3.88.0] And LIBI Global's recipients, which a MOVE NOTIFY / TTS block shows by name.
        await this._loadGlobal();
        await this._projectRefreshList();
        // [CHANGED v3.91.0] Only one project and none remembered - a new browser: it is opened. Until 3.90.0 its name was
        // shown over the canvas the browser had kept, or a new one, and a save then replaced the project's NETs with it.
        if (!(remembered && (this._projectList || []).some(p => p.slug === remembered.slug)) && (this._projectList || []).length === 1) {
            remembered = { slug: this._projectList[0].slug };
        }
        if (remembered && (this._projectList || []).some(p => p.slug === remembered.slug)) {
            try {
                const res = await this._hass.connection.sendMessagePromise({ type: 'libi/project_open', slug: remembered.slug });
                this.core.nets = res.nets || [];
                this._onlineProject(res);
                this._project = { slug: res.slug, name: res.name };
                this._revision = this._revisionOf(res);
                this._versions = res.versions || {};
                this._rememberProject();
                this.core.syncCounters();
                this.core.repairAST();
                this._initialized = true;
                this.core.history = [JSON.stringify(this.core.nets)];
                this.core.historyIdx = 0;
                this._markSaved();
                this._render();
                return;
            } catch (err) {
                console.warn('LIBI could not reopen the last project', err);
            }
        }
        try { 
            const localDraft = localStorage.getItem('libi_draft');
            if (localDraft) {
                this.core.nets = JSON.parse(localDraft);
                this.core.syncCounters();
            } else {
                const response = await this._hass.connection.sendMessagePromise({ type: 'libi/load_automation' }); 
                if (response && response.nets && response.nets.length > 0) { 
                    this.core.nets = response.nets; 
                    this.core.syncCounters(); 
                } else if (this.core.nets.length === 0) { 
                    this.core.nets.push(this.core.mkNet('Net 1')); 
                } 
            }
        } catch (err) { 
            console.warn("Load error, falling back to default", err);
            if (this.core.nets.length === 0) { this.core.nets.push(this.core.mkNet('Net 1')); }
        } 
        this.core.repairAST();
        this._initialized = true; 
        this.core.history = [JSON.stringify(this.core.nets)]; 
        this.core.historyIdx = 0; 
        this._markSaved();
        this._render(); 
    }
    
    // [CHANGED v3.67.0] SAVE & COMPILE is _saveProject, which returns what happened. The button shows it in an
    // alert as it always did; the AI chat shows it in the chat after adding a NET.
    _saveToBackend() {
        if (!this._hass || !this._hass.connection) {
            this.core.validateAST();
            this._render();
            return;
        }
        this._saveProject().then(r => {
            // [CHANGED v3.90.0] Cancel in the question before a removal needs no word after it.
            if (r.cancelled) return;
            alert(this._saveResultText(r));
            if ((r.errors || []).length) console.warn('LIBI save reported problems', r.errors);
        });
    }

    /** [ADDED v3.85.0] What a save did, in words: the drawing's errors, why the compile did not hold, or the backend's
     *  own message. */
    _saveResultText(r) {
        if (r.refused) return 'Cannot compile: Syntax/Structural errors found (Missing Triggers, Missing Actions, or Missing Variables). Please fix red blocks.';
        if (r.cancelled) return 'Not saved: you chose Cancel, so nothing was sent to Home Assistant.';
        if (r.stale) return 'Not saved: ' + r.failed;
        if (r.compileErrors) return 'Not saved: the compile failed, so nothing was written.\n\n' + r.compileErrors.map(e => '• ' + e).join('\n');
        if (r.failed) return 'Save failed: ' + r.failed;
        return r.message || 'Saved.';
    }

    /** [ADDED v3.67.0] Validates the drawing and saves the project into Home Assistant. Returns the backend's
     *  answer (saved, written, reloaded, versions, errors, message), { refused } when the drawing has errors, or
     *  { failed } when the request did not get through. Only a save the backend confirms clears the unsaved mark.
     *  [CHANGED v3.85.0] Home Assistant's own config API writes - the HACS review: LIBI does not patch the user's YAML
     *  files. The user's rule (2026-11-04): compile first, save only when that holds. So: libi/compile_project compiles
     *  and checks every NET and writes nothing ({ compileErrors } when it does not hold); then each change goes to the
     *  config API, POST to save and DELETE to remove, as Home Assistant's editors make them, stopping at the first one it
     *  refuses; then libi/save_done records what reached Home Assistant and waits for each reload. */
    async _saveProject() {
        this.core.validateAST();
        this._render();
        if (!this._hass || !this._hass.connection) return { saved: false, failed: 'Not connected to Home Assistant.' };
        if (this.shadowRoot.querySelectorAll('.has-error').length > 0) return { saved: false, refused: true };
        // [CHANGED v3.14.0] The save belongs to the open project, so its ownership record is the
        // one that gets updated and no other workspace is touched.
        const slug = this._project ? this._project.slug : 'default';
        const name = this._project ? this._project.name : '';
        let nets = this.core.nets;
        // [ADDED v3.91.0] The revision of the project this page opened: the backend saves only that one (RULE 39).
        const revision = this._revision === undefined ? null : this._revision;
        const ws = (msg) => this._hass.connection.sendMessagePromise(msg);
        const said = (err) => this._staleBackend(err) || (err && err.message ? err.message : String(err));
        let plan;
        try {
            plan = (await ws({ type: 'libi/compile_project', slug, name, nets, revision })) || {};
        } catch (err) {
            console.error('LIBI could not compile', err);
            return { saved: false, failed: said(err) };
        }
        if (plan.stale) return { saved: false, stale: true, failed: (plan.errors || []).join(' ') || 'this page is older than the project.' };
        if (!plan.ok) return { saved: false, compileErrors: (plan.errors || []).length ? plan.errors : ['the compile did not finish'] };
        // [ADDED v3.90.0] The HACS review (2026-11-05) and RULE 5: nothing is sent before the user has answered every
        // question about it (_askBeforeSave) - what it deletes, what it puts back, what it replaces, what it cannot draw.
        const answers = await this._askBeforeSave(plan);
        if (!answers) return { saved: false, cancelled: true, failed: 'you chose Cancel, so nothing was sent to Home Assistant' };
        let upserts = plan.upserts || [];
        let removals = plan.removals || [];
        let kept = [];
        if (answers.gone === 'again') upserts = [...upserts, ...(plan.gone || []).map(op => ({ ...op, new: true }))];
        if (answers.gone === 'remove') {
            const dropped = new Set((plan.gone || []).map(op => String(op.net_id)));
            this.core.nets = this.core.nets.filter(n => !dropped.has(String(n.id)));
            this.core.pushHistory();
            nets = this.core.nets;
        }
        if (answers.removals === 'keep') {
            kept = removals.map(op => ({ domain: op.domain, key: op.key }));
            removals = [];
        }
        // [ADDED v3.91.0] RULE 38: each change checked again just before it is sent - as planned, or not sent at all.
        const check = (op) => ws({ type: 'libi/save_check', slug, revision, domain: op.domain, key: op.key,
            before: String(op.before || ''), new: op.op === 'upsert' && op.new === true, stamp: plan.stamp || '' });
        const { done, failure } = await this._configApiSend([...upserts.map(op => ({ ...op, op: 'upsert' })),
            ...removals.map(op => ({ ...op, op: 'remove' }))], check);
        let r;
        try {
            r = (await ws({ type: 'libi/save_done', slug, name, nets, done, failure, kept, revision, stamp: plan.stamp || '' })) || {};
        } catch (err) {
            console.error('LIBI could not record the save', err);
            return { saved: false, failed: said(err) };
        }
        if (typeof r.revision === 'number') this._revision = r.revision;
        // [ADDED v3.93.0] The key each NET was saved under: Online finds its automation, and its trace, by it.
        if (r.keys && typeof r.keys === 'object') this.online.keys = this._automationKeys(r.keys);
        // [CHANGED v3.34.0] Only a save the backend confirms makes the project match what is saved; [CHANGED v3.85.0] and
        // one in which Home Assistant refused nothing.
        r.complete = r.saved !== false && !failure;
        if (r.complete) this._markSaved();
        // [ADDED v3.90.0] A NET not changed in LIBI is not sent; one Home Assistant changed since is said, left as it is.
        const left = plan.left || [];
        if (r.saved && left.length) {
            r.message = `${r.message || 'Saved.'} Changed in Home Assistant since LIBI last saw ${left.length === 1 ? 'it, so left as it is' : 'them, so left as they are'}: ${left.join(', ')}.`;
        }
        // [ADDED v3.47.0] The backend says which version of each net is the one now in Home Assistant.
        if (r.versions) this._versions = r.versions;
        if (!this._project && r.slug) {
            this._project = { slug: r.slug, name: 'Default' };
            this._rememberProject();
        }
        this._render();
        return r;
    }

    /** [ADDED v3.89.0] Each change to Home Assistant's config API, as its own editors send it - POST to save, DELETE to
     *  remove - stopping at the first one it refuses. SAVE & COMPILE, LIBI Global and the phone replaced with a global
     *  variable all send with it. Returns what was sent ({ domain, key, op }) and the refusal, if any.
     *  [CHANGED v3.91.0] With check (SAVE & COMPILE: libi/save_check), each change is checked just before it is sent; one
     *  that does not hold stops it and the rest (failure.stopped), and a create it confirmed carries its token. */
    async _configApiSend(ops, check = null) {
        const done = [];
        let failure = null;
        for (const [index, op] of ops.entries()) {
            const path = `config/${op.domain}/config/${encodeURIComponent(op.key)}`;
            let token = '';
            if (check) {
                let checked;
                try {
                    checked = (await check(op)) || {};
                } catch (err) {
                    checked = { ok: false, error: this._staleBackend(err) || (err && err.message ? err.message : String(err)) };
                }
                if (!checked.ok) {
                    failure = { domain: op.domain, key: op.key, op: op.op, label: op.label || '', stopped: true,
                        message: checked.error || 'LIBI could not check it again', not_sent: ops.length - index - 1 };
                    break;
                }
                token = String(checked.token || '');
            }
            try {
                if (op.op === 'upsert') await this._hass.callApi('POST', path, op.config);
                else await this._hass.callApi('DELETE', path);
                // [CHANGED v3.90.0] With the plan's word that the upsert created its entry: what the project made.
                // [CHANGED v3.91.0] And the check's token, without which it is not.
                done.push({ domain: op.domain, key: op.key, op: op.op, ...(op.op === 'upsert' && op.new === true ? { new: true, token } : {}) });
            } catch (err) {
                failure = { domain: op.domain, key: op.key, op: op.op, label: op.label || '', message: this._apiError(err),
                    not_sent: ops.length - index - 1 };
                break;
            }
        }
        return { done, failure };
    }

    /** [ADDED v3.85.0] A panel newer than the LIBI Home Assistant runs - copied in, Home Assistant not restarted (the
     *  JavaScript is new after a refresh, the Python only after a restart) - says so, instead of "Unknown command". */
    _staleBackend(err) {
        // [CHANGED v3.91.0] A field the previous version does not know is refused as well.
        const old = err && (err.code === 'unknown_command'
            || (err.code === 'invalid_format' && /extra keys not allowed/.test(String(err.message || ''))));
        return old
            ? 'LIBI was updated, but Home Assistant still runs the previous version. Restart Home Assistant (Settings ▸ System ▸ Restart), then try again.'
            : '';
    }

    /** [ADDED v3.93.0] Another project, or none: Online has nothing forced or simulated from the one before, and the
     *  keys of this one's NETs. */
    _onlineProject(res) {
        this.online.reset();
        this.online.keys = this._automationKeys(res && res.keys);
    }

    /** [ADDED v3.93.0] The project's keys (libi/project_open, libi/save_done) as NET id -> the id of its automation. */
    _automationKeys(keys) {
        const out = {};
        for (const [nid, rec] of Object.entries(keys && typeof keys === 'object' ? keys : {})) {
            if (rec && rec.domain === 'automation' && typeof rec.key === 'string') out[nid] = rec.key;
        }
        return out;
    }

    /** [ADDED v3.91.0] The revision of a project as the backend gave it - the one this page saves with - or null. */
    _revisionOf(res) {
        return res && typeof res.revision === 'number' ? res.revision : null;
    }

    /** [ADDED v3.85.0] Home Assistant's reason for refusing a call to its config API: the message it answered with. */
    _apiError(err) {
        const body = err && err.body;
        if (body && typeof body === 'object' && body.message) return String(body.message);
        if (typeof body === 'string' && body.trim()) return body.trim();
        if (err && (err.message || err.error)) return String(err.message || err.error);
        return String(err);
    }

    /** [ADDED v3.85.0] The NETs as they were last loaded or saved, to know whether anything is not saved - the user's rule
     *  (2026-11-04) asks before leaving with changes not saved. Only the logic counts: not the editor's own marks, nor a
     *  NET folded or unfolded. */
    _netsSnapshot() {
        const skip = new Set(['structuralError', 'collapsed', 'source', 'source_note']);
        return JSON.stringify(this.core.nets || [], (key, value) => (skip.has(key) ? undefined : value));
    }

    _markSaved() {
        try { this.core.validateAST(); } catch (err) { /* the snapshot is taken as it is */ }
        this._savedSnapshot = this._netsSnapshot();
        this._projectDirty = false;
    }

    /** [ADDED v3.85.0] Whether anything changed since the last load or save. checked: the drawing is checked first, as a
     *  save would check it, so its own marks are alike on both sides. */
    _hasUnsavedChanges(checked = false) {
        if (this._savedSnapshot === undefined) return !!this._projectDirty;
        if (checked) { try { this.core.validateAST(); } catch (err) { /* compared as it is */ } }
        return this._netsSnapshot() !== this._savedSnapshot;
    }

    /** [ADDED v3.85.0] A NET deleted and its project already letting go of it: the saved NETs no longer have it either. */
    _forgetSaved(nid) {
        if (this._savedSnapshot === undefined) return;
        try { this._savedSnapshot = JSON.stringify(JSON.parse(this._savedSnapshot).filter(n => !n || n.id !== nid)); }
        catch (err) { /* the next check compares with what it has */ }
    }

    /** [ADDED v3.85.0] A question with answers of its own - Yes and No, or the ways a NET can be deleted. Resolves to the
     *  id of the answer chosen. */
    _ask(title, text, answers, items = []) {
        return new Promise(resolve => {
            if (this._askState) this._askState.resolve(null);
            this._askState = { title, text, answers, items, resolve };
            this._modal = 'ask';
            this._render();
        });
    }

    _askDialogHtml() {
        const a = this._askState || { title: '', text: '', answers: [], items: [] };
        const notes = a.answers.filter(x => x.note)
            .map(x => `<p class="ask-note" dir="auto"><b>${this._esc(x.label)}</b>: ${this._esc(x.note)}</p>`).join('');
        const buttons = a.answers.map(x => `<button class="btn ${x.kind || 'btn-ghost'} ask-answer" data-answer="${this._esc(x.id)}">${this._esc(x.label)}</button>`).join('');
        // [ADDED v3.90.0] What the question is about, one per line - the names come from the user's YAML, so escaped.
        const items = (a.items || []).length
            ? `<ul class="ask-list">${a.items.map(x => `<li dir="auto" title="${this._esc(x)}">${this._esc(x)}</li>`).join('')}</ul>` : '';
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal ask-modal">
            <h2 class="modal-title" dir="auto">${this._esc(a.title)}</h2>
            <p class="ask-text" dir="auto">${this._esc(a.text)}</p>${items}${notes}
            <div class="modal-actions ask-actions">${buttons}</div>
        </div></div>`;
    }

    /** [ADDED v3.90.0] The HACS review (2026-11-05): before SAVE & COMPILE deletes anything from Home Assistant, it says
     *  what and asks. Only entries LIBI created for this project come here, ones the canvas no longer has (Clear all
     *  nets, undo, another automation loaded into the NET, the AI chat's Replace). Resolves to 'delete', 'keep' or
     *  'cancel'. A page already left - the save asked for on leaving - asks with the browser's dialog, Cancel keeping
     *  them. */
    async _confirmRemovals(removals) {
        const names = this._opNames(removals);
        const one = names.length === 1;
        return this._saveQuestion({
            title: one ? 'Delete it from Home Assistant?' : `Delete ${names.length} from Home Assistant?`,
            text: `LIBI made ${one ? 'this' : 'these'} for this project, and ${one ? 'it is' : 'they are'} no longer on the canvas. SAVE & COMPILE deletes ${one ? 'it' : 'them'} from Home Assistant only if you say so:`,
            items: names,
            answers: [{ id: 'delete', label: one ? 'Delete it' : `Delete ${names.length}`, kind: 'btn-danger',
                        note: `${one ? 'it is' : 'they are'} deleted from Home Assistant, and the rest is saved.` },
                      { id: 'keep', label: 'Keep in Home Assistant', kind: 'btn-primary',
                        note: `${one ? 'it stays' : 'they stay'} in Home Assistant as ${one ? 'it is' : 'they are'}, and ${one ? 'leaves' : 'leave'} this project. The rest is saved.` },
                      { id: 'cancel', label: 'Cancel', kind: 'btn-ghost', note: 'nothing is saved, and nothing is deleted.' }],
            confirm: `LIBI: SAVE & COMPILE deletes ${one ? 'this' : 'these'} from Home Assistant. LIBI made ${one ? 'it' : 'them'} for this project, and ${one ? 'it is' : 'they are'} no longer on the canvas:\n\n${names.map(n => '• ' + n).join('\n')}\n\nOK deletes ${one ? 'it' : 'them'}. Cancel keeps ${one ? 'it' : 'them'} in Home Assistant as ${one ? 'it is' : 'they are'}, outside this project.`,
            ok: 'delete', cancel: 'keep' });
    }

    /** [ADDED v3.90.0] The names of what a question of SAVE & COMPILE is about, as the plan gives them. */
    _opNames(ops) {
        return (ops || []).map(op => String(op.label || `${op.domain} ${op.key}`));
    }

    /** [ADDED v3.90.0] One question of SAVE & COMPILE before it sends anything: the dialog with its answers - or, on a page
     *  already left (the save asked for on leaving), the browser's own dialog, OK being q.ok and Cancel q.cancel. Resolves
     *  to the id of the answer, 'cancel' when the dialog was closed. */
    async _saveQuestion(q) {
        if (!this.isConnected) return window.confirm(q.confirm) ? q.ok : q.cancel;
        return (await this._ask(q.title, q.text, q.answers, q.items)) || 'cancel';
    }

    /** [ADDED v3.90.0] RULE 5 and the HACS review (2026-11-05): before SAVE & COMPILE sends anything, it asks about what
     *  the user may not know it would do. An entry deleted in Home Assistant since LIBI saved it is put back only if the
     *  user says so - or its NET leaves the project too. A change made in Home Assistant since LIBI last saw it is
     *  replaced only if the user says so, and so is what LIBI cannot draw of an automation. Then the removals. Every
     *  question comes before anything is sent; Cancel to any of them sends nothing. Returns { gone, removals } - the
     *  answers that choose what is sent - or null for Cancel. */
    async _askBeforeSave(plan) {
        const out = { gone: '', removals: '' };
        const bullets = (names) => names.map(n => '• ' + n).join('\n');
        const gone = plan.gone || [];
        if (gone.length) {
            const names = this._opNames(gone);
            const one = names.length === 1;
            out.gone = await this._saveQuestion({
                title: one ? 'Deleted in Home Assistant' : `${names.length} deleted in Home Assistant`,
                text: `Since LIBI saved ${one ? 'it, this was' : 'them, these were'} deleted in Home Assistant - in its own editor, or from another LIBI project. LIBI puts ${one ? 'it' : 'them'} back only if you say so:`,
                items: names,
                answers: [{ id: 'remove', label: one ? 'Remove its NET' : 'Remove their NETs', kind: 'btn-primary',
                            note: `${one ? 'the NET leaves' : 'the NETs leave'} this project too, and nothing is put back in Home Assistant. The rest is saved.` },
                          { id: 'again', label: one ? 'Save it again' : 'Save them again', kind: 'btn-ghost',
                            note: `LIBI creates ${one ? 'it' : 'them'} in Home Assistant again from ${one ? 'its NET' : 'their NETs'}.` },
                          { id: 'cancel', label: 'Cancel', kind: 'btn-ghost', note: 'nothing is saved.' }],
                confirm: `LIBI: since LIBI saved ${one ? 'it, this was' : 'them, these were'} deleted in Home Assistant:\n\n${bullets(names)}\n\nOK saves ${one ? 'it' : 'them'} again. Cancel leaves ${one ? 'it' : 'them'} deleted, and removes ${one ? 'its NET' : 'their NETs'} from this project.`,
                ok: 'again', cancel: 'remove' });
            if (out.gone !== 'again' && out.gone !== 'remove') return null;
        }
        const conflicts = (plan.upserts || []).filter(op => op.conflict);
        if (conflicts.length) {
            const names = this._opNames(conflicts);
            const one = names.length === 1;
            const answer = await this._saveQuestion({
                title: one ? 'Changed in Home Assistant' : `${names.length} changed in Home Assistant`,
                text: `Since LIBI last saw ${one ? 'it, this was' : 'them, these were'} changed in Home Assistant - in its own editor, or from another LIBI page. Saving your ${one ? 'NET replaces that change' : 'NETs replaces those changes'}:`,
                items: names,
                answers: [{ id: 'overwrite', label: one ? 'Replace with my NET' : 'Replace with my NETs', kind: 'btn-danger',
                            note: `what was changed in Home Assistant is lost. The rest is saved.` },
                          { id: 'cancel', label: 'Cancel', kind: 'btn-primary',
                            note: 'nothing is saved. Open the project again to see the change: the NET of an automation is drawn again from Home Assistant.' }],
                confirm: `LIBI: since LIBI last saw ${one ? 'it, this was' : 'them, these were'} changed in Home Assistant:\n\n${bullets(names)}\n\nOK replaces that change with your ${one ? 'NET' : 'NETs'}. Cancel saves nothing.`,
                ok: 'overwrite', cancel: 'cancel' });
            if (answer !== 'overwrite') return null;
        }
        const losing = (plan.upserts || []).filter(op => (op.loses || []).length);
        if (losing.length) {
            const names = losing.map(op => `${this._opNames([op])[0]}: ${op.loses.join('; ')}`);
            const one = names.length === 1;
            const answer = await this._saveQuestion({
                title: 'Parts LIBI cannot draw',
                text: `LIBI cannot draw all of ${one ? 'this automation' : 'these automations'}, so saving your changes also changes what is listed:`,
                items: names,
                answers: [{ id: 'save', label: 'Save anyway', kind: 'btn-danger', note: 'those parts change as listed. The rest is saved.' },
                          { id: 'cancel', label: 'Cancel', kind: 'btn-primary', note: "nothing is saved. Change those parts in Home Assistant's own editor instead." }],
                confirm: `LIBI cannot draw all of ${one ? 'this automation' : 'these automations'}, so saving your changes also changes:\n\n${bullets(names)}\n\nOK saves anyway. Cancel saves nothing.`,
                ok: 'save', cancel: 'cancel' });
            if (answer !== 'save') return null;
        }
        if ((plan.removals || []).length) {
            out.removals = await this._confirmRemovals(plan.removals);
            if (out.removals !== 'delete' && out.removals !== 'keep') return null;
        }
        return out;
    }

    _answerAsk(id) {
        const a = this._askState;
        this._askState = null;
        this._modal = null;
        this._render();
        if (a) a.resolve(id);
    }

    /** [ADDED v3.85.0] Leaving the editor - closing the project, opening another one, making a new one - with changes not
     *  saved asks whether to save them, the user's rule (2026-11-04). Yes runs SAVE & COMPILE and leaves only once that
     *  saved, saying why when it did not; No leaves them unsaved. Returns whether to go on. */
    async _leaveCheck() {
        if (!this._hasUnsavedChanges(true)) return true;
        const answer = await this._ask('The changes were not saved',
            'There are changes that are not saved in Home Assistant. Save them now?',
            [{ id: 'yes', label: 'Yes', kind: 'btn-primary' }, { id: 'no', label: 'No', kind: 'btn-ghost' }]);
        if (answer !== 'yes') return answer === 'no';
        const r = await this._saveProject();
        if (r.complete && r.status === 'ok') return true;
        // [CHANGED v3.90.0] Cancel before a removal: nothing was saved, and the editor stays.
        if (r.cancelled) return false;
        alert(this._saveResultText(r));
        return !!r.complete;
    }

    /** [ADDED v3.85.0] Deleting a NET asks what becomes of it in Home Assistant - the user's rule (2026-11-04): deleted
     *  completely, or deleted and its automation put back as V1, the original it was before LIBI changed it; or removed
     *  from LIBI only, its automation left as it is now (what Remove from Net did). Home Assistant's config API makes the
     *  change; libi/net_removed lets the project go of the NET and waits for Home Assistant. Deleting completely still
     *  asks about the NET's local variables (v3.77.0). */
    async _deleteNet(nid) {
        const net = this.core.nets.find(n => n.id === nid);
        if (!net || !this._hass || !this._hass.connection) return;
        const ws = (msg) => this._hass.connection.sendMessagePromise(msg);
        const slug = this._project ? this._project.slug : 'default';
        let info;
        try {
            info = (await ws({ type: 'libi/net_delete_plan', slug, net_id: nid, nets: this.core.nets,
                revision: this._revision === undefined ? null : this._revision })) || {};
        } catch (err) {
            alert('Nothing was deleted: ' + (this._staleBackend(err) || 'LIBI could not check this NET - ' + (err && err.message ? err.message : err)));
            return;
        }
        if ((info.errors || []).length) {
            alert('Nothing was deleted: ' + info.errors.join('; '));
            return;
        }
        const kind = info.domain || 'automation';
        // [CHANGED v3.91.0] RULE 38: by name, and whether LIBI made it or it was the user's, opened from Home Assistant.
        const what = info.label || `its ${kind}`;
        const answers = [{ id: 'delete', label: 'Delete completely', kind: 'btn-danger',
            note: info.in_ha ? `the NET goes, and ${what} is deleted from Home Assistant.` : 'the NET goes. It is not in Home Assistant.' }];
        if (info.in_ha && info.original) {
            answers.push({ id: 'restore', label: `Delete and go back to V${info.original.v}`, kind: 'btn-primary',
                note: `the NET goes, and its ${kind} goes back to V${info.original.v}, the original it was before LIBI changed it.` });
        }
        if (info.in_ha) answers.push({ id: 'keep', label: 'Remove from LIBI only', kind: 'btn-ghost', note: `the NET goes, and its ${kind} stays in Home Assistant as it is now.` });
        answers.push({ id: 'cancel', label: 'Cancel', kind: 'btn-ghost' });
        const number = this.core.nets.indexOf(net) + 1;
        const whose = info.made ? 'LIBI made it for this project.'
            : 'LIBI did not make it: it was opened from Home Assistant, or saved by a LIBI older than 3.90.';
        const choice = await this._ask(`Delete NET ${number} "${net.name || ''}"?`,
            info.in_ha ? `What becomes of ${what} in Home Assistant? ${whose}` : 'This NET is not in Home Assistant.', answers);
        if (!choice || choice === 'cancel') return;
        // [CHANGED v3.77.0] Its local variables go too when the user agrees - asked before anything is deleted, deleted
        // only once the NET and its automation are gone. A NET that stays in Home Assistant keeps them.
        let picked = [];
        if (choice === 'delete') {
            const runs = !info.in_ha && !!(net.ha_id && this.online.findAutomationEntity(this._hass, net));
            const local = runs ? null : await this._netHelpers(net, info.in_ha && kind === 'automation' ? info.key : '');
            const question = this._netHelpersQuestion(net, local);
            picked = question && confirm(question) ? local.helpers.map(h => h.entity_id) : [];
        }
        const path = `config/${info.domain}/config/${encodeURIComponent(info.key)}`;
        // [ADDED v3.91.0] Checked again just before: not deleted or put back over what changed while the dialog was open.
        if ((choice === 'delete' && info.in_ha) || choice === 'restore') {
            let checked;
            try {
                checked = (await ws({ type: 'libi/save_check', slug, revision: this._revision === undefined ? null : this._revision,
                    domain: info.domain, key: info.key, before: String(info.before || ''), stamp: info.stamp || '' })) || {};
            } catch (err) {
                checked = { ok: false, error: this._staleBackend(err) || (err && err.message ? err.message : String(err)) };
            }
            if (!checked.ok) {
                alert('Nothing was deleted: ' + (checked.error || 'LIBI could not check it again.'));
                return;
            }
        }
        try {
            if (choice === 'delete' && info.in_ha) await this._hass.callApi('DELETE', path);
            if (choice === 'restore') await this._hass.callApi('POST', path, info.original.config);
        } catch (err) {
            alert('Nothing was deleted: Home Assistant refused it - ' + this._apiError(err));
            return;
        }
        let res;
        try {
            res = (await ws({ type: 'libi/net_removed', slug, net_id: nid, stamp: info.stamp || '',
                mode: { delete: 'deleted', restore: 'restored', keep: 'kept' }[choice],
                domain: info.in_ha ? info.domain : '', key: info.in_ha ? info.key : '' })) || {};
        } catch (err) {
            res = { ok: false, errors: [err && err.message ? err.message : String(err)] };
        }
        if (typeof res.revision === 'number') this._revision = res.revision;
        this.core.nets = this.core.nets.filter(n => n.id !== nid);
        this.core.pushHistory();
        this._forgetSaved(nid);
        this._inspectedEl = null;
        this._render();
        const errs = res.errors || [];
        let text = choice === 'restore' ? `NET ${number} was deleted, and its ${kind} is back to V${info.original.v}, the original.`
            : choice === 'keep' ? `NET ${number} was removed from LIBI. Its ${kind} stays in Home Assistant as it is now.`
            : info.in_ha ? `NET ${number} and its ${kind} were deleted.` : `NET ${number} was deleted.`;
        if (errs.length) text += '\n\nBut: ' + errs.join('; ');
        if (picked.length) {
            text += '\n\n' + (errs.length ? 'Its variables were kept: Home Assistant has not confirmed the automation is gone, so it may still run with them.'
                : await this._deleteNetHelpers(net, picked));
        }
        alert(text);
    }

    async _fetchAutomationsList() {
        if (!this._hass || !this._hass.connection) return;
        try {
            const response = await this._hass.connection.sendMessagePromise({ type: 'libi/list_automations' });
            if (response && response.automations) { 
                this._automationList = response.automations; 
                // [ADDED v3.96.0] And the scripts and the scenes Home Assistant has.
                this._scriptList = Array.isArray(response.scripts) ? response.scripts : [];
                this._sceneList = Array.isArray(response.scenes) ? response.scenes : [];
                // [ADDED v3.95.0] The projects LIBI could not read: they may hold any automation (_loadListHtml).
                this._automationUnreadable = Array.isArray(response.unreadable) ? response.unreadable : [];
                this._modal = 'list_automations'; 
                this._render(); 
            }
        } catch (err) { alert("Failed to fetch automations from HA: " + err.message); }
    }

    // [ADDED v3.95.0] The window LOAD opens - the user's rule (2026-11-10): an automation belongs to one project. On top,
    // the automations no project holds, to choose; under IN USE the others - held by a project (in_use of
    // libi/list_automations) or shown by another NET of this page - each with where it is, not to choose: they carry no
    // data-id, so the click handler of .auto-item never sees them. While a project cannot be read it may hold any
    // automation, so none is offered (the backend refuses too).
    _loadListHtml() {
        const esc = (s) => this._esc(s);
        // [CHANGED v3.95.5] "default" when no project is open, as libi/get_automation has it.
        const slug = this._project ? this._project.slug : 'default';
        // [CHANGED v3.96.0] An automation, a script and a scene, each kind under its heading; what a NET of this page
        // shows is told by its kind too (a script and an automation may share a key).
        const KINDS = [['automation', 'AUTOMATIONS', this._automationList], ['script', 'SCRIPTS', this._scriptList],
                       ['scene', 'SCENES', this._sceneList]];
        const onPage = new Map();
        this.core.nets.forEach((n, i) => {
            if (n && n.ha_id && n.id !== this._activeNetForLoad) onPage.set(`${this.core.netLevel(n)}:${n.ha_id}`, `NET ${i + 1} on this page`);
        });
        const unreadable = Array.isArray(this._automationUnreadable) ? this._automationUnreadable : [];
        const free = { automation: [], script: [], scene: [] }, used = [];
        let total = 0;
        for (const [kind, , entries] of KINDS) {
            for (const a of Array.isArray(entries) ? entries : []) {
                total++;
                // [CHANGED v3.95.5] A NET may load its own automation again: this project holding it only by that NET
                // (or by nothing but what it made) is no holder, as libi/get_automation allows it.
                const own = (u) => !!slug && u.slug === slug && Array.isArray(u.nets) && u.nets.every(n => String(n) === String(this._activeNetForLoad));
                const holders = (Array.isArray(a.in_use) ? a.in_use : []).filter(u => u && u.name && !own(u))
                    .map(u => (slug && u.slug === slug) ? `${u.name} (this project)` : String(u.name));
                const page = onPage.get(`${kind}:${a.id}`);
                if (page && !(slug && (a.in_use || []).some(u => u && u.slug === slug && !own(u)))) holders.push(page);
                if (holders.length || unreadable.length) used.push({ a, holders, kind });
                else free[kind].push({ a, kind });
            }
        }
        const idText = (a, kind) => (kind === 'script' ? `script.${esc(a.id)}` : `ID: ${esc(a.id)}`);
        const pick = ({ a, kind }) => `<div class="auto-item" data-id="${esc(a.id)}" data-domain="${esc(kind)}"><div class="auto-item-name" dir="auto">${esc(a.name)}</div><div class="auto-item-id">${idText(a, kind)}</div></div>`;
        const shown = ({ a, holders, kind }) => `<div class="auto-used" aria-disabled="true"><div class="auto-item-name" dir="auto">${esc(a.name)}</div><div class="auto-item-id"><span class="auto-where" dir="auto">${esc(holders.join(', ') || 'Not known')}</span> · ${esc(kind)} · ${idText(a, kind)}</div></div>`;
        const anyFree = KINDS.some(([kind]) => free[kind].length);
        // The heading of a kind only when more than automations are listed: with automations alone it is as it was.
        const headings = KINDS.filter(([kind]) => free[kind].length).length > 1 || free.script.length || free.scene.length;
        let body;
        if (unreadable.length) {
            body = used.map(shown).join('') || '<div class="auto-none">Nothing to load was found in Home Assistant.</div>';
        } else {
            body = (anyFree ? KINDS.filter(([kind]) => free[kind].length).map(([kind, title]) =>
                    (headings ? `<div class="auto-sec auto-kind" data-kind="${esc(kind)}">${esc(title)}</div>` : '') + free[kind].map(pick).join('')).join('')
                : `<div class="auto-none">${total ? 'Everything is in a project already.' : 'Nothing to load was found in Home Assistant.'}</div>`)
                + (used.length ? '<div class="auto-sec auto-sec-used">IN USE</div><div class="auto-sec-note">An automation, a script or a scene belongs to one project. '
                    + 'To load one of these here, take it out of its project first: Delete NET… ▸ Remove from LIBI only.</div>'
                    + used.map(shown).join('') : '');
        }
        const warn = unreadable.length ? `<p class="auto-warn">LIBI could not read the project file of ${esc(unreadable.join(', '))}, so it cannot tell which project holds what. Nothing can be loaded until that file is fixed or removed.</p>` : '';
        // [ADDED v3.96.0] A filter by name once the list is long: it hides rows, and never draws the panel again.
        const filter = total > 8 ? '<input type="search" class="auto-filter" id="loadFilter" placeholder="Filter by name" dir="auto" aria-label="Filter by name" />' : '';
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width: 500px;"><h2 class="modal-title">Load from Home Assistant</h2><p style="font-size:13px; color:var(--secondary-text-color, #757575); margin:0;">Choose an automation, a script or a scene to load into this Net.</p>${warn}${filter}<div class="auto-list" style="max-height:50vh;">${body}</div><div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Cancel</button></div></div></div>`;
    }

    // [ADDED v3.96.0] LOAD's filter: the rows whose name or id holds the words stay, and a heading with no row left goes.
    _filterLoadList(text) {
        const list = this.shadowRoot && this.shadowRoot.querySelector('.modal .auto-list');
        if (!list) return;
        const words = String(text || '').toLowerCase().trim();
        let heading = null, seen = 0;
        const close = () => { if (heading) heading.hidden = !seen; };
        for (const row of list.children) {
            if (row.classList.contains('auto-sec')) { close(); heading = row; seen = 0; continue; }
            if (!row.classList.contains('auto-item') && !row.classList.contains('auto-used')) continue;
            row.hidden = !!words && !row.textContent.toLowerCase().includes(words);
            if (!row.hidden) seen++;
        }
        close();
    }

    async _importAutomation(haId, domain = 'automation') {
        if (!this._hass || !this._hass.connection) return;
        try {
            // [CHANGED v3.85.0] The NET it goes into: the automation is recorded as it is, V1 the original and V2 its
            // copy - the user's rule (2026-11-04). [CHANGED v3.96.0] Or a script or a scene (domain).
            const response = await this._hass.connection.sendMessagePromise({ type: 'libi/get_automation', automation_id: haId, domain,
                slug: this._project ? this._project.slug : 'default', net_id: String(this._activeNetForLoad || '') });
            if (response && response.versions && Object.keys(response.versions).length) this._versions = response.versions;
            if (response && response.net) {
                const idx = this.core.nets.findIndex(n => n.id === this._activeNetForLoad);
                if (idx !== -1) {
                    const originalNetId = this.core.nets[idx].id;
                    this._verify = this._verify || {};
                    if (response.verify && response.verify.ok === false) this._verify[originalNetId] = response.verify;
                    else delete this._verify[originalNetId];
                    this.core.nets[idx] = response.net;
                    this.core.nets[idx].id = originalNetId;
                    this.core.syncCounters();
                    this.core.repairAST();
                    this.core.pushHistory();
                }
                this._modal = null; this._activeNetForLoad = null; this._render();
            }
        } catch (err) {
            // [CHANGED v3.95.0] An automation a project holds is refused by the backend too: its words say why, and the
            // list is fetched again, as it is now.
            const said = !!err && (err.code === 'in_use' || err.code === 'projects_unreadable');
            alert(said ? err.message : `LIBI could not load this ${domain}: ` + (err && err.message));
            if (said) this._fetchAutomationsList();
        }
    }

    _netNoticeHtml(net) {
        const rep = (this._verify || {})[net.id];
        if (!rep || rep.ok) return '';
        const items = (rep.issues || []).slice(0, 10).map(i => `<li>${this._esc(i)}</li>`).join('');
        const more = (rep.count || 0) > 10 ? `<div class="net-notice-more">and ${rep.count - 10} more</div>` : '';
        return `
        <div class="net-notice" data-nid="${net.id}">
            <div class="net-notice-head">
                <span>⚠️ This ${this._esc(this.core.netLevel(net))} does not compile back to itself yet</span>
                <button class="net-notice-x" data-nid="${net.id}" title="Hide">✕</button>
            </div>
            <div class="net-notice-body">It is safe to look at and to edit, but saving would change the parts listed here.</div>
            <ul class="net-notice-list">${items}</ul>
            ${more}
        </div>`;
    }

    _getFanIcon(type, badge = '') {
        if (type === 'delete' || type === 'delete_block') return `<svg viewBox="0 0 24 24" style="width:20px;height:20px;"><path fill="currentColor" d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/></svg>`;
        if (type === 'parallel') return `<span style="font-weight:900;font-size:16px;">⮧</span>`;
        if (type === 'unclose') return `<span style="font-weight:900;font-size:16px;" title="Unlink / Open Branch">✂️</span>`;
        if (type === 'timer_ton') return `<span style="font-weight:800;font-size:12px;">TON</span>`;
        if (type === 'move') return `<span style="font-weight:800;font-size:12px;">MOV</span>`;
        if (type === 'repeat') return `<span style="font-weight:900;font-size:14px;color:#9c27b0;">[R]</span>`; 
        
        let svgKey = LIBI_ICONS[type] ? type
                   : (type.startsWith('contact') ? 'contact_no' : (type.startsWith('coil') ? 'coil' : 'custom'));
        const showBadge = badge && !LIBI_ICONS[type];
        return `<div style="width: 28px; height: 18px; position: relative; display: flex; align-items: center; justify-content: center;">${LIBI_ICONS[svgKey] || LIBI_ICONS.custom}${showBadge ? `<span style="position:absolute; font-size:8px; font-weight:900; color:var(--primary-text-color, #212121);">${badge}</span>` : ''}</div>`;
    }

    _palIcon(type) {
        const glyph = {
            cmp_eq: '=', cmp_ne: '≠', cmp_gt: '>', cmp_lt: '<', cmp_ge: '≥', cmp_le: '≤', cmp_rng: '↔',
            math_add: '+', math_sub: '−', math_mul: '×', math_div: '÷', math_mod: 'MOD', math_rand: 'RND', mux: 'MUX',
            timer_ton: 'TON', timer_toff: 'TOF', repeat: 'REP', parallel: '⑂', ctu: 'CTU', wait: 'WAIT',
            move: 'MOV', move_value: 'MOV', move_notify: 'MSG', move_tts: 'TTS', move_both: 'M+T', every: 'EVERY'
        }[type];
        // [CHANGED v3.96.0] A symbol of one or two signs (+, ÷, =, ≠) is drawn large enough to read.
        if (glyph) return `<small${[...glyph].length <= 2 ? ' class="glyph-big"' : ''}>${glyph}</small>`;
        return this._getFanIcon(type);
    }

    /** [ADDED v3.96.0] A category of the + point's menu: its symbol, its name, how many blocks it has. */
    _palCat(c) {
        const icon = c.id === 'math' ? '<small>+ ÷</small>' : this._palIcon(c.icon);
        const label = `${c.name}: ${c.types.length} block${c.types.length === 1 ? '' : 's'}`;
        return `<button type="button" class="pal-btn pal-cat" data-action="cat" data-val="${this._esc(c.id)}" title="${this._esc(label)}" aria-label="${this._esc(label)}">`
            + `<span class="pal-cat-icon">${icon}</span><span class="pal-cat-name">${this._esc(c.name)}</span>`
            + `<span class="pal-cat-count">${c.types.length}</span><span class="pal-cat-more" aria-hidden="true">›</span></button>`;
    }

    /** [ADDED v3.96.0] A block of the category chosen: its symbol and its name in words - "DIV - IN1 divided by IN2". */
    _palItem(type) {
        const name = BLOCK_NAMES[type] || type;
        const cut = name.indexOf(' - ');
        const short = cut > 0 ? name.slice(0, cut) : name;
        const more = cut > 0 ? name.slice(cut + 3) : '';
        return `<button type="button" class="pal-btn pal-item" data-action="add" data-val="${this._esc(type)}" title="${this._esc(name)}" aria-label="${this._esc(name)}">`
            + `<span class="pal-cat-icon">${this._palIcon(type)}</span><span class="pal-item-text"><b>${this._esc(short)}</b>`
            + `${more ? `<span class="pal-item-more">${this._esc(more)}</span>` : ''}</span></button>`;
    }

    _palBtn(b) {
        const cls = ['pal-btn', b.danger ? 'danger' : '', b.selected ? 'selected' : '', b.cls || ''].join(' ').trim();
        // [CHANGED v3.96.0] Its name in words, for the eye and for a screen reader (BLOCK_NAMES).
        const title = this._esc(b.title || BLOCK_NAMES[b.val] || b.val || b.action);
        return `<button class="${cls}" data-action="${b.action}" data-val="${b.val || ''}" title="${title}" aria-label="${title}">${b.icon || this._palIcon(b.val)}</button>`;
    }

    // [CHANGED v3.96.0] height: how tall the menu is, about. It goes under the point when it has no room above it.
    _calculateMenuBounds(fm, height = 0) {
        let yPos = fm.y - 10;
        let below = false;
        let transformStyle = '';
        let arrowStyle = '';
        
        // [CHANGED v3.96.0] Above the point while the menu fits there; else under it when it fits there - and when it fits
        // on neither side, on the side with more room (a long category on a short screen).
        const roomAbove = fm.y - 10 - 8;
        const roomBelow = window.innerHeight - (fm.bottom || fm.y) - 10 - 8;
        if ((fm.y < 120 || (height > roomAbove && (height <= roomBelow || roomBelow > roomAbove))) && fm.bottom) {
            below = true;
            yPos = fm.bottom + 10;
            transformStyle = 'transform: translate(-50%, 0);';
            arrowStyle = `
                <style>
                    #fmBox::after {
                        bottom: auto !important;
                        top: -7px !important;
                        border-right: none !important;
                        border-bottom: none !important;
                        border-left: 1px solid var(--divider-color, #e0e0e0) !important;
                        border-top: 1px solid var(--divider-color, #e0e0e0) !important;
                    }
                </style>
            `;
        }
        return { yPos, transformStyle, arrowStyle, below };
    }

    _renderFloatingMenu() {
        const fm = this._floatingMenu;
        if (!fm) return '';
        let choices = [];
        let actions = [];

        let cats = [];
        let items = [];
        let head = '';
        if (fm.type === 'dot') {
            // [CHANGED v3.96.0] Two steps (INSERT_CATEGORIES): the categories, then every block of the one chosen, with Back.
            const cat = INSERT_CATEGORIES.find(c => c.id === fm.category);
            if (cat) {
                head = `<div class="palette-head"><button type="button" class="pal-btn pal-back" data-action="back" title="Back to the categories" aria-label="Back to the categories">‹ Back</button><span class="palette-title">${this._esc(cat.name)}</span></div>`;
                items = cat.types.map(v => this._palItem(v));
            } else {
                cats = INSERT_CATEGORIES.map(c => this._palCat(c));
            }

            if (this.core.clipboard && !cat) actions.push({ action: 'paste', icon: '<small>PASTE</small>', title: 'Paste' });

            const match = fm.path.match(/^(.*)\.b(\d+)\.\d+$/);
            if (match && !cat) {
                const pInfo = this.core.getArrTarget(fm.netId, fm.rungId, match[1]);
                const par = pInfo && pInfo.arr[pInfo.idx];
                if (par && par.closed) actions.push({ action: 'unclose_block', icon: '<small>UNLINK</small>', title: 'Open this block again' });
                const bIdx = parseInt(match[2], 10);
                const emptyBranch = par && (par.branches[bIdx] || []).length === 0;
                if (bIdx > 0) actions.push({ action: 'delete_branch', icon: `<small>${emptyBranch ? 'DELETE DOT' : 'DELETE BRANCH'}</small>`, danger: true, title: 'Remove this branch' });
                else actions.push({ action: 'delete_block', icon: '<small>DELETE BLOCK</small>', danger: true, title: 'Remove the whole parallel block' });
            }
        } else if (fm.type === 'element' && fm.online) {
            return this.online.enabled ? this._renderOnlineMenu(fm) : '';
        } else if (fm.type === 'element') {
            const el = this.core.findEl(fm.netId, fm.rungId, fm.elId);
            if (!el) return '';
            const t = el.type;
            const pick = (list) => list.forEach(v => choices.push({ action: 'mod', val: v, selected: v === t }));

            if (t.startsWith('contact')) pick(['contact_no', 'contact_nc', 'contact_p', 'contact_n']);
            else if (t.startsWith('coil')) pick(['coil', 'coil_s', 'coil_r', 'coil_t']);
            else if (t.startsWith('timer')) pick(['timer_ton', 'timer_toff']);
            else if (t.startsWith('cmp')) pick(['cmp_eq', 'cmp_ne', 'cmp_gt', 'cmp_lt', 'cmp_ge', 'cmp_le', 'cmp_rng']);
            else if (t.startsWith('math')) pick(['math_add', 'math_sub', 'math_mul', 'math_div', 'math_mod', 'math_rand']);
            else if (t === 'move') {
                ['value', 'notify', 'tts', 'both'].forEach(m => choices.push({
                    action: 'mode', val: m, selected: (el.mode || 'value') === m,
                    icon: this._palIcon('move_' + m), title: 'MOVE ' + m
                }));
            }

            const canTrigger = t.startsWith('contact') || t.startsWith('cmp');
            if (canTrigger) actions.push({ action: 'trigger', icon: '<small>TRIGGER</small>', cls: el.isTrigger ? 'trigger-on' : '', title: 'Use as the trigger of this rung' });
            actions.push({ action: 'cut', icon: '<small>CUT</small>' });
            actions.push({ action: 'copy', icon: '<small>COPY</small>' });
            actions.push({ action: 'delete', icon: '<small>DELETE</small>', danger: true });
        }

        const rows = [];
        if (head) rows.push(head);
        if (cats.length) rows.push(`<div class="palette-cats" role="group" aria-label="Add a block">${cats.join('')}</div>`);
        if (items.length) rows.push(`<div class="palette-items" role="group" aria-label="Blocks">${items.join('')}</div>`);
        if ((cats.length || items.length) && actions.length) rows.push('<div class="palette-sep"></div>');
        if (choices.length) rows.push(`<div class="palette-row">${choices.map(b => this._palBtn(b)).join('')}</div>`);
        if (choices.length && actions.length) rows.push('<div class="palette-sep"></div>');
        if (actions.length) rows.push(`<div class="palette-row">${actions.map(b => this._palBtn(b)).join('')}</div>`);
        if (!rows.length) return '';

        const x = Math.min(Math.max(fm.x, 190), window.innerWidth - 190);
        const arrow = Math.max(12, Math.min(360, 180 + (fm.x - x)));
        // [ADDED v3.96.0] How tall the menu is - about, until it is drawn and measured (_placeFloatingMenu). What is left
        // of the screen on its side, less the menu's own frame: a menu taller than that scrolls inside.
        const tall = fm.tall || (cats.length ? Math.ceil(cats.length / 2) * 50 : 0) + (items.length ? 48 + items.length * 46 : 0)
            + (choices.length ? 50 : 0) + (actions.length ? 50 : 0) + 26;
        const bounds = this._calculateMenuBounds(fm, tall);
        const room = Math.max(140, Math.floor((bounds.below ? window.innerHeight - bounds.yPos : bounds.yPos) - 26));
        
        
        return `<div class="fm-overlay" id="fmOverlay"></div>${bounds.arrowStyle}<div class="palette" style="left:${x}px; top:${bounds.yPos}px; --arrow-x:${arrow}px; ${bounds.transformStyle}" id="fmBox"><div class="palette-body" style="max-height:${room}px">${rows.join('')}</div></div>`;
    }

    /** [ADDED v3.94.0] Traces is read only (TRACE_ALLOWED). In the capture phase of the whole panel, before any of its
     *  handlers: in Traces, a click, a key, a drag or an input that is not allowed there stops here - a menu that was
     *  open closes, as any click closes it, and a control the user meant to use says why nothing happened. A drag never
     *  starts and nothing is dropped. Out of Traces it does nothing. */
    _traceGuard(e) {
        if (!this.online || !this.online.enabled) return;
        const type = e.type;
        let denied = false, allowed = false, field = false, fieldOk = false, interactive = false;
        for (const n of (e.composedPath ? e.composedPath() : [e.target])) {
            if (n === this.shadowRoot) break;
            if (!(n instanceof Element)) continue;
            denied = denied || n.matches(TRACE_DENIED);
            allowed = allowed || n.matches(TRACE_ALLOWED) || (n.id === 'modalOverlay' && n === e.target);
            field = field || n.matches('input, select, textarea, [contenteditable="true"]');
            fieldOk = fieldOk || n.matches(TRACE_FIELDS);
            interactive = interactive || n.matches(TRACE_INTERACTIVE);
        }
        allowed = allowed && !denied;
        let block;
        // Nothing in Traces is dragged or dropped, and nothing has a right-click menu (the block's opens Rename).
        if (type === 'dragstart' || type === 'dragenter' || type === 'dragover' || type === 'drop' || type === 'contextmenu') block = true;
        else if (type === 'pointerdown' || type === 'mousedown') block = denied || (field && !fieldOk);
        else if (type === 'click' || type === 'dblclick') block = !allowed;
        else if (type === 'keydown') block = !fieldOk && (field || (!allowed && ['Enter', ' ', 'Delete', 'Backspace'].includes(e.key)));
        else block = !fieldOk;  // input, change, beforeinput, paste, cut
        if (!block) return;
        e.stopPropagation();
        // A dragover let through would allow the drop; a right click keeps the browser's own menu.
        if (e.cancelable && type !== 'dragenter' && type !== 'dragover' && type !== 'contextmenu') e.preventDefault();
        if (type === 'click') this._closePopups();
        if (interactive && ['click', 'dblclick', 'contextmenu', 'dragstart', 'drop', 'keydown'].includes(type)) this._traceToast();
    }

    /** [ADDED v3.94.0] Why nothing happened: Traces is on, and it is read only. */
    _traceToast() {
        const sr = this.shadowRoot;
        let toast = sr.getElementById('traceToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'traceToast';
            toast.className = 'trace-toast';
            toast.setAttribute('role', 'status');
            sr.appendChild(toast);
        }
        toast.textContent = 'Traces is on, so nothing can be edited. Turn Traces off to edit.';
        toast.classList.add('show');
        clearTimeout(this._traceToastTimer);
        this._traceToastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }

    /** [ADDED v3.94.0] In Traces every field that is not allowed there is read only (a list or a box: disabled), and
     *  nothing can be dragged; out of Traces the fields it locked are as they were - the AI chat keeps its own fields
     *  across a redraw, so they are marked, and only those are given back. */
    _applyTraceLock() {
        const sr = this.shadowRoot;
        if (!this.online || !this.online.enabled) {
            sr.querySelectorAll('[data-trace-lock]').forEach(f => {
                if (f.getAttribute('data-trace-lock') === 'disabled') f.disabled = false;
                else f.readOnly = false;
                f.removeAttribute('data-trace-lock');
            });
            return;
        }
        sr.querySelectorAll('input, select, textarea').forEach(f => {
            if (f.matches(TRACE_FIELDS) || f.hasAttribute('data-trace-lock')) return;
            const box = f.tagName === 'SELECT' || ['checkbox', 'radio', 'range', 'color', 'file'].includes(f.type);
            if (box ? f.disabled : f.readOnly) return;
            if (box) f.disabled = true;
            else f.readOnly = true;
            f.setAttribute('data-trace-lock', box ? 'disabled' : 'readonly');
        });
        sr.querySelectorAll('[draggable="true"]').forEach(x => x.setAttribute('draggable', 'false'));
    }

    /** [CHANGED v3.94.0] A click anywhere closes the right-click menu, a NET's menu and the header's menu - one place
     *  for the panel's own click and for a click Traces does not allow. */
    _closePopups() {
        const sr = this.shadowRoot;
        if (this._ctx) { this._ctx = null; this._render(); return; }
        sr.querySelectorAll('.net-menu-dropdown.show').forEach(d => d.classList.remove('show'));
        // [ADDED v3.13.0] The overflow menu of the header closes the same way the net menus do.
        if (this._hdrMenu) {
            this._hdrMenu = false;
            const hm = sr.getElementById('hdrMenu');
            if (hm) hm.classList.remove('show');
        }
    }

    // [ADDED v3.86.1] A page that cannot be drawn says so on the screen. It stayed blank, with the error in the browser's
    // console only and nothing in Home Assistant's log (2026-11-04: the browser held an older libi-core.js under the
    // same ?v= as the new panel, and the first pin drawn threw).
    _render() {
        try {
            this._renderPage();
        } catch (err) {
            this._renderFailed(err);
        }
    }

    // [ADDED v3.86.1] Built with textContent: the error can carry text from the user's files. One box, on top of what
    // is on the screen; the next drawing that works replaces it with the rest.
    _renderFailed(err) {
        console.error(`[LIBI ${LIBI_BUILD}] the page could not be drawn:`, err);
        const sr = this.shadowRoot;
        if (!sr) return;
        let box = sr.getElementById('renderFail');
        if (!box) {
            box = document.createElement('div');
            box.id = 'renderFail';
            box.setAttribute('role', 'alert');
            box.style.cssText = 'margin:16px; padding:16px; max-width:720px; box-sizing:border-box; border:1px solid var(--error-color, #db4437); '
                + 'border-radius:8px; background:var(--card-background-color, #fff); color:var(--primary-text-color, #212121); '
                + 'font-family:var(--paper-font-body1_-_font-family, Roboto, sans-serif); font-size:14px; line-height:1.5;';
            const title = document.createElement('div');
            title.style.cssText = 'font-weight:700; font-size:16px; margin-block-end:8px;';
            title.textContent = 'LIBI could not draw this page';
            const help = document.createElement('div');
            help.textContent = 'If LIBI was just updated, the browser is most likely still using an older copy of one of its files. '
                + 'Reload the page without the cache: Ctrl+Shift+R (Cmd+Shift+R on a Mac). In the Home Assistant app, reset '
                + 'the frontend cache in the app settings.';
            const what = document.createElement('div');
            what.className = 'render-fail-error';
            what.style.cssText = 'margin-block-start:8px; font-family:monospace; font-size:12px; color:var(--secondary-text-color, #757575); overflow-wrap:anywhere;';
            const btn = document.createElement('button');
            btn.id = 'renderFailReload';
            btn.textContent = 'Reload the page';
            btn.style.cssText = 'margin-block-start:12px; min-height:40px; padding-inline:16px; border:0; border-radius:4px; '
                + 'background:var(--primary-color, #03a9f4); color:var(--text-primary-color, #fff); font-weight:600; cursor:pointer;';
            btn.addEventListener('click', () => location.reload());
            box.append(title, help, what, btn);
            sr.prepend(box);
        }
        box.querySelector('.render-fail-error').textContent = `LIBI ${LIBI_BUILD}: ${err && err.message ? err.message : String(err)}`;
    }

    _renderPage() {
        if (!this._initialized) return;

        localStorage.setItem('libi_draft', JSON.stringify(this.core.nets));

        const netsHtml = this.core.nets.map((n, i) => this._netHtml(n, i)).join('');
        const sidebarHtml = this._renderSidebar();
        const fanMenuHtml = this._renderFloatingMenu();
        
        let modalHtml = '';
        if (this._modal === 'list_automations') {
            // [CHANGED v3.95.0] Only what no project holds can be chosen; the rest under IN USE (_loadListHtml).
            modalHtml = this._loadListHtml();
        } else if (this._modal === 'project_new') {
            modalHtml = `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:460px;">
                <h2 class="modal-title">New project</h2>
                <p style="font-size:13px; color:var(--secondary-text-color, #757575); margin:0 0 12px 0;">A project is a workspace of its own. It holds its nets and remembers which automation each one was loaded from, and it is stored as a .libi file in the configuration folder.</p>
                <div class="fgrp"><label>Project name</label><input type="text" id="projNewName" placeholder="Garden" dir="auto" /></div>
                <div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Cancel</button><button class="btn" id="projNewOk">Create</button></div>
            </div></div>`;
        } else if (this._modal === 'project_open') {
            const items = (this._projectList || []).map(p => `<div class="auto-item project-item" data-slug="${this._esc(p.slug)}">
                <div class="auto-item-name" dir="auto">${this._esc(p.name)}</div>
                <div class="auto-item-id">${this._esc(p.nets)} net${p.nets === 1 ? '' : 's'}${p.updated ? ' · saved ' + this._esc(String(p.updated).replace('T', ' ').replace('+00:00', ' UTC')) : ''}</div>
            </div>`).join('');
            modalHtml = `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:520px;">
                <h2 class="modal-title">Open project</h2>
                ${items ? `<p style="font-size:13px; color:var(--secondary-text-color, #757575); margin:0;">Everything comes back as it was left, unfinished nets included.</p><div class="auto-list" style="max-height:60vh;">${items}</div>`
                        : `<p style="font-size:13px; color:var(--secondary-text-color, #757575);">There are no projects yet. Make one from New project.</p>`}
                <div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Cancel</button></div>
            </div></div>`;
        } else if (this._modal === 'project_delete') {
            const nm = this._project ? this._project.name : '';
            modalHtml = `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:480px;">
                <h2 class="modal-title">Delete project</h2>
                <p style="font-size:14px; margin:0 0 8px 0;" dir="auto">This deletes <b>${this._esc(nm)}</b>, the drawing only.</p>
                <p style="font-size:13px; color:var(--secondary-text-color, #757575); margin:0;">The automations, scripts and scenes this project compiled stay exactly where they are in Home Assistant and keep running. Only the .libi file is removed, so the ladder is gone and the YAML is not.</p>
                <div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Cancel</button><button class="btn danger" id="projDeleteOk">Delete the drawing</button></div>
            </div></div>`;
        } else if (this._modal === 'net_versions') {
            modalHtml = this._versionsDialogHtml();
        } else if (this._modal === 'ask') {
            modalHtml = this._askDialogHtml();
        } else if (this._modal === 'global_move') {
            modalHtml = this._globalMoveDialogHtml();
        } else if (this._modal === 'entity_picker') {
            modalHtml = this._epDialogHtml();
        } else if (this._modal === 'rename_entity') {
            modalHtml = this._renameDialogHtml();
        } else if (this._modal === 'helper_new') {
            modalHtml = this._hkDialogHtml();
        } else if (this._modal === 'pick_level') {
            // [ADDED v3.5.0] A new net says what kind of logic it is before it exists, because the kind
            // decides which rules the linter applies and which file the net is compiled into.
            const levels = [
                { id: 'automation', icon: '\u26A1', title: 'Automation', desc: 'Reactive logic. Listens to the house and answers on its own. Needs a trigger and an action.' },
                { id: 'script', icon: '\uD83D\uDCDC', title: 'Script', desc: 'A subroutine. Runs from start to end when something calls it. No triggers, timers and loops allowed.' },
                { id: 'scene', icon: '\uD83C\uDFAC', title: 'Scene', desc: 'A snapshot. Value assignments only, applied at once. No triggers, no timing, no conditions.' },
            ];
            const items = levels.map(l => `<div class="auto-item level-item" data-level="${l.id}"><div class="auto-item-name">${l.icon} ${l.title}</div><div class="auto-item-id">${l.desc}</div></div>`).join('');
            modalHtml = `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width: 540px;"><h2 class="modal-title">What kind of logic do you want to create?</h2><p style="font-size:13px; color:var(--secondary-text-color, #757575); margin:0;">The kind cannot be guessed later, so LIBI asks for it now.</p><div class="auto-list" style="max-height:60vh;">${items}</div><div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Cancel</button></div></div></div>`;
        } else if (this._modal === 'logs') {
            modalHtml = `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width: 800px; max-width: 95vw;"><h2 class="modal-title">🐞 System Logs & AST Terminal</h2><textarea readonly rows="20" style="width:100%; font-family:monospace; font-size:12px; padding:12px; box-sizing:border-box; background:#1e1e1e; color:#00ff00; border:none; border-radius:4px; outline:none; resize:none;">${this._esc(JSON.stringify(this.core.nets, null, 2))}</textarea><div class="modal-actions"><button class="btn btn-primary" id="closeModalBtn">Close Terminal</button></div></div></div>`;
        }

        const allCollapsed = this.core.nets.length > 0 && this.core.nets.every(n => n.collapsed);
        // [ADDED v3.86.0] Where the ladder is scrolled to, put back after the redraw: every click on an element redraws
        // the panel, and the canvas went back to the top - so the right-click menu also opened where the block had been.
        const keep = this._scrollPlaces();
        this.shadowRoot.innerHTML = `
        <style>${getStyles()}</style>
        <div class="panel-layout${this.online.enabled ? ' trace-lock' : ''}">
            <div class="header">
                <!-- [ADDED v3.45.0] On a phone Home Assistant shows no bar of its own above a custom panel, so the
                     panel carries the button that opens HA's sidebar - the same hass-toggle-menu event HA's own
                     menu button fires. Shown when HA says the screen is narrow, or at phone width. -->
                <button class="ha-icon-btn hdr-ha-menu" id="haMenuBtn" title="Home Assistant menu"><svg viewBox="0 0 24 24"><path d="${MDI.menu}"></path></svg></button>
                <div class="header-title" style="display: flex; align-items: center;">
                    <!-- [CHANGED v3.35.0] The logo is the brand icon (brand/dark_icon@2x.png with its
                         background made transparent), so it reads on a light and a dark header alike. -->
                    <img class="hdr-logo" src="${LOGO_URL}" alt="" width="36" height="38" />
                    <span class="hdr-wordmark">LIBI</span>
                    ${this._projectChipHtml()}
                </div>
                <!-- [CHANGED v3.13.0] The header follows the automation editor of Home Assistant:
                     ghost icon buttons, one blue text action, one filled primary action, and an
                     overflow menu on the right for everything that is not used every minute. -->
                <div class="header-acts">
                    <!-- [CHANGED v3.45.0] On a phone these four live in the menu (hide-phone); the menu moves to
                         the left of the header and Save becomes a round icon, so nothing is wider than the screen. -->
                    ${this._iconBtn('undoBtn', MDI.undo, 'Undo (Ctrl+Z)', 'hide-phone')}
                    ${this._iconBtn('redoBtn', MDI.redo, 'Redo (Ctrl+Y)', 'hide-phone')}
                    ${this._iconBtn('collapseAllBtn', allCollapsed ? MDI.unfold : MDI.collapse, allCollapsed ? 'Expand every net' : 'Collapse every net', 'hide-phone')}
                    <button class="ha-text-btn hide-phone ${this.online.enabled ? 'online-on' : ''}" id="onlineBtn" title="Follow the automations as they run">${this.online.enabled ? '● Traces' : 'Traces'}</button>
                    <button class="ha-text-btn hide-phone" id="uiBtn" title="The dashboards: what breaks without LIBI, values that read wrong, modern cards">UI</button>
                    <button class="ha-btn-primary" id="saveBtn" title="Save the drawing and compile it into Home Assistant">
                        <svg viewBox="0 0 24 24"><path d="${MDI.save}"></path></svg><span class="save-lbl">SAVE &amp; COMPILE</span>
                    </button>
                    <div class="hdr-menu-wrap">
                        ${this._iconBtn('hdrMenuBtn', MDI.dots, 'More')}
                        <div class="hdr-menu${this._hdrMenu ? ' show' : ''}" id="hdrMenu">
                            <button class="hdr-menu-item phone-only" id="mUndo"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.undo}"></path></svg>Undo</button>
                            <button class="hdr-menu-item phone-only" id="mRedo"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.redo}"></path></svg>Redo</button>
                            <button class="hdr-menu-item phone-only" id="mCollapse">${allCollapsed ? `<svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.unfold}"></path></svg>Expand every net` : `<svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.collapse}"></path></svg>Collapse every net`}</button>
                            <button class="hdr-menu-item phone-only${this.online.enabled ? ' online-on' : ''}" id="mOnline"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.pulse}"></path></svg>${this.online.enabled ? 'Traces: stop following' : 'Traces: follow the automations'}</button>
                            <div class="hdr-menu-sep phone-only"></div>
                            <button class="hdr-menu-item" id="mUi"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${UI_ICON}"></path></svg>UI - the dashboards</button>
                            <div class="hdr-menu-sep"></div>
                            <button class="hdr-menu-item" id="projNewBtn"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.filePlus}"></path></svg>New project</button>
                            <button class="hdr-menu-item" id="projOpenBtn"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.folderOpen}"></path></svg>Open project</button>
                            <button class="hdr-menu-item" id="projCloseBtn" ${this._project ? '' : 'disabled'}><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.close}"></path></svg>Close project</button>
                            <button class="hdr-menu-item danger" id="projDeleteBtn" ${this._project ? '' : 'disabled'}><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.trashCan}"></path></svg>Delete project</button>
                            <div class="hdr-menu-sep"></div>
                            <button class="hdr-menu-item" id="logsBtn"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.bug}"></path></svg>Terminal / Logs</button>
                            <button class="hdr-menu-item danger" id="clearAllBtn"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="${MDI.trashCan}"></path></svg>Clear all nets</button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="main-content">
                <div class="canvas">${this.online.enabled ? this._onlineBarHtml() : ''}${this.core.nets.length ? '' : `
                    <div class="canvas-empty">
                        <div class="canvas-empty-text">No automation on the canvas yet</div>
                        <button class="ha-text-btn add-net-btn" id="addNetTop">➕ ADD NET</button>
                    </div>`}${netsHtml}${this.core.nets.length ? `
                    <button class="ha-text-btn add-net-btn" id="addNetBottom">➕ ADD NET</button>` : ''}</div>
                <div class="sidebar${this._sidebarRail ? ' rail' : ''}" id="sidebarContainer">
                    <div class="sidebar-grip" id="sidebarGrip" title="Drag to resize. Double click to reset."></div>
                    <div class="sidebar-top">
                        <button class="sidebar-toggle" id="sidebarToggle" title="${this._sidebarRail ? `Open the sidebar (${this._sidebarW}px)` : 'Close the sidebar to a narrow rail'}">${this._sidebarRail ? '❮' : '❯'}</button>
                        <span class="grow">Inspector</span>
                    </div>
                    <div class="sidebar-rail-tag">LIBI</div>
                    <button class="sidebar-rail-ai" id="railAiBtn" title="Open the AI chat">CHAT AI</button>
                    <div class="sidebar-content">${sidebarHtml}</div>
                    <div class="ai-mount" id="aiChatMount"></div>
                </div>
            </div>
            ${this._varsBarHtml()}
        </div>
        ${this._ctxMenuHtml()}
        ${fanMenuHtml}
        ${modalHtml}
        <div class="ui-mount" id="uiMount"></div>
        <svg id="dragOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; pointer-events:none; z-index:9999; display:none;">
            <path id="dragPath" stroke="#03a9f4" stroke-width="3" fill="none" stroke-dasharray="4" />
        </svg>
        `;
        
        this._bindEvents();
        this._injectNativePickers(); 
        this._paintOnline();
        this.aiChat.attach(this.shadowRoot.getElementById('aiChatMount'));
        this.ui.attach(this.shadowRoot.getElementById('uiMount'));
        this._applyTraceLock();
        this._restoreScrollPlaces(keep);
        this._placeCtxMenu();
        this._placeFloatingMenu();
    }

    /** [ADDED v3.96.0] The menu of a + point or of a block, measured once it is drawn. When the height it was placed by
     *  was wrong - a group wraps on a narrow screen - and it has to scroll where it is, it is drawn once more by its real
     *  height: on the side of the point that has room for all of it, when one has. */
    _placeFloatingMenu() {
        const fm = this._floatingMenu;
        const box = this.shadowRoot && this.shadowRoot.getElementById('fmBox');
        const body = box && box.querySelector('.palette-body');
        if (!fm || !body || fm.tall) return;
        fm.tall = Math.ceil(box.offsetHeight - body.clientHeight + body.scrollHeight);
        if (body.scrollHeight > body.clientHeight + 1) this._render();
    }

    // [ADDED v3.86.0] The scroll of the canvas, and of the rungs of each NET by its id, in the project open now.
    _scrollPlaces() {
        const sr = this.shadowRoot;
        const canvas = sr && sr.querySelector('.canvas');
        if (!canvas) return null;
        const nets = {};
        sr.querySelectorAll('.rung-scroll[data-nid]').forEach(sc => { nets[sc.getAttribute('data-nid')] = sc.scrollLeft; });
        return { project: this._project ? this._project.slug : '', top: canvas.scrollTop, left: canvas.scrollLeft, nets };
    }

    _restoreScrollPlaces(keep) {
        // Another project starts at its top.
        if (!keep || keep.project !== (this._project ? this._project.slug : '')) return;
        const sr = this.shadowRoot;
        const canvas = sr.querySelector('.canvas');
        if (canvas) { canvas.scrollTop = keep.top; canvas.scrollLeft = keep.left; }
        sr.querySelectorAll('.rung-scroll[data-nid]').forEach(sc => {
            const left = keep.nets[sc.getAttribute('data-nid')];
            if (left) sc.scrollLeft = left;
        });
    }

    // [ADDED v3.86.0] The right-click menu opens where the click was, measured once it is drawn - a container of Home
    // Assistant that moves what is fixed inside it would put it elsewhere - and stays on the screen near an edge.
    _placeCtxMenu() {
        const menu = this.shadowRoot.getElementById('ctxMenu');
        if (!menu || !this._ctx) return;
        const r = menu.getBoundingClientRect();
        const x = Math.max(4, Math.min(this._ctx.x, window.innerWidth - r.width - 4));
        const y = Math.max(4, Math.min(this._ctx.y, window.innerHeight - r.height - 4));
        menu.style.left = `${parseFloat(menu.style.left) + (x - r.left)}px`;
        menu.style.top = `${parseFloat(menu.style.top) + (y - r.top)}px`;
    }

    // [ADDED v3.86.0] The user's choice (2026-11-04): the title of a NET shows the variables of that NET only in the bar
    // at the bottom, the title of the project the variables of all its NETs.
    _selectNet(nid) {
        this._selectedNetId = nid;
        this._varsScope = 'net';
        this._showVarsTab();
    }

    _selectProject() {
        this._varsScope = 'project';
        this._showVarsTab();
    }

    _showVarsTab() {
        this._varsTab = 'vars';
        this._varsOpen = true;
        this._saveVars();
        this._render();
    }

    _paintOnline() {
        if (!this.online) return;
        try {
            this.online.paint(this.shadowRoot, this.core.nets, this._hass);
            this._paintOnlineBar();
        } catch (err) {
            console.warn('[libi] online paint failed', err);
        }
        if (this.online.enabled) {
            clearInterval(this._onlineTimer);
            this._onlineTimer = setInterval(() => {
                // [ADDED v3.93.0] Home Assistant's traces every 3 seconds; the blocks every second.
                this._onlineTicks = (this._onlineTicks || 0) + 1;
                if (this._onlineTicks % 3 === 0) this._pollTraces();
                this._paintOnline();
            }, 1000);
        } else {
            clearInterval(this._onlineTimer);
            this._onlineTimer = null;
        }
    }

    /** [ADDED v3.93.0] The Online bar over the NETs - the user's request: Simulate (FORCE, and a run in the panel only)
     *  or Real (Home Assistant's own runs), and the clock. [CHANGED v3.94.0] FORCE is on the menu of the block clicked;
     *  the bar says what a click does in each mode. */
    _onlineBarHtml() {
        const sim = this.online.mode === 'simulate';
        const n = this.online.forceCount();
        return `<div class="online-bar" role="toolbar" aria-label="Online">
            <span class="online-title">● ONLINE</span>
            <span class="online-clock" dir="ltr"></span>
            <span class="online-seg" role="group" aria-label="Simulate or Real">
                <button class="online-mode${sim ? ' on' : ''}" data-mode="simulate" title="FORCE blocks and run the NET here only: nothing is sent to Home Assistant">Simulate</button>
                <button class="online-mode${sim ? '' : ' on'}" data-mode="real" title="Home Assistant's real runs: FORCE TRUE on a trigger runs the automation for real">Real</button>
            </span>
            ${sim ? `<span class="online-note">Click a block, then FORCE TRUE or FALSE. Nothing is sent to Home Assistant.</span>
            <button class="btn" id="onlineRelease" ${n ? '' : 'disabled'}>Release all (${n})</button>`
            : '<span class="online-note">Click a trigger, then FORCE TRUE: Home Assistant runs the automation for real. Under each block: what the run did.</span>'}
        </div>`;
    }

    /** [ADDED v3.93.0] The clock of the Online bar, every second. */
    _paintOnlineBar() {
        const clock = this.shadowRoot && this.shadowRoot.querySelector('.online-clock');
        if (!clock) return;
        const d = new Date(this.online.now());
        clock.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    }

    /** [ADDED v3.94.0] A block's own menu in Online, by the block clicked - the user's screenshot (2026-11-07): FORCE was
     *  in the bar, in Simulate only, and not found. What the block gives now and what the run did there, then what can be
     *  done with it: FORCE TRUE / FALSE and Release in Simulate; in Real, FORCE TRUE on a trigger runs the automation in
     *  Home Assistant (asked first), and a condition - Home Assistant checks it itself - offers Simulate. Every text from
     *  the NET or Home Assistant is escaped. */
    _renderOnlineMenu(fm) {
        const net = this.core.nets.find(n => n.id === fm.netId);
        const el = net ? this.online.findEl(net, fm.elId) : null;
        if (!el) return '';
        const rung = (net.rungs || []).find(r => r.id === fm.rungId) || null;
        const sim = this.online.mode === 'simulate';
        const forceable = this._onlineForceable(el);
        const forced = this.online.forcedOf(net.id, el.id);
        const res = this.online.resultOf(net.id, el.id);
        const mark = rung ? this.online.markOf(net, rung, el) : null;
        const no = this.core.nets.indexOf(net) + 1;
        const word = (v) => (v === true ? 'TRUE' : v === false ? 'FALSE' : 'unknown');
        const lines = [`<div class="onl-what" dir="auto">NET ${no} ▸ ${this._esc(this.online.describe(el))}${el.isTrigger ? ' · trigger' : ''}</div>`];
        if (forceable && res) lines.push(`<div class="onl-line">Now: <b>${word(res.power)}</b>${forced !== null ? ` · FORCE ${word(forced)}` : ''}</div>`);
        // The simulated run's, when this NET has one; else Home Assistant's last run (markOf).
        const simulated = sim && this.online.sims.has(net.id);
        if (mark) lines.push(`<div class="onl-line" dir="auto">${simulated ? 'Simulated run' : 'Last run in Home Assistant'}: ${this._esc(mark.text)}</div>`);
        const buttons = [];
        let note = '';
        if (sim && forceable) {
            buttons.push(['force-true', el.isTrigger ? 'FORCE TRUE ▶ run it' : 'FORCE TRUE', forced === true ? 'on' : '']);
            buttons.push(['force-false', 'FORCE FALSE', forced === false ? 'on' : '']);
            if (forced !== null) buttons.push(['release', 'Release', '']);
            note = el.isTrigger ? 'FORCE TRUE runs its rung here, step by step. Nothing is sent to Home Assistant.' : 'Nothing is sent to Home Assistant.';
        } else if (sim) {
            note = 'An action is not forced: it runs when its rung reaches it. FORCE its trigger TRUE to run the rung.';
        } else if (el.isTrigger) {
            buttons.push(['fire', 'FORCE TRUE ▶ run it in Home Assistant', 'onl-real']);
            note = 'Home Assistant runs the automation for real, as if this trigger happened now. You are asked first.';
        } else if (forceable) {
            buttons.push(['simulate', 'Switch to Simulate', '']);
            note = 'In a real run Home Assistant checks this itself. To FORCE it, use Simulate.';
        } else {
            note = 'An action runs when its rung reaches it: FORCE TRUE its trigger.';
        }
        const acts = buttons.map(([act, label, cls]) => `<button class="btn onl-btn ${cls}" data-onl="${act}">${this._esc(label)}</button>`).join('');
        const x = Math.min(Math.max(fm.x, 170), window.innerWidth - 170);
        const arrow = Math.max(12, Math.min(300, 160 + (fm.x - x)));
        const bounds = this._calculateMenuBounds(fm);
        return `<div class="fm-overlay" id="fmOverlay"></div>${bounds.arrowStyle}<div class="palette online-menu" role="dialog" aria-label="Online" style="left:${x}px; top:${bounds.yPos}px; --arrow-x:${arrow}px; ${bounds.transformStyle}" id="fmBox">
            ${lines.join('')}${acts ? `<div class="onl-acts">${acts}</div>` : ''}<div class="onl-note">${this._esc(note)}</div></div>`;
    }

    /** [ADDED v3.93.0] What can be forced: what a rung tests - a contact, a comparison, a trigger. An action is what a
     *  run does; it is not forced. */
    _onlineForceable(el) {
        return !!el && (el.isTrigger || this.online.kindOf(el) === 'cond');
    }

    /** [ADDED v3.93.0] FORCE TRUE / FALSE, or released, on a block - in Simulate only. A trigger forced TRUE starts a
     *  simulated run of its rung. Nothing is sent to Home Assistant. [CHANGED v3.94.0] On the block of the menu. */
    _onlineForce(netId, rungId, elId, value) {
        const net = (this.core.nets || []).find(n => n.id === netId);
        const el = net ? this.online.findEl(net, elId) : null;
        if (!el || this.online.mode !== 'simulate' || !this._onlineForceable(el)) return;
        this.online.force(net.id, el.id, value);
        const rung = (net.rungs || []).find(r => r.id === rungId);
        const head = rung ? this.core.triggerHead(rung) : null;
        const isHead = head && (head.id === el.id || (head.type === 'parallel' && el.isTrigger));
        if (value === true && isHead) this.online.startSim(net, rung.id, this._hass);
        this._render();
        this._paintOnline();
    }

    /** [ADDED v3.93.0] The newest run of every NET's automation in Home Assistant's trace (trace/list, then trace/get of
     *  it when it is new or still running). A NET that has no automation, or no trace, has no run. */
    async _pollTraces() {
        if (!this.online.enabled || !this._hass || !this._hass.connection || this._pollingTraces) return;
        this._pollingTraces = true;
        const ws = (m) => this._hass.connection.sendMessagePromise(m);
        try {
            // One trace/list for every automation; a Home Assistant that wants the item too is asked per automation.
            let every = null;
            try {
                const all = await ws({ type: 'trace/list', domain: 'automation' });
                every = Array.isArray(all) ? all : null;
            } catch (err) {
                every = null;
            }
            for (const net of this.core.nets || []) {
                const item = this.core.netLevel(net) === 'automation' ? this.online.traceItemOf(net) : '';
                if (!item) { this.online.setRun(net.id, null); continue; }
                let listed;
                if (every) {
                    listed = every.filter(t => t && String(t.item_id) === item);
                } else {
                    try {
                        listed = await ws({ type: 'trace/list', domain: 'automation', item_id: item });
                    } catch (err) {
                        this.online.setRun(net.id, null);
                        continue;
                    }
                }
                const start = (t) => String((t && t.timestamp && t.timestamp.start) || '');
                const newest = (Array.isArray(listed) ? listed : []).reduce((a, b) => (!a || start(b) > start(a) ? b : a), null);
                if (!newest) { this.online.setRun(net.id, null); continue; }
                const had = this.online.runs.get(net.id);
                if (had && had.list.run_id === newest.run_id && had.list.state === newest.state && newest.state !== 'running') continue;
                try {
                    const get = await ws({ type: 'trace/get', domain: 'automation', item_id: item, run_id: newest.run_id });
                    this.online.setRun(net.id, { list: newest, get });
                } catch (err) {
                    this.online.setRun(net.id, { list: newest, get: null });
                }
            }
        } finally {
            this._pollingTraces = false;
        }
    }

    /** [ADDED v3.94.0] Which trigger of Home Assistant's automation a trigger block is, for libi/online_fire: its place
     *  in the YAML (src) and its id when it has one; its id alone; or, for a NET drawn in LIBI, the NET and the block -
     *  LIBI's backend finds its place as the compiler gives it. Nothing for a run with no trigger. */
    _onlineTriggerOf(net, el) {
        if (!el) return {};
        const own = String(el.src || '').match(/^triggers\[(\d+)\]/);
        const id = el.trigId !== undefined && el.trigId !== null && el.trigId !== '' ? String(el.trigId) : null;
        if (own) return id !== null ? { trigger: Number(own[1]), trigger_id: id } : { trigger: Number(own[1]) };
        if (id !== null) return { trigger_id: id };
        return { net: JSON.parse(JSON.stringify(net)), element_id: el.id };
    }

    /** [ADDED v3.93.0] Whether a NET has changes not saved: it is compared with what the last load or save had. */
    _netUnsaved(netId) {
        const skip = new Set(['structuralError', 'collapsed', 'source', 'source_note']);
        const one = (n) => JSON.stringify(n, (key, value) => (skip.has(key) ? undefined : value));
        const now = (this.core.nets || []).find(n => n.id === netId);
        let saved = null;
        try { saved = (JSON.parse(this._savedSnapshot || '[]') || []).find(n => n && n.id === netId) || null; } catch (err) { saved = null; }
        return !now || !saved || one(now) !== one(saved);
    }

    /** [ADDED v3.93.0] A real run, in Online's Real. [CHANGED v3.94.0] FORCE TRUE on a trigger block (elId) runs the
     *  automation in Home Assistant as if that trigger fired - its rung runs, which automation.trigger never ran - and
     *  the monitor's Run without a trigger is Home Assistant's own Run. LIBI's backend (libi/online_fire) says what the
     *  run would be, from what Home Assistant has, or why it is not run - a lock, an alarm or a cover it can reach, one
     *  turned off; the user is asked; then the backend runs it if the automation is still what the user was shown. Never
     *  over changes not saved: Home Assistant would run what it has, not this drawing. */
    async _onlineRealRun(netId, elId = null) {
        const net = (this.core.nets || []).find(n => n.id === netId);
        if (!net || this.online.mode !== 'real') return;
        const ent = this.online.findAutomationEntity(this._hass, net);
        if (!ent) { alert('This NET is not in Home Assistant yet: press SAVE & COMPILE first, or try it in Simulate.'); return; }
        if (this._netUnsaved(netId)) {
            alert('This NET has changes that are not saved. Home Assistant would run the automation it has, not this drawing: press SAVE & COMPILE first, or try it in Simulate.');
            return;
        }
        const el = elId ? this.online.findEl(net, elId) : null;
        const ask = { type: 'libi/online_fire', entity_id: ent.entity_id, ...this._onlineTriggerOf(net, el) };
        const ws = (m) => this._hass.connection.sendMessagePromise(m);
        const failed = (err) => alert('LIBI could not reach Home Assistant, so nothing was run: ' + (err && err.message ? err.message : String(err)));
        let plan;
        try { plan = await ws(ask); } catch (err) { failed(err); return; }
        if (!plan || !plan.ok) { alert((plan && plan.reason) || 'Home Assistant did not say what the run would be, so it was not run.'); return; }
        const trig = plan.trigger;
        const which = trig ? `trigger ${trig.idx + 1}${trig.id && trig.id !== String(trig.idx) ? ` (${trig.id})` : ''}` : '';
        const drives = (plan.drives || []).length ? ` (${plan.drives.join(', ')})` : '';
        const answers = [{ id: 'run', label: 'Run it', kind: 'btn-primary' }];
        if (plan.conditions) answers.push({ id: 'skip', label: "Run it, skipping the automation's own conditions", kind: 'btn-danger' });
        answers.push({ id: 'cancel', label: 'Cancel', kind: 'btn-ghost' });
        const answer = await this._ask(trig ? `FORCE TRUE: run "${plan.name}" in Home Assistant?` : `Run "${plan.name}" in Home Assistant without a trigger?`,
            (trig ? `Home Assistant runs it for real, as if ${which} happened now` : 'Home Assistant runs it for real, with no trigger: a rung that runs only for its own trigger does not run')
            + `. What it switches, switches${drives}. Home Assistant checks the conditions of each rung, as in a real run.`
            + (trig ? ' What the trigger itself would tell (trigger.to_state and the like) is empty.' : ''), answers);
        if (answer !== 'run' && answer !== 'skip') return;
        let done;
        try { done = await ws({ ...ask, fire: true, before: plan.before, skip_condition: answer === 'skip' }); } catch (err) { failed(err); return; }
        if (!done || !done.ok || !done.fired) { alert((done && done.reason) || 'Home Assistant did not run it.'); return; }
        // The run is Home Assistant's: its trace says what it did, block by block.
        await new Promise(r => setTimeout(r, 300));
        await this._pollTraces();
        this._paintOnline();
    }

    _renderSidebar() {
        if (this._inspectedNetYaml) {
            const net = this.core.nets.find(n => n.id === this._inspectedNetYaml);
            if (!net) return '';
            // [CHANGED v3.63.0] The same panel shows the NET's dashboard card, with where it goes and a Copy button.
            // [CHANGED v3.99.8] Only while it is built, in Traces (read only, LIBI UI with it) and from a LIBI before
            // 3.97.0's backend: else the card opens on LIBI UI, and its Design button here is gone.
            const card = this._netYamlKind === 'card';
            const traces = card && this.online && this.online.enabled ? ' Traces is on: turn it off, and the card opens on LIBI UI - to add it to a dashboard.' : '';  // [CHANGED v3.99.9] added only
            const hint = card ? `<div class="net-card-hint" style="padding:10px 16px 0; font-size:12px; line-height:1.4; color:#bdbdbd;">Open a dashboard, Edit ▸ Add card ▸ Manual, and paste this.${traces}</div>` : '';
            const copy = card ? `<button class="btn" id="copyNetCard" style="width:100%; margin-bottom:8px;">Copy</button>` : '';
            return `<div class="sidebar-hdr">${card ? 'Dashboard card' : 'Net YAML'}: ${this._esc(net.name)}</div><div class="sidebar-body" style="padding:0; display:flex; flex-direction:column; background:#1e1e1e;">${hint}<textarea class="yaml-preview-box" readonly>${this._esc(this._previewYamlContent)}</textarea><div style="padding: 16px;">${copy}<button class="btn btn-ghost" id="closeYamlSidebar" style="width:100%; color:white; border-color:var(--secondary-text-color, #555);">${card ? 'Close' : 'Close YAML Preview'}</button></div></div>`;
        }

        // [ADDED v3.94.0] The Inspector edits, so in Traces it waits until Traces is turned off.
        if (this.online && this.online.enabled) {
            return `<div class="sidebar-hdr">Inspector</div><div class="sidebar-body"><div class="trace-locked-note" role="note"><b>Traces is on: nothing can be edited.</b><span>Click a block for its menu: FORCE, and what the run did there.</span><span>Turn Traces off to edit.</span></div></div>`;
        }
        if (!this._inspectedEl) {
            return `<div class="sidebar-hdr">Inspector</div><div class="sidebar-body"><p style="color:var(--secondary-text-color, #757575);">Select any element on the canvas to view and edit its properties.</p></div>`;
        }
        
        const el = this.core.findEl(this._inspectedEl.netId, this._inspectedEl.rungId, this._inspectedEl.elId);
        if (!el) return '';

        // [ADDED v3.96.0] A condition the ladder has no drawing for (a kind Home Assistant added, an and or an or that
        // is turned off, a not it cannot turn round): kept exactly as it is - shown here, never edited. It can be deleted.
        if (el.opaque) {
            let config = '';
            try { config = JSON.stringify(el.raw, null, 2); } catch (err) { config = String(el.raw); }
            return `
            <div class="sidebar-hdr">Element Properties</div>
            <div class="sidebar-body" id="inspectorBody">
                <div class="fgrp opaque-info">
                    <label>Kept as it is</label>
                    <div class="insp-note">LIBI has no drawing for this condition, so it is kept exactly as Home Assistant has it and is not edited here. To change it, use Home Assistant's own editor. Deleting this block takes the condition out.</div>
                    <pre class="opaque-config" dir="ltr">${this._esc(config)}</pre>
                </div>
                <div style="flex:1"></div>
                <button class="btn btn-danger" id="propDelete">🗑 Delete Element</button>
            </div>`;
        }

        // [ADDED v3.5.0] The inspector needs the level of the net the element sits in, because a
        // script and a scene have no trigger to offer.
        const elLevel = this.core.netLevel(this.core.nets.find(n => n.id === this._inspectedEl.netId));

        return `
            <div class="sidebar-hdr">Element Properties</div>
            <div class="sidebar-body" id="inspectorBody">
                <div class="fgrp">
                    <label>Block Type</label>
                    <select id="propType">
                        <option value="contact_no" ${el.type === 'contact_no' ? 'selected' : ''}>Contact (NO)</option>
                        <option value="contact_nc" ${el.type === 'contact_nc' ? 'selected' : ''}>Contact (NC)</option>
                        <option value="contact_p" ${el.type === 'contact_p' ? 'selected' : ''}>Positive Edge (P)</option>
                        <option value="contact_n" ${el.type === 'contact_n' ? 'selected' : ''}>Negative Edge (N)</option>
                        <option value="coil" ${el.type === 'coil' ? 'selected' : ''}>Coil (Output)</option>
                        <option value="coil_s" ${el.type === 'coil_s' ? 'selected' : ''}>Set Coil (S)</option>
                        <option value="coil_t" ${el.type === 'coil_t' ? 'selected' : ''}>Toggle Coil (T)</option>
                        <option value="coil_r" ${el.type === 'coil_r' ? 'selected' : ''}>Reset Coil (R)</option>
                        <option value="timer_ton" ${el.type === 'timer_ton' ? 'selected' : ''}>Timer (TON)</option>
                        <option value="timer_toff" ${el.type === 'timer_toff' ? 'selected' : ''}>Timer (TOF)</option>
                        <option value="ctu" ${el.type === 'ctu' ? 'selected' : ''}>Counter Up (CTU)</option>
                        <option value="repeat" ${el.type === 'repeat' ? 'selected' : ''}>Repeat Loop</option>
                        <option value="move" ${el.type === 'move' ? 'selected' : ''}>Assign / Exec (MOVE)</option>
                        <option value="math_add" ${el.type === 'math_add' ? 'selected' : ''}>Math (ADD +)</option>
                        <option value="math_sub" ${el.type === 'math_sub' ? 'selected' : ''}>Math (SUB −)</option>
                        <option value="math_mul" ${el.type === 'math_mul' ? 'selected' : ''}>Math (MUL ×)</option>
                        <option value="math_div" ${el.type === 'math_div' ? 'selected' : ''}>Math (DIV ÷)</option>
                        <option value="math_mod" ${el.type === 'math_mod' ? 'selected' : ''}>Math (MOD, remainder)</option>
                        <option value="math_rand" ${el.type === 'math_rand' ? 'selected' : ''}>Random number (RAND)</option>
                        <option value="mux" ${el.type === 'mux' ? 'selected' : ''}>Choose input K (MUX)</option>
                        <option value="cmp_gt" ${el.type === 'cmp_gt' ? 'selected' : ''}>Compare (GT >)</option>
                        <option value="cmp_lt" ${el.type === 'cmp_lt' ? 'selected' : ''}>Compare (LT <)</option>
                        <option value="cmp_ge" ${el.type === 'cmp_ge' ? 'selected' : ''}>Compare (GE ≥)</option>
                        <option value="cmp_le" ${el.type === 'cmp_le' ? 'selected' : ''}>Compare (LE ≤)</option>
                        <option value="cmp_eq" ${el.type === 'cmp_eq' ? 'selected' : ''}>Compare (EQ =)</option>
                        <option value="cmp_ne" ${el.type === 'cmp_ne' ? 'selected' : ''}>Compare (NE ≠)</option>
                        <option value="cmp_rng" ${el.type === 'cmp_rng' ? 'selected' : ''}>Compare (RANGE)</option>
                        ${el.type === 'wait' ? '<option value="wait" selected>Wait for Trigger (old drawing)</option>' : ''}
                        ${el.type === 'notify' ? '<option value="notify" selected>Send Notification (old drawing)</option>' : ''}
                    </select>
                </div>
                ${elLevel === 'automation' && !el.type.startsWith('coil') && !el.type.startsWith('math') && el.type !== 'mux' && el.type !== 'move' && el.type !== 'notify' && el.type !== 'ctu' && el.type !== 'repeat' ? `
                <div class="fgrp checkbox-grp">
                    <input type="checkbox" id="propIsTrigger" ${el.isTrigger ? 'checked' : ''} />
                    <label style="margin:0; font-weight:800; color:var(--success-color, #4caf50);">[✔] Use as Trigger (Starts Flow)</label>
                </div>
                ` : ''}
                ${elLevel !== 'automation' ? `
                <div class="fgrp" style="font-size:12px; color:var(--secondary-text-color, #757575);">
                    A ${elLevel} is never started by the house, so there is no trigger to set here.
                </div>
                ` : ''}
                <div id="dynamicPickerSlot"></div>
                <div style="flex:1"></div>
                <button class="btn btn-danger" id="propDelete">🗑 Delete Element</button>
            </div>
        `;
    }

    // [ADDED v3.24.0] The service a coil calls. The list is the services of the entity's own domain,
    // so a cover offers closing, opening and stopping. Changing it also changes which coil is drawn,
    // because closing latches and stopping releases.
    _serviceField(el) {
        const wrap = document.createElement('div');
        wrap.className = 'fgrp';
        const entity = String(el.label || '').replace(/\s*\+\d+$/, '').trim();
        const domain = entity.includes('.') ? entity.split('.')[0] : '';
        const table = this.core.COIL_SERVICES();
        const list = (table[domain] || ['turn_on', 'turn_off', 'toggle']).slice();
        const current = String(el.service || '');
        if (current && !list.includes(current.split('.').pop())) list.unshift(current.split('.').pop());
        const dom = domain || (current.includes('.') ? current.split('.')[0] : 'homeassistant');
        wrap.innerHTML = `<label id="lbl_service">Action</label>
            <select id="inp_service">${list.map(s => {
                const full = `${dom}.${s}`;
                return `<option value="${this._esc(full)}" ${full === current ? 'selected' : ''}>${this._esc(full)}</option>`;
            }).join('')}</select>`;
        const sel = wrap.querySelector('#inp_service');
        sel.addEventListener('change', (e) => {
            el.service = e.target.value;
            // The symbol follows the verb, so close becomes (S) and stop becomes (R).
            const next = this.core.coilForService(el.service);
            if (next) el.type = next;
            this.core.pushHistory();
            this._render();
        });
        return wrap;
    }

    // [ADDED v3.24.0] continue_on_error, with the drawing it produces spelled out.
    _coeField(el) {
        const wrap = document.createElement('div');
        wrap.className = 'fgrp checkbox-grp';
        wrap.innerHTML = `<input type="checkbox" id="inp_coe" ${el.continueOnError ? 'checked' : ''} />
            <label style="margin:0;">Continue on error
                <span style="display:block; font-weight:400; font-size:11px; color:var(--secondary-text-color, #757575);">Draws a bypass around this block. The rung carries on to the next checks even if the action fails or the entity is unavailable.</span>
            </label>`;
        wrap.querySelector('#inp_coe').addEventListener('change', (e) => {
            el.continueOnError = e.target.checked;
            this.core.pushHistory();
            this._render();
        });
        return wrap;
    }

    // [ADDED v3.32.0] ------------------------------------------------------------------
    // The entity chooser. Home Assistant sorts the things you can point at two ways: where they
    // are, and what they are. Both are built here from the registries the panel already holds, so
    // choosing a variable never means remembering an entity id.

    EP_ICONS() {
        return {
            air_quality:'🜁', battery:'🔋', button:'⏻', calendar:'📅', climate:'🌡', counter:'#',
            cover:'🪟', door:'🚪', fan:'🌀', gate:'⛩', humidity:'💧', illuminance:'☀',
            blind:'🪟', curtain:'🪟', shade:'🪟', shutter:'🪟', awning:'🪟', garage:'🚗', window:'🪟',
            smoke:'🔥', gas:'☁', problem:'⚠', safety:'🛡', connectivity:'📶', presence:'🏠',
            energy:'⚡', voltage:'⚡', current:'⚡', pressure:'📉', signal_strength:'📶',
            light:'💡', lock:'🔒', media_player:'📺', moisture:'💦', motion:'🏃', occupancy:'🏠',
            power:'⚡', remote:'📱', scene:'🎬', schedule:'🗓', select:'☰', siren:'📢', sun:'☼',
            switch:'🔘', temperature:'🌡', text:'T', timer:'⏱', update:'⬆', vacuum:'🧹',
            valve:'🚰', water_heater:'♨', person:'👤', device_tracker:'📍', binary_sensor:'◐',
            sensor:'📈', automation:'⚡', script:'📜', input_boolean:'⏼', input_number:'↔',
            input_text:'T', input_select:'☰', input_datetime:'🕐', input_button:'⏻',
            number:'↔', device:'🔌', area:'▦', label:'🏷', helper:'🧩', entity:'◈',
            scene:'🎬', zone:'📍',
        };
    }

    EP_TYPE_NAMES() {
        return {
            air_quality:'Air Quality', battery:'Battery', button:'Button', calendar:'Calendar',
            climate:'Climate', counter:'Counter', cover:'Cover', door:'Door', fan:'Fan', gate:'Gate',
            humidity:'Humidity', illuminance:'Illuminance', light:'Light', lock:'Lock',
            media_player:'Media player', moisture:'Moisture', motion:'Motion', occupancy:'Occupancy',
            power:'Power', remote:'Remote', scene:'Scene', schedule:'Schedule', select:'Select',
            siren:'Siren', sun:'Sun', switch:'Switch', temperature:'Temperature', text:'Text',
            timer:'Timer', update:'Update', vacuum:'Vacuum', valve:'Valve',
            water_heater:'Water heater', person:'Person', device_tracker:'Device tracker',
            binary_sensor:'Binary sensor', sensor:'Sensor', automation:'Automation', script:'Script',
            number:'Number', input_boolean:'Toggle', input_number:'Number', input_text:'Text',
            input_select:'Dropdown', input_datetime:'Date and time', input_button:'Button',
            // The classes a cover or a valve declares, which Home Assistant lists in their own right.
            blind:'Blind', curtain:'Curtain', shade:'Shade', shutter:'Shutter', awning:'Awning',
            damper:'Damper', garage:'Garage', window:'Window',
            // And the ones a binary sensor declares.
            smoke:'Smoke', gas:'Gas', problem:'Problem', safety:'Safety', tamper:'Tamper',
            connectivity:'Connectivity', presence:'Presence', vibration:'Vibration', sound:'Sound',
            cold:'Cold', heat:'Heat', running:'Running', plug:'Plug', energy:'Energy',
            voltage:'Voltage', current:'Current', pressure:'Pressure', signal_strength:'Signal',
            carbon_dioxide:'Carbon dioxide', carbon_monoxide:'Carbon monoxide', pm25:'Particulates',
        };
    }

    // What kind a thing is: its device class when it declares one, otherwise its domain. That is
    // exactly the split the By type list of Home Assistant shows.
    _epTypeOf(entityId) {
        const st = (this._hass && this._hass.states && this._hass.states[entityId]) || null;
        const dc = st && st.attributes ? st.attributes.device_class : '';
        const domain = String(entityId).split('.')[0];
        if (dc && (domain === 'sensor' || domain === 'binary_sensor' || domain === 'cover' || domain === 'valve')) {
            return String(dc);
        }
        return domain;
    }

    _epMatches(entityId) {
        const q = String(this._epQuery || '').trim().toLowerCase();
        if (!q) return true;
        const nm = (this.core.friendlyName(entityId, this._hass) || '').toLowerCase();
        return entityId.toLowerCase().includes(q) || nm.includes(q);
    }

    _epAll() {
        const states = (this._hass && this._hass.states) || {};
        return Object.keys(states).filter(e => this._epMatches(e) && this._epFits(e)).sort();
    }

    /** [ADDED v3.96.0] For an IN pin: of a kind that holds a value of the pin's kind (PIN_DOMAINS), never on or off; a
     *  sensor for a number only when it holds one. Anything for a block's own entity. */
    _epFits(entityId) {
        const p = this._ep;
        if (!p || (!p.kind && !p.domains)) return true;
        const domain = entityId.split('.')[0];
        if (!(p.domains || PIN_DOMAINS[p.kind] || PIN_DOMAINS.any).includes(domain)) return false;
        if (domain !== 'sensor' || p.kind !== 'number') return true;
        const st = this._hass.states[entityId];
        return !!st && (Number.isFinite(Number(st.state)) || !!(st.attributes && st.attributes.unit_of_measurement));
    }

    /** [ADDED v3.96.0] The browser's first tab for a pin: the helpers, by kind - the user's own variables. */
    _epByHelperHtml(current) {
        const all = this._epAll();
        const html = HELPER_KINDS.map(([domain, name, icon]) =>
            this._epGroupHtml(`helper:${domain}`, icon, name, all.filter(e => e.startsWith(`${domain}.`)), current)).join('');
        return html || '<div class="ep-empty">No helper holds a value of this kind. By target and By type list the sensors and the settings of devices.</div>';
    }

    _epGroupHtml(key, icon, name, entities, current) {
        if (!entities.length) return '';
        const open = !!this._epOpen[key] || !!String(this._epQuery || '').trim();
        const rows = open ? entities.map(e => {
            const nm = this.core.friendlyName(e, this._hass) || e.split('.').slice(1).join('.');
            const st = (this._hass.states || {})[e];
            return `<div class="ep-item${e === current ? ' cur' : ''} ep-pick" data-eid="${this._esc(e)}">
                <span class="ico">${this.EP_ICONS()[this._epTypeOf(e)] || '◈'}</span>
                <span class="txt"><span class="nm" dir="auto">${this._esc(nm)}</span><span class="eid">${this._esc(e)}</span></span>
                <span class="st">${st ? this._esc(String(st.state).slice(0, 12)) : '—'}</span>
            </div>`;
        }).join('') : '';
        return `<div class="ep-group${open ? ' open' : ''} ep-fold" data-k="${this._esc(key)}">
                <span class="chev">▶</span><span class="ico">${icon}</span>
                <span class="nm" dir="auto">${this._esc(name)}</span><span class="ct">${entities.length}</span>
            </div>${rows}`;
    }

    // [ADDED v3.33.0] A group that holds other groups rather than entities, so Unassigned, Devices
    // and the rest fold away like everything else instead of being headings that cannot be closed.
    _epNestHtml(key, icon, name, count, inner) {
        if (!count) return '';
        const open = !!this._epOpen[key] || !!String(this._epQuery || '').trim();
        return `<div class="ep-group${open ? ' open' : ''} ep-fold" data-k="${this._esc(key)}">
                <span class="chev">▶</span><span class="ico">${icon}</span>
                <span class="nm">${this._esc(name)}</span><span class="ct">${count}</span>
            </div>${open ? `<div style="padding-left:14px;">${inner}</div>` : ''}`;
    }

    // Which integration brought an entity in. It is what tells a Zigbee light from a Wi-Fi one.
    _epPlatform(entityId) {
        const reg = (this._hass && this._hass.entities && this._hass.entities[entityId]) || null;
        return String((reg && reg.platform) || '');
    }

    _epByTargetHtml(current) {
        const h = this._hass || {};
        const all = this._epAll();
        const I = this.EP_ICONS();
        const HELPERS = ['input_boolean','input_number','input_text','input_select','input_datetime','input_button','counter','timer','schedule'];
        const ZIGBEE = ['zha', 'deconz', 'zigbee2mqtt', 'mqtt'];
        const WIFI = ['esphome', 'shelly', 'tasmota', 'tuya', 'wled', 'hue', 'tplink', 'yeelight'];

        const byArea = {};
        const noArea = [];
        all.forEach(e => {
            const a = this._areaOfForPicker(e);
            if (a) (byArea[a] = byArea[a] || []).push(e);
            else noArea.push(e);
        });

        let out = '';
        const areaIds = Object.keys(byArea).sort((a, b) =>
            String(((h.areas || {})[a] || {}).name || a).localeCompare(String(((h.areas || {})[b] || {}).name || b)));
        if (areaIds.length) {
            out += `<div class="ep-sec">Home</div>`;
            areaIds.forEach(a => {
                out += this._epGroupHtml(`area:${a}`, I.area, ((h.areas || {})[a] || {}).name || a, byArea[a], current);
            });
        }

        // Time and sun. Sun is an entity like any other, the rest are kinds of trigger and are
        // offered only where a trigger is what is being chosen.
        const timeItems = this.EP_TRIGGER_KINDS().filter(k => k.section === 'time');
        out += `<div class="ep-sec">Time and sun</div>`;
        out += timeItems.map(k => this._epTriggerRowHtml(k)).join('');

        const devIds = Object.keys(h.devices || {}).filter(d =>
            all.some(e => ((h.entities || {})[e] || {}).device_id === d))
            .sort((a, b) => String((h.devices[a] || {}).name || a).localeCompare(String((h.devices[b] || {}).name || b)));
        const labelIds = Object.keys(h.labels || {}).filter(l =>
            all.some(e => (((h.entities || {})[e] || {}).labels || []).includes(l)));

        const pick = (fn) => all.filter(fn);
        const helpers = pick(e => HELPERS.includes(e.split('.')[0]));
        const services = pick(e => ['script', 'scene', 'automation'].includes(e.split('.')[0]));
        const phones = pick(e => e.split('.')[0] === 'device_tracker' || this._epPlatform(e) === 'mobile_app');
        const users = pick(e => e.split('.')[0] === 'person');
        const zigbee = pick(e => ZIGBEE.includes(this._epPlatform(e)));
        const wifi = pick(e => WIFI.includes(this._epPlatform(e)));

        // Everything under one fold, the way Home Assistant groups what has no area.
        let inner = '';
        inner += this._epGroupHtml('all:entities', I.entity, 'Entities', noArea.length ? noArea : all, current);
        inner += this._epGroupHtml('all:helpers', I.helper, 'Helpers', helpers, current);
        inner += this._epNestHtml('nest:devices', I.device, 'Devices', devIds.length,
            devIds.map(d => {
                const own = all.filter(e => ((h.entities || {})[e] || {}).device_id === d);
                const dev = h.devices[d] || {};
                return this._epGroupHtml(`dev:${d}`, I.device, dev.name_by_user || dev.name || d, own, current);
            }).join(''));
        inner += this._epGroupHtml('all:services', I.script, 'Services', services, current);
        inner += this._epGroupHtml('all:phones', I.device_tracker, 'Mobile phones', phones, current);
        inner += this._epGroupHtml('all:users', I.person, 'Users', users, current);
        inner += this._epGroupHtml('all:zigbee', '🐝', 'Zigbee', zigbee, current);
        inner += this._epGroupHtml('all:wifi', '📶', 'Wi-Fi', wifi, current);

        out += this._epNestHtml('nest:unassigned', I.entity, 'Unassigned', all.length, inner);

        if (labelIds.length) {
            out += `<div class="ep-sec">Labels</div>`;
            labelIds.forEach(l => {
                const own = all.filter(e => (((h.entities || {})[e] || {}).labels || []).includes(l));
                out += this._epGroupHtml(`lab:${l}`, I.label, ((h.labels || {})[l] || {}).name || l, own, current);
            });
        }

        // The kinds of trigger that are not entities at all, offered on a block that is a trigger.
        const generic = this.EP_TRIGGER_KINDS().filter(k => k.section === 'generic');
        out += `<div class="ep-sec">Generic</div>`;
        out += generic.map(k => this._epTriggerRowHtml(k)).join('');

        return out || `<div class="ep-empty">Nothing matches that.</div>`;
    }

    // [ADDED v3.33.0] The entries of the Home Assistant list that are kinds of trigger rather than
    // things in the house. They are offered plainly, and a block that is not a trigger says so
    // rather than quietly doing nothing.
    EP_TRIGGER_KINDS() {
        return [
            { id: 'time',     name: 'Time',     icon: '🕐', section: 'time',    node: { trigger: 'time', at: '07:00:00' } },
            { id: 'sun',      name: 'Sun',      icon: '☼',  section: 'time',    node: { trigger: 'sun', event: 'sunset' } },
            { id: 'sentence', name: 'Sentence', icon: '🗣', section: 'generic', node: { trigger: 'conversation', command: 'good night' } },
            { id: 'template', name: 'Template', icon: '{}', section: 'generic', node: { trigger: 'template', value_template: '{{ true }}' } },
            { id: 'webhook',  name: 'Webhook',  icon: '🪝', section: 'generic', node: { trigger: 'webhook', webhook_id: 'libi_hook' } },
            { id: 'zone',     name: 'Zone',     icon: '📍', section: 'generic', node: { trigger: 'zone', entity_id: 'person.me', zone: 'zone.home', event: 'enter' } },
            { id: 'event',    name: 'Event',    icon: '👁', section: 'generic', node: { trigger: 'event', event_type: 'my_event' } },
        ];
    }

    _epTriggerRowHtml(kind) {
        const q = String(this._epQuery || '').trim().toLowerCase();
        if (q && !kind.name.toLowerCase().includes(q) && !kind.id.includes(q)) return '';
        return `<div class="ep-item ep-kind" data-k="${kind.id}" style="padding-left:16px;">
            <span class="ico">${kind.icon}</span>
            <span class="txt"><span class="nm">${this._esc(kind.name)}</span><span class="eid">a kind of trigger, not an entity</span></span>
        </div>`;
    }

    _applyTriggerKind(kindId) {
        const kind = this.EP_TRIGGER_KINDS().find(k => k.id === kindId);
        const p = this._ep;
        if (!kind || !p) return;
        const el = this.core.findEl(p.netId, p.rungId, p.elId);
        if (!el) return;
        if (!el.isTrigger) {
            alert(`${kind.name} is a kind of trigger. Mark this block as the trigger of the rung first, or pick an entity instead.`);
            return;
        }
        el.raw = JSON.parse(JSON.stringify(kind.node));
        el.eventKind = kind.node.trigger;
        el.type = 'contact_p';
        el.label = kind.id === 'sun' ? 'sun.sun' : `${kind.node.trigger}.${kind.id}`;
        delete el.service;
        delete el.targetSpec;
        this.core.pushHistory();
        this._ep = null;
        this._modal = null;
        this._render();
    }

    _epByTypeHtml(current) {
        const all = this._epAll();
        const I = this.EP_ICONS();
        const N = this.EP_TYPE_NAMES();
        const buckets = {};
        all.forEach(e => { const k = this._epTypeOf(e); (buckets[k] = buckets[k] || []).push(e); });
        const keys = Object.keys(buckets).sort((a, b) =>
            String(N[a] || a).localeCompare(String(N[b] || b)));
        if (!keys.length) return `<div class="ep-empty">Nothing matches that.</div>`;
        return keys.map(k => this._epGroupHtml(`type:${k}`, I[k] || '◈',
            N[k] || k.replace(/_/g, ' '), buckets[k], current)).join('');
    }

    _epDialogHtml() {
        const current = (this._ep && this._ep.current) || '';
        // [CHANGED v3.96.0] For an IN pin: a variable - the helpers first, then by target or by type - of what holds a value.
        const pin = !!(this._ep && (this._ep.kind || this._ep.domains));
        const body = this._epTab === 'type' ? this._epByTypeHtml(current)
            : (this._epTab === 'helpers' && pin) ? this._epByHelperHtml(current) : this._epByTargetHtml(current);
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal ep-modal">
            <h2 class="modal-title">${pin ? 'Choose a variable' : 'Choose an entity'}</h2>
            ${pin ? `<p class="ep-cur ep-kind">${this._ep.out ? 'Where the result goes: what can take it - a helper, or a device that takes a value.' : 'What holds a value - a helper, a sensor, the setting of a device - never on or off.'}</p>` : ''}
            ${current ? `<p class="ep-cur">replacing ${this._esc(current)}</p>` : ''}
            <div class="ep-top"><input type="text" id="epSearch" placeholder="Search" value="${this._esc(this._epQuery)}" dir="auto" /></div>
            <div class="ep-tabs">
                ${pin ? `<button class="ep-tab${this._epTab === 'helpers' ? ' on' : ''}" id="epTabHelpers">Helpers</button>` : ''}
                <button class="ep-tab${this._epTab === 'target' ? ' on' : ''}" id="epTabTarget">By target</button>
                <button class="ep-tab${this._epTab === 'type' ? ' on' : ''}" id="epTabType">By type</button>
            </div>
            <div class="ep-body">${body}</div>
            <div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Cancel</button></div>
        </div></div>`;
    }

    _areaOfForPicker(entityId) {
        const h = this._hass || {};
        const reg = (h.entities || {})[entityId] || null;
        if (reg && reg.area_id) return reg.area_id;
        const dev = reg && reg.device_id && h.devices ? h.devices[reg.device_id] : null;
        return (dev && dev.area_id) || '';
    }

    // Opened from the block, from the right click menu, or from the inspector.
    _openEntityPicker(netId, rungId, elId, prop, opts) {
        const el = this.core.findEl(netId, rungId, elId);
        if (!el) return;
        const field = prop || (String(el.type || '').startsWith('cmp') ? 'sourceA'
                    : (el.type === 'move' ? 'target' : 'label'));
        // [CHANGED v3.96.0] For an IN pin only what holds a value of its kind (_pinFilter), the helpers first.
        const filter = opts || this._pinFilter(el, field, this.core.netLevel(this.core.nets.find(n => n.id === netId) || {}));
        this._ep = { netId, rungId, elId, prop: field, kind: filter.kind || '', domains: filter.domains || null, out: !!filter.out,
                     current: String(pinGet(el, field) || '').replace(/\s*\+\d+$/, '').trim() };
        this._epQuery = '';
        this._epOpen = {};
        if (this._ep.kind || this._ep.domains) {
            this._epTab = 'helpers';
            HELPER_KINDS.forEach(([domain]) => { this._epOpen[`helper:${domain}`] = true; });
        } else if (this._epTab === 'helpers') {
            this._epTab = 'target';
        }
        this._modal = 'entity_picker';
        this._render();
    }

    _applyPickedEntity(entityId) {
        const p = this._ep;
        if (!p) return;
        const el = this.core.findEl(p.netId, p.rungId, p.elId);
        if (el) {
            // [CHANGED v3.87.0] A message's target is an action: a phone chosen by its notify entity sends with the
            // phone's action, as in the Inspector (_notifyTargetField). A message has no target spec.
            const message = p.prop === 'target' && this._sendsMessage(el);
            const phone = message ? this.core.phoneOf(entityId) : null;
            pinSet(el, p.prop, phone ? phone.service : entityId);  // [CHANGED v3.96.0] a pin of a list too
            if (p.prop === 'source') delete el.literal;  // [ADDED v3.96.2] a variable chosen: no more the words of one
            if (!message && (p.prop === 'label' || p.prop === 'target')) {
                el.targetSpec = { entity_id: [entityId] };
                el.targetKind = 'entity';
                el.targetLabel = entityId;
            }
            this.core.pushHistory();
            this._projectDirty = true;
        }
        this._ep = null;
        this._modal = null;
        this._render();
    }

    // [ADDED v3.31.0] The device an entity sits on, and every entity that device offers. A name on
    // its own is never enough to know which physical thing a block drives, so the inspector shows
    // the device for every block and lets the entity be picked out of that device.
    _deviceOfEntity(entityId) {
        const reg = (this._hass && this._hass.entities && this._hass.entities[entityId]) || null;
        return (reg && reg.device_id) || '';
    }

    _entitiesOfDevice(deviceId) {
        const reg = (this._hass && this._hass.entities) || {};
        return Object.keys(reg).filter(e => reg[e] && reg[e].device_id === deviceId).sort();
    }

    // Shown above the entity on every coil, contact and wait: which device this is, and a list of
    // that device's own entities to choose between.
    _deviceContextFields(el, entityId) {
        const out = [];
        const deviceId = this._deviceOfEntity(entityId);

        out.push(this._picker('device', deviceId, v => {
            // Picking a different device moves the block to that device's first sensible entity.
            const list = this._entitiesOfDevice(v);
            const domain = String(entityId || '').split('.')[0];
            const next = list.find(e => e.split('.')[0] === domain) || list[0] || '';
            if (next) {
                el.label = next;
                el.targetSpec = { entity_id: [next] };
                el.targetKind = 'entity';
                el.targetLabel = next;
                this.core.pushHistory();
            }
            this._render();
        }, { label: 'Device', id: 'device' }));

        const siblings = this._entitiesOfDevice(deviceId);
        if (deviceId && siblings.length > 1) {
            const wrap = document.createElement('div');
            wrap.className = 'fgrp';
            wrap.innerHTML = `<label id="lbl_sibling">Entity of this device</label>
                <select id="inp_sibling">${siblings.map(e => {
                    const nm = this.core.friendlyName(e, this._hass) || e.split('.').slice(1).join('.');
                    return `<option value="${this._esc(e)}" ${e === entityId ? 'selected' : ''}>${this._esc(nm)} — ${this._esc(e)}</option>`;
                }).join('')}</select>`;
            wrap.querySelector('#inp_sibling').addEventListener('change', (e) => {
                el.label = e.target.value;
                el.targetSpec = { entity_id: [e.target.value] };
                el.targetKind = 'entity';
                el.targetLabel = e.target.value;
                this.core.pushHistory();
                this._render();
            });
            out.push(wrap);
        } else if (!deviceId) {
            const note = document.createElement('div');
            note.className = 'fgrp';
            note.innerHTML = `<div style="font-size:12px; color:var(--secondary-text-color, #9e9e9e); margin-top:-8px;">This entity does not belong to a device.</div>`;
            out.push(note);
        }
        return out;
    }

    // [ADDED v3.26.0] What Home Assistant calls this device trigger or action. The wording lives in
    // the translations of the integration behind the device, which is why a Zigbee button reads
    // "First button" pressed rather than remote_button_short_press.
    _deviceAutomationLabel(item) {
        const dom = item.domain || '';
        const L = (this._hass && this._hass.localize) ? this._hass.localize.bind(this._hass) : null;
        const kind = this._dnKind === 'action' ? 'action' : 'trigger';
        let subtype = item.subtype || '';
        if (L && subtype) {
            subtype = L(`component.${dom}.device_automation.${kind}_subtype.${item.subtype}`) || item.subtype;
        }
        let text = '';
        if (L) {
            text = L(`component.${dom}.device_automation.${kind}_type.${item.type}`,
                     { entity_name: '', subtype }) || '';
        }
        if (!text) {
            text = [item.type, item.subtype].filter(Boolean).join(' ').replace(/_/g, ' ');
        }
        return String(text).replace(/\s+/g, ' ').trim();
    }

    // The list is asked for once per device and kept, so redrawing the inspector costs nothing.
    _ensureDeviceAutomations(deviceId, kind) {
        this._devAuto = this._devAuto || {};
        const key = `${kind}:${deviceId}`;
        if (!deviceId || this._devAuto[key] !== undefined) return;
        this._devAuto[key] = null;   // asked for, still on its way
        if (!this._hass || !this._hass.connection) { this._devAuto[key] = []; return; }
        this._hass.connection.sendMessagePromise({
            type: `device_automation/${kind}/list`, device_id: deviceId,
        }).then(list => {
            this._devAuto[key] = Array.isArray(list) ? list : [];
            this._render();
        }).catch(() => { this._devAuto[key] = []; this._render(); });
    }

    // Two entries of the same device can look alike, so the value of an option is the whole node.
    _devSame(a, b) {
        const keys = ['domain', 'type', 'subtype', 'entity_id', 'discovery_id'];
        return keys.every(k => String((a || {})[k] || '') === String((b || {})[k] || ''));
    }

    _deviceFields(el) {
        const out = [];
        const kind = el.deviceNode === 'action' ? 'action' : 'trigger';
        this._dnKind = kind;
        const raw = (el.raw && typeof el.raw === 'object') ? el.raw : {};
        const deviceId = String(el.deviceId || raw.device_id || '');

        out.push(this._picker('device', deviceId, v => {
            // A different device means the old trigger no longer applies, so only the device is kept
            // and the list below is asked for again.
            el.deviceId = v || '';
            el.raw = Object.assign({}, raw, { device_id: v || '' });
            delete el.raw.type; delete el.raw.subtype; delete el.raw.domain;
            el.label = this._devLabelFor(el, null);
            this.core.pushHistory();
            this._render();
        }, { label: 'Device', id: 'device' }));

        this._ensureDeviceAutomations(deviceId, kind);
        const key = `${kind}:${deviceId}`;
        const list = (this._devAuto || {})[key];

        const wrap = document.createElement('div');
        wrap.className = 'fgrp';
        const title = kind === 'action' ? 'Action' : 'Trigger';
        if (!deviceId) {
            wrap.innerHTML = `<label>${title}</label><div style="font-size:12px; color:var(--secondary-text-color, #757575);">Pick a device first.</div>`;
            out.push(wrap);
            return out;
        }
        if (list === null || list === undefined) {
            wrap.innerHTML = `<label>${title}</label><div style="font-size:12px; color:var(--secondary-text-color, #757575);">Asking Home Assistant what this device offers.</div>`;
            out.push(wrap);
            return out;
        }
        if (!list.length) {
            wrap.innerHTML = `<label>${title}</label><div style="font-size:12px; color:var(--secondary-text-color, #757575);">This device offers no ${kind}s.</div>`;
            out.push(wrap);
            return out;
        }

        const current = list.findIndex(item => this._devSame(item, raw));
        const options = list.map((item, i) =>
            `<option value="${i}" ${i === current ? 'selected' : ''}>${this._esc(this._deviceAutomationLabel(item))}</option>`).join('');
        wrap.innerHTML = `<label id="lbl_devauto">${title}</label>
            <select id="inp_devauto">${current < 0 ? '<option value="-1" selected>— not in this list —</option>' : ''}${options}</select>`;
        wrap.querySelector('#inp_devauto').addEventListener('change', (e) => {
            const item = list[Number(e.target.value)];
            if (!item) return;
            // Keep whatever the node carried that the list does not speak for, the trigger id and
            // the for and the continue_on_error, and lay the chosen one over it.
            const keep = {};
            ['id', 'for', 'continue_on_error', 'enabled', 'alias', 'variables'].forEach(k => {
                if (raw[k] !== undefined) keep[k] = raw[k];
            });
            el.raw = Object.assign({ trigger: 'device' }, item, { device_id: deviceId }, keep);
            if (kind === 'action') { delete el.raw.trigger; el.raw.device_id = deviceId; }
            el.deviceId = deviceId;
            el.label = this._devLabelFor(el, item);
            // [FIXED v3.31.0] Choosing from the list used to leave the block looking exactly as it
            // was. The symbol follows the kind of action, and the second line follows the node, so
            // both are set here rather than left to a redraw that had nothing new to read.
            el.service = '';
            if (kind === 'action' && String(el.type || '').startsWith('coil')) {
                const type = String(item.type || '');
                el.type = type === 'toggle' ? 'coil_t'
                        : type === 'turn_off' ? 'coil_r'
                        : type === 'press' ? 'coil'
                        : 'coil_s';
            }
            this.core.pushHistory();
            this._render();
        });
        out.push(wrap);

        // What the node really says, under the two fields, the same as for an entity.
        const note = document.createElement('div');
        note.className = 'fgrp';
        const bits = [raw.domain, raw.type, raw.subtype].filter(Boolean).join(' · ');
        note.innerHTML = bits
            ? `<div style="font-size:12px; color:var(--secondary-text-color, #616161); margin-top:-10px; font-family:monospace; word-break:break-all;">${this._esc(bits)}</div>`
            : '';
        out.push(note);
        return out;
    }

    // The two lines drawn on the block: the device on top, what it does underneath.
    _devLabelFor(el, item) {
        return this._devLabelForImpl(el, item);
    }

    _devLabelForImpl(el, item) {
        const raw = (el.raw && typeof el.raw === 'object') ? el.raw : {};
        const dev = this.core.deviceName(String(el.deviceId || raw.device_id || ''), this._hass) || 'device';
        const slug = String(dev).toLowerCase().trim().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'device';
        const what = (item && (item.subtype || item.type)) || raw.subtype || raw.type || '';
        return what ? `${slug}.${what}` : slug;
    }

    // [ADDED v3.28.0] Right clicking the name of a block offers to rename what it points at. The
    // name lives in the entity registry of Home Assistant, so renaming here is the same rename as
    // renaming it anywhere else, and every card and every automation follows.
    _ctxMenuHtml() {
        if (!this._ctx) return '';
        const eid = this._ctx.entityId;
        const name = this.core.friendlyName(eid, this._hass) || '';
        return `<div class="ctx-menu" id="ctxMenu" style="left:${this._ctx.x}px; top:${this._ctx.y}px;">
            <div class="ctx-head">${this._esc(eid)}</div>
            <button class="ctx-item" id="ctxChange">◈&nbsp; Change the entity</button>
            <button class="ctx-item" id="ctxRename">✎&nbsp; Rename${name ? ` “${this._esc(name)}”` : ''}</button>
            <button class="ctx-item" id="ctxMoreInfo">☰&nbsp; Open in Home Assistant</button>
            <button class="ctx-item" id="ctxCopy">⧉&nbsp; Copy the entity id</button>
        </div>`;
    }

    // [CHANGED v3.86.0] Two ways to rename - the user's request (2026-11-04): in Home Assistant, when its entity registry
    // has the entity, or in LIBI only - Home Assistant is not changed, and LIBI shows the name wherever it shows the entity.
    // An entity Home Assistant cannot rename (no unique ID) has the second one only. From a pin, LIBI only comes first:
    // a pin shows the entity id, or its name in LIBI.
    _renameCanHa() {
        const h = this._hass;
        return !!(h && h.entities && h.entities[this._renameFor]);
    }

    _renameInHaFirst() {
        return this._renameCanHa() && this._renameFrom !== 'pin';
    }

    _renameDialogHtml() {
        const eid = this._renameFor;
        const canHa = this._renameCanHa();
        const haFirst = this._renameInHaFirst();
        const local = this.core.localName(eid);
        const note = canHa
            ? `<b>Rename in Home Assistant</b> changes the name Home Assistant shows for this entity everywhere; the entity id does not change, so nothing that points at it breaks. <b>In LIBI only</b> leaves Home Assistant as it is and shows your name wherever LIBI shows this entity${this._renameFrom === 'pin' ? ' - a pin shows the entity id, or the name it has in LIBI' : ''}.`
            : 'Home Assistant cannot rename this entity: it has no unique ID (it was written in YAML, for example). The name is kept in LIBI only and shown wherever LIBI shows this entity; Home Assistant keeps its own.';
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:460px;">
            <h2 class="modal-title">Rename</h2>
            <p style="font-size:12px; color:var(--secondary-text-color, #757575); margin:0 0 10px 0; font-family:monospace; word-break:break-all;">${this._esc(eid)}</p>
            <div class="fgrp"><label>Name</label>
                <input type="text" id="renameInput" value="${this._esc(this._renameTo)}" dir="auto" maxlength="100" placeholder="New name" /></div>
            <p class="rename-note" style="font-size:12px; color:var(--secondary-text-color, #757575); margin:0;">${note}</p>
            ${local ? `<p class="rename-local" style="font-size:12px; margin:10px 0 0 0;">In LIBI it is called <b dir="auto">${this._esc(local)}</b>. <button class="ha-text-btn" id="renameLocalClear">Remove the LIBI name</button></p>` : ''}
            <div class="modal-actions" style="flex-wrap:wrap;">
                <button class="btn btn-ghost" id="closeModalBtn">Cancel</button>
                <button class="btn${haFirst ? ' btn-ghost' : ''}" id="renameLocal">In LIBI only</button>
                ${canHa ? `<button class="btn${haFirst ? '' : ' btn-ghost'}" id="renameOk">Rename in Home Assistant</button>` : ''}
            </div>
        </div></div>`;
    }

    async _doRename() {
        const eid = this._renameFor;
        const name = String(this._renameTo || '').trim();
        if (!eid) return;
        try {
            await this._hass.connection.sendMessagePromise({
                type: 'config/entity_registry/update', entity_id: eid, name: name || null,
            });
            this._modal = null;
            this._renameFor = '';
            // [FIXED v3.28.1] The registry took the name, but the state object the panel holds is the
            // one Home Assistant handed over before the change. Drawing now would show the old name
            // until something else forced a redraw, which is why it needed a page refresh. The new
            // name is shown straight away and the drawing is repeated when the real one arrives.
            this.core.nameOverrides = this.core.nameOverrides || {};
            this.core.nameOverrides[eid] = name;
            // [ADDED v3.86.0] Renamed in Home Assistant, the name given in LIBI goes: it would hide the new one.
            if (this.core.localName(eid)) await this._setLocalName(eid, '');
            this._render();
            this._settleRename(eid, name);
        } catch (err) {
            // [CHANGED v3.86.0] What Home Assistant cannot rename is named in LIBI only - the user's rule (2026-11-04).
            const why = err && err.message ? err.message : String(err);
            if (name && await this._setLocalName(eid, name)) {
                this._modal = null;
                this._renameFor = '';
                this._render();
                alert(`Home Assistant could not rename it (${why}), so the name is kept in LIBI only: LIBI shows it wherever it shows this entity, and Home Assistant keeps its own.`);
                return;
            }
            alert('Could not rename it: ' + why);
        }
    }

    // [ADDED v3.86.0] The names given in LIBI only, from config/libi/local_names.json. Without them LIBI shows Home
    // Assistant's names, as before.
    async _loadLocalNames() {
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'libi/local_names' });
            const names = res && res.names;
            this.core.localNames = names && typeof names === 'object' && !Array.isArray(names) ? names : {};
        } catch (err) {
            console.warn('LIBI could not read the names given in LIBI', err);
            this.core.localNames = {};
        }
    }

    // [ADDED v3.86.0] Gives an entity a name in LIBI only, or takes it away (''). True when LIBI kept it.
    // [CHANGED v3.87.0] A phone's name is kept under its action (core.nameKey), whichever of its two ids was renamed, and
    // one kept under its notify entity goes: the phone has one name.
    async _setLocalName(entityId, name) {
        const key = this.core.nameKey(entityId);
        const phone = this.core.phoneOf(entityId);
        const other = phone && phone.entity_id !== key
            && Object.prototype.hasOwnProperty.call(this.core.localNames || {}, phone.entity_id) ? phone.entity_id : '';
        try {
            let res = await this._hass.connection.sendMessagePromise({ type: 'libi/local_name_set', entity_id: key, name });
            if (other) res = await this._hass.connection.sendMessagePromise({ type: 'libi/local_name_set', entity_id: other, name: '' });
            const names = res && res.names;
            this.core.localNames = names && typeof names === 'object' && !Array.isArray(names) ? names : {};
            // [ADDED v3.92.0] A name given or taken away is in the Global tab at once, with who uses it.
            if (this._global.loaded) await this._loadGlobal();
            return true;
        } catch (err) {
            alert('Could not keep the name in LIBI: ' + (this._staleBackend(err) || (err && err.message ? err.message : err)));
            return false;
        }
    }

    // [ADDED v3.87.0] The phones the Companion app registered and the action that sends to each (libi/phones), for the
    // MOVE NOTIFY / TTS block and for the phones' names. Without them - a Home Assistant still running an older LIBI, an
    // error - the block offers Home Assistant's notify actions by their ids, as they are.
    async _loadPhones() {
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'libi/phones' });
            const phones = res && Array.isArray(res.phones) ? res.phones : [];
            this.core.phones = phones.filter(p => p && typeof p.entity_id === 'string' && typeof p.service === 'string');
        } catch (err) {
            console.warn('LIBI could not read the phones', err);
            this.core.phones = [];
        }
    }

    // [ADDED v3.88.0] LIBI Global: the recipients of messages, each a script of Home Assistant's that sends to the phones
    // ticked for it (libi/global), with the phones. Not read - an error, a Home Assistant still running an older LIBI -
    // and a MOVE NOTIFY / TTS block lists no recipient and says nothing of one it sends to.
    async _loadGlobal() {
        try {
            this._applyGlobal(await this._hass.connection.sendMessagePromise({ type: 'libi/global' }));
        } catch (err) {
            console.warn('LIBI could not read LIBI Global', err);
            this.core.recipients = [];
            Object.assign(this._global, { loaded: false, ok: false,
                errors: [this._staleBackend(err) || (err && err.message ? err.message : String(err))] });
        }
    }

    // [ADDED v3.88.0] What libi/global (and libi/global_done) answered. A file that cannot be read lists nothing: ok false,
    // and why.
    _applyGlobal(res) {
        const ok = !!(res && res.ok);
        const list = res && Array.isArray(res.recipients) ? res.recipients : [];
        this.core.recipients = list.filter(r => r && typeof r.key === 'string' && typeof r.action === 'string'
            && typeof r.name === 'string' && Array.isArray(r.phones));
        if (res && Array.isArray(res.phones)) {
            this.core.phones = res.phones.filter(p => p && typeof p.entity_id === 'string' && typeof p.service === 'string');
        }
        Object.assign(this._global, { loaded: ok, ok,
            errors: !ok && res && Array.isArray(res.errors) ? res.errors.map(String) : [] });
        // [ADDED v3.92.0] Only libi/global says who uses the names; the answers of a save keep what it said.
        const users = res && res.name_users;
        if (users && typeof users === 'object' && !Array.isArray(users)) this._global.nameUsers = users;
    }

    // [ADDED v3.88.0] A recipient as it is being changed: its draft, else as Home Assistant holds it.
    _globalDraft(key) {
        const d = this._global.drafts[key];
        if (d) return d;
        const r = (this.core.recipients || []).find(x => x.key === key);
        return r ? { name: r.name, phones: [...r.phones] } : { name: '', phones: [] };
    }

    // [ADDED v3.88.0] The Global tab, read again as it opens: another page, or Home Assistant's script editor, may have
    // changed it since. [CHANGED v3.88.1] key: straight to that global variable's editor (Open Global in Send to).
    async _openGlobal(key = '') {
        this._varsTab = 'global';
        this._varsOpen = true;
        if (key) Object.assign(this._global, { editing: key, said: {} });
        this._saveVars();
        this._render();
        await this._loadGlobal();
        this._render();
    }

    // [ADDED v3.88.0] Whether a recipient can be saved now: a name, a phone, and something to save - a change, a new one,
    // or one changed outside LIBI, written again.
    _globalCanSave(key) {
        if (this._global.busy || !this._global.ok) return false;
        const d = this._globalDraft(key);
        const r = (this.core.recipients || []).find(x => x.key === key);
        return !!d.name.trim() && d.phones.length > 0 && (!r || r.edited || this._globalDirty(key));
    }

    // [ADDED v3.88.0] Whether a recipient has a change not saved yet.
    _globalDirty(key) {
        const d = this._global.drafts[key];
        if (!d) return false;
        const r = (this.core.recipients || []).find(x => x.key === key);
        if (!r) return true;
        return d.name.trim() !== r.name || [...d.phones].sort().join('|') !== [...r.phones].sort().join('|');
    }

    // [ADDED v3.88.0] A change to LIBI Global, made as SAVE & COMPILE makes one: libi/global_plan builds and checks the
    // recipient's script and writes nothing; Home Assistant's config API saves it (POST) or deletes it (DELETE), as its own
    // script editor does; libi/global_done reads scripts.yaml back and waits for the reload. The page gets LIBI Global as
    // it is then. Returns { ok, text, key }: saved and reloaded, or why not.
    async _globalRun(msg) {
        const ws = (m) => this._hass.connection.sendMessagePromise(m);
        const said = (err) => this._staleBackend(err) || (err && err.message ? err.message : String(err));
        let plan;
        try {
            plan = (await ws({ type: 'libi/global_plan', ...msg })) || {};
        } catch (err) {
            return { ok: false, text: 'Not saved: ' + said(err) };
        }
        if (!plan.ok) return { ok: false, text: (plan.errors || []).join(' ') || 'Not saved.' };
        if (plan.unchanged) return { ok: true, text: 'Nothing changed, so nothing was sent.', key: plan.key };
        const op = plan.op || {};
        const { failure } = await this._configApiSend([{ ...op, domain: 'script' }]);
        let done;
        try {
            done = (await ws({ type: 'libi/global_done', key: op.key, op: op.op, label: op.label || '', failure,
                stamp: plan.stamp || '' })) || {};
        } catch (err) {
            return { ok: false, text: 'Sent to Home Assistant, but LIBI could not read it back: ' + said(err), key: op.key };
        }
        this._applyGlobal(done);
        return { ok: done.status === 'ok' && !!done.saved, text: done.message || 'Not saved.', key: op.key };
    }

    // [CHANGED v3.88.1] Saved, the editor closes and the table says so - the user, 2026-11-05: "I expect the window to
    // disappear" and the table to show. Not saved, it stays open and says why.
    async _globalSave(key) {
        const g = this._global;
        if (g.busy) return;
        const known = (this.core.recipients || []).some(x => x.key === key);
        const d = this._globalDraft(key);
        g.busy = key;
        g.said = { [key]: { ok: true, text: 'Saving…' } };
        this._render();
        const res = await this._globalRun({ key: known ? key : '', name: d.name, phones: d.phones, remove: false });
        g.busy = '';
        if (res.ok) {
            delete g.drafts[key];
            g.editing = '';
            g.said = { '+table': { ok: true, text: res.text } };
            // [ADDED v3.89.0] The user (2026-11-05): after the save, ask to replace the phone with it wherever an
            // automation still sends straight to that phone.
            if (this._globalMoveItems(res.key).some(i => i.can)) {
                this._openGlobalMove(res.key);
                return;
            }
        } else {
            g.said = { [key]: { ok: false, text: res.text } };
        }
        this._render();
    }

    // [ADDED v3.89.0] The name of a device a global variable sends to: its name in LIBI, else in Home Assistant, else the
    // phone's own; the action when it is no phone of the list.
    _globalDeviceName(service) {
        const p = (this.core.phones || []).find(x => !x.shared && x.service === service);
        return this.core.localName(service) || (p ? (this.core.haName(p.entity_id, this._hass) || p.name) : '') || service;
    }

    // [ADDED v3.92.0] The entities named in LIBI only (core.localNames), for the Global tab: each with its name in LIBI,
    // its type, Home Assistant's name (a phone's, for a phone's action), whether Home Assistant still has it, and who uses
    // it (libi/global's name_users; null until read). By name.
    _globalNamed() {
        const names = this.core.localNames || {};
        const states = (this._hass && this._hass.states) || {};
        const users = this._global.nameUsers;
        return Object.keys(names).filter(id => names[id]).map(id => {
            const phone = this.core.phoneOf(id);
            const listed = users && Object.prototype.hasOwnProperty.call(users, id) && Array.isArray(users[id]) ? users[id] : null;
            return { id, name: String(names[id]), type: varTypeOf(id, this._hass),
                ha: this.core.haName(phone ? phone.entity_id : id, this._hass) || (phone ? phone.name : ''),
                gone: !phone && !states[id], users: listed };
        }).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    }

    // [ADDED v3.92.0] A row of "Named in LIBI": the Rename dialog of that entity, as from its label.
    _globalTagRename(entityId) {
        if (!entityId) return;
        this._renameFor = entityId;
        this._renameFrom = 'label';
        this._renameTo = this.core.localName(entityId) || '';
        this._modal = 'rename_entity';
        this._render();
    }

    // [ADDED v3.92.0] 🗑 of "Named in LIBI": the name in LIBI goes, once confirmed. Home Assistant is not changed.
    async _globalTagForget(entityId) {
        const name = this.core.localName(entityId);
        if (!entityId || !name) return;
        const phone = this.core.phoneOf(entityId);
        const ha = this.core.haName(phone ? phone.entity_id : entityId, this._hass) || (phone ? phone.name : '');
        if (!confirm(`Take away the name "${name}" that LIBI gives ${entityId}?\n\nEvery project shows ${ha ? `Home Assistant's name, "${ha}",` : 'its id'} for it again. Nothing changes in Home Assistant.`)) return;
        if (await this._setLocalName(entityId, '')) this._render();
    }

    // [ADDED v3.89.0] Every element of a NET, those in parallel branches and in a repeat too.
    _eachElement(net, fn) {
        const walk = (els) => (els || []).forEach(el => {
            fn(el);
            if (el.type === 'parallel') (el.branches || []).forEach(walk);
            if (el.type === 'repeat') walk(el.sequence);
        });
        ((net && net.rungs) || []).forEach(r => walk(r.elements));
    }

    // [ADDED v3.89.0] Where a global variable can take over from its phone - the user's request (2026-11-05): replace the
    // phone with it in every automation that still sends straight to it, once they confirm. Each item: a NET on this page
    // (changed on the page, then SAVE & COMPILE), or an automation or script of Home Assistant's (libi/global_move_plan),
    // with how many steps change (moves) and stay (stays); can: it can be ticked, else why not. Only a global variable of
    // one phone takes over: an automation that sends to one of several phones would then send to all of them.
    _globalMoveItems(key) {
        const r = (this.core.recipients || []).find(x => x.key === key);
        if (!r) return [];
        const phone = !r.move_why && r.phones.length === 1 ? r.phones[0] : '';
        const slug = this._project ? this._project.slug : 'default';
        const dirty = this._hasUnsavedChanges();
        const items = [];
        const onPage = new Set();
        for (const net of (phone ? this.core.nets || [] : [])) {
            let moves = 0;
            this._eachElement(net, el => { if (this._sendsMessage(el) && el.target === phone) moves += 1; });
            if (!moves) continue;
            onPage.add(String(net.ha_id || net.id));
            const why = dirty ? 'this page has changes that are not saved - save them (SAVE & COMPILE) or undo them first' : '';
            items.push({ id: `net:${net.id}`, kind: 'page', net: net.id, name: `NET "${net.name}" on this page`, what: 'NET',
                moves, stays: 0, why, can: !why });
        }
        for (const d of r.direct || []) {
            // One of this project's is changed on its NET above. A script's key is its NET's name as a slug, which is
            // only the backend's to make: a script of this project is left to its NET.
            const mine = d.owner && d.owner.slug === slug;
            if (mine && (onPage.has(String(d.key)) || d.domain !== 'automation')) continue;
            const why = mine ? `a NET of this project draws it - pick ${r.name} in Send to of its MOVE block` : (d.why || '');
            items.push({ id: `${d.domain}:${d.key}`, kind: 'ha', domain: d.domain, key: d.key, name: d.name, what: d.domain,
                moves: d.moves || 0, stays: d.stays || 0, why, can: !why && (d.moves || 0) > 0 });
        }
        return items;
    }

    _openGlobalMove(key) {
        this._globalMove = { key, picked: this._globalMoveItems(key).filter(i => i.can).map(i => i.id), busy: false, said: null };
        this._modal = 'global_move';
        this._render();
    }

    _closeGlobalMove() {
        if (this._globalMove && this._globalMove.busy) return;
        this._globalMove = null;
        this._modal = null;
        this._render();
    }

    // [ADDED v3.89.0] The ones ticked, replaced: Home Assistant's first - libi/global_move_plan changes only the steps that
    // send to the phone and writes nothing, its config API saves each, libi/global_move_done reads them back and waits for
    // each reload - then the NETs on this page, their MOVE blocks sending to the global variable, saved with SAVE &
    // COMPILE. Done, the dialog closes and the table says what changed; otherwise it stays open and says why.
    async _globalMoveRun() {
        const m = this._globalMove;
        if (!m || m.busy) return;
        const r = (this.core.recipients || []).find(x => x.key === m.key);
        const items = this._globalMoveItems(m.key).filter(i => i.can && m.picked.includes(i.id));
        if (!r || !items.length) return;
        const page = items.filter(i => i.kind === 'page');
        const ha = items.filter(i => i.kind === 'ha');
        if (page.length && this._hasUnsavedChanges(true)) {
            m.said = { ok: false, text: 'This page has changes that are not saved: save them (SAVE & COMPILE) or undo them first. Nothing was replaced.' };
            this._render();
            return;
        }
        const phone = r.phones[0];
        m.busy = true;
        m.said = { ok: true, text: 'Replacing…' };
        this._render();
        const texts = [];
        let ok = true;
        if (ha.length) {
            const res = await this._globalMoveSend(m.key, ha);
            texts.push(res.text);
            ok = res.ok;
        }
        if (ok && page.length) {
            for (const i of page) {
                this._eachElement(this.core.nets.find(n => n.id === i.net), el => {
                    if (this._sendsMessage(el) && el.target === phone) el.target = r.action;
                });
            }
            this.core.pushHistory();
            const s = await this._saveProject();
            ok = !!s.complete && s.status === 'ok';
            texts.push(ok ? `This page is saved: ${page.map(i => i.name).join(', ')} send${page.length === 1 ? 's' : ''} through ${r.name} now.`
                : `${page.map(i => i.name).join(', ')} send${page.length === 1 ? 's' : ''} to ${r.name} on this page, but: ${this._saveResultText(s)}`);
            await this._loadGlobal();
        }
        m.busy = false;
        if (ok) {
            this._globalMove = null;
            this._modal = null;
            this._global.said = { '+table': { ok: true, text: texts.join(' ') } };
        } else {
            m.said = { ok: false, text: texts.join(' ') };
            m.picked = m.picked.filter(id => this._globalMoveItems(m.key).some(i => i.can && i.id === id));
        }
        this._render();
    }

    // [ADDED v3.89.0] The automations and scripts of Home Assistant's: plan, config API, done. Returns { ok, text }.
    async _globalMoveSend(key, items) {
        const ws = (msg) => this._hass.connection.sendMessagePromise(msg);
        const said = (err) => this._staleBackend(err) || (err && err.message ? err.message : String(err));
        const slug = this._project ? this._project.slug : 'default';
        let plan;
        try {
            plan = (await ws({ type: 'libi/global_move_plan', key, slug, entries: items.map(i => ({ domain: i.domain, key: i.key })) })) || {};
        } catch (err) {
            return { ok: false, text: 'Nothing was replaced: ' + said(err) };
        }
        if (!plan.ok) return { ok: false, text: (plan.errors || []).join(' ') || 'Nothing was replaced.' };
        const { done, failure } = await this._configApiSend(plan.ops || []);
        let res;
        try {
            res = (await ws({ type: 'libi/global_move_done', key, done, failure, stamp: plan.stamp || '' })) || {};
        } catch (err) {
            return { ok: false, text: 'Sent to Home Assistant, but LIBI could not read it back: ' + said(err) };
        }
        this._applyGlobal(res);
        return { ok: res.status === 'ok', text: res.message || 'Nothing was replaced.' };
    }

    // [ADDED v3.89.0] The question, asked after a save and from the table: the ones that send straight to the phone, each to
    // tick, and those that are not replaced, with why. Every name from the user's files is escaped.
    _globalMoveDialogHtml() {
        const m = this._globalMove;
        const r = m && (this.core.recipients || []).find(x => x.key === m.key);
        if (!r) return '';
        const esc = (v) => this._esc(v === undefined || v === null ? '' : v);
        const items = this._globalMoveItems(m.key);
        const can = items.filter(i => i.can);
        const stay = items.filter(i => !i.can);
        const picked = can.filter(i => m.picked.includes(i.id)).length;
        const phone = r.phones.length === 1 ? this._globalDeviceName(r.phones[0]) : r.phones.map(s => this._globalDeviceName(s)).join(', ');
        const steps = (n) => `${n} step${n === 1 ? '' : 's'}`;
        const row = (i) => `<label class="gm-item">
                <input type="checkbox" class="gm-tick" data-id="${esc(i.id)}" ${m.picked.includes(i.id) ? 'checked' : ''} ${m.busy ? 'disabled' : ''} />
                <span class="nm" dir="auto">${esc(i.name)}</span>
                <span class="what">${esc(i.what)} · ${steps(i.moves)}${i.stays ? ` · ${steps(i.stays)} stay as they are` : ''}</span></label>`;
        const off = (i) => `<div class="gm-item off"><span class="nm" dir="auto">${esc(i.name)}</span><span class="why" dir="auto">${esc(i.why || 'nothing in it can be replaced')}</span></div>`;
        const intro = r.move_why
            ? `Nothing can be sent through ${esc(r.name)}: ${esc(r.move_why)}.`
            : can.length
                ? `These still send straight to ${esc(phone)}, not through ${esc(r.name)}. Replace ${esc(phone)} with ${esc(r.name)} in the ones ticked? Only that changes in them, and Home Assistant saves each one. From then on, a phone replaced in ${esc(r.name)} reaches them too.`
                : `Nothing sends straight to ${esc(phone)} that can be replaced now.`;
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal gm-modal">
            <h2 class="modal-title" dir="auto">Send through ${esc(r.name)}?</h2>
            <p class="gm-text" dir="auto">${intro}</p>
            ${can.length || stay.length ? `<div class="gm-list">${can.map(row).join('')}
                ${stay.length ? `<div class="gm-sec">Not replaced</div>${stay.map(off).join('')}` : ''}</div>` : ''}
            ${m.said ? `<div class="gm-said ${m.said.ok ? 'ok' : 'err'}" dir="auto">${esc(m.said.text)}</div>` : ''}
            <div class="modal-actions">
                <button class="btn btn-ghost" id="gmCancel" ${m.busy ? 'disabled' : ''}>Not now</button>
                ${can.length ? `<button class="btn btn-primary" id="gmGo" ${picked && !m.busy ? '' : 'disabled'}>Replace in ${picked}</button>` : ''}
            </div>
        </div></div>`;
    }

    async _globalDelete(key) {
        const g = this._global;
        const r = (this.core.recipients || []).find(x => x.key === key);
        if (!r || g.busy) return;
        // [CHANGED v3.88.1] What it says goes where the user is: the editor of it, or the table.
        const where = g.editing === key ? key : '+table';
        // The backend checks Home Assistant's files and every project as saved; the NETs on this page may hold more.
        const whole = new RegExp(r.action.replace(/\./g, '\\.') + '(?![a-z0-9_])');
        const here = (this.core.nets || []).filter(n => whole.test(JSON.stringify(n))).map(n => `NET "${n.name}"`);
        if (here.length) {
            g.said = { [where]: { ok: false, text: `${r.name} is not deleted: ${here.join(', ')} on this page sends to it. Send it to another recipient or a phone first.` } };
            this._render();
            return;
        }
        if (!window.confirm(`Delete the global variable ${r.name}? Its script, ${r.action}, is deleted from Home Assistant.`)) return;
        g.busy = key;
        g.said = { [where]: { ok: true, text: 'Deleting…' } };
        this._render();
        const res = await this._globalRun({ key, remove: true });
        g.busy = '';
        const gone = !(this.core.recipients || []).some(x => x.key === key);
        if (gone) {
            delete g.drafts[key];
            if (g.editing === key) g.editing = '';
        }
        g.said = { [gone ? '+table' : where]: { ok: res.ok, text: res.text } };
        this._render();
    }

    // [ADDED v3.88.0] The Global tab of the bar. [CHANGED v3.88.1] The user's request (2026-11-05): a table of the global
    // variables, as the Variables tab is one, and the editor of one of them only while it is being made or changed - a
    // save closes it. Every value from the user's files and Home Assistant is escaped.
    _globalViewHtml() {
        const g = this._global;
        const list = this.core.recipients || [];
        const r = list.find(x => x.key === g.editing) || null;
        if (r || (g.editing === '+new' && g.drafts['+new'])) return this._globalEditorHtml(g.editing, r);
        return this._globalTableHtml();
    }

    // [ADDED v3.88.1] Each global variable on a row: its name, its type, the devices it sends to by name and their ids,
    // and how many automations and scripts send to it. A row opens it; 🗑 deletes it.
    _globalTableHtml() {
        const g = this._global;
        const esc = (v) => this._esc(v === undefined || v === null ? '' : v);
        const deviceName = (service) => this._globalDeviceName(service);
        // [ADDED v3.89.0] A line for each one that automations still pass by, sending straight to its phone.
        const moves = (this.core.recipients || []).map(r => {
            const n = this._globalMoveItems(r.key).filter(i => i.can).length;
            return n ? `<div class="glob-moves"><span dir="auto">${n} ${n === 1 ? 'automation or script still sends' : 'automations and scripts still send'} straight to ${esc(deviceName(r.phones[0]))}, not through <b>${esc(r.name)}</b>.</span>
                <button class="btn glob-move-open" data-key="${esc(r.key)}" ${g.busy || !g.ok ? 'disabled' : ''}>Replace…</button></div>` : '';
        }).join('');
        const rows = (this.core.recipients || []).map(r => {
            const missing = r.missing || [];
            const lines = (text) => r.phones.map(s => `<div class="${missing.includes(s) ? 'gone' : ''}" title="${esc(s)}">${esc(text(s))}</div>`).join('') || '—';
            const flags = (r.edited ? '<span class="glob-flag warn" title="Changed outside LIBI, in Home Assistant">edited</span>' : '')
                + (missing.length ? '<span class="glob-flag err" title="A device it sends to is no longer in Home Assistant: nothing reaches it">device gone</span>' : '');
            return `<tr class="glob-row" data-key="${esc(r.key)}" tabindex="0" title="${esc(r.action)} - click to change it">
                <td class="c-name" dir="auto">${esc(r.name)}${flags}</td>
                <td><span class="type-tag type-RCPT" title="A recipient: the phones a MOVE NOTIFY / TTS message goes to">RECIPIENT</span></td>
                <td class="glob-dev" dir="auto">${lines(deviceName)}</td>
                <td class="c-eid glob-dev">${lines(s => s)}</td>
                <td class="glob-used" title="How many automations and scripts send to it">${(r.used_by || []).length}</td>
                <td class="c-act"><button class="vars-del glob-row-del" data-key="${esc(r.key)}" title="Delete ${esc(r.name)}" ${g.busy || !g.ok ? 'disabled' : ''}>🗑</button></td>
            </tr>`;
        }).join('');
        // [ADDED v3.92.0] The entities named in LIBI only - the user's request: there too, as LIBI shows them everywhere.
        const tags = this._globalNamed();
        const tagRows = tags.map(t => {
            const users = t.users === null ? 'Who uses it is counted when LIBI Global is read'
                : t.users.length ? `Used by ${t.users.map(u => `${u.domain} "${u.name}"`).join(', ')}` : 'No automation, script or scene of Home Assistant uses it';
            return `<tr class="glob-tag-row" data-eid="${esc(t.id)}" tabindex="0" title="${esc(t.id)} - click to rename it">
                <td class="c-name" dir="auto">${esc(t.name)}${t.gone ? '<span class="glob-flag err" title="Home Assistant no longer has it">gone</span>' : ''}</td>
                <td><span class="type-tag type-${esc(t.type)}" title="${esc(t.type === 'HA' ? 'An ordinary Home Assistant entity' : (VAR_TYPES[t.type] || {}).title || '')}">${esc(t.type)}</span></td>
                <td class="glob-dev" dir="auto"><div title="${esc(t.ha)}">${esc(t.ha || '—')}</div></td>
                <td class="c-eid glob-dev"><div title="${esc(t.id)}">${esc(t.id)}</div></td>
                <td class="glob-used" title="${esc(users)}">${t.users === null ? '…' : t.users.length}</td>
                <td class="c-act"><button class="vars-del glob-tag-del" data-eid="${esc(t.id)}" title="Take the name in LIBI away: ${esc(t.name)} - nothing changes in Home Assistant">🗑</button></td>
            </tr>`;
        }).join('');
        const said = g.said['+table'];
        return `<div class="glob-view">
            <div class="glob-top">
                <span class="glob-title">Global variables</span>
                <span class="glob-note">One place for every project. A RECIPIENT is the phones a MOVE NOTIFY / TTS message goes to: pick it in the block's Send to, and when a phone is replaced, change it here once. Click a row to change it.</span>
            </div>
            ${g.ok ? '' : `<div class="glob-err">LIBI Global could not be read, so nothing can be changed here: ${esc(g.errors.join('; '))}</div>`}
            ${said ? `<div class="glob-said ${said.ok ? 'ok' : 'err'}" dir="auto">${esc(said.text)}</div>` : ''}
            ${moves}
            <div class="glob-scroll">${rows ? `<table class="vars-table glob-table"><thead><tr>
                    <th>Name</th><th style="width:100px;">Type</th><th>Device</th><th class="c-eid">ID</th>
                    <th class="glob-used" style="width:70px;" title="How many automations and scripts send to it">Used by</th><th style="width:48px;"></th>
                </tr></thead><tbody>${rows}</tbody></table>` : (g.ok && !tagRows ? '<div class="vars-empty">No global variable yet.</div>' : '')}
                ${tagRows ? `<div class="glob-sub"><span class="glob-sub-title">Named in LIBI · ${tags.length}</span>
                    <span class="glob-note">Entities you renamed in LIBI only. Every project shows them by this name; Home Assistant keeps its own. Click a row to rename it; 🗑 takes the name in LIBI away.</span></div>
                <table class="vars-table glob-table glob-tags"><thead><tr>
                    <th>Name in LIBI</th><th style="width:100px;">Type</th><th>Name in Home Assistant</th><th class="c-eid">ID</th>
                    <th class="glob-used" style="width:70px;" title="How many automations, scripts and scenes of Home Assistant use it">Used by</th><th style="width:48px;"></th>
                </tr></thead><tbody>${tagRows}</tbody></table>` : ''}</div>
            <div class="glob-new"><button class="btn" id="globAdd" ${g.ok && !g.busy ? '' : 'disabled'}>＋ New global variable</button></div>
        </div>`;
    }

    // [ADDED v3.88.1] One global variable being made or changed: its name, the phones to tick, who sends to it and who
    // still sends straight to its phones. Save, Cancel or Delete closes it. (The card of v3.88.0, one at a time.)
    _globalEditorHtml(key, r) {
        const g = this._global;
        const esc = (v) => this._esc(v === undefined || v === null ? '' : v);
        const phones = this.core.phones || [];
        const names = (list) => list.map(u => `<b dir="auto">${esc(u.name)}</b>`).join(', ');
        const d = this._globalDraft(key);
        const busy = g.busy === key;
        const ticked = new Set(d.phones);
        const missing = new Set((r && r.missing) || []);
        const listed = new Set(phones.filter(p => !p.shared).map(p => p.service));
        const chips = phones.map(p => {
            const on = !p.shared && ticked.has(p.service);
            const who = [p.owner, p.shared ? 'shares its name with another phone' : '', p.speaks ? '' : 'does not read aloud']
                .filter(Boolean).join(' · ');
            return `<label class="glob-phone${on ? ' on' : ''}${p.shared ? ' off' : ''}" title="${esc(p.shared ? 'Two phones are registered under this name in the Companion app: their one action reaches only one of them. Give one another name in the app.' : p.service)}">
                <input type="checkbox" class="glob-tick" data-key="${esc(key)}" data-svc="${esc(p.shared ? '' : p.service)}" ${on ? 'checked' : ''} ${p.shared || busy ? 'disabled' : ''} />
                <span class="nm" dir="auto">${esc(this.core.localName(p.service) || this.core.haName(p.entity_id, this._hass) || p.name)}</span>${who ? `<span class="who" dir="auto">${esc(who)}</span>` : ''}</label>`;
        }).join('');
        // A phone it sends to that is not in the list: gone from the Companion app, or ticked in Home Assistant.
        const gone = d.phones.filter(s => !listed.has(s)).map(s => `<label class="glob-phone on gone" title="${esc(s)}">
                <input type="checkbox" class="glob-tick" data-key="${esc(key)}" data-svc="${esc(s)}" checked ${busy ? 'disabled' : ''} />
                <span class="nm">${esc(s)}</span><span class="who">${missing.has(s) ? 'no longer in Home Assistant' : 'not a phone of the Companion app'}</span></label>`).join('');
        const notes = [];
        if (r && r.edited) notes.push('<div class="glob-warn">Changed outside LIBI, in Home Assistant. Save writes it again as LIBI writes it, with the phones ticked here.</div>');
        if (missing.size) notes.push('<div class="glob-err">A phone it sends to is no longer in Home Assistant: nothing reaches it. Untick it, tick the new phone, Save.</div>');
        const uses = !r ? '' : ((r.used_by || []).length
            ? `<div class="glob-uses">Sent to by ${(r.used_by || []).length}: ${names(r.used_by)}</div>`
            : '<div class="glob-uses">Nothing sends to it yet: pick it in Send to of a MOVE NOTIFY / TTS block.</div>');
        // [CHANGED v3.89.0] With Replace…, when the phone can be replaced with it in them now (the question after a save).
        const movable = r && !this._globalDirty(key) && this._globalMoveItems(key).some(i => i.can);
        const direct = r && (r.direct || []).length
            ? `<div class="glob-uses">Still sending straight to its phones, not through ${esc(r.name)}: ${names(r.direct)}. ${movable
                ? `<button class="btn glob-move-open" data-key="${esc(key)}" ${busy ? 'disabled' : ''}>Replace…</button>`
                : `Pick ${esc(r.name)} in their Send to, and a phone replaced here reaches them too.`}</div>` : '';
        const said = g.said[key];
        return `<div class="glob-view">
            <div class="glob-top">
                <span class="glob-title">Global variables ▸ <span dir="auto">${r ? esc(r.name) : 'New'}</span></span>
            </div>
            ${g.ok ? '' : `<div class="glob-err">LIBI Global could not be read, so nothing can be changed here: ${esc(g.errors.join('; '))}</div>`}
            <div class="glob-edit">
                <div class="glob-card${this._globalDirty(key) || !r ? ' dirty' : ''}" data-key="${esc(key)}">
                    <div class="glob-head">
                        <input type="text" class="glob-name" data-key="${esc(key)}" value="${esc(d.name)}" placeholder="Name, for example Guy or Everyone" maxlength="60" dir="auto" ${busy ? 'disabled' : ''} />
                        ${r ? `<span class="glob-id" title="The script in Home Assistant that sends to these phones">${esc(r.action)}</span>` : '<span class="glob-id">new - not saved yet</span>'}
                    </div>
                    ${notes.join('')}
                    <div class="glob-phones">${chips}${gone}${phones.length ? '' : '<span class="glob-note">No phone with the Home Assistant Companion app is registered.</span>'}</div>
                    ${uses}${direct}
                    <div class="glob-foot">
                        <button class="btn btn-primary glob-save" data-key="${esc(key)}" ${this._globalCanSave(key) ? '' : 'disabled'}>Save</button>
                        <button class="btn btn-ghost glob-cancel" data-key="${esc(key)}" ${busy ? 'disabled' : ''}>Cancel</button>
                        ${r ? `<button class="btn btn-ghost glob-del" data-key="${esc(key)}" ${busy ? 'disabled' : ''}>Delete</button>` : ''}
                        ${said ? `<span class="glob-said ${said.ok ? 'ok' : 'err'}" dir="auto">${esc(said.text)}</span>` : ''}
                    </div>
                </div>
            </div>
        </div>`;
    }

    async _doRenameLocal() {
        const eid = this._renameFor;
        if (!eid) return;
        if (!(await this._setLocalName(eid, String(this._renameTo || '').trim()))) return;
        this._modal = null;
        this._renameFor = '';
        this._render();
    }

    // Waits for Home Assistant to push the renamed entity, then draws once more with the real value
    // and lets the override go. It gives up after a couple of seconds so it can never spin.
    _settleRename(entityId, expected) {
        let tries = 0;
        const done = () => {
            if (this.core.nameOverrides) delete this.core.nameOverrides[entityId];
            this._render();
        };
        const tick = () => {
            const st = this._hass && this._hass.states && this._hass.states[entityId];
            const live = (st && st.attributes && st.attributes.friendly_name) ? String(st.attributes.friendly_name) : '';
            const arrived = expected ? live === expected : !!live;
            if (arrived || ++tries > 14) { done(); return; }
            setTimeout(tick, 150);
        };
        setTimeout(tick, 150);
    }

    // [ADDED v3.9.0] The entity id of the element, written under the picker that hides it.
    _idNote(el) {
        const wrap = document.createElement('div');
        wrap.className = 'fgrp';
        const id = String(el.label || '').replace(/\s*\+\d+$/, '').trim();
        const name = this.core.friendlyName(id, this._hass);
        wrap.innerHTML = id
            ? `<div style="font-size:12px; color:var(--secondary-text-color, #616161); margin-top:-10px; font-family:monospace; word-break:break-all;">`
              + `${this._esc(id)}${name ? ` <span style="font-family:inherit; color:var(--secondary-text-color, #9e9e9e);">&nbsp;·&nbsp;${this._esc(name)}</span>` : ''}</div>`
            : '';
        return wrap;
    }

    // [ADDED v3.9.0] Every target written out by name, so a block that points at seventeen devices
    // can be read without opening each pill.
    _targetNote(el) {
        const wrap = document.createElement('div');
        wrap.className = 'fgrp';
        const names = this.core.targetNameList(el.targetSpec, this._hass);
        if (!names.length) { wrap.innerHTML = ''; return wrap; }
        const rows = names.map(n => `<li style="margin:1px 0;">${this._esc(n)}</li>`).join('');
        wrap.innerHTML = `<label>Resolved targets (${names.length})</label>`
            + `<ul style="margin:0; padding-inline-start:18px; font-size:12px; color:var(--secondary-text-color, #616161); max-height:190px; overflow:auto;" dir="auto">${rows}</ul>`;
        return wrap;
    }

    // [ADDED v3.7.0] The very control Home Assistant uses in its own action editor. One field that
    // accepts entities, devices, areas and labels together, with the entity count on each pill. If
    // this Home Assistant build does not ship the component, the field is skipped rather than left
    // as an empty box, and the entity picker above it still works.
    _targetPicker(el) {
        if (typeof customElements === 'undefined' || !customElements.get('ha-selector')) return null;
        const wrap = document.createElement('div');
        wrap.className = 'fgrp';
        const count = this.core.specCount(el.targetSpec);
        wrap.innerHTML = `<label id="lbl_target_spec">Targets &nbsp;<span style="font-weight:600; color:var(--secondary-text-color, #757575);">`
            + `${count ? count + ' selected' : 'entities, devices, areas, labels'}</span></label>`;
        const node = document.createElement('ha-selector');
        node.hass = this._hass;
        node.selector = { target: {} };
        node.value = this.core.normSpec(el.targetSpec);
        node.id = 'inp_target_spec';
        node.addEventListener('value-changed', (e) => {
            const picked = (e.detail && e.detail.value) || {};
            this.core.applyTargetSpec(el, picked, this._hass);
            this.core.pushHistory();
            this._render();
        });
        wrap.appendChild(node);
        return wrap;
    }

    // [ADDED v3.87.0] A block whose target is where a message goes: MOVE NOTIFY, TTS or both, and the old notify block.
    _sendsMessage(el) {
        return !!el && (el.type === 'notify' || (el.type === 'move' && (el.mode || 'value') !== 'value'));
    }

    // [ADDED v3.87.0] Home Assistant's notify actions other than the phones' - those are listed by phone - and other than
    // notify.send_message, which needs the notify entity it sends with: the block does not write one.
    _notifyActions() {
        const services = this._hass && this._hass.services && this._hass.services.notify;
        if (!services || typeof services !== 'object') return [];
        const phones = new Set((this.core.phones || []).map(p => p.service));
        return Object.keys(services).map(s => `notify.${s}`)
            .filter(a => a !== 'notify.send_message' && !phones.has(a)).sort();
    }

    // [ADDED v3.87.0] What a MOVE NOTIFY / TTS target is: one of the choices of _notifyTargetField (listed), and when Home
    // Assistant cannot call it, why (problem) and the action that reaches the same phone (fix). A target outside the
    // notify domain - a speaker, for tts.speak - is neither; without Home Assistant's list of actions nothing is said.
    _notifyTarget(target) {
        const t = String(target || '').trim();
        const out = { listed: false, phone: null, recipient: null, problem: '', note: '', fix: '' };
        // [ADDED v3.88.0] A recipient of LIBI Global. One not in the list read from Home Assistant is gone - said only when
        // that list was read.
        out.recipient = this.core.recipientOf(t);
        if (out.recipient) {
            out.listed = true;
            if ((out.recipient.missing || []).length) out.note = `${out.recipient.name} sends to a phone Home Assistant no longer has (${out.recipient.missing.join(', ')}): nothing reaches it. Tick the new phone in Global.`;
            return out;
        }
        if (/^script\.libi_send_to_[a-z0-9_]+$/.test(t)) {
            if (this._global.loaded) out.problem = `${t} is a recipient of LIBI Global that is no longer there: nothing is sent to it. Pick another one.`;
            return out;
        }
        const phones = this.core.phones || [];
        out.phone = phones.find(p => !p.shared && p.service === t) || null;
        if (out.phone || this._notifyActions().includes(t)) { out.listed = true; return out; }
        const services = this._hass && this._hass.services && this._hass.services.notify;
        const m = t.match(/^notify\.([a-z0-9_]+)$/);
        if (!m || !services || typeof services !== 'object') return out;
        const exists = Object.prototype.hasOwnProperty.call(services, m[1]);
        const shared = phones.find(p => p.shared && (p.service === t || p.entity_id === t));
        const entityOf = phones.find(p => !p.shared && p.entity_id === t);
        if (shared) {
            const both = `Two phones are registered as ${shared.name} in the Companion app, so Home Assistant has one action for both, ${shared.service}, and it reaches only one of them. Give one of the phones another name in the app, then pick it here.`;
            if (exists) out.note = both;
            else out.problem = `${t} is the notify entity of a phone, not an action: Home Assistant cannot send with it. ${both}`;
        } else if (entityOf) {
            const name = this.core.localName(t) || this.core.haName(t, this._hass) || entityOf.name || t;
            out.problem = `${t} is the notify entity of the phone ${name}, not an action: Home Assistant cannot send with it, so nothing reaches the phone. The phone's action is ${entityOf.service}.`;
            out.fix = entityOf.service;
        } else if (!exists) {
            out.problem = `${t} is not an action in this Home Assistant - a phone no longer registered in the Companion app? Nothing is sent to it. Pick another one.`;
        }
        return out;
    }

    // [ADDED v3.87.0] Where a MOVE NOTIFY / TTS block sends: the user's phones by name - the name given in LIBI, in any
    // project, else Home Assistant's - and Home Assistant's other notify actions. Every choice is an action Home
    // Assistant can call. The entity picker this replaces listed each phone by its notify entity (notify.sm_s938b), and
    // that went into the automation as its action: Home Assistant could not call it, and the user's train reminder said
    // nothing at its time (2026-11-04). A target that is none of these is kept until another one is chosen, and is
    // said. Built with DOM calls and textContent: the names come from the user's Home Assistant and from LIBI.
    _notifyTargetField(el, mode) {
        const target = String(el.target || '').trim();
        const info = this._notifyTarget(target);
        const wrap = document.createElement('div');
        wrap.className = 'fgrp notify-target';
        const label = document.createElement('label');
        label.id = 'lbl_target';
        label.textContent = 'Send to';
        const select = document.createElement('select');
        select.id = 'inp_target';
        select.setAttribute('dir', 'auto');
        const option = (parent, value, text, disabled = false) => {
            const o = document.createElement('option');
            o.value = value;
            o.textContent = text;
            o.disabled = disabled;
            parent.appendChild(o);
        };
        if (!target) option(select, '', 'Pick a phone or a notify action');
        else if (!info.listed) option(select, target, info.problem ? `${target} - not an action` : target);
        // [ADDED v3.88.0] LIBI Global's recipients first: their phones are changed in one place, for every project.
        const recipients = this.core.recipients || [];
        if (recipients.length) {
            const group = document.createElement('optgroup');
            group.label = 'Global';
            for (const r of recipients) {
                const n = r.phones.length;
                option(group, r.action, `${r.name} · ${n} phone${n === 1 ? '' : 's'}`);
            }
            select.appendChild(group);
        }
        const phones = this.core.phones || [];
        if (phones.length) {
            const group = document.createElement('optgroup');
            group.label = 'Phones';
            for (const p of phones) {
                const name = this.core.localName(p.service) || this.core.haName(p.entity_id, this._hass) || p.name || p.entity_id;
                const owner = String(p.owner || '');
                const what = [owner && !name.toLowerCase().includes(owner.toLowerCase()) ? owner : '',
                    p.shared ? 'shares its name with another phone' : '',
                    mode !== 'notify' && !p.shared && !p.speaks ? 'does not read aloud' : ''].filter(Boolean);
                option(group, p.shared ? `-shared-${p.entity_id}` : p.service, what.length ? `${name} · ${what.join(' · ')}` : name, !!p.shared);
            }
            select.appendChild(group);
        }
        const actions = this._notifyActions();
        if (actions.length) {
            const group = document.createElement('optgroup');
            group.label = 'Other notify actions';
            for (const a of actions) {
                const local = this.core.localName(a);
                option(group, a, local ? `${local} · ${a}` : a);
            }
            select.appendChild(group);
        }
        select.value = target;
        select.addEventListener('change', () => {
            el.target = select.value;
            this.core.pushHistory();
            this._render();
        });
        wrap.append(label, select);
        const say = (cls, text, color) => {
            const d = document.createElement('div');
            d.className = cls;
            d.setAttribute('dir', 'auto');
            d.style.cssText = `font-size:12px; color:${color}; overflow-wrap:anywhere;`;
            d.textContent = text;
            wrap.appendChild(d);
        };
        if (info.recipient) {
            const to = info.recipient.phones.map(s => this.core.friendlyName(s, this._hass) || s).join(', ');
            say('notify-target-action', `Global recipient: ${target}`, 'var(--secondary-text-color, #616161); font-family:monospace');
            say('notify-target-phones', `Sends to ${to || 'no phone'}. Change its phones in Global.`, 'var(--secondary-text-color, #616161)');
        } else if (info.listed) say('notify-target-action', `Home Assistant action: ${target}`, 'var(--secondary-text-color, #616161); font-family:monospace');
        if (info.note) say('notify-target-note', info.note, 'var(--warning-color, #b26a00)');
        if (info.problem) say('notify-target-warn', info.problem, 'var(--error-color, #db4437)');
        if (info.fix) {
            const btn = document.createElement('button');
            btn.id = 'notifyTargetFix';
            btn.className = 'btn';
            btn.style.cssText = 'min-height:40px; align-self:flex-start; max-width:100%; overflow-wrap:anywhere;';
            btn.textContent = `Send with ${info.fix}`;
            btn.addEventListener('click', () => {
                el.target = info.fix;
                this.core.pushHistory();
                this._render();
            });
            wrap.appendChild(btn);
        }
        // [ADDED v3.88.0] The way to LIBI Global: to change the phones of the recipient picked, or to make the first one.
        if (info.recipient || (this._global.loaded && !recipients.length)) {
            if (!recipients.length) say('notify-target-hint', 'Global: make a global variable - the phones of Guy, of everyone - and send to it from every project. A phone replaced is then changed in one place.', 'var(--secondary-text-color, #616161)');
            const open = document.createElement('button');
            open.id = 'notifyOpenGlobal';
            open.className = 'btn btn-ghost';
            open.style.cssText = 'min-height:40px; align-self:flex-start;';
            open.textContent = 'Open Global';
            // [CHANGED v3.88.1] Straight to the editor of the one picked.
            open.addEventListener('click', (e) => { e.stopPropagation(); this._openGlobal(info.recipient ? info.recipient.key : ''); });
            wrap.appendChild(open);
        }
        return wrap;
    }

    _picker(kind, value, onValue, opts = {}) {
        const wrap = document.createElement('div');
        wrap.className = 'fgrp';
        if (opts.label) wrap.innerHTML = `<label id="lbl_${this._esc(opts.id || kind)}">${this._esc(opts.label)}</label>`;

        // [ADDED v3.31.0] Home Assistant loads its pickers lazily, so one of them can be missing from
        // the browser tab a panel is opened in. Creating it anyway produced an element that renders
        // nothing, which is why the DEVICE field was an empty gap with no way to change anything.
        const TAG = { device: 'ha-device-picker', area: 'ha-area-picker' }[kind] || 'ha-entity-picker';
        if (typeof customElements !== 'undefined' && !customElements.get(TAG)) {
            const box = document.createElement('input');
            box.type = 'text';
            box.value = value || '';
            box.setAttribute('dir', 'auto');
            box.placeholder = kind === 'device' ? 'device id' : 'domain.entity';
            if (opts.id) box.id = `inp_${opts.id}`;
            box.addEventListener('change', () => onValue(box.value.trim()));
            wrap.appendChild(box);
            const note = document.createElement('div');
            note.style.cssText = 'font-size:11px;color:var(--secondary-text-color, #9e9e9e);margin-top:3px;';
            note.textContent = `Home Assistant has not loaded ${TAG} in this browser tab, so this is a plain field.`;
            wrap.appendChild(note);
            return wrap;
        }

        let node;
        if (kind === 'device') {
            node = document.createElement('ha-device-picker');
            if (opts.domain) node.includeDomains = [opts.domain];
        } else if (kind === 'area') {
            node = document.createElement('ha-area-picker');
        } else {
            node = document.createElement('ha-entity-picker');
            node.allowCustomEntity = opts.allowCustom !== false;
            if (kind === 'person') node.includeDomains = ['person', 'device_tracker'];
            else if (kind === 'zone') node.includeDomains = ['zone'];
            else if (kind === 'counter') node.includeDomains = ['counter'];
            else if (opts.domains) node.includeDomains = opts.domains;
        }
        node.hass = this._hass;
        node.value = value || '';
        if (opts.id) node.id = `inp_${opts.id}`;
        node.addEventListener('value-changed', (e) => {
            onValue((e.detail && e.detail.value !== undefined) ? e.detail.value : (e.target.value || ''));
        });
        wrap.appendChild(node);
        return wrap;
    }

    _cmpKind(el) {
        if (el.kind) return el.kind;
        const a = String(el.sourceA || '');
        const b = String(el.sourceB || '');
        if (a === 'time pattern') return 'pattern';
        if (a === 'time') return 'time';
        if (a === 'weekday') return 'date';
        if (a === 'datetime') return 'datetime';
        if (a === 'sun') return 'sun';
        if (b.startsWith('zone.') || a.startsWith('person.') || a.startsWith('device_tracker.')) return 'zone';
        return 'entity';
    }

    _injectNativePickers() {
        const slot = this.shadowRoot.getElementById('dynamicPickerSlot');
        if (!slot || !this._inspectedEl) return;
        
        const el = this.core.findEl(this._inspectedEl.netId, this._inspectedEl.rungId, this._inspectedEl.elId);
        if (!el) return;
        slot.innerHTML = '';

        const onChange = (prop) => (e) => { 
            el[prop] = e.target.value || e.detail.value || ''; 
            this.core.pushHistory(); 
            this._render(); 
        };

        // [ADDED v3.26.0] A block built from a device node is not an entity, so it gets the two
        // fields Home Assistant offers for one: the device, and which of its triggers or actions.
        if (el.deviceNode) {
            this._deviceFields(el).forEach(node => slot.appendChild(node));
        } else if (['contact_no', 'contact_nc', 'contact_p', 'contact_n', 'coil', 'coil_s', 'coil_r', 'coil_t', 'wait'].includes(el.type)) {
            // [ADDED v3.31.0] The device comes first, then which of its entities, then the entity
            // field itself for anything outside that device.
            const entityId = String(el.label || '').replace(/\s*\+\d+$/, '').trim();
            if (/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(entityId)) {
                this._deviceContextFields(el, entityId).forEach(n => slot.appendChild(n));
            }
            slot.appendChild(this._picker('entity', el.label, v => {
                el.label = v;
                el.targetSpec = v ? { entity_id: [v] } : {};
                el.targetKind = 'entity';
                el.targetLabel = v;
                this.core.pushHistory();
                this._render();
            }, { label: el.type.startsWith('coil') ? 'Controlled Entity' : 'Entity / Sensor', id: 'label' }));
            const browse = document.createElement('div');
            browse.className = 'fgrp';
            browse.innerHTML = `<button class="btn btn-ghost" id="inp_browse" style="width:100%;">◈ Browse by area, device or type</button>`;
            browse.querySelector('#inp_browse').addEventListener('click', () => {
                this._openEntityPicker(this._inspectedEl.netId, this._inspectedEl.rungId, this._inspectedEl.elId, 'label');
            });
            slot.appendChild(browse);
            // [ADDED v3.9.0] The Home Assistant picker shows only the friendly name, which is not
            // enough to tell which entity or which device is behind it. The id goes right under it.
            slot.appendChild(this._idNote(el));
            // [ADDED v3.96.0] A contact on a value: why it never holds, or what a P contact on one waits for.
            const why = this._contactProblem(el);
            const said = why || this._contactNote(el);
            if (said) {
                const note = document.createElement('div');
                note.className = why ? 'insp-note why contact-why' : 'insp-note contact-note';
                note.textContent = said;
                slot.appendChild(note);
            }
            // [ADDED v3.24.0] Which service the coil calls, and whether the rung carries on when it
            // fails. Neither could be seen or changed before.
            if (el.type.startsWith('coil')) {
                slot.appendChild(this._serviceField(el));
                slot.appendChild(this._coeField(el));
            }
            // [CHANGED v3.7.0] The single device field and the single area field are replaced by the
            // native target selector, which is what Home Assistant itself shows and is the only way
            // to express a mixed list such as seventeen targets across devices and entities.
            const tp = this._targetPicker(el);
            if (tp) slot.appendChild(tp);
            slot.appendChild(this._targetNote(el));

        } else if (el.type.startsWith('timer')) {
            const fgrp = document.createElement('div'); fgrp.className = 'fgrp'; fgrp.innerHTML = `<label id="lbl_label">Delay Duration (PT)</label>`;
            let h = 0, m = 0, s = 1; 
            if (el.label && el.label.includes(':')) { 
                const p = el.label.split(':'); h = parseInt(p[0], 10) || 0; m = parseInt(p[1], 10) || 0; s = parseInt(p[2], 10) || 0; 
            }
            const selector = document.createElement('ha-selector'); selector.hass = this._hass; selector.selector = { duration: { enable_day: false } }; selector.value = { hours: h, minutes: m, seconds: s };
            selector.id = "inp_label";
            selector.addEventListener('value-changed', e => { 
                const val = e.detail.value || {}; 
                const nh = String(val.hours || 0).padStart(2, '0'); const nm = String(val.minutes || 0).padStart(2, '0'); const ns = String(val.seconds || 0).padStart(2, '0'); 
                el.label = `${nh}:${nm}:${ns}`; this.core.pushHistory(); this._render(); 
            });
            fgrp.appendChild(selector); slot.appendChild(fgrp);

        } else if (el.type === 'move') {
            const mode = el.mode || 'value';
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label>Mode</label><select id="propMoveMode">
                <option value="value" ${mode === 'value' ? 'selected' : ''}>MOVE (assign a value)</option>
                <option value="notify" ${mode === 'notify' ? 'selected' : ''}>MOVE NOTIFY (alert)</option>
                <option value="tts" ${mode === 'tts' ? 'selected' : ''}>MOVE TTS (speak)</option>
                <option value="both" ${mode === 'both' ? 'selected' : ''}>MOVE NOTIFY/TTS (alert and speak)</option>
            </select></div>`);

            if (mode === 'value' && el.moveKind !== 'action') {
                // [CHANGED v3.96.0] The target first - what it is decides what can be set on it - then its value
                // (_moveValueFields): what to set on a device, a slider, a palette, or a variable.
                // [CHANGED v3.96.2] OUT chosen as an IN is: by category, what takes a value (_inField, OUT_DOMAINS).
                const sceneOut = this.core.netLevel(this.core.nets.find(n => n.id === (this._inspectedEl && this._inspectedEl.netId)) || {}) === 'scene';
                this._inField(slot, el, 'target', 'OUT - a helper, or a device and what it sets',
                    sceneOut ? { varOnly: true, out: true } : { varOnly: true, out: true, domains: OUT_DOMAINS.value });
                this._moveValueFields(el, slot);
            } else if (mode === 'value') {
                // [CHANGED v3.8.0] On a MOVE ACTION the IN pin is the Home Assistant service name, so
                // the field says so rather than calling it a value.
                const isAction = el.moveKind === 'action';
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_source">${isAction ? 'Action (Home Assistant service)' : 'Value or Template'}</label><textarea id="inp_source" rows="${isAction ? 1 : 3}" style="font-family:monospace;">${this._esc(el.source || '')}</textarea></div>`);
                if (isAction) slot.insertAdjacentHTML('beforeend', `<div class="fgrp" style="font-size:12px; color:var(--secondary-text-color, #757575); margin-top:-6px;">OUT is a summary of the targets below. It is not read back, the targets are.</div>`);
            } else {
                if (mode !== 'tts') {
                    slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_source">Message</label><textarea id="inp_source" rows="2">${this._esc(el.source || '')}</textarea></div>`);
                    slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_title">Title</label><input type="text" id="inp_title" value="${this._esc(el.title || '')}" /></div>`);
                }
                if (mode !== 'notify') {
                    slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_tts">Spoken text${mode === 'both' ? ' (leave empty to speak the message)' : ''}</label><textarea id="inp_tts" rows="2">${this._esc(el.tts || '')}</textarea></div>`);
                    slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_stream">Media stream</label><input type="text" id="inp_stream" value="${this._esc(el.stream || 'alarm_stream')}" /></div>`);
                }
            }

            // [CHANGED v3.87.0] A message goes to a phone or a notify action from LIBI's own list (_notifyTargetField).
            if (mode !== 'value') slot.appendChild(this._notifyTargetField(el, mode));
            else if (el.moveKind === 'action') {
                slot.appendChild(this._picker('entity', el.target, v => { el.target = v; this.core.pushHistory(); this._render(); },
                    { label: 'Target Entity / Helper', id: 'target' }));
            }
            if (mode === 'value') {
                // [CHANGED v3.7.0] A value assignment targets things the same way an action does.
                const tpm = this._targetPicker(el);
                if (tpm) slot.appendChild(tpm);
                // [ADDED v3.24.0] Every action can carry on after an error, not only a coil.
                slot.appendChild(this._coeField(el));
                slot.appendChild(this._targetNote(el));
            }

            const modeSel = slot.querySelector('#propMoveMode');
            if (modeSel) modeSel.addEventListener('change', e => { el.mode = e.target.value; this.core.pushHistory(); this._render(); });
            ['source', 'title', 'tts', 'stream'].forEach(prop => {
                const f = slot.querySelector(`#inp_${prop}`);
                if (f) f.addEventListener('change', e => { el[prop] = e.target.value; this.core.pushHistory(); this._render(); });
            });

        } else if (el.type === 'cmp_rng') {
            // [CHANGED v3.96.0] What is measured - a variable - and MIN and MAX, a value or a variable each (_inField).
            this._inField(slot, el, 'sourceA', 'Measured (IN)', { kind: 'number', varOnly: true });
            this._inField(slot, el, 'sourceB', 'Above (MIN)', { kind: 'number' });
            this._inField(slot, el, 'sourceC', 'Below (MAX)', { kind: 'number' });

        } else if (el.type === 'ctu') {
            const fgrpSrc = document.createElement('div'); fgrpSrc.className = 'fgrp'; fgrpSrc.innerHTML = `<label id="lbl_source">Counter Entity</label>`;
            const picker = document.createElement('ha-entity-picker'); picker.hass = this._hass; picker.value = el.source || ''; picker.includeDomains = ['counter'];
            picker.id = "inp_source";
            picker.addEventListener('value-changed', onChange('source')); fgrpSrc.appendChild(picker); slot.appendChild(fgrpSrc);
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_value">Preset Value (Limit)</label><input type="text" id="inp_value" value="${this._esc(el.value || '')}" /></div>`);

        } else if (el.type === 'notify') {
            const fgrpSrc = document.createElement('div'); fgrpSrc.className = 'fgrp'; fgrpSrc.innerHTML = `<label id="lbl_source">Message Text</label><textarea id="inp_source" rows="3">${this._esc(el.source || '')}</textarea>`; slot.appendChild(fgrpSrc);
            // [CHANGED v3.87.0] The same list as MOVE NOTIFY: the entity picker wrote a phone's notify entity here too.
            slot.appendChild(this._notifyTargetField(el, 'notify'));

        } else if (el.type.startsWith('cmp') || el.type.startsWith('math')) {
            const isCmp = el.type.startsWith('cmp');
            const kind = isCmp ? this._cmpKind(el) : 'entity';

            if (isCmp) {
                const kindWrap = document.createElement('div');
                kindWrap.className = 'fgrp';
                kindWrap.innerHTML = `<label>What do you compare</label><select id="propCmpKind">
                    <option value="entity" ${kind === 'entity' ? 'selected' : ''}>A value (any entity that is not a boolean)</option>
                    <option value="time" ${kind === 'time' ? 'selected' : ''}>Time of day</option>
                    <option value="pattern" ${kind === 'pattern' ? 'selected' : ''}>Every ... (a time pattern)</option>
                    <option value="date" ${kind === 'date' ? 'selected' : ''}>Date (days of the week)</option>
                    <option value="datetime" ${kind === 'datetime' ? 'selected' : ''}>Date and time</option>
                    <option value="zone" ${kind === 'zone' ? 'selected' : ''}>A person against a zone</option>
                    <option value="device" ${kind === 'device' ? 'selected' : ''}>A device sensor</option>
                    <option value="sun" ${kind === 'sun' ? 'selected' : ''}>The sun</option>
                </select>`;
                slot.appendChild(kindWrap);
                kindWrap.querySelector('#propCmpKind').addEventListener('change', e => {
                    el.kind = e.target.value;
                    if (el.kind === 'time') el.sourceA = 'time';
                    if (el.kind === 'pattern') {
                        el.sourceA = 'time pattern'; el.type = 'cmp_eq'; el.isTrigger = true;
                        if (!patternParts(el.sourceB)) el.sourceB = 'seconds=/10';
                    }
                    if (el.kind === 'date') { el.sourceA = 'weekday'; el.type = 'cmp_eq'; }
                    if (el.kind === 'datetime') el.sourceA = 'datetime';
                    if (el.kind === 'sun') { el.sourceA = 'sun'; el.sourceB = el.sourceB || 'sunset'; }
                    if (el.kind === 'entity' && ['time', 'weekday', 'datetime', 'sun', 'time pattern'].includes(String(el.sourceA))) el.sourceA = '';
                    this.core.pushHistory(); this._render();
                });
            }

            if (kind === 'zone') {
                slot.appendChild(this._picker('person', el.sourceA, v => { el.sourceA = v; this.core.pushHistory(); this._render(); },
                    { label: 'Person', id: 'sourceA' }));
                // [CHANGED v3.95.4] Or the zone chosen on the dashboard: a dropdown of the zones (input_select), as the AI
                // chat makes it. Only zones were offered, and the user's reminder got a fixed zone in its place.
                slot.appendChild(this._picker('entity', el.sourceB, v => { el.sourceB = v; this.core.pushHistory(); this._render(); },
                    el.isTrigger ? { label: 'Zone', id: 'sourceB', domains: ['zone'] }
                        : { label: 'Zone, or the zone chosen on the dashboard', id: 'sourceB', domains: ['zone', 'input_select'] }));
                if (!el.isTrigger && String(el.sourceB || '').startsWith('input_select.')) {
                    slot.insertAdjacentHTML('beforeend', `<div class="insp-note zone-chosen">The zone chosen on the dashboard: when it runs, the person must be in the zone picked in ${this._esc(el.sourceB)}.</div>`);
                }
            } else if (kind === 'device') {
                slot.appendChild(this._picker('device', el.deviceId, v => {
                    el.deviceId = v; this.core.pushHistory(); this._render();
                }, { label: 'Device', id: 'device' }));
                slot.appendChild(this._picker('entity', el.sourceA, v => { el.sourceA = v; this.core.pushHistory(); this._render(); },
                    { label: 'Sensor of that device', id: 'sourceA' }));
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_sourceB">Value (IN2)</label><input type="text" id="inp_sourceB" value="${this._esc(el.sourceB === undefined ? '' : el.sourceB)}" /></div>`);
            } else if (kind === 'pattern') {
                // [ADDED v3.96.0] EVERY: how often, a number and a unit - or a pattern of Home Assistant as it is.
                const every = patternEvery(el.sourceB);
                const unitOf = every ? every.unit : 'seconds';
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp pattern-every"><label for="inp_everyN">Every</label><div class="range-row">`
                    + `<input type="number" id="inp_everyN" min="1" max="${PATTERN_MAX[unitOf]}" step="1" value="${every ? every.n : ''}" placeholder="?">`
                    + `<select id="inp_everyUnit">${['seconds', 'minutes', 'hours'].map(u => `<option value="${u}"${unitOf === u ? ' selected' : ''}>${u}</option>`).join('')}</select></div></div>`);
                const everyN = slot.querySelector('#inp_everyN');
                const everyUnit = slot.querySelector('#inp_everyUnit');
                const write = () => {
                    const n = parseInt(everyN.value, 10);
                    if (n >= 1) { el.sourceB = `${everyUnit.value}=/${n}`; this.core.pushHistory(); this._render(); }
                };
                everyN.addEventListener('change', write);
                everyUnit.addEventListener('change', write);
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label for="inp_sourceB">or a time pattern of Home Assistant</label>`
                    + `<input type="text" id="inp_sourceB" value="${this._esc(el.sourceB || '')}" dir="ltr" placeholder="hours=* minutes=0"></div>`);
                slot.insertAdjacentHTML('beforeend', '<div class="insp-note pattern-note">It starts the rung on the clock: every 10 seconds is at :00, :10, :20 ... of each minute.</div>');
                const why = this._patternProblem(el);
                if (why) slot.insertAdjacentHTML('beforeend', `<div class="insp-note why pattern-why">${this._esc(why)}</div>`);
            } else if (kind === 'time') {
                el.sourceA = 'time';
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label>Left side (IN1)</label><input type="text" value="${CLOCK_IN1.time}" disabled /></div>`);
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_sourceB">Fixed time (HH:MM:SS)</label><input type="text" id="inp_sourceB" value="${this._esc(el.sourceB || '')}" placeholder="08:00:00" /></div>`);
                slot.appendChild(this._picker('entity', el.sourceB, v => { el.sourceB = v; this.core.pushHistory(); this._render(); },
                    { label: 'or a time helper', id: 'sourceBhelper', domains: ['input_datetime', 'sensor'] }));
                if (el.type === 'cmp_rng') {
                    slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_sourceC">Until (HH:MM:SS)</label><input type="text" id="inp_sourceC" value="${this._esc(el.sourceC || '')}" /></div>`);
                    const fc = slot.querySelector('#inp_sourceC');
                    if (fc) fc.addEventListener('change', e => { el.sourceC = e.target.value; this.core.pushHistory(); this._render(); });
                }
            } else if (kind === 'date') {
                el.sourceA = 'weekday';
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label>Left side (IN1)</label><input type="text" value="${CLOCK_IN1.weekday}" disabled /></div>`);
                // [ADDED v3.76.0] Or the days an 8-bit helper holds - bit 1 Sunday ... bit 7 Saturday, ticked on the
                // dashboard with LIBI's days row (the user's design); while a helper is chosen, the fixed days are off.
                const helper = /^(input_number|number)\./.test(String(el.sourceB || '')) ? String(el.sourceB) : '';
                const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
                const picked = helper ? [] : String(el.sourceB || '').split(',').map(d => d.trim()).filter(Boolean);
                const wrap = document.createElement('div');
                wrap.className = 'fgrp';
                wrap.innerHTML = `<label>Days of the week</label><div style="display:flex;flex-wrap:wrap;gap:6px;">${
                    days.map(d => `<label style="display:flex;align-items:center;gap:3px;font-size:12px;">
                        <input type="checkbox" data-day="${d}" ${picked.includes(d) ? 'checked' : ''} ${helper ? 'disabled' : ''}/>${d}</label>`).join('')}</div>`;
                slot.appendChild(wrap);
                wrap.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
                    const sel = [...wrap.querySelectorAll('input[type=checkbox]')].filter(x => x.checked).map(x => x.dataset.day);
                    el.sourceB = sel.join(', ');
                    this.core.pushHistory(); this._render();
                }));
                slot.appendChild(this._picker('entity', helper, v => { el.sourceB = v || ''; this.core.pushHistory(); this._render(); },
                    { label: 'or the days of a helper (8 bits: bit 1 Sunday ... bit 7 Saturday)', id: 'sourceBdays', domains: ['input_number', 'number'] }));
            } else if (kind === 'datetime') {
                el.sourceA = 'datetime';
                // [CHANGED v3.70.0] A schedule as well: the importer draws schedule.x on as the date and time = schedule.x.
                slot.appendChild(this._picker('entity', el.sourceB, v => { el.sourceB = v; this.core.pushHistory(); this._render(); },
                    { label: 'Date and time helper or schedule', id: 'sourceB', domains: ['input_datetime', 'sensor', 'schedule'] }));
                // [CHANGED v3.95.3] What the schedule holds, set here: its days and hours, saved in the schedule itself.
                if (String(el.sourceB || '').startsWith('schedule.')) slot.appendChild(this._scheduleEditor(el));
            } else if (kind === 'sun') {
                el.sourceA = 'sun';
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_sourceB">Event</label><select id="inp_sourceB">
                    <option value="sunrise" ${el.sourceB === 'sunrise' ? 'selected' : ''}>sunrise</option>
                    <option value="sunset" ${el.sourceB === 'sunset' ? 'selected' : ''}>sunset</option></select></div>`);
            } else if (el.type === 'math_rand' || el.type === 'math_mod') {
                // [ADDED v3.96.0] Each pin a whole number or a variable; OUT a number helper (_calcFields).
                this._calcFields(el, slot);
            } else if (!isCmp) {
                // [CHANGED v3.96.0] IN1, IN2 and IN3 ... - a value or a variable each (_mathFields).
                this._mathFields(el, slot);
            } else {
                // [CHANGED v3.96.0] IN1 is what is compared - a variable; IN2 a value or a variable (_inField).
                this._inField(slot, el, 'sourceA', 'IN1 - what is compared', { kind: 'any', varOnly: true });
                this._inField(slot, el, 'sourceB', 'IN2 - a value or a variable', { kind: 'any' });
            }
            
            const inpB = slot.querySelector('#inp_sourceB');
            // [CHANGED v3.96.0] An IN pin saves itself (_inField).
            if (inpB && !inpB.dataset.own) inpB.addEventListener('change', e => { el.sourceB = e.target.value; this.core.pushHistory(); this._render(); });

            if (el.type === 'math_div') {
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label>Decimals</label><input type="number" id="inp_precision" value="${this._esc(el.precision === undefined ? 2 : el.precision)}" min="0" max="6" /></div>`);
                slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label>Result when dividing by zero</label><input type="text" id="inp_fallback" value="${this._esc(el.fallback === undefined ? 0 : el.fallback)}" /></div>`);
                ['precision', 'fallback'].forEach(prop => {
                    const f = slot.querySelector(`#inp_${prop}`);
                    if (f) f.addEventListener('change', e => { el[prop] = prop === 'precision' ? parseInt(e.target.value, 10) || 0 : e.target.value; this.core.pushHistory(); this._render(); });
                });
            }
            if (el.type.startsWith('math') && el.type !== 'math_rand' && el.type !== 'math_mod') {
                // [CHANGED v3.96.2] OUT: the variable that gets the result, chosen as an IN is (_inField, OUT_DOMAINS).
                this._inField(slot, el, 'target', 'OUT - the variable that gets the result', { varOnly: true, out: true, domains: OUT_DOMAINS.number });
            }
        } else if (el.type === 'mux') {
            this._muxFields(el, slot);
        } else if (el.type === 'repeat') {
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label>Loop Type</label><select id="propLoopType"><option value="count" ${el.loopType === 'count' ? 'selected' : ''}>Count</option><option value="while" ${el.loopType === 'while' ? 'selected' : ''}>While</option></select></div><div class="fgrp"><label id="lbl_value">Value/Condition</label><input type="text" id="inp_value" value="${this._esc(el.value || '')}" /></div>`);
        }

        if (this._inspectedEl && this._inspectedEl.focusProp) {
            setTimeout(() => {
                const fTarget = this.shadowRoot.getElementById(`inp_${pinId(this._inspectedEl.focusProp)}`);
                if (fTarget) {
                    if (fTarget.focus) fTarget.focus();
                    const lbl = this.shadowRoot.getElementById(`lbl_${pinId(this._inspectedEl.focusProp)}`);
                    if (lbl) lbl.style.color = 'var(--primary-color)';
                }
            }, 100);
        }
    }

    /** [ADDED v3.96.0] What a MOVE that assigns a value sets on its target (MOVE_SETS): the kind of target, the values it
     *  can set, and the one it sets - the block's valueKey, or the first. null when the target takes no value, or the
     *  MOVE calls an action. */
    _moveSet(el) {
        if (!el || !['move', 'mux'].includes(el.type) || (el.mode || 'value') !== 'value' || el.moveKind === 'action') return null;
        const domain = String(el.target || '').trim().split('.')[0];
        const sets = MOVE_SETS[domain];
        if (!sets) return null;
        const own = domain === 'light' ? LIGHT_VALUE_KEYS.includes(el.valueKey) : !!el.valueKey;
        // [CHANGED v3.96.0] A MUX to a light gives it a colour by name unless it says otherwise (libi_to_yaml._mux_action).
        const first = el.type === 'mux' && domain === 'light' ? 'color_name' : sets[0];
        return { domain, sets, key: own ? el.valueKey : first };
    }

    /** [ADDED v3.96.0] Why a block of the Math group cannot compile, in words, or '' - the compiler refuses the same
     *  (libi_to_yaml._math_action, _mux_action): a RAND or a MOD into anything but a number helper, a RAND from more
     *  to less, a MOD by 0, a MUX of fewer than two inputs or with an empty one, a fixed K that is none of them, or a
     *  MUX into what takes no value. An empty pin is red as on any block. */
    _calcProblem(el) {
        if (!el) return '';
        const text = (v) => String(v === undefined || v === null ? '' : v).trim();
        const out = text(el.target);
        if (el.type === 'math_rand' || el.type === 'math_mod') {
            const name = el.type === 'math_rand' ? 'RAND' : 'MOD';
            if ((el.more || []).length) return `${name} takes two inputs, IN1 and IN2: remove IN3 and the ones after.`;
            if (out && !(ENTITY_ID_RE.test(out) && NUMBER_OUT_DOMAINS.includes(out.split('.')[0]))) {
                return `${name} puts a number into a variable: OUT is an input_number, a counter or a number.`;
            }
            const a = text(el.sourceA), b = text(el.sourceB);
            if (el.type === 'math_mod' && /^-?0+(\.0+)?$/.test(b)) return 'MOD of 0 does not exist: IN2 is never 0.';
            if (el.type === 'math_rand' && INT_TEXT_RE.test(a) && INT_TEXT_RE.test(b) && Number(a) > Number(b)) {
                return `IN1 is the smallest number and IN2 the largest: ${a} is more than ${b}.`;
            }
            // [ADDED v3.96.2] What a RAND cannot run with (libi_to_yaml._math_action).
            const fraction = [a, b].find(v => /^-?\d+\.\d+$/.test(v));
            if (el.type === 'math_rand' && fraction) return `RAND gives whole numbers: ${fraction} is no whole number.`;
            if (el.type === 'math_rand' && el.notSame && INT_TEXT_RE.test(a) && a === b) {
                return `From ${a} to ${b} there is one number: never the one OUT holds leaves none. Untick it, or give a range.`;
            }
            return '';
        }
        if (el.type !== 'mux') return '';
        const inputs = (el.inputs || []).map(text);
        if (inputs.length < 2) return 'MUX chooses one of two inputs or more: add an input.';
        if (inputs.some(v => !v)) return 'An input is empty: give it a value or a variable, or remove it.';
        const k = text(el.sourceA);
        if (/^-?\d+\.\d+$/.test(k)) return `K is the number of an input, a whole number: not ${k}.`;
        if (INT_TEXT_RE.test(k) && !(Number(k) >= 0 && Number(k) < inputs.length)) return `K is ${k}, and the inputs are 0 to ${inputs.length - 1}.`;
        if (out && ENTITY_ID_RE.test(out) && !this._moveSet(el)) {
            return `A ${out.split('.')[0]} has no value a MUX can set. Turn it on and off with a coil, or keep the value in a helper.`;
        }
        return '';
    }

    /** [ADDED v3.96.0] Why an EVERY cannot start its rung, or '': how often is no time pattern, a part that never comes
     *  (seconds go up to 59), or it is no trigger - the compiler refuses the same (libi_to_yaml._pattern_trigger). */
    _patternProblem(el) {
        if (!el || !String(el.type || '').startsWith('cmp') || String(el.sourceA || '').trim() !== 'time pattern') return '';
        if (el.type !== 'cmp_eq') return 'EVERY starts the rung on the clock: it is =, never another compare.';
        const parts = patternParts(el.sourceB);
        if (!parts) return 'EVERY needs how often: every 10 seconds, or a time pattern such as minutes=/5.';
        for (const [key, value] of Object.entries(parts)) {
            const n = Number(String(value).replace('/', ''));
            if (value !== '*' && !(n >= (value.startsWith('/') ? 1 : 0) && n <= PATTERN_MAX[key])) return `${key} go up to ${PATTERN_MAX[key]}: ${value} never comes.`;
        }
        if (!el.isTrigger) return 'EVERY starts the rung: tick Use as Trigger.';
        return '';
    }

    /** [ADDED v3.96.0] An IN pin (the user, 2026-11-18): a value typed - 20 - or a variable, chosen by category in the
     *  entity browser - the helpers first - of the kinds that hold a value of the pin's kind, never on or off
     *  (_pinFilter). A variable shows by its name, its id and what it holds now; × goes back to a value. opts: varOnly -
     *  a variable only (IN1 of a compare: Home Assistant compares an entity); remove - a button that takes the pin away;
     *  list - the id of a datalist of words; kind / domains - what the browser offers, else as the pin needs. */
    _inField(slot, el, prop, label, opts = {}) {
        const raw = pinGet(el, prop);
        const value = String(raw === undefined || raw === null ? '' : raw).trim();
        const id = pinId(prop);
        const isVar = ENTITY_ID_RE.test(value);
        const st = isVar && this._hass && this._hass.states ? this._hass.states[value] : null;
        const name = isVar ? (this.core.friendlyName(value, this._hass) || value.split('.')[1]) : '';
        const unit = st && st.attributes && st.attributes.unit_of_measurement ? ` ${st.attributes.unit_of_measurement}` : '';
        const wrap = document.createElement('div');
        wrap.className = 'fgrp in-field';
        wrap.innerHTML = `<label for="inp_${id}" id="lbl_${id}">${this._esc(label)}</label><div class="in-row">`
            + (isVar
                ? `<span class="in-var" id="inp_${id}" tabindex="0" title="${this._esc(value)}"><b dir="auto">${this._esc(name)}</b>`
                  + `<span class="in-eid" dir="ltr">${this._esc(value)}</span>${st ? `<span class="in-now" dir="auto">${this._esc(String(st.state).slice(0, 24) + unit)}</span>` : ''}</span>`
                  + (opts.noClear ? '' : `<button type="button" class="btn btn-ghost in-clear" title="A value instead" aria-label="A value instead of ${this._esc(label)}">×</button>`)
                : opts.varOnly ? `<span class="in-var in-empty" id="inp_${id}" tabindex="0">${opts.out ? 'Nothing chosen yet' : 'No variable yet'}</span>`
                : `<input type="text" id="inp_${id}" data-own="1" value="${this._esc(value)}" placeholder="a value, e.g. 20" dir="auto"${opts.list ? ` list="${this._esc(opts.list)}"` : ''}>`)
            + `<button type="button" class="btn btn-ghost in-pick" title="Choose a variable" aria-label="Choose a variable for ${this._esc(label)}">Variable</button>`
            + (opts.remove ? `<button type="button" class="btn btn-ghost in-del" title="Remove ${this._esc(label)}" aria-label="Remove ${this._esc(label)}">−</button>` : '')
            + '</div>';
        slot.appendChild(wrap);
        const save = (v) => { pinSet(el, prop, v); this.core.pushHistory(); this._render(); };
        const input = wrap.querySelector('input');
        if (input) input.addEventListener('change', e => save(e.target.value.trim()));
        const clear = wrap.querySelector('.in-clear');
        if (clear) clear.addEventListener('click', () => {
            // [ADDED v3.96.2] OUT cleared: what it was drawn as goes with it.
            if (prop === 'target') { el.targetSpec = {}; delete el.targetLabel; }
            save('');
        });
        wrap.querySelector('.in-pick').addEventListener('click', () => {
            const at = this._inspectedEl;
            if (at) this._openEntityPicker(at.netId, at.rungId, at.elId, prop, opts.kind || opts.domains ? { kind: opts.kind, domains: opts.domains, out: !!opts.out } : undefined);
        });
        if (opts.remove) wrap.querySelector('.in-del').addEventListener('click', opts.remove);
    }

    /** [ADDED v3.96.0] What the entity browser offers for a pin of a block: { kind } - number, word or any - or { domains },
     *  {} for a block's own entity (a contact, a coil, OUT) which can be anything. */
    _pinFilter(el, prop, level = 'automation') {
        const t = String((el && el.type) || '');
        // [ADDED v3.96.2] A scene sets the state of anything: its MOVE's OUT is any entity.
        if (prop === 'target' && level === 'scene') return {};
        const set = this._moveSet(el);
        const spec = set && MOVE_VALUES[set.key];
        if (/^inputs\./.test(prop) && t === 'mux') {
            return { kind: spec && (spec.kind === 'range' || spec.kind === 'number') ? 'number' : spec && spec.kind === 'word' ? 'word' : 'any' };
        }
        if (/^more\./.test(prop)) return { kind: 'number' };
        if (['sourceA', 'sourceB', 'sourceC'].includes(prop)) {
            if (t.startsWith('math') || t === 'mux') return { kind: 'number' };
            if (t === 'cmp_rng') return { kind: 'number' };
            if (t.startsWith('cmp')) return { kind: 'any' };
        }
        if (prop === 'source' && t === 'move') return spec ? { domains: spec.vars } : { kind: 'any' };
        // [ADDED v3.96.2] OUT: what can take the result (OUT_DOMAINS).
        if (prop === 'target' && t.startsWith('math')) return { domains: OUT_DOMAINS.number, out: true };
        if (prop === 'target' && (t === 'mux' || (t === 'move' && (el.mode || 'value') === 'value' && el.moveKind !== 'action'))) {
            return { domains: OUT_DOMAINS.value, out: true };
        }
        return {};
    }

    /** [ADDED v3.96.0] MATH ADD, SUB, MUL and DIV: IN1, IN2 and IN3 ... up to IN8 (more) - each a value or a variable -
     *  added and removed here. With no input past IN2 the block has no more, as before. */
    _mathFields(el, slot) {
        const more = Array.isArray(el.more) ? el.more : [];
        const save = () => { this.core.pushHistory(); this._render(); };
        this._inField(slot, el, 'sourceA', 'IN1', { kind: 'number' });
        this._inField(slot, el, 'sourceB', 'IN2', { kind: 'number' });
        more.forEach((_v, i) => this._inField(slot, el, `more.${i}`, `IN${i + 3}`, { kind: 'number', remove: () => {
            const rest = more.filter((_x, j) => j !== i);
            if (rest.length) el.more = rest; else delete el.more;
            save();
        } }));
        if (MORE_INPUTS.has(el.type) && 2 + more.length < MAX_INPUTS) {
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><button type="button" class="btn btn-ghost in-add" id="inAdd">+ Add an input (IN${3 + more.length})</button></div>`);
            slot.querySelector('#inAdd').addEventListener('click', () => { el.more = [...more, '']; save(); });
        }
    }

    /** [ADDED v3.96.0] RAND and MOD: the two pins - a whole number or a variable each (_inField) - OUT, and for RAND the
     *  tick "never the number OUT holds now". */
    _calcFields(el, slot) {
        const rand = el.type === 'math_rand';
        this._inField(slot, el, 'sourceA', rand ? 'Smallest (IN1)' : 'IN1', { kind: 'number' });
        this._inField(slot, el, 'sourceB', rand ? 'Largest (IN2)' : 'Divided by (IN2)', { kind: 'number' });
        this._inField(slot, el, 'target', 'Into the variable (OUT)', { varOnly: true, out: true, domains: OUT_DOMAINS.number });
        if (rand) {
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp checkbox-grp"><input type="checkbox" id="inp_notSame" ${el.notSame ? 'checked' : ''}>`
                + '<label for="inp_notSame">Never the number OUT holds now</label></div>');
            slot.querySelector('#inp_notSame').addEventListener('change', e => { el.notSame = e.target.checked; this.core.pushHistory(); this._render(); });
            slot.insertAdjacentHTML('beforeend', '<div class="insp-note calc-note">Each run gives a whole number from IN1 to IN2, both included. Ticked, it is never the one OUT holds - a new color every time, from a MUX that reads OUT.</div>');
        } else {
            slot.insertAdjacentHTML('beforeend', '<div class="insp-note calc-note">The remainder of IN1 divided by IN2: a step that counts up, MOD 4, goes 0, 1, 2, 3 and again.</div>');
        }
        const why = this._calcProblem(el);
        if (why) slot.insertAdjacentHTML('beforeend', `<div class="insp-note why calc-why">${this._esc(why)}</div>`);
    }

    /** [ADDED v3.96.0] MUX: K, the inputs - a value or a variable each (_inField), added and removed - and OUT, a helper or
     *  a device with what it sets (Set), as a MOVE has them. */
    _muxFields(el, slot) {
        const inputs = Array.isArray(el.inputs) ? el.inputs : [];
        const save = () => { this.core.pushHistory(); this._render(); };
        this._inField(slot, el, 'sourceA', 'Input number K (from 0)', { kind: 'number' });
        const set = this._moveSet(el);
        const names = set && set.key === 'color_name';
        if (names) slot.insertAdjacentHTML('beforeend', `<datalist id="libiMuxColors">${COLOR_NAMES.map(n => `<option value="${n}"></option>`).join('')}</datalist>`);
        inputs.forEach((_v, i) => this._inField(slot, el, `inputs.${i}`, `IN${i}`, { list: names ? 'libiMuxColors' : '', remove: () => {
            el.inputs = inputs.filter((_x, j) => j !== i);
            save();
        } }));
        if (inputs.length < MAX_INPUTS) {
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><button type="button" class="btn btn-ghost in-add" id="inAdd">+ Add an input (IN${inputs.length})</button></div>`);
            slot.querySelector('#inAdd').addEventListener('click', () => { el.inputs = [...inputs, '']; save(); });
        }
        this._inField(slot, el, 'target', 'Into (OUT) - a helper, or a light, a fan ... and what it sets', { varOnly: true, out: true, domains: OUT_DOMAINS.value });
        if (set && !HELPER_SET_DOMAINS.has(set.domain)) {
            const keys = set.sets.includes(set.key) ? set.sets : [...set.sets, set.key];
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label for="propMuxKey">Set</label><select id="propMuxKey">${keys.map(k =>
                `<option value="${this._esc(k)}"${k === set.key ? ' selected' : ''}>${this._esc((MOVE_VALUES[k] || { name: k }).name)}</option>`).join('')}</select></div>`);
            slot.querySelector('#propMuxKey').addEventListener('change', e => { el.valueKey = e.target.value; save(); });
            const can = set.domain === 'light' ? this._lightNote(String(el.target || '').trim(), set.key) : '';
            if (can) slot.insertAdjacentHTML('beforeend', `<div class="insp-note light-note">${this._esc(can)}</div>`);
        }
        slot.insertAdjacentHTML('beforeend', '<div class="insp-note calc-note">K = 0 gives IN0, K = 1 gives IN1 ... A variable on K - a step that counts up with MOD, or a RAND - chooses another input on every run.'
            + (names ? ' Names that differ only in brightness - green and lime, blue and navy, purple and magenta - are one color on most lights.' : '') + '</div>');
        const why = this._calcProblem(el);
        if (why) slot.insertAdjacentHTML('beforeend', `<div class="insp-note why calc-why">${this._esc(why)}</div>`);
    }

    /** [ADDED v3.96.0] Why a MOVE that assigns a value cannot compile, in words, or '': a target that takes no value (a
     *  switch is switched by a coil), or a value its target cannot take (a word for a brightness). The compiler refuses
     *  the same (libi_to_yaml._move_value_action). A block read from Home Assistant that calls something else (service),
     *  and a scene - which sets any state - are not checked here. */
    _moveProblem(el, level) {
        if (!el || el.type !== 'move' || (el.mode || 'value') !== 'value' || el.moveKind === 'action' || el.service
            || level === 'scene') return '';
        const target = String(el.target || '').trim();
        if (!target || target === '?') return '';
        if (!ENTITY_ID_RE.test(target)) return 'OUT needs one entity: a helper, or a device that takes a value (a light, a fan, a cover ...).';
        const set = this._moveSet(el);
        if (!set) return `A ${target.split('.')[0]} has no value a MOVE can set. Turn it on and off with a coil, or keep the value in a helper (input_number, input_text, input_select).`;
        const spec = MOVE_VALUES[set.key];
        const src = String(el.source === undefined || el.source === null ? '' : el.source).trim();
        if (!spec || !src || ENTITY_ID_RE.test(src) || /\{[{%]/.test(src)) return '';
        if ((spec.kind === 'range' || spec.kind === 'number') && !Number.isFinite(Number(src))) return `${spec.name} takes a number.`;
        if (spec.kind === 'color' && !colorOf(src)) return `${spec.name} is #rrggbb or [r, g, b].`;
        return '';
    }

    /** [ADDED v3.96.0] What a light does with a value a MOVE gives it, as Home Assistant handles it (light/helper.py,
     *  filter_turn_on_params): a value the light cannot take is left out and the light is only turned on - and a
     *  brightness of 0, or a dim down to 0, turns it off. '' when it takes the value, or when Home Assistant does not
     *  say what the light can do (unavailable, a group of mixed lights). */
    _lightNote(target, key) {
        const st = this._hass && this._hass.states && this._hass.states[target];
        const attrs = (st && st.attributes) || {};
        const modes = Array.isArray(attrs.supported_color_modes) ? attrs.supported_color_modes : [];
        if (!modes.length) return '';
        const name = attrs.friendly_name || target;
        const dims = modes.some(m => m !== 'onoff');
        const colour = modes.some(m => COLOR_MODES.includes(m));
        if (String(key).startsWith('brightness') && !dims) {
            return `${name} only turns on and off: Home Assistant turns it on and leaves the brightness out (0 turns it off).`;
        }
        if (['rgb_color', 'color_name', 'hs_color', 'xy_color', 'rgbw_color', 'rgbww_color'].includes(key) && !colour) {
            return `${name} has no color: Home Assistant turns it on and leaves the color out.`;
        }
        if (key === 'color_temp_kelvin' && !modes.includes('color_temp')) {
            return colour ? `${name} has no white of its own: Home Assistant gives it the color of that temperature.`
                : `${name} has no color temperature: Home Assistant turns it on and leaves it out.`;
        }
        if (key === 'effect' && !((Number(attrs.supported_features) || 0) & 4)) {
            return `${name} has no effects: Home Assistant turns it on and leaves the effect out.`;
        }
        return '';
    }

    /** [ADDED v3.96.0] Why a contact drawn on a value never holds, or ''. A value (VALUE_DOMAINS) is never on or off: a
     *  contact waiting for on or off on one - or a P contact that does not start the rung - is red, as the compiler
     *  refuses it on what is never on (NEVER_ON_DOMAINS). A choice with on or off among its options, a text or a
     *  sensor holding on or off now, or one Home Assistant does not know, may be on: not red. A block read from Home
     *  Assistant (raw) is never red here - SAVE would be refused over an automation the user did not touch -
     *  the Inspector says it instead (_contactNote). */
    _contactProblem(el) {
        if (!el || el.raw || !this._neverHolds(el)) return '';
        return `${String(el.label).trim()} is never on or off, so this contact never holds. To start the rung when its value changes, make it a P contact; to compare it with a value, use a CMP block.`;
    }

    /** [ADDED v3.96.0] A contact on a value that waits for on or off (_contactProblem): true when it can never hold. */
    _neverHolds(el) {
        if (!el || !['contact_no', 'contact_nc', 'contact_p', 'contact_n'].includes(el.type)) return false;
        if (el.type === 'contact_p' && el.isTrigger) return false;
        const ent = String(el.label || '').trim();
        if (!ENTITY_ID_RE.test(ent)) return false;
        const domain = ent.split('.')[0];
        if (!VALUE_DOMAINS.has(domain)) return false;
        if (NEVER_ON_DOMAINS.has(domain)) return true;
        const st = this._hass && this._hass.states && this._hass.states[ent];
        if (!st) return false;
        const options = st.attributes && Array.isArray(st.attributes.options) ? st.attributes.options : [];
        return ![st.state, ...options].some(s => ['on', 'off'].includes(String(s).toLowerCase()));
    }

    /** [ADDED v3.96.0] What a contact on a value waits for: a P contact starting a rung, the moment its value changes -
     *  picked on the dashboard, typed, measured - and not when its device drops off (libi_to_yaml._change_trigger);
     *  one read from Home Assistant that waits for on or off on it, that it never holds. '' for any other. */
    _contactNote(el) {
        const ent = String((el && el.label) || '').trim();
        if (!ENTITY_ID_RE.test(ent) || !VALUE_DOMAINS.has(ent.split('.')[0])) return '';
        if (el.type === 'contact_p' && el.isTrigger) {
            if (['input_button', 'button'].includes(ent.split('.')[0])) return 'Starts the rung the moment it is pressed.';
            // [ADDED v3.96.2] One that may be on (a list of on, off and auto) fires on any change too - off as well.
            const mayBeOn = !NEVER_ON_DOMAINS.has(ent.split('.')[0]) && !this._neverHolds({ ...el, type: 'contact_no' })
                && !!(this._hass && this._hass.states && this._hass.states[ent]);
            return mayBeOn
                ? 'Starts the rung the moment its value changes - to any value, off too. For the moment it turns on, use a CMP = on.'
                : 'Starts the rung the moment its value changes - picked on a dashboard, typed or measured - and not when its device drops off.';
        }
        if (el.raw && this._neverHolds(el)) return `This check from Home Assistant waits for on or off, and ${ent} is never on or off: it never holds. It is saved as it is.`;
        return '';
    }

    /** [ADDED v3.96.0] The value of a MOVE that assigns one (the user, 2026-11-17: dimming, and a colour for an LED strip,
     *  fixed or from a variable). On a device - a light, a fan, a cover ... - what it sets (Set); then the value: a
     *  slider for a number, a palette for a colour, a field for a word - or a variable (a helper, a sensor, another
     *  light) read when the action runs. A template typed by hand keeps its text field. A scene takes no variable:
     *  Home Assistant reads no template in a scene. */
    _moveValueFields(el, slot) {
        const net = this.core.nets.find(n => n.id === (this._inspectedEl && this._inspectedEl.netId)) || {};
        const scene = this.core.netLevel(net) === 'scene';
        const set = this._moveSet(el);
        const device = !!set && !HELPER_SET_DOMAINS.has(set.domain);
        const key = scene ? (el.valueKey || '') : (set ? set.key : '');
        const spec = (key && MOVE_VALUES[key]) || null;
        const src = el.source === undefined || el.source === null ? '' : String(el.source);
        const isVar = !scene && !el.literal && ENTITY_ID_RE.test(src.trim());  // [CHANGED v3.96.2] literal: words
        const save = (v) => { el.source = v; this.core.pushHistory(); this._render(); };

        if (device && !scene) {
            const keys = set.sets.includes(set.key) ? set.sets : [...set.sets, set.key];
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label for="propMoveKey">Set</label><select id="propMoveKey">${keys.map(k =>
                `<option value="${this._esc(k)}"${k === set.key ? ' selected' : ''}>${this._esc((MOVE_VALUES[k] || { name: k }).name)}</option>`).join('')}</select></div>`);
            slot.querySelector('#propMoveKey').addEventListener('change', e => {
                const was = (MOVE_VALUES[set.key] || {}).kind;
                const now = (MOVE_VALUES[e.target.value] || {}).kind;
                el.valueKey = e.target.value;
                // A value of another kind does not carry over: 50 is no colour. A variable stays.
                if (!ENTITY_ID_RE.test(String(el.source === undefined || el.source === null ? '' : el.source).trim()) && was !== now) el.source = '';
                this.core.pushHistory();
                this._render();
            });
        }

        // [ADDED v3.96.0] What this light does with the value (_lightNote): many lights only turn on and off.
        const can = device && !scene && set.domain === 'light' ? this._lightNote(String(el.target || '').trim(), set.key) : '';
        if (can) slot.insertAdjacentHTML('beforeend', `<div class="insp-note light-note">${this._esc(can)}</div>`);

        if (isVar) {
            // [CHANGED v3.96.0] The variable chosen by category, as on every IN (_inField).
            this._inField(slot, el, 'source', 'Value from a variable', { domains: spec ? spec.vars : undefined, varOnly: true, noClear: true });
            slot.insertAdjacentHTML('beforeend', '<div class="fgrp"><button type="button" class="btn btn-ghost" id="moveFixed">Use a fixed value instead</button></div>');
            slot.querySelector('#moveFixed').addEventListener('click', () => save(''));
        } else if (spec && spec.kind === 'color' && (!src.trim() || colorOf(src))) {
            const rgb = colorOf(src);
            const swatches = COLOR_SWATCHES.map(([name, c]) => `<button type="button" class="swatch${rgb && listOf(rgb) === listOf(c) ? ' on' : ''}" data-rgb="${c.join(',')}" title="${this._esc(name)}" aria-label="${this._esc(name)}" style="background:${hexOf(c)}"></button>`).join('');
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp move-color"><label for="inp_color">${this._esc(spec.name)}</label>`
                + `<div class="color-row"><input type="color" id="inp_color" value="${hexOf(rgb || [255, 255, 255])}" aria-label="${this._esc(spec.name)}">`
                + `<span class="color-text" dir="ltr">${rgb ? listOf(rgb) : 'Pick a color'}</span></div><div class="swatches">${swatches}</div></div>`);
            slot.querySelector('#inp_color').addEventListener('change', e => { const c = colorOf(e.target.value); if (c) save(listOf(c)); });
            slot.querySelectorAll('.move-color .swatch').forEach(b => b.addEventListener('click', () => save(listOf(b.dataset.rgb.split(',').map(Number)))));
        } else if (spec && (spec.kind === 'range' || spec.kind === 'number') && (!src.trim() || Number.isFinite(Number(src)))) {
            const has = src.trim() !== '';
            const bounds = `${spec.min !== undefined ? ` min="${spec.min}"` : ''}${spec.max !== undefined ? ` max="${spec.max}"` : ''} step="${spec.step || 'any'}"`;
            const mid = spec.min !== undefined && spec.max !== undefined ? (spec.min + spec.max) / 2 : 0;
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp move-range"><label for="inp_moveNum">${this._esc(spec.name)}</label><div class="range-row">`
                + (spec.kind === 'range' ? `<input type="range" id="inp_moveRange"${bounds} value="${has ? Number(src) : mid}" aria-label="${this._esc(spec.name)}">` : '')
                + `<input type="number" id="inp_moveNum"${bounds} value="${has ? this._esc(src.trim()) : ''}" placeholder="?"></div></div>`);
            const range = slot.querySelector('#inp_moveRange');
            const num = slot.querySelector('#inp_moveNum');
            if (range) {
                range.addEventListener('input', () => { num.value = range.value; });
                range.addEventListener('change', () => save(range.value));
            }
            num.addEventListener('change', () => { if (num.value.trim() !== '') save(num.value.trim()); });
        } else if (spec && spec.kind === 'word' && !/\{[{%]/.test(src)) {
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label for="inp_moveText">${this._esc(spec.name)}</label>`
                + `<input type="text" id="inp_moveText" value="${this._esc(src)}" dir="auto"${spec.names ? ' list="libiColorNames"' : ''}>`
                + (spec.names ? `<datalist id="libiColorNames">${COLOR_NAMES.map(n => `<option value="${n}"></option>`).join('')}</datalist>` : '') + '</div>');
            slot.querySelector('#inp_moveText').addEventListener('change', e => save(e.target.value));
        } else {
            slot.insertAdjacentHTML('beforeend', `<div class="fgrp"><label id="lbl_source">Value or Template</label><textarea id="inp_source" rows="3" style="font-family:monospace;">${this._esc(src)}</textarea></div>`);
        }

        if (!isVar && !scene) {
            slot.insertAdjacentHTML('beforeend', '<div class="fgrp in-field"><label>Or the value of a variable</label><div class="in-row">'
                + '<button type="button" class="btn btn-ghost in-pick" id="moveVarPick" title="Choose a variable" aria-label="Or the value of a variable">Variable</button></div></div>');
            slot.querySelector('#moveVarPick').addEventListener('click', () => {
                const at = this._inspectedEl;
                if (at) this._openEntityPicker(at.netId, at.rungId, at.elId, 'source', spec ? { domains: spec.vars } : { kind: 'any' });
            });
        }
        const why = this._moveProblem(el, scene ? 'scene' : 'automation');
        if (why) slot.insertAdjacentHTML('beforeend', `<div class="insp-note move-why">${this._esc(why)}</div>`);
        if (device && !scene) {
            slot.insertAdjacentHTML('beforeend', '<div class="insp-note move-vars">A variable is changed on a dashboard: an input_number is a slider there, an input_select a list. A color comes from a text helper holding #rrggbb, a list of color names (Color by name), or another light and its color wheel.</div>');
        }
    }

    _validateEl(el, level = 'automation') {
        const errs = { el: false, lbl: false, src: false, tgt: false, srcA: false, srcB: false };
        // [CHANGED v3.96.0] 0 is a value: a MOVE of 0 (a blind closed to 0 %, a helper set to 0) was red as if empty.
        const isEmpty = (v) => v === undefined || v === null || v === '?' || String(v).trim() === '';
        
        if (['contact_no', 'contact_nc', 'contact_p', 'contact_n', 'coil', 'coil_s', 'coil_r', 'coil_t', 'wait'].includes(el.type)) { 
            if (isEmpty(el.label) && !el.raw_trigger) { errs.lbl = true; errs.el = true; } 
        } else if (el.type === 'move') { 
            const mode = el.mode || 'value';
            if (mode === 'tts') { if (isEmpty(el.tts)) { errs.src = true; errs.el = true; } }
            else if (isEmpty(el.source)) { errs.src = true; errs.el = true; }
            if (isEmpty(el.target)) { errs.tgt = true; errs.el = true; } 
        } else if (el.type === 'notify') { 
            if (isEmpty(el.source)) { errs.src = true; errs.el = true; } 
            if (isEmpty(el.target)) { errs.tgt = true; errs.el = true; } 
        } else if (el.type === 'cmp_rng') {
            if (isEmpty(el.sourceA)) { errs.srcA = true; errs.el = true; }
        } else if (['ctu'].includes(el.type)) { 
            if (isEmpty(el.source)) { errs.src = true; errs.el = true; } 
            if (isEmpty(el.value)) { errs.lbl = true; errs.el = true; } 
        } else if (el.type === 'mux') {
            // [ADDED v3.96.0] K, two inputs or more, none empty, and OUT (_calcProblem says which).
            if (isEmpty(el.sourceA)) { errs.srcA = true; errs.el = true; }
            if (isEmpty(el.target)) { errs.tgt = true; errs.el = true; }
            const inputs = (el.inputs || []);
            if (inputs.length < 2 || inputs.some(isEmpty)) { errs.src = true; errs.el = true; }
        } else if (el.type.startsWith('cmp') || el.type.startsWith('math')) { 
            if (el.tplId && isEmpty(el.sourceB)) return errs;
            if (['time', 'weekday', 'datetime', 'sun'].includes(String(el.sourceA)) && !isEmpty(el.sourceB)) return errs;
            if (isEmpty(el.sourceA) && !el.raw_trigger && !el.raw) { errs.srcA = true; errs.el = true; } 
            if (isEmpty(el.sourceB) && !el.raw_trigger && !el.raw) { errs.srcB = true; errs.el = true; } 
            if (el.type.startsWith('math') && isEmpty(el.target)) { errs.tgt = true; errs.el = true; } 
            if (el.type.startsWith('math') && (el.more || []).some(isEmpty)) { errs.src = true; errs.el = true; }
        } else if (el.type.startsWith('timer')) { 
            if (isEmpty(el.label)) { errs.lbl = true; errs.el = true; } 
        }
        // [ADDED v3.87.0] A notify target Home Assistant cannot call is red: Home Assistant saves it, and nothing is sent.
        if (this._sendsMessage(el) && !errs.tgt && this._notifyTarget(el.target).problem) { errs.tgt = true; errs.el = true; }
        // [ADDED v3.96.0] A MOVE to what takes no value, or with a value its target cannot take: red, and the Inspector
        // says why (_moveProblem). The compiler refuses it too.
        if (this._moveProblem(el, level)) {
            if (this._moveSet(el)) errs.src = true; else errs.tgt = true;
            errs.el = true;
        }
        // [ADDED v3.96.0] An EVERY that cannot start its rung (_patternProblem).
        if (this._patternProblem(el)) { errs.srcB = true; errs.el = true; }
        // [ADDED v3.96.0] A block of the Math group that cannot compile (_calcProblem): red where it is wrong.
        const calc = this._calcProblem(el);
        if (calc) {
            if (/^(RAND|MOD) puts|has no value/.test(calc)) errs.tgt = true; else if (/^K is/.test(calc)) errs.srcA = true; else errs.src = true;
            errs.el = true;
        }
        // [ADDED v3.96.0] A contact drawn on a value never holds (_contactProblem): red, and the Inspector says why.
        if (this._contactProblem(el)) { errs.lbl = true; errs.el = true; }
        return errs;
    }

    _formatDisplayVal(val, stripDomain = false) {
        if (val === 0) return '0';
        if (!val) return '?';
        if (Array.isArray(val)) return this._esc(val.join(' '));
        if (typeof val === 'object') return '…';
        let str = String(val).replace(/\s+/g, ' ').trim();
        if (stripDomain && str.includes('.') && !str.includes(' ') && isNaN(str) && !str.includes('{')) {
            str = str.split('.').slice(1).join('.');
        }
        const LIMIT = 46;
        if (str.length > LIMIT) str = str.slice(0, LIMIT - 1) + '…';
        return this._esc(str);
    }

    _esc(v) {
        return String(v === undefined || v === null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    _rungNotesHtml(net) {
        if (!net.rungs || !net.rungs.length) return '';
        const rows = net.rungs.map((r, i) => `
            <div class="rung-note">
                <button class="rung-note-num" data-nid="${net.id}" data-rid="${r.id}" title="Show this rung">${i + 1}</button>
                <input type="text" class="rung-comment-input" data-nid="${net.id}" data-rid="${r.id}"
                       value="${this._esc(r.comment || '')}" placeholder="Describe this rung's logic..." />
            </div>`).join('');
        return `<div class="rung-notes">${rows}</div>`;
    }

    _netHtml(net, index) {
        const isCol = net.collapsed ? 'collapsed' : '';
        const rungsHtml = this._netCanvasHtml(net);
        const syncBadge = net.ha_id ? `<span style="font-size:11px; background:#e3f2fd; color:#0288d1; padding:2px 6px; border-radius:4px; margin-left:8px;" title="Linked to HA ID: ${this._esc(net.ha_id)}">🔗 Linked</span>` : '';
        // [ADDED v3.5.0] The kind of logic is written next to the name, because the same drawing means
        // different things in an automation, in a script and in a scene.
        const level = this.core.netLevel(net);
        const levelStyles = {
            automation: { text: 'Automation', bg: '#e8f5e9', fg: '#2e7d32', tip: 'Reactive logic. Needs a trigger. Compiled into libi_automations.yaml' },
            script: { text: 'Script', bg: '#fff8e1', fg: '#ef6c00', tip: 'A subroutine. No triggers. Compiled into libi_scripts.yaml' },
            scene: { text: 'Scene', bg: '#f3e5f5', fg: '#6a1b9a', tip: 'A snapshot. Value assignments only. Compiled into libi_scenes.yaml' },
        };
        const lv = levelStyles[level] || levelStyles.automation;
        const levelBadge = `<span style="font-size:11px; font-weight:800; background:${lv.bg}; color:${lv.fg}; padding:2px 6px; border-radius:4px; margin-left:8px;" title="${lv.tip}">[${lv.text}]</span>`;
        
        return `
        <div class="net ${isCol}${this._selectedNetId === net.id && this._varsScope === 'net' ? ' net-selected' : ''}" data-nid="${net.id}">
            <div class="net-hdr" data-tog="${net.id}">
                <div class="net-hdr-l">
                    <span style="color:var(--success-color,#4caf50);">●</span>
                    <div class="net-name" data-sel="${this._esc(net.id)}" title="Click to show the variables of this NET">
                        <span style="font-weight:900; margin-right:4px;">NET&nbsp;${index + 1}</span>
                        <input type="text" class="net-name-input" data-nid="${this._esc(net.id)}" value="${this._esc(net.name)}" title="Click to rename" placeholder="Automation Name" />
                        ${levelBadge}
                        ${net.source === 'orphan' ? `<span style="font-size:11px; font-weight:700; background:#fdecea; color:#c62828; padding:2px 6px; border-radius:4px; margin-left:8px;" title="${this._esc(net.source_note || '')}">⚠ Orphan</span>` : ''}
                        ${syncBadge}
                        ${this._versionBadgeHtml(net)}
                    </div>
                </div>
                <div class="net-hdr-r net-fold" title="${net.collapsed ? 'Unfold this NET' : 'Fold this NET'}">
                    <span class="chevron" style="font-size:12px; color:var(--secondary-text-color, #888);">${net.collapsed ? '▼' : '▲'}</span>
                </div>
            </div>
            ${this.online.enabled ? `<div class="net-monitor" data-nid="${this._esc(net.id)}"></div>` : ''}
            <div class="net-body" style="flex-direction:column;">
                <div class="net-toolbar">
                    <button class="ha-text-btn load-net-btn" data-nid="${net.id}" title="Load an automation, a script or a scene from Home Assistant">📥 LOAD YAML / AUTO</button>
                    <!-- [ADDED v3.6.0] The kind of logic sits next to the load button, because it is the
                         first decision about a net and it changes which rules the linter applies. -->
                    <select class="net-level-select" data-nid="${net.id}" title="${lv.tip}"
                            style="margin-left:8px; padding:5px 8px; border-radius:6px; font-size:12px; font-weight:700;
                                   border:1px solid ${lv.fg}44; background:${lv.bg}; color:${lv.fg}; cursor:pointer;">
                        <option value="automation" ${level === 'automation' ? 'selected' : ''}>⚡ Automation</option>
                        <option value="script" ${level === 'script' ? 'selected' : ''}>📜 Script</option>
                        <option value="scene" ${level === 'scene' ? 'selected' : ''}>🎬 Scene</option>
                    </select>
                    <div style="flex:1"></div>
                    ${this._netStateHtml(net)}
                    <div class="net-menu-wrapper">
                        <button class="net-kebab" data-menu-id="${net.id}">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z"/></svg>
                        </button>
                        <div class="net-menu-dropdown" id="dropdown-${net.id}">
                            <button class="net-menu-item show-yaml-btn" data-nid="${net.id}">📄 Show as YAML</button>
                            <button class="net-menu-item card-net-btn" data-nid="${this._esc(net.id)}">📊 Dashboard card</button>
                            <button class="net-menu-item versions-net-btn" data-nid="${this._esc(net.id)}">🕘 Versions</button>
                            <button class="net-menu-item duplicate-net-btn" data-nid="${net.id}">⧉ Duplicate Net</button>
                            <button class="net-menu-item danger delete-net-btn" data-nid="${this._esc(net.id)}">🗑️ Delete NET…</button>
                        </div>
                    </div>
                </div>
                ${this._rungNotesHtml(net)}
                <div style="display:flex; align-items:stretch; padding:16px 0;">
                    <div class="rail rail-l"></div>
                    <div class="rungs">
                        ${rungsHtml}
                        <button class="ha-text-btn" id="addRungBtn" data-nid="${net.id}" style="align-self:flex-start; margin-left:16px;">➕ Add Rung</button>
                        ${this._netNoticeHtml(net)}
                    </div>
                    <div class="rail rail-r"></div>
                </div>
            </div>
        </div>`;
    }

    // [ADDED v3.47.0] The version of this net that runs in Home Assistant. When an earlier version was
    // chosen, the newest one is named next to it, so it is clear that the newest is not the one running.
    _versionBadgeHtml(net) {
        const v = (this._versions || {})[net.id];
        if (!v || !v.active) return '';
        const older = v.latest && v.active !== v.latest;
        const text = older ? `V${v.active} · newest V${v.latest}` : `V${v.active}`;
        const tip = older ? `Version ${v.active} runs in Home Assistant. Version ${v.latest} is newer. Click to choose a version.`
                          : `Version ${v.active} runs in Home Assistant. Click to see the earlier versions.`;
        return `<button class="ver-badge${older ? ' older' : ''}" data-nid="${this._esc(net.id)}" title="${this._esc(tip)}">${this._esc(text)}</button>`;
    }

    _versionsDialogHtml() {
        const vm = this._verModal || {};
        const net = this.core.nets.find(n => n.id === vm.nid);
        // [CHANGED v3.85.0] V1 of an automation opened in LIBI is the original as Home Assistant had it, V2 its copy.
        const reasons = { opened: 'Recorded when the project was opened', saved: 'Saved from LIBI', external: 'Changed outside LIBI',
            original: 'The original, as it was in Home Assistant when it was first opened in LIBI', copy: 'A copy of the original, to work on' };
        const muted = 'font-size:13px; color:var(--secondary-text-color, #757575); margin:0;';
        let body;
        if (vm.loading) body = `<p style="${muted}">Loading the versions…</p>`;
        else if (vm.error) body = `<p class="ver-error">${this._esc(vm.error)}</p>`;
        else if (!(vm.versions || []).length) body = `<p style="${muted}">No versions yet. The first one is recorded when this net is saved and compiled.</p>`;
        else body = `<div class="auto-list ver-list">${vm.versions.map(v => {
            const running = v.v === vm.active;
            let when = String(v.saved || '');
            try { when = new Date(v.saved).toLocaleString(); } catch (err) { /* keep the stored text */ }
            return `<div class="ver-item${running ? ' running' : ''}">
                <div class="ver-row">
                    <span class="ver-num">V${this._esc(v.v)}</span>
                    ${v.original ? '<span class="ver-original">Original</span>' : ''}
                    <span class="ver-when">${this._esc(when)}</span>
                    ${running ? '<span class="ver-run">● Runs in Home Assistant</span>' : ''}
                    <span style="flex:1"></span>
                    <button class="btn ver-use" data-v="${this._esc(v.v)}">Put on the canvas</button>
                </div>
                <div class="ver-why">${this._esc(reasons[v.reason] || v.reason || '')}${v.name ? ' · ' + this._esc(v.name) : ''}</div>
                <details class="ver-yaml"><summary>YAML</summary><pre dir="ltr">${this._esc(v.yaml || '')}</pre></details>
            </div>`;
        }).join('')}</div>`;
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal ver-modal">
            <h2 class="modal-title" dir="auto">Versions · ${this._esc(net ? net.name : '')}</h2>
            <p style="${muted}">Every save that changes this net keeps the version before it. Putting a version on the canvas does not change Home Assistant yet: SAVE &amp; COMPILE makes it the version that runs. When no version is chosen, the newest saved version is the one that runs.</p>
            ${body}
            <div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Close</button></div>
        </div></div>`;
    }

    async _openVersions(nid) {
        this.shadowRoot.querySelectorAll('.net-menu-dropdown.show').forEach(d => d.classList.remove('show'));
        this._verModal = { nid, loading: true, versions: [], active: 0 };
        this._modal = 'net_versions';
        this._render();
        if (!this._project || !this._hass || !this._hass.connection) {
            this._verModal = { nid, versions: [], active: 0, error: 'Versions belong to a project. Save the project first.' };
        } else {
            try {
                const res = await this._hass.connection.sendMessagePromise({ type: 'libi/net_versions', slug: this._project.slug, net_id: nid });
                this._verModal = { nid, versions: (res && res.versions) || [], active: (res && res.active) || 0 };
            } catch (err) {
                // An updated panel talking to a Home Assistant that still runs the previous LIBI: the
                // JavaScript is new after a refresh, the Python only after a restart.
                const stale = err && err.code === 'unknown_command';
                this._verModal = { nid, versions: [], active: 0, error: stale
                    ? 'LIBI was updated, but Home Assistant still runs the previous version. Restart Home Assistant (Settings ▸ System ▸ Restart); opening the project afterwards records V1 of every net.'
                    : 'The versions could not be read: ' + (err && err.message ? err.message : err) };
            }
        }
        if (this._modal === 'net_versions' && this._verModal && this._verModal.nid === nid) this._render();
    }

    // Replaces the net on the canvas with the chosen version. The net keeps its place, its id and the
    // automation it is linked to, so the save that follows overwrites the same automation in Home
    // Assistant and the backend recognises the YAML as that earlier version instead of a new one.
    _useVersion(number) {
        const vm = this._verModal || {};
        const at = this.core.nets.findIndex(n => n.id === vm.nid);
        const ver = (vm.versions || []).find(x => Number(x.v) === number);
        if (at < 0 || !ver || !ver.net) return;
        const cur = this.core.nets[at];
        const copy = this.core.duplicateNet(ver.net);
        copy.id = cur.id;
        copy.name = ver.net.name || cur.name;
        const haId = cur.ha_id || ver.net.ha_id;
        if (haId) copy.ha_id = haId; else delete copy.ha_id;
        delete copy.source;
        delete copy.source_note;
        this.core.nets[at] = copy;
        this.core.repairAST();
        this.core.pushHistory();
        this._projectDirty = true;
        this._inspectedEl = null;
        this._modal = null;
        this._verModal = null;
        this._render();
        alert(`V${number} is on the canvas. Press SAVE & COMPILE to make it the version that runs in Home Assistant.`);
    }

    _netCanvasHtml(net) {
        // [ADDED v3.94.3] Traces writes lines under each block: room for them, so none is cut or covers the rung below.
        this.core.liveRoom = this.online && this.online.enabled ? LIVE_ROOM : 0;
        const L = this.core.layoutNet(net);
        this._netLayout = this._netLayout || {};
        this._netLayout[net.id] = L;

        const svgPaths = L.lines.map(l => l.link
            ? `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#7e57c2" stroke-width="${l.w}"/>`
            : `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#d0d0d0" stroke-width="${l.w}"/>`).join('');
        const svgWire = `<svg class="rung-wire-svg" width="${L.width}" height="${L.height}" style="position:absolute;left:0;top:0;pointer-events:none;z-index:1;">${svgPaths}</svg>`;

        const bands = L.rungs.map(r => `<div class="rung" data-nid="${net.id}" data-rid="${r.id}"
            style="position:absolute; left:0; top:${r.top}px; width:100%; height:${r.height}px; pointer-events:none;"></div>`).join('');

        const handles = L.linkHandles.map(h => `<button class="link-cut" data-nid="${net.id}" data-lid="${h.id}"
            title="Remove this connection" style="left:${h.x - 9}px; top:${h.y - 9}px;">✕</button>`).join('');

        return `
        <div class="rung-scroll net-canvas" data-nid="${net.id}">
            <div class="rung-wire" style="height:${L.height}px;min-height:${L.height}px;min-width:${L.width}px;">
                ${svgWire}
                ${bands}
                ${this._netLayoutHtml(L, net.id)}
                ${handles}
            </div>
        </div>`;
    }

    _netLayoutHtml(L, netId) {
        let html = '';
        for (const n of L.nodes) {
            if (n.kind === 'repeat-frame') {
                html += `<div class="repeat-sequence-wrapper" style="left:${n.x}px; top:${n.y - 20}px; width:${n.w}px; height:${Math.max(n.h - 20, 40)}px; z-index:0;"></div>`;
            } else if (n.kind === 'parallel') {
                html += this._elHtml(n.el, netId, n.rungId, n.path, { x: n.x, y: n.y, w: n.w, h: n.h, kind: 'parallel' });
            }
        }
        for (const n of L.nodes) {
            if (n.kind === 'el' || n.kind === 'repeat' || n.kind === 'repeat-end') {
                html += this._elHtml(n.el, netId, n.rungId, n.path, { x: n.x, y: n.y, w: n.w, kind: n.kind });
            }
        }
        for (const d of L.dots) {
            html += `<button class="wire-ins" data-nid="${netId}" data-rid="${d.rungId}" data-path="${d.path}" data-par="${d.par || ''}" data-bidx="${d.bidx >= 0 ? d.bidx : ''}" style="left:${d.x}px; top:${d.y - 8}px;">+</button>`;
        }
        return html;
    }

    _layoutHtml(L, netId, rungId) {
        let html = '';

        for (const n of L.nodes) {
            if (n.kind === 'repeat-frame') {
                html += `<div class="repeat-sequence-wrapper" style="left:${n.x}px; top:${n.y - 20}px; width:${n.w}px; height:${Math.max(n.h - 20, 40)}px; z-index:0;"></div>`;
            } else if (n.kind === 'parallel') {
                html += this._elHtml(n.el, netId, rungId, n.path, { x: n.x, y: n.y, w: n.w, h: n.h, kind: 'parallel' });
            }
        }

        for (const n of L.nodes) {
            if (n.kind === 'el') {
                html += this._elHtml(n.el, netId, rungId, n.path, { x: n.x, y: n.y, w: n.w, kind: 'el' });
            } else if (n.kind === 'repeat') {
                html += this._elHtml(n.el, netId, rungId, n.path, { x: n.x, y: n.y, w: n.w, kind: 'repeat' });
            } else if (n.kind === 'repeat-end') {
                html += this._elHtml(n.el, netId, rungId, n.path, { x: n.x, y: n.y, w: n.w, kind: 'repeat-end' });
            }
        }

        for (const d of L.dots) {
            html += `<button class="wire-ins" data-nid="${netId}" data-rid="${rungId}" data-path="${d.path}" data-par="${d.par || ''}" data-bidx="${d.bidx >= 0 ? d.bidx : ''}" style="left:${d.x}px; top:${d.y - 8}px;">+</button>`;
        }

        return html;
    }

    _rungElementsHtml(elements, pathPrefix, netId, rungId, isRoot = false) {
        const dotStyle = !isRoot ? 'style="margin-left: 16px;"' : '';
        let inner = `<button class="wire-ins" data-nid="${netId}" data-rid="${rungId}" data-path="${pathPrefix}0" ${dotStyle}>+</button>`;
        elements.forEach((el, i) => {
            inner += this._elHtml(el, netId, rungId, `${pathPrefix}${i}`);
            inner += `<button class="wire-ins" data-nid="${netId}" data-rid="${rungId}" data-path="${pathPrefix}${i + 1}">+</button>`;
        });
        return inner;
    }

    _elHtml(el, netId, rungId, path, pos = null) {
        const isSelected = this._inspectedEl && this._inspectedEl.elId === el.id;
        const errs = this._validateEl(el, this.core.netLevel(this.core.nets.find(n => n.id === netId) || {}));
        const hasStructErr = el.structuralError ? true : false;
        const isTriggerClass = el.isTrigger ? 'is-trigger ' : '';
        const selClass = (isSelected ? 'selected ' : '') + (errs.el || hasStructErr ? 'has-error ' : '') + isTriggerClass;
        
        const errTooltip = hasStructErr ? `<div class="err-tooltip">⚠️ ${this._esc(el.structuralError)}</div>` : '';
        // [CHANGED v3.25.0] Both badges sit under the block. A trigger and a continue on error can
        // never be the same block, so they never collide.
        const triggerLabelHtml = el.isTrigger ? `<div class="trigger-bottom-lbl">Trigger</div>`
            : (el.continueOnError ? `<div class="coe-bottom-lbl" title="continue_on_error: the rung carries on to the next checks even if this fails or the entity is unavailable">continue if error</div>` : '');

        const ANCHOR = this.core.LAY.ANCHOR;
        const posStyle = pos ? `position:absolute; left:${pos.x}px; top:${pos.y - ANCHOR}px; margin:0; ` : '';

        const elWidth = this.core.getElW(el);

        if (pos && pos.kind === 'parallel') {
            return `<div class="libi-el libi-parallel ${selClass} ${el.closed ? 'closed' : 'open'}" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}" style="position:absolute; left:${pos.x}px; top:${pos.y - ANCHOR}px; margin:0; width:${pos.w}px; height:${pos.h + ANCHOR}px; z-index:1; overflow:visible;">${errTooltip}</div>`;
        }

        if (pos && pos.kind === 'repeat') {
            return `
            <div class="libi-el ${selClass}" style="${posStyle} width: 70px;" draggable="true" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}">
                <div class="el-ico" style="border-color:#9c27b0;color:#9c27b0;">
                    <span style="font-weight:900;font-size:12px;">[ REP</span>
                </div>
                ${errTooltip}
            </div>`;
        }

        if (pos && pos.kind === 'repeat-end') {
            return `
            <div class="libi-el" style="${posStyle} width: 70px;" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}-end">
                <div class="el-ico" style="border-color:#9c27b0;color:#9c27b0;">
                    <span style="font-weight:900;font-size:12px;">] END</span>
                </div>
            </div>`;
        }

        if (pos) {
            const innerBody = this._elBody(el, errs);
            return `<div class="libi-el ${selClass}" style="${posStyle} width: ${elWidth}px;" draggable="true" title="${this._esc(this.core.elementTooltip(el, this._hass))}" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}">${innerBody}${triggerLabelHtml}${errTooltip}</div>`;
        }

        if (el.type === 'repeat') {
            const innerHtml = this._rungElementsHtml(el.sequence, `${path}.seq.`, netId, rungId);
            return `
            <div class="libi-el ${selClass}" style="width: 70px;" draggable="true" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}">
                <div class="el-ico" style="border-color:#9c27b0;color:#9c27b0;">
                    <span style="font-weight:900;font-size:12px;">[ REP</span>
                </div>
                ${errTooltip}
            </div>
            <div class="repeat-sequence-wrapper">${innerHtml}</div>
            <div class="libi-el" style="width: 70px;" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}-end">
                <div class="el-ico" style="border-color:#9c27b0;color:#9c27b0;">
                    <span style="font-weight:900;font-size:12px;">] END</span>
                </div>
            </div>`;
        }
        
        if (el.type === 'parallel') {
            let maxW = 16; 
            if (el.closed) {
                for (let j = 0; j < el.branches.length; j++) maxW = Math.max(maxW, this.core.calcWidthPx(el.branches[j]));
            } else {
                for (let j = 0; j < el.branches.length; j++) maxW = Math.max(maxW, this.core.calcWidthPx(el.branches[j]));
            }
            
            let branchesHtml = ''; 
            let currentDepth = 0;
            
            for (let bIdx = 0; bIdx < el.branches.length; bIdx++) {
                let b = el.branches[bIdx]; 
                let bHtml = this._rungElementsHtml(b, `${path}.b${bIdx}.`, netId, rungId, false);
                
                branchesHtml += `
                <div class="parallel-branch" data-branch="${bIdx}" style="position: absolute; top: ${currentDepth}px; left: 0; display: inline-flex; align-items: flex-start; min-width: 16px;">
                    ${bHtml}
                </div>`;
                currentDepth += this.core.calcHeightPx(b);
            }
            return `<div class="libi-el libi-parallel ${selClass} ${el.closed ? 'closed' : 'open'}" data-eid="${el.id}" style="position: relative; width: ${maxW}px; height: ${currentDepth}px; z-index: 10; overflow: visible;">${branchesHtml}${errTooltip}</div>`;
        }

        const innerBody = this._elBody(el, errs);

        // [ADDED v3.9.0] The hover sits on the block itself too, so a MOVE ACTION with many targets
        // lists them all by name from anywhere on it, not only over the little label box.
        const blockTip = this._esc(this.core.elementTooltip(el, this._hass));
        return `<div class="libi-el ${selClass}" style="width: ${elWidth}px;" draggable="true" title="${blockTip}" data-nid="${netId}" data-rid="${rungId}" data-eid="${el.id}">${innerBody}${triggerLabelHtml}${errTooltip}</div>`;
    }

    // [ADDED v3.12.0] Reads a saved number, clamped, and never throws when storage is unavailable.
    // [ADDED v3.16.0] Every entity a drawing points at. With no net given it is the whole project,
    // with one it is just that net, which is what the default view of the bar shows.
    _netEntities(net) {
        const found = new Set();
        const add = (v) => {
            const s = String(v == null ? '' : v).replace(/\s*\+\d+$/, '').trim();
            if (/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(s)) found.add(s);
        };
        this._eachElement(net, el => {
            ['label', 'target', 'source', 'sourceA', 'sourceB'].forEach(k => add(el[k]));
            const spec = (el.targetSpec || {}).entity_id;
            (Array.isArray(spec) ? spec : (spec ? [spec] : [])).forEach(add);
        });
        // Variables made for this net but not yet placed on a rung still belong to it.
        (net.vars || []).forEach(add);
        return found;
    }

    _projectEntities() {
        const all = new Set();
        (this.core.nets || []).forEach(n => this._netEntities(n).forEach(e => all.add(e)));
        return all;
    }

    // The net the bar is scoped to: the one holding the selected element, else the first one.
    // [CHANGED v3.86.0] The NET chosen last - its title or one of its elements clicked - comes first.
    _currentNet() {
        if (this._selectedNetId) {
            const n = this.core.nets.find(x => x.id === this._selectedNetId);
            if (n) return n;
        }
        if (this._inspectedEl) {
            const n = this.core.nets.find(x => x.id === this._inspectedEl.netId);
            if (n) return n;
        }
        if (this._inspectedNetYaml) {
            const n = this.core.nets.find(x => x.id === this._inspectedNetYaml);
            if (n) return n;
        }
        return (this.core.nets || [])[0] || null;
    }

    _varsRows() {
        const states = (this._hass && this._hass.states) || {};
        const net = this._currentNet();
        // [CHANGED v3.86.0] Or every NET of the project, when its name was clicked.
        const scoped = this._varsScope === 'project' ? this._projectEntities()
            : (this._varsScope === 'net' && net ? this._netEntities(net) : null);
        const q = String(this._varsQuery || '').trim().toLowerCase();

        let ids = scoped ? [...scoped] : Object.keys(states);
        if (!scoped && this._varsFilter === 'ALL') {
            // Showing the whole house with no filter would be thousands of rows, so only the
            // helpers are listed until a filter or a search narrows it.
            ids = ids.filter(e => HELPER_DOMAINS.includes(e.split('.')[0]));
        }
        return ids
            .filter(e => this._varsFilter === 'ALL' || varTypeOf(e, this._hass) === this._varsFilter)
            .filter(e => {
                if (!q) return true;
                const nm = (this.core.friendlyName(e, this._hass) || '').toLowerCase();
                return e.toLowerCase().includes(q) || nm.includes(q);
            })
            .sort();
    }

    _varsRowHtml(entityId) {
        const st = (this._hass && this._hass.states && this._hass.states[entityId]) || null;
        const name = this.core.friendlyName(entityId, this._hass) || entityId.split('.').slice(1).join('.');
        const domain = entityId.split('.')[0];
        const type = varTypeOf(entityId, this._hass);
        const objectId = entityId.split('.').slice(1).join('.');
        const stored = HELPER_DOMAINS.includes(domain) && this._helperIds[domain] && this._helperIds[domain][objectId];
        const typeCell = type === 'HA'
            ? `<span class="type-tag type-HA" title="An ordinary Home Assistant entity, not a variable LIBI can change">HA</span>`
            : `<select class="vars-type" data-eid="${this._esc(entityId)}" ${stored ? '' : 'disabled'} title="${stored ? 'Change the type of this variable' : 'Written in YAML, so LIBI cannot change it'}">
                    ${VAR_TYPE_KEYS.map(k => `<option value="${k}" ${k === type ? 'selected' : ''}>${k}</option>`).join('')}
               </select>`;
        return `<tr class="vars-drag" draggable="true" data-eid="${this._esc(entityId)}" title="Drag onto a pin or a block to use it there">
            <td class="grab">⠿</td>
            <td class="c-name" dir="auto">${this._esc(name)}</td>
            <td class="c-eid">${this._esc(entityId)}</td>
            <td>${typeCell}</td>
            <td class="c-val">${st ? this._esc(String(st.state).slice(0, 16)) : '—'}</td>
            <td class="c-act"><button class="vars-del" data-eid="${this._esc(entityId)}" ${stored ? '' : 'disabled'} title="${stored ? 'Delete this variable' : 'Written in YAML, so it cannot be removed from here'}">🗑</button></td>
        </tr>`;
    }

    _varsBarHtml() {
        const net = this._currentNet();
        const rows = this._varsRows();
        const projectCount = this._projectEntities().size;

        const chip = (id, label, on, title) =>
            `<button class="vars-chip${on ? ' on' : ''}" id="${id}" title="${this._esc(title || '')}">${this._esc(label)}</button>`;
        const filterChips = ['ALL', ...VAR_TYPE_KEYS, 'HA']
            .map(k => `<button class="vars-chip vars-filter${this._varsFilter === k ? ' on' : ''}" data-f="${k}" title="${this._esc(k === 'ALL' ? 'Every type' : (VAR_TYPES[k] ? VAR_TYPES[k].title : 'Entities of Home Assistant that are not LIBI variables'))}">${k}</button>`)
            .join('');

        const table = rows.length
            ? `<table class="vars-table"><thead><tr>
                    <th style="width:22px;"></th><th>Name</th><th>Entity</th><th style="width:110px;">Type</th><th style="width:110px;">Value</th><th style="width:44px;"></th>
               </tr></thead><tbody>${rows.map(e => this._varsRowHtml(e)).join('')}</tbody></table>`
            : `<div class="vars-empty">${this._varsScope === 'net'
                    ? (net ? `This net uses no variables yet. Make one below and it is added to ${this._esc(net.name)}.` : 'There is no net to scope to yet.')
                    : this._varsScope === 'project' && !projectCount
                        ? 'The NETs of this project use no variables yet.'
                        : 'Nothing matches. Try another filter or another word.'}</div>`;

        const body = this._varsTab === 'search'
            ? `<div class="vars-filters">
                    <input type="text" id="varsQuery" placeholder="Search this project and all of Home Assistant" value="${this._esc(this._varsQuery)}" dir="auto" />
                    ${this._varsQuery ? '<button class="vars-chip" id="varsClear">Clear</button>' : ''}
                    <div class="vars-sep"></div>${filterChips}
               </div>
               ${(() => {
                    const q = String(this._varsQuery || '').trim().toLowerCase();
                    const states = (this._hass && this._hass.states) || {};
                    const inProj = this._projectEntities();
                    const match = (e) => {
                        if (this._varsFilter !== 'ALL' && varTypeOf(e, this._hass) !== this._varsFilter) return false;
                        if (!q) return true;
                        const nm = (this.core.friendlyName(e, this._hass) || '').toLowerCase();
                        return e.toLowerCase().includes(q) || nm.includes(q);
                    };
                    const mine = [...inProj].filter(match).sort();
                    const rest = Object.keys(states).filter(e => !inProj.has(e) && match(e)).sort().slice(0, 120);
                    const sect = (title, list) => list.length
                        ? `<div class="vars-group-title" style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--secondary-text-color, #9e9e9e);margin:8px 0 2px;">${this._esc(title)} · ${list.length}</div>
                           <table class="vars-table"><tbody>${list.map(e => this._varsRowHtml(e)).join('')}</tbody></table>` : '';
                    if (!mine.length && !rest.length) return '<div class="vars-empty">Nothing matches that.</div>';
                    return sect('In this project', mine) + sect('Everywhere in Home Assistant', rest);
               })()}`
            : `<div class="vars-filters">
                    ${chip('varsScopeNet', net ? `Net · ${net.name}` : 'This net', this._varsScope === 'net', 'Only the variables this net uses')}
                    ${chip('varsScopeProject', this._project ? `Project · ${this._project.name}` : 'All NETs', this._varsScope === 'project', 'The variables of every NET of this project')}
                    ${chip('varsScopeAll', `All of Home Assistant`, this._varsScope === 'all', 'Every variable in the house')}
                    <div class="vars-sep"></div>${filterChips}
               </div>
               ${table}
               <div class="vars-new">
                    <input type="text" class="name" id="varsNewName" placeholder="New variable name" value="${this._esc(this._varsNewName)}" dir="auto" />
                    <select id="varsNewType">${VAR_TYPE_KEYS.map(k => `<option value="${k}" ${this._varsNewType === k ? 'selected' : ''}>${k} · ${VAR_TYPES[k].domain}</option>`).join('')}</select>
                    <button class="btn" id="varsCreate">Add variable</button>
                    <div class="note">${net ? `It is created in Home Assistant and listed under ${this._esc(net.name)} straight away.` : 'Make a net first so the variable has somewhere to belong.'}</div>
               </div>`;


        return `<div class="vars-bar${this._varsOpen ? '' : ' rail'}" id="varsBar">
            <div class="vars-grip" id="varsGrip" title="Drag to resize. Double click to reset."></div>
            <div class="vars-top">
                <span class="vars-title">Variables</span>
                <div class="vars-tabs">
                    <button class="vars-tab${this._varsTab === 'helper' ? ' on' : ''}" id="varsTabHelper">Helper</button>
                    <button class="vars-tab${this._varsTab === 'vars' ? ' on' : ''}" id="varsTabVars">Variables<span class="n">${rows.length}</span></button>
                    <button class="vars-tab${this._varsTab === 'search' ? ' on' : ''}" id="varsTabSearch">Search<span class="n">${projectCount}</span></button>
                    <button class="vars-tab${this._varsTab === 'global' ? ' on' : ''}" id="varsTabGlobal" title="LIBI Global, for every project: the recipients of messages, and the entities named in LIBI">Global<span class="n">${(this.core.recipients || []).length + this._globalNamed().length}</span></button>
                </div>
                <div class="spacer"></div>
                <button class="vars-fold" id="varsFold" title="${this._varsOpen ? 'Fold the bar down' : 'Open the bar'}">${this._varsOpen ? '▼' : '▲'}</button>
            </div>
            <div class="vars-body">${this._varsTab === 'helper' ? this._helperViewHtml() : (this._varsTab === 'global' ? this._globalViewHtml() : body)}</div>
        </div>`;
    }

    // [ADDED v3.21.0] The same rows the helpers page of Home Assistant shows, drawn from state the
    // panel already has. Nothing is fetched and nothing is loaded, so opening the tab is instant.
    HELPER_ICONS() {
        return { input_boolean: '⏼', input_button: '⏻', input_number: '↔', input_text: 'T',
                 input_select: '☰', input_datetime: '🕐', counter: '#', timer: '⏱', schedule: '📅' };
    }

    _helperRows() {
        const states = (this._hass && this._hass.states) || {};
        const q = String(this._helperQuery || '').trim().toLowerCase();
        return Object.keys(states)
            .filter(e => HELPER_DOMAINS.includes(e.split('.')[0]))
            .filter(e => {
                if (!q) return true;
                const nm = (this.core.friendlyName(e, this._hass) || '').toLowerCase();
                return e.toLowerCase().includes(q) || nm.includes(q);
            })
            .sort((a, b) => (this.core.friendlyName(a, this._hass) || a)
                .localeCompare(this.core.friendlyName(b, this._hass) || b));
    }

    _helperAreaName(entityId) {
        const h = this._hass || {};
        const reg = (h.entities || {})[entityId] || null;
        let areaId = reg && reg.area_id;
        if (!areaId && reg && reg.device_id && h.devices) {
            const dev = h.devices[reg.device_id];
            areaId = dev && dev.area_id;
        }
        const area = areaId && h.areas ? h.areas[areaId] : null;
        return (area && area.name) || '';
    }

    _helperViewHtml() {
        const icons = this.HELPER_ICONS();
        const rows = this._helperRows();
        const body = rows.length
            ? `<table class="helper-table"><thead><tr>
                    <th style="width:30px;"></th><th>Name</th><th style="width:150px;">Type</th>
                    <th style="width:150px;">Area</th><th>Entity</th><th style="width:110px;">Value</th>
               </tr></thead><tbody>${rows.map(e => {
                    const domain = e.split('.')[0];
                    const st = (this._hass.states || {})[e];
                    return `<tr class="helper-row" data-eid="${this._esc(e)}" title="Open the Home Assistant settings for this helper">
                        <td class="h-ico">${icons[domain] || '•'}</td>
                        <td class="h-name" dir="auto">${this._esc(this.core.friendlyName(e, this._hass) || e.split('.').slice(1).join('.'))}</td>
                        <td>${domain}</td>
                        <td class="h-area" dir="auto">${this._esc(this._helperAreaName(e) || '—')}</td>
                        <td class="h-eid">${this._esc(e)}</td>
                        <td class="h-val">${st ? this._esc(String(st.state).slice(0, 16)) : '—'}</td>
                    </tr>`;
               }).join('')}</tbody></table>`
            : `<div class="vars-empty">${this._helperQuery ? 'No helper matches that.' : 'There are no helpers yet.'}</div>`;

        return `<div class="helper-view">
            <div class="helper-top">
                <input type="text" id="helperSearch" placeholder="Search helpers" value="${this._esc(this._helperQuery)}" dir="auto" />
                ${this._helperQuery ? '<button class="vars-chip" id="helperClear">Clear</button>' : ''}
                <span class="helper-count">${rows.length} helper${rows.length === 1 ? '' : 's'}</span>
            </div>
            <div class="helper-scroll">${body}</div>
            <div class="helper-foot">
                <button class="btn" id="helperCreate">＋ Create helper</button>
                <span class="note">Opens the dialog of Home Assistant. Clicking a row opens its settings, also the dialog of Home Assistant.</span>
            </div>
        </div>`;
    }

    // Clicking a helper opens the settings dialog of Home Assistant for it. hass-more-info is a
    // first class event of the frontend: the root element listens for it and loads the dialog
    // itself, so this works from a custom panel with nothing embedded and nothing duplicated.
    _openHelperSettings(entityId) {
        this.dispatchEvent(new CustomEvent('hass-more-info', {
            bubbles: true, composed: true, detail: { entityId },
        }));
    }

    // [CHANGED v3.22.0] Home Assistant's own dialog first, always. It is registered as
    // dialog-helper-detail, and when it has been loaded in this browser tab that is what opens.
    // Its module sits behind a file name carrying a build hash, so nothing outside its frontend can
    // import it on demand, and a panel opened straight at /libi will usually not have it. Rather
    // than throw the user out of LIBI to press the same button again on another page, the dialog
    // below is LIBI's own, built to the same shape.
    _openCreateHelper() {
        const TAG = 'dialog-helper-detail';
        if (typeof customElements !== 'undefined' && customElements.get(TAG)) {
            this.dispatchEvent(new CustomEvent('show-dialog', {
                bubbles: true, composed: true,
                detail: {
                    dialogTag: TAG,
                    dialogImport: () => Promise.resolve(),
                    dialogParams: { dialogClosedCallback: () => this._render() },
                },
            }));
            return;
        }
        this._hkPick = null;
        this._hkForm = {};
        this._hkQuery = '';
        this._modal = 'helper_new';
        this._render();
    }

    // [CHANGED v3.23.0] The whole Create helper list of Home Assistant, in its own order. The first
    // nine are kept in a stored collection and any client can create them, so LIBI builds them here
    // with the settings each one really takes. The rest are built by a setup flow of their own and
    // cannot be created from outside the Home Assistant frontend, so they are listed and handed over
    // rather than half made.
    HELPER_KINDS() {
        return [
            { domain: 'input_button',   name: 'Button',           icon: '⏻', fields: ['icon'] },
            { domain: 'switch_as_x',    name: 'Change device type of a switch', icon: '⇄', flow: true },
            { domain: 'min_max',        name: 'Combine the state of several sensors', icon: '±', flow: true },
            { domain: 'counter',        name: 'Counter',          icon: '#',  fields: ['icon', 'initial', 'minimum', 'maximum', 'step', 'restore'] },
            { domain: 'input_datetime', name: 'Date and/or time', icon: '🕐', fields: ['icon', 'has_date', 'has_time'] },
            { domain: 'derivative',     name: 'Derivative sensor', icon: 'ƒ', flow: true },
            { domain: 'input_select',   name: 'Dropdown',         icon: '☰',  fields: ['icon', 'options', 'initial_option'] },
            { domain: 'filter',         name: 'Filter',           icon: '⏷', flow: true },
            { domain: 'generic_hygrostat', name: 'Generic hygrostat', icon: '💧', flow: true },
            { domain: 'generic_thermostat', name: 'Generic thermostat', icon: '🌡', flow: true },
            { domain: 'group',          name: 'Group',            icon: '◎', flow: true },
            { domain: 'history_stats',  name: 'History Stats',    icon: '📈', flow: true },
            { domain: 'integration',    name: 'Integral sensor',  icon: '∫', flow: true },
            { domain: 'mold_indicator', name: 'Mold Indicator',   icon: '☂', flow: true },
            { domain: 'input_number',   name: 'Number',           icon: '↔',  fields: ['icon', 'min', 'max', 'initial', 'step', 'mode_number', 'unit_of_measurement'] },
            { domain: 'totp',           name: 'One-Time Password (OTP)', icon: '🔐', flow: true },
            { domain: 'random',         name: 'Random',           icon: '🎲', flow: true },
            { domain: 'schedule',       name: 'Schedule',         icon: '📅', fields: ['icon', 'week'] },
            { domain: 'statistics',     name: 'Statistics',       icon: '📊', flow: true },
            { domain: 'template',       name: 'Template',         icon: '{}', flow: true },
            { domain: 'input_text',     name: 'Text',             icon: 'T',  fields: ['icon', 'min', 'max', 'initial_text', 'pattern', 'mode_text'] },
            { domain: 'threshold',      name: 'Threshold Sensor', icon: '⚖', flow: true },
            { domain: 'timer',          name: 'Timer',            icon: '⏱', fields: ['icon', 'duration', 'restore'] },
            { domain: 'tod',            name: 'Times of the Day Sensor', icon: '🕓', flow: true },
            { domain: 'input_boolean',  name: 'Toggle',           icon: '⏼', fields: ['icon'] },
            { domain: 'trend',          name: 'Trend',            icon: '📉', flow: true },
            { domain: 'utility_meter',  name: 'Utility Meter',    icon: '⏲', flow: true },
        ];
    }

    // What each setting is called, what it looks like and what it starts as. The key that is sent to
    // Home Assistant is the key here, except where a suffix keeps two different fields apart.
    HELPER_FIELD_SPEC() {
        return {
            icon:                { label: 'Icon', type: 'text', def: '', hint: 'mdi:lightbulb', optional: true },
            min:                 { label: 'Minimum', type: 'number', def: 0 },
            max:                 { label: 'Maximum', type: 'number', def: 100 },
            step:                { label: 'Step size', type: 'number', def: 1 },
            minimum:             { label: 'Minimum', type: 'number', def: 0 },
            maximum:             { label: 'Maximum', type: 'number', def: 100 },
            initial:             { label: 'Initial value', type: 'number', def: 0 },
            initial_text:        { label: 'Initial value', type: 'text', def: '', key: 'initial', optional: true },
            initial_option:      { label: 'Initial option', type: 'text', def: '', key: 'initial', optional: true },
            restore:             { label: 'Restore the value after a restart', type: 'bool', def: true },
            has_date:            { label: 'Has date', type: 'bool', def: true },
            has_time:            { label: 'Has time', type: 'bool', def: true },
            options:             { label: 'Options, one per line', type: 'lines', def: 'Option 1' },
            duration:            { label: 'Duration', type: 'text', def: '00:01:00', hint: 'hh:mm:ss' },
            pattern:             { label: 'Regex pattern', type: 'text', def: '', optional: true },
            unit_of_measurement: { label: 'Unit of measurement', type: 'text', def: '', hint: '°C, %, kWh', optional: true },
            mode_number:         { label: 'Display mode', type: 'select', def: 'box', key: 'mode',
                                   choices: [['box', 'Input field'], ['slider', 'Slider']] },
            mode_text:           { label: 'Display mode', type: 'select', def: 'text', key: 'mode',
                                   choices: [['text', 'Text'], ['password', 'Password']] },
            week:                { label: 'Days', type: 'week', def: null },
        };
    }

    WEEK_DAYS() {
        return [['monday', 'Mon'], ['tuesday', 'Tue'], ['wednesday', 'Wed'], ['thursday', 'Thu'],
                ['friday', 'Fri'], ['saturday', 'Sat'], ['sunday', 'Sun']];
    }

    // [ADDED v3.71.0] Every schedule helper with its days and hours, by object id, for the CMP DATETIME block that
    // compares the clock with one. Read when the panel opens and whenever the variables are read again.
    async _loadSchedules(render = true) {
        if (!this._hass || !this._hass.connection) return;
        const next = {};
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'schedule/list' });
            (Array.isArray(res) ? res : (res && res.items) || []).forEach(it => { if (it && it.id) next[String(it.id)] = it; });
        } catch (err) { /* no schedule integration in this installation */ }
        this._schedules = next;
        if (render && this._initialized) this._render();
    }

    // [ADDED v3.71.0] The days and hours a schedule holds, short: "Tue Thu Sun 06:00–06:30", or day by day when the
    // hours differ. '' when they are not known.
    _scheduleText(entityId) {
        const item = (this._schedules || {})[String(entityId || '').split('.').slice(1).join('.')];
        return item ? this._weekText(item) : '';
    }

    // [ADDED v3.95.3] The days and hours of a schedule's settings, as _scheduleText says them (it was its body).
    _weekText(item) {
        if (!item) return '';
        const hm = (t) => String(t || '').replace(/^(\d{1,2}:\d{2}):00$/, '$1');
        const spans = (day) => (Array.isArray(item[day]) ? item[day] : []).map(s => `${hm(s.from)}–${hm(s.to)}`).join(', ');
        const marked = this.WEEK_DAYS().filter(([day]) => spans(day));
        if (!marked.length) return 'no days marked yet';
        const first = spans(marked[0][0]);
        if (marked.every(([day]) => spans(day) === first)) return `${marked.map(([, name]) => name).join(' ')} ${first}`;
        return marked.map(([day, name]) => `${name} ${spans(day)}`).join(' · ');
    }

    // [ADDED v3.95.3] The user (2026-11-11): "in the INSPECTOR, when I click the CMP, let me choose the days and the
    // time, and update the schedule - and if LIBI is deleted everything keeps working". The days and the hours of the
    // schedule on IN2 of a CMP DATETIME, set here and saved at once in Home Assistant's own schedule - schedule/update,
    // the API of its own editor, admin only. LIBI keeps no copy: without LIBI the schedule works as it is, and its
    // settings (the cog) change it. The draft lives here (_schedEdit), not in the fields, so a redraw keeps it.
    _scheduleEditor(el) {
        const eid = String(el.sourceB || '');
        const wrap = document.createElement('div');
        wrap.className = 'fgrp sched-edit';
        const head = document.createElement('label');
        head.textContent = 'Days and hours';
        wrap.appendChild(head);
        const note = (text, cls = '') => {
            const d = document.createElement('div');
            d.className = `insp-note ${cls}`.trim();
            d.textContent = text;
            wrap.appendChild(d);
            return d;
        };
        let ed = this._schedEdit;
        // A click on a block gives a new _inspectedEl: the schedule is read again then, and kept while it redraws.
        if (!ed || ed.eid !== eid || ed.inspected !== this._inspectedEl) {
            ed = this._schedEdit = { eid, inspected: this._inspectedEl, state: 'loading', days: new Set(), from: '', to: '' };
            this._openScheduleEdit(ed);
        }
        if (ed.state === 'loading') { note('Reading the schedule…'); return wrap; }
        if (ed.state === 'error') { note(ed.error, 'sched-warn'); return wrap; }
        // [ADDED v3.95.5] A save that found the schedule gone, or carrying data, says so whatever is shown now.
        if (ed.error && ed.state !== 'ready') note(ed.error, 'sched-warn sched-error').setAttribute('role', 'alert');
        if (ed.state === 'yaml') {
            const known = this._scheduleText(eid);
            if (known) note(known).dir = 'ltr';
            note('LIBI cannot change this schedule: it is not a helper made in Home Assistant\'s settings (it may be written in YAML). Change it where it is set.');
            return wrap;
        }
        note(`Now: ${this._weekText(ed.item)}`, 'sched-now').dir = 'ltr';
        if (ed.state === 'data') {
            note('Its blocks carry extra data, which LIBI does not change: set its days and hours in its own settings - Settings ▸ Devices & services ▸ Helpers.');
            return wrap;
        }
        const days = document.createElement('div');
        days.className = 'sched-days';
        days.setAttribute('role', 'group');
        days.setAttribute('aria-label', 'Days');
        this.WEEK_DAYS().forEach(([day, name]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `sched-day${ed.days.has(day) ? ' on' : ''}`;
            b.dataset.day = day;
            b.textContent = name;
            b.setAttribute('aria-pressed', ed.days.has(day) ? 'true' : 'false');
            b.disabled = !!ed.busy;
            b.addEventListener('click', () => {
                if (ed.days.has(day)) ed.days.delete(day); else ed.days.add(day);
                ed.status = ''; ed.error = '';
                this._render();
            });
            days.appendChild(b);
        });
        wrap.appendChild(days);
        const times = document.createElement('div');
        times.className = 'sched-times';
        [['From', 'from'], ['To', 'to']].forEach(([text, prop]) => {
            const box = document.createElement('label');
            box.className = 'sched-time';
            const name = document.createElement('span');
            name.textContent = text;
            const input = document.createElement('input');
            input.type = 'time';
            input.className = `sched-${prop}`;
            input.value = ed[prop] || '';
            input.disabled = !!ed.busy;
            const keep = (e) => { ed[prop] = e.target.value; ed.status = ''; ed.error = ''; };
            input.addEventListener('input', keep);
            input.addEventListener('change', keep);
            box.append(name, input);
            times.appendChild(box);
        });
        wrap.appendChild(times);
        note('The same hours on every day ticked. To 00:00 is midnight.');
        if (ed.mixed) note('Its days have different hours now. Saving sets these hours on every day ticked, and none on the others.', 'sched-warn');
        const save = document.createElement('button');
        save.type = 'button';
        save.className = 'btn btn-primary sched-save';
        save.textContent = ed.busy ? 'Saving…' : 'Save to the schedule';
        save.disabled = !!ed.busy;
        save.addEventListener('click', () => this._saveScheduleEdit(ed));
        wrap.appendChild(save);
        if (ed.error) note(ed.error, 'sched-warn sched-error').setAttribute('role', 'alert');
        if (ed.status) note(ed.status, 'sched-status').setAttribute('role', 'status');
        note('It is saved at once in Home Assistant\'s own schedule, not with SAVE & COMPILE, and every automation that reads it follows. Without LIBI it stays as it is, and its own settings change it.');
        return wrap;
    }

    // [ADDED v3.95.3] The schedule of an editor: its helper, by the entity registry (its unique id is the helper's id,
    // whatever its entity id was renamed to), and its settings as Home Assistant has them now.
    async _openScheduleEdit(ed) {
        try {
            let id = '';
            if (!(this._hass && this._hass.states && this._hass.states[ed.eid])) {
                ed.state = 'error';
                ed.error = `${ed.eid} is not in Home Assistant.`;
            } else {
                try {
                    const entry = await this._hass.connection.sendMessagePromise({ type: 'config/entity_registry/get', entity_id: ed.eid });
                    if (entry && entry.platform === 'schedule' && entry.unique_id) id = String(entry.unique_id);
                } catch (err) { /* not in the entity registry: not a helper LIBI can change */ }
                this._schedEditFrom(ed, id ? await this._readSchedule(id) : null);
            }
        } catch (err) {
            ed.state = 'error';
            ed.error = `LIBI could not read the schedule: ${err && err.message ? err.message : String(err)}`;
        }
        if (this._schedEdit === ed && this._initialized) this._render();
    }

    // [ADDED v3.95.3] A schedule helper's settings now, by its id: null when Home Assistant has no such helper.
    async _readSchedule(id) {
        const res = await this._hass.connection.sendMessagePromise({ type: 'schedule/list' });
        const items = Array.isArray(res) ? res : (res && res.items) || [];
        return items.find(it => it && String(it.id) === String(id)) || null;
    }

    // [ADDED v3.95.3] What the editor shows of a schedule: the days that have a block, and their hours when every one of
    // them has the same one block in whole minutes; otherwise the days, the hours to be set again (mixed). A block that
    // carries data is not LIBI's to change.
    _schedEditFrom(ed, item) {
        ed.item = item;
        if (!item) { ed.state = 'yaml'; return; }
        ed.id = String(item.id);
        ed.base = this._schedSig(item);
        const blocks = (d) => (Array.isArray(item[d]) ? item[d] : []);
        const order = this.WEEK_DAYS().map(([d]) => d);
        if (order.some(d => blocks(d).some(b => b && b.data && typeof b.data === 'object' && Object.keys(b.data).length))) {
            ed.state = 'data';
            return;
        }
        ed.state = 'ready';
        const marked = order.filter(d => blocks(d).length);
        const whole = (t) => /^\d{2}:\d{2}:00$/.test(String(t || ''));
        const first = marked.length ? blocks(marked[0])[0] : null;
        const one = !!first && marked.every(d => blocks(d).length === 1 && whole(blocks(d)[0].from) && whole(blocks(d)[0].to)
            && blocks(d)[0].from === first.from && blocks(d)[0].to === first.to);
        ed.days = new Set(marked);
        ed.mixed = !!marked.length && !one;
        ed.from = one ? String(first.from).slice(0, 5) : '';
        ed.to = one ? (first.to === '24:00:00' ? '00:00' : String(first.to).slice(0, 5)) : '';
    }

    // [ADDED v3.95.3] A schedule's settings as one string: its name, its icon and every block of every day.
    _schedSig(item) {
        return JSON.stringify([String((item && item.name) || ''), String((item && item.icon) || ''),
            this.WEEK_DAYS().map(([d]) => (item && Array.isArray(item[d]) ? item[d] : [])
                .map(b => [String(b.from), String(b.to), b.data || null]))]);
    }

    // [ADDED v3.95.3] Save the editor's days and hours in the schedule. Home Assistant's update REPLACES the whole
    // schedule, so the name, the icon and all seven days are sent. Nothing is written when nothing changed, when the user
    // does not confirm, or when the schedule changed in Home Assistant since it was read: it is read again right before.
    async _saveScheduleEdit(ed) {
        if (ed.busy || this._schedEdit !== ed || ed.state !== 'ready') return;
        if (this.online && this.online.enabled) return;  // Traces is read only
        ed.error = ''; ed.status = '';
        const from = String(ed.from || ''), to = String(ed.to || '');
        const ticked = this.WEEK_DAYS().filter(([d]) => ed.days.has(d)).length;
        const hhmm = /^\d{2}:\d{2}$/;
        const end = to === '00:00' ? '24:00' : to;
        if (ticked && (!hhmm.test(from) || !hhmm.test(to))) ed.error = 'Set the time it starts and the time it ends.';
        else if (ticked && end <= from) ed.error = 'It must end after it starts (To 00:00 is midnight).';
        if (ed.error) { this._render(); return; }
        const week = {};
        this.WEEK_DAYS().forEach(([d]) => { week[d] = ed.days.has(d) ? [{ from: `${from}:00`, to: `${end}:00` }] : []; });
        const next = { ...ed.item, ...week };
        if (this._schedSig(next) === ed.base) {
            ed.status = 'Nothing changed: the schedule already has these days and hours.';
            this._render();
            return;
        }
        const ask = `Save the days and hours of the schedule "${ed.item.name}" in Home Assistant?\n\n`
            + `Now: ${this._weekText(ed.item)}\nNew: ${this._weekText(next)}\n\n`
            + 'Every automation that reads this schedule follows the new days and hours. It is saved now, not with SAVE & COMPILE.';
        if (!window.confirm(ask)) return;
        ed.busy = true;
        this._render();
        try {
            // Read again just before the write: a change made in Home Assistant in the meantime is never overwritten.
            const fresh = await this._readSchedule(ed.id);
            if (!fresh || this._schedSig(fresh) !== ed.base) {
                this._schedEditFrom(ed, fresh);
                ed.error = fresh ? 'The schedule was changed in Home Assistant since LIBI showed it. LIBI read it again: check it, and save again. Nothing was saved.'
                    : 'The schedule is no longer in Home Assistant. Nothing was saved.';
                return;
            }
            const msg = { type: 'schedule/update', schedule_id: ed.id, name: fresh.name, ...week };
            if (fresh.icon) msg.icon = fresh.icon;
            const saved = await this._hass.connection.sendMessagePromise(msg);
            this._schedEditFrom(ed, saved && typeof saved === 'object' && saved.id !== undefined ? saved : await this._readSchedule(ed.id));
            ed.status = `Saved in Home Assistant: ${this._weekText(ed.item)}.`;
            await this._loadSchedules(false);
        } catch (err) {
            ed.error = `Not saved: ${err && err.message ? err.message : String(err)}`;
        } finally {
            ed.busy = false;
            if (this._schedEdit === ed) this._render();
        }
    }

    _hkPickKind(domain) {
        const kind = this.HELPER_KINDS().find(k => k.domain === domain);
        if (!kind) return;
        this._hkPick = domain;
        this._hkForm = { name: '' };
        if (kind.flow) {
            // A setup flow of its own. If Home Assistant has its flow dialog loaded, start it there
            // and nothing more is needed from LIBI.
            if (this._startConfigFlow(domain)) { this._modal = null; this._hkPick = null; this._render(); return; }
            this._render();
            return;
        }
        const spec = this.HELPER_FIELD_SPEC();
        (kind.fields || []).forEach(f => { this._hkForm[f] = spec[f].def; });
        if ((kind.fields || []).includes('week')) {
            // Every day off to begin with, the same as a new schedule in Home Assistant.
            this._hkForm.week = {};
            this.WEEK_DAYS().forEach(([d]) => { this._hkForm.week[d] = { on: false, from: '08:00', to: '17:00' }; });
        }
        this._render();
    }

    // The very call the Create helper dialog of Home Assistant makes for a helper that has a setup
    // flow. It works whenever that dialog has been loaded in this browser tab.
    _startConfigFlow(handler) {
        const TAG = 'dialog-data-entry-flow';
        if (typeof customElements === 'undefined' || !customElements.get(TAG)) return false;
        this.dispatchEvent(new CustomEvent('show-dialog', {
            bubbles: true, composed: true,
            detail: {
                dialogTag: TAG,
                dialogImport: () => Promise.resolve(),
                dialogParams: { startFlowHandler: handler, showAdvanced: false,
                                dialogClosedCallback: () => this._render() },
            },
        }));
        return true;
    }

    async _hkCreate() {
        const kind = this.HELPER_KINDS().find(k => k.domain === this._hkPick);
        if (!kind || kind.flow) return;
        const name = String(this._hkForm.name || '').trim();
        if (!name) { alert('A helper needs a name.'); return; }
        const spec = this.HELPER_FIELD_SPEC();
        const msg = { type: `${kind.domain}/create`, name };

        for (const f of (kind.fields || [])) {
            const s = spec[f];
            const key = s.key || f;
            let v = this._hkForm[f];
            if (s.type === 'week') {
                this.WEEK_DAYS().forEach(([d]) => {
                    const row = (v || {})[d] || {};
                    msg[d] = row.on ? [{ from: `${row.from}:00`, to: `${row.to}:00` }] : [];
                });
                continue;
            }
            if (s.type === 'number') v = Number(v);
            else if (s.type === 'bool') v = !!v;
            else if (s.type === 'lines') {
                v = String(v || '').split('\n').map(x => x.trim()).filter(Boolean);
                if (!v.length) v = ['Option 1'];
            } else v = String(v == null ? '' : v).trim();
            // An optional field that was left blank is not sent at all, because Home Assistant
            // treats an empty string as a value and would store it.
            if (s.optional && (v === '' || (Array.isArray(v) && !v.length))) continue;
            msg[key] = v;
        }

        if (kind.domain === 'input_number') {
            if (!(msg.max > msg.min)) { alert('The maximum has to be above the minimum.'); return; }
            if (msg.initial !== undefined && (msg.initial < msg.min || msg.initial > msg.max)) {
                alert('The initial value has to sit between the minimum and the maximum.'); return;
            }
        }
        if (kind.domain === 'counter' && !(msg.maximum > msg.minimum)) {
            alert('The maximum has to be above the minimum.'); return;
        }
        if (kind.domain === 'input_text' && msg.max === undefined) msg.max = 100;
        if (kind.domain === 'input_select' && msg.initial && !(msg.options || []).includes(msg.initial)) {
            alert('The initial option has to be one of the options.'); return;
        }

        try {
            await this._hass.connection.sendMessagePromise(msg);
            this._modal = null;
            this._hkPick = null;
            this._hkForm = {};
            this._render();
        } catch (err) {
            alert('Could not create the helper: ' + (err && err.message ? err.message : err));
        }
    }

    _hkDialogHtml() {
        const spec = this.HELPER_FIELD_SPEC();

        // Step two: the settings for the kind that was picked.
        if (this._hkPick) {
            const kind = this.HELPER_KINDS().find(k => k.domain === this._hkPick);

            if (kind.flow) {
                return `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:460px;">
                    <button class="hk-back" id="hkBack">‹ All helpers</button>
                    <h2 class="modal-title">${kind.icon}&nbsp; ${this._esc(kind.name)}</h2>
                    <p class="hk-flow">This one is not stored as a simple helper. Home Assistant builds it with a setup flow of its own, which asks for entities, templates or ranges and validates each answer against the integration behind it. That flow only exists inside the Home Assistant frontend, so LIBI cannot run it and will not pretend to.</p>
                    <p class="hk-note">Open the helpers page once and press Create helper there. From then on this button opens the real dialog of Home Assistant inside LIBI, for this kind and every other.</p>
                    <div class="modal-actions">
                        <button class="btn btn-ghost" id="closeModalBtn">Cancel</button>
                        <button class="btn" id="hkMore">Open the helpers page</button>
                    </div>
                </div></div>`;
            }

            const field = (f) => {
                const s = spec[f];
                const v = this._hkForm[f];
                if (s.type === 'week') return this._hkWeekHtml();
                if (s.type === 'bool') {
                    return `<div class="fgrp checkbox-grp"><input type="checkbox" class="hk-f" data-k="${f}" ${v ? 'checked' : ''} />
                            <label style="margin:0;">${s.label}</label></div>`;
                }
                if (s.type === 'lines') {
                    return `<div class="fgrp"><label>${s.label}</label>
                            <textarea class="hk-f" data-k="${f}" rows="4" dir="auto">${this._esc(v)}</textarea></div>`;
                }
                if (s.type === 'select') {
                    return `<div class="fgrp"><label>${s.label}</label><select class="hk-f" data-k="${f}">
                            ${s.choices.map(([val, lab]) => `<option value="${val}" ${v === val ? 'selected' : ''}>${lab}</option>`).join('')}
                            </select></div>`;
                }
                return `<div class="fgrp"><label>${s.label}${s.optional ? ' <span style="font-weight:400;color:var(--secondary-text-color, #9e9e9e);">optional</span>' : ''}</label>
                        <input type="${s.type === 'number' ? 'number' : 'text'}" class="hk-f" data-k="${f}" value="${this._esc(v)}" placeholder="${this._esc(s.hint || '')}" dir="auto" /></div>`;
            };

            // Two numbers that belong together sit on one line, the way the dialog of Home Assistant
            // lays them out.
            const fields = (kind.fields || []).slice();
            const out = [];
            while (fields.length) {
                const f = fields.shift();
                const pair = { min: 'max', minimum: 'maximum' }[f];
                if (pair && fields[0] === pair) {
                    fields.shift();
                    out.push(`<div class="hk-row">${field(f)}${field(pair)}</div>`);
                } else out.push(field(f));
            }

            return `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:470px;">
                <button class="hk-back" id="hkBack">‹ All helpers</button>
                <h2 class="modal-title">${kind.icon}&nbsp; ${this._esc(kind.name)}</h2>
                <div class="hk-form">
                    <div class="fgrp"><label>Name</label><input type="text" id="hkName" value="${this._esc(this._hkForm.name || '')}" dir="auto" placeholder="Boiler on" /></div>
                    ${out.join('')}
                </div>
                <div class="modal-actions">
                    <button class="btn btn-ghost" id="closeModalBtn">Cancel</button>
                    <button class="btn" id="hkCreate">Create</button>
                </div>
            </div></div>`;
        }

        // Step one: the list, in the order Home Assistant lists them.
        const q = String(this._hkQuery || '').trim().toLowerCase();
        const all = this.HELPER_KINDS().filter(k => !q || k.name.toLowerCase().includes(q) || k.domain.includes(q));
        const items = all.map(k => `<div class="hk-item hk-kind${k.flow ? ' flow' : ''}" data-d="${k.domain}" title="${k.flow ? 'Built by a setup flow of Home Assistant' : 'Created straight away'}">
                <span class="i">${k.icon}</span><span class="n">${this._esc(k.name)}</span><span class="c">›</span>
            </div>`).join('');
        return `<div class="modal-overlay" id="modalOverlay"><div class="modal" style="width:470px;">
            <h2 class="modal-title">Create helper</h2>
            <div class="fgrp"><input type="text" id="hkSearch" placeholder="Search for a helper" value="${this._esc(this._hkQuery)}" dir="auto" /></div>
            <div class="hk-list">${items || '<div class="vars-empty" style="padding:16px;">Nothing matches that.</div>'}</div>
            <div class="modal-actions"><button class="btn btn-ghost" id="closeModalBtn">Close</button></div>
        </div></div>`;
    }

    // [ADDED v3.23.0] The week of a Schedule: a row per day with a switch and a span of time.
    _hkWeekHtml() {
        const week = this._hkForm.week || {};
        return `<div class="fgrp"><label>Days</label><div class="hk-days">
            ${this.WEEK_DAYS().map(([key, label]) => {
                const row = week[key] || { on: false, from: '08:00', to: '17:00' };
                return `<div class="hk-day${row.on ? '' : ' off'}">
                    <input type="checkbox" class="hk-day-on" data-d="${key}" ${row.on ? 'checked' : ''} />
                    <span class="d">${this._esc(label)}</span>
                    <input type="time" class="hk-day-t" data-d="${key}" data-e="from" value="${this._esc(row.from)}" />
                    <span class="to">to</span>
                    <input type="time" class="hk-day-t" data-d="${key}" data-e="to" value="${this._esc(row.to)}" />
                </div>`;
            }).join('')}
        </div></div>`;
    }

    _applyVarsSize() {
        const host = this.shadowRoot && this.shadowRoot.querySelector('.panel-layout');
        if (host) host.style.setProperty('--libi-vars-h', this._varsH + 'px');
        const bar = this.shadowRoot && this.shadowRoot.getElementById('varsBar');
        if (bar) bar.classList.toggle('rail', !this._varsOpen);
    }

    _saveVars() {
        try {
            localStorage.setItem('libi_vars_h', String(this._varsH));
            localStorage.setItem('libi_vars_open', this._varsOpen ? '1' : '0');
        } catch (err) { /* storage unavailable */ }
    }

    // The grip sits on the top edge, so dragging up makes the bar taller.
    _bindVarsGrip() {
        const sr = this.shadowRoot;
        const grip = sr.getElementById('varsGrip');
        const bar = sr.getElementById('varsBar');
        if (!grip || !bar) return;
        let startY = 0, startH = 0;
        const move = (ev) => {
            const next = startH + (startY - ev.clientY);
            this._varsH = Math.min(Math.round(window.innerHeight * 0.78), Math.max(120, Math.round(next)));
            this._applyVarsSize();
        };
        const up = (ev) => {
            grip.classList.remove('active');
            bar.classList.remove('dragging');
            try { grip.releasePointerCapture(ev.pointerId); } catch (err) { /* already released */ }
            grip.removeEventListener('pointermove', move);
            grip.removeEventListener('pointerup', up);
            grip.removeEventListener('pointercancel', up);
            this._saveVars();
        };
        grip.addEventListener('pointerdown', (ev) => {
            if (!this._varsOpen) return;
            ev.preventDefault();
            startY = ev.clientY; startH = this._varsH;
            grip.classList.add('active');
            bar.classList.add('dragging');
            try { grip.setPointerCapture(ev.pointerId); } catch (err) { /* fall back to bubbling */ }
            grip.addEventListener('pointermove', move);
            grip.addEventListener('pointerup', up);
            grip.addEventListener('pointercancel', up);
        });
        grip.addEventListener('dblclick', () => { this._varsH = 280; this._saveVars(); this._applyVarsSize(); });
    }

    async _varsRefreshIds() {
        if (!this._hass || !this._hass.connection) return;
        const next = {};
        await Promise.all(HELPER_DOMAINS.map(async (domain) => {
            next[domain] = {};
            try {
                const res = await this._hass.connection.sendMessagePromise({ type: `${domain}/list` });
                const items = Array.isArray(res) ? res : (res && res.items) || [];
                items.forEach(it => { if (it && it.id) next[domain][String(it.id)] = String(it.id); });
            } catch (err) { /* the domain is not loaded in this installation */ }
        }));
        this._helperIds = next;
        await this._loadSchedules(false);  // [ADDED v3.71.0] a schedule changed here shows its new days and hours
    }

    async _varsCreate() {
        const name = String(this._varsNewName || '').trim();
        if (!name) { alert('A variable needs a name.'); return; }
        const spec = VAR_TYPES[this._varsNewType] || VAR_TYPES.BOOL;
        try {
            await this._hass.connection.sendMessagePromise({ type: `${spec.domain}/create`, name, ...(spec.defaults || {}) });
            // Remember it against the net that is open, so it is listed there before it is placed.
            const net = this._currentNet();
            const guessed = `${spec.domain}.${name.toLowerCase().trim().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '')}`;
            if (net) { net.vars = net.vars || []; if (!net.vars.includes(guessed)) net.vars.push(guessed); this._projectDirty = true; }
            this._varsNewName = '';
            await this._varsRefreshIds();
            this._render();
        } catch (err) {
            alert('Could not create the variable: ' + (err && err.message ? err.message : err));
        }
    }

    // Changing the type. Within one domain this is a real update and the entity keeps its id and its
    // history. Across domains Home Assistant has no such thing as a conversion, so the only way is to
    // remove and remake, which gives a new entity id and breaks whatever pointed at the old one. That
    // is said plainly before anything happens rather than discovered afterwards.
    async _varsChangeType(entityId, nextKey) {
        const current = varTypeOf(entityId, this._hass);
        if (current === nextKey) return;
        const spec = VAR_TYPES[nextKey];
        const domain = entityId.split('.')[0];
        const objectId = entityId.split('.').slice(1).join('.');
        // [CHANGED v3.86.0] Home Assistant's own name: a name given in LIBI only is never sent to Home Assistant.
        const name = this.core.haName(entityId, this._hass) || objectId;

        if (spec.domain === domain) {
            try {
                await this._hass.connection.sendMessagePromise({
                    type: `${domain}/update`, [`${domain}_id`]: objectId, name, ...(spec.defaults || {}),
                });
                this._render();
                return;
            } catch (err) {
                alert('Could not change the type: ' + (err && err.message ? err.message : err));
                this._render();
                return;
            }
        }

        const ok = confirm(
            `${name} is a ${current} and you are asking for a ${nextKey}.\n\n` +
            `Home Assistant cannot convert one kind of helper into another. LIBI would have to delete ` +
            `${entityId} and create a new one, which means a new entity id, no history, and every ` +
            `rung or automation still pointing at the old id would break.\n\nDo it anyway?`);
        if (!ok) { this._render(); return; }
        try {
            await this._deleteHelperItem(domain, objectId);  // [CHANGED v3.77.0] the one copy of the delete
            await this._hass.connection.sendMessagePromise({ type: `${spec.domain}/create`, name, ...(spec.defaults || {}) });
            await this._varsRefreshIds();
            this._render();
        } catch (err) {
            alert('The change did not finish: ' + (err && err.message ? err.message : err));
            await this._varsRefreshIds();
            this._render();
        }
    }

    async _varsDelete(entityId) {
        const domain = entityId.split('.')[0];
        const objectId = entityId.split('.').slice(1).join('.');
        const nm = this.core.friendlyName(entityId, this._hass) || entityId;
        if (!confirm(`Delete ${nm}?\n\nThis removes the variable from Home Assistant. Anything still pointing at it will break.`)) return;
        try {
            await this._deleteHelperItem(domain, objectId);
        } catch (err) {
            alert('Could not delete the variable: ' + (err && err.message ? err.message : err));
            return;
        }
        (this.core.nets || []).forEach(n => { if (n.vars) n.vars = n.vars.filter(v => v !== entityId); });
        await this._varsRefreshIds();
        this._render();
    }

    // [CHANGED v3.77.0] One helper deleted with Home Assistant's own command (admin only), for the variables bar (a delete,
    // a change of type) and for the variables of a NET. Every helper LIBI lists takes ${domain}_id; the other two keys are what earlier versions
    // tried as well. The first error is the one that says why.
    async _deleteHelperItem(domain, itemId) {
        let firstErr = null;
        for (const key of [`${domain}_id`, 'item_id', 'id']) {
            try { await this._hass.connection.sendMessagePromise({ type: `${domain}/delete`, [key]: itemId }); return; }
            catch (err) { if (!firstErr) firstErr = err; }
        }
        throw firstErr;
    }

    // [ADDED v3.77.0] The local variables of a NET - the helpers it uses that nothing else uses (libi/net_helpers) -
    // which deleting the NET offers to delete too, the user's request. deleting: the id of its automation being
    // deleted, the one user that does not count. null when the check could not be made: then nothing is offered.
    async _netHelpers(net, deleting = '') {
        if (!net || !this._hass || !this._hass.connection) return null;
        try {
            const res = await this._hass.connection.sendMessagePromise({
                type: 'libi/net_helpers', net, nets: (this.core.nets || []).filter(n => n !== net),
                slug: this._project ? this._project.slug : 'default', automation_id: deleting || '' });
            return res && !res.error ? res : null;
        } catch (err) {
            return null;
        }
    }

    // [ADDED v3.77.0] The question about them, or '' when there is none to delete. Plain text (a confirm), so the names
    // from Home Assistant need no escaping.
    _netHelpersQuestion(net, local) {
        const helpers = (local && local.helpers) || [];
        if (!net || !helpers.length) return '';
        const line = h => `  • ${h.name || h.entity_id} (${h.entity_id})`;
        let text = `Also delete the local variables of NET ${(this.core.nets || []).indexOf(net) + 1} "${net.name || ''}"?\n\n`
            + `No other automation, script, scene, group or NET uses them, so they are removed from Home Assistant's helpers:\n`
            + helpers.map(line).join('\n');
        if ((local.kept || []).length) text += `\n\nKept:\n${local.kept.map(h => `${line(h)} - ${h.reason}`).join('\n')}`;
        return text + '\n\nNot checked: dashboard cards and template entities that show them - they will show them as unavailable.'
            + '\nOK deletes them. Cancel keeps them.';
    }

    // [ADDED v3.77.0] Deletes the variables the user agreed to, once the NET is gone: asked again now, the NET's own
    // automation no longer left out, so each one goes only if nothing - that automation included - uses it any more.
    async _deleteNetHelpers(net, picked) {
        const now = await this._netHelpers(net);
        if (!now) return 'Its variables were kept: LIBI could not check that nothing else uses them.';
        const done = [], kept = [], failed = [];
        for (const id of picked) {
            const helper = (now.helpers || []).find(h => h.entity_id === id);
            if (!helper) {
                const used = (now.kept || []).find(h => h.entity_id === id);
                kept.push(`${id} (${used ? used.reason : 'no longer in Home Assistant'})`);
                continue;
            }
            try { await this._deleteHelperItem(helper.domain, helper.item_id); done.push(helper.name || id); }
            catch (err) { failed.push(`${id} (${err && err.message ? err.message : err})`); }
        }
        await this._varsRefreshIds();
        this._render();
        return [done.length ? `Deleted ${done.length} variable${done.length === 1 ? '' : 's'}: ${done.join(', ')}.` : '',
            kept.length ? `Kept: ${kept.join(', ')}.` : '',
            failed.length ? `Could not delete: ${failed.join(', ')}.` : ''].filter(Boolean).join('\n');
    }

    // Dropping a variable onto a block. A pin takes it in that pin's own field, and the block itself
    // takes it wherever that kind of block keeps its entity.
    _applyDroppedVar(entityId, netId, rungId, elId, prop) {
        const el = this.core.findEl(netId, rungId, elId);
        if (!el || el.opaque) return false;  // [CHANGED v3.96.0] a condition kept as it is takes no variable
        const type = String(el.type || '');
        let field = prop;
        if (!field) {
            if (type.startsWith('coil') || type.startsWith('contact') || type === 'wait') field = 'label';
            else if (type.startsWith('cmp')) field = 'sourceA';
            else if (type === 'move') field = (el.mode || 'value') === 'value' ? 'target' : 'target';
            else if (type === 'ctu') field = 'source';
            else field = 'label';
        }
        pinSet(el, field, entityId);  // [CHANGED v3.96.0] a pin of a list (inputs.N, more.N) too
        if (field === 'label' || field === 'target') {
            el.targetSpec = { entity_id: [entityId] };
            el.targetKind = 'entity';
            el.targetLabel = entityId;
        }
        this.core.pushHistory();
        this._projectDirty = true;
        return true;
    }

    // [ADDED v3.14.0] The name of the open workspace, or a note that none is open.
    _projectChipHtml() {
        if (!this._project) {
            return `<span class="project-chip none${this._varsScope === 'project' ? ' on' : ''}" id="projectChip" role="button" tabindex="0" title="No project is open. Open one, or make a new one, from the menu on the right. Click to show the variables of every NET on the canvas."><span class="dot"></span><span class="nm">No project</span></span>`;
        }
        const dirty = this._hasUnsavedChanges() ? '<span class="dirty" title="There are unsaved changes">●</span>' : '';
        return `<span class="project-chip${this._varsScope === 'project' ? ' on' : ''}" id="projectChip" role="button" tabindex="0" title="Project ${this._esc(this._project.name)} — stored as ${this._esc(this._project.slug)}.libi. Click to show the variables of all its NETs."><span class="dot"></span><span class="nm">${this._esc(this._project.name)}</span>${dirty}</span>`;
    }

    _rememberProject() {
        try {
            if (this._project) localStorage.setItem('libi_project', JSON.stringify(this._project));
            else localStorage.removeItem('libi_project');
        } catch (err) { /* storage is unavailable, the session still works */ }
    }

    async _projectRefreshList() {
        if (!this._hass || !this._hass.connection) return [];
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'libi/project_list' });
            this._projectList = (res && res.projects) || [];
        } catch (err) {
            console.error('LIBI could not list projects', err);
            this._projectList = [];
        }
        return this._projectList;
    }

    // Opening a project replaces the canvas wholesale. Every net comes back exactly as it was left,
    // unfinished logic included, together with the automation each one was loaded from.
    async _projectOpen(slug) {
        // [CHANGED v3.85.0] Leaving a workspace with changes not saved asks Yes or No (the user's rule, 2026-11-04).
        if (!(await this._leaveCheck())) return;
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'libi/project_open', slug });
            this.core.nets = res.nets || [];
            this._onlineProject(res);
            this.core.repairAST();
            this.core.resetHistory ? this.core.resetHistory() : this.core.pushHistory();
            this._project = { slug: res.slug, name: res.name };
            this._revision = this._revisionOf(res);
            this._versions = res.versions || {};
            this._markSaved();
            this._inspectedEl = null;
            this._selectedNetId = null;
            this._modal = null;
            this._rememberProject();
            // [ADDED v3.87.0] A name given in LIBI from another page since this one started is shown here too.
            await this._loadLocalNames();
            await this._loadPhones();
            await this._loadGlobal();
            this._render();
            const s = res.stats || {};
            if (s.orphan) {
                alert(`${s.orphan} net${s.orphan === 1 ? '' : 's'} in this project point at an automation that is no longer in Home Assistant. The saved drawing is shown for ${s.orphan === 1 ? 'it' : 'them'} instead.`);
            }
        } catch (err) {
            alert('Could not open the project: ' + (err && err.message ? err.message : err));
        }
    }

    async _projectCreate(name) {
        // [ADDED v3.85.0] A new project leaves the one open: changes not saved are asked about first.
        if (!(await this._leaveCheck())) return;
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'libi/project_create', name });
            this.core.nets = [];
            this._onlineProject(res);
            this.core.pushHistory();
            this._project = { slug: res.slug, name: res.name };
            this._revision = this._revisionOf(res);
            this._versions = {};
            this._markSaved();
            this._selectedNetId = null;
            this._modal = null;
            this._rememberProject();
            this._render();
        } catch (err) {
            alert('Could not create the project: ' + (err && err.message ? err.message : err));
        }
    }

    async _projectDelete(slug) {
        try {
            const res = await this._hass.connection.sendMessagePromise({ type: 'libi/project_delete', slug });
            if (this._project && this._project.slug === slug) {
                this._project = null;
                this._revision = null;
                this.core.nets = [];
                this.core.pushHistory();
                this._rememberProject();
                this._markSaved();
            }
            this._modal = null;
            this._render();
            alert(res.message || 'The project file was deleted.');
        } catch (err) {
            alert('Could not delete the project: ' + (err && err.message ? err.message : err));
        }
    }

    // [CHANGED v3.85.0] Closing with changes not saved asks Yes or No - the user's rule (2026-11-04). Until 3.84.0 closing
    // wrote the workspace out, and Home Assistant's files with it, without a word.
    async _projectClose() {
        if (!(await this._leaveCheck())) return;
        this._project = null;
        this._revision = null;
        this._onlineProject(null);
        this.core.nets = [];
        this.core.pushHistory();
        this._markSaved();
        this._inspectedEl = null;
        this._selectedNetId = null;
        this._rememberProject();
        this._render();
    }

    // [ADDED v3.13.0] A ghost icon button in the Home Assistant shape.
    _iconBtn(id, path, title, cls = '') {
        return `<button class="ha-icon-btn${cls ? ' ' + cls : ''}" id="${id}" title="${this._esc(title)}"><svg viewBox="0 0 24 24"><path d="${path}"></path></svg></button>`;
    }

    // [ADDED v3.13.0] The automation entity that belongs to a net. The link is the id, not the
    // entity_id, because Home Assistant builds the entity_id from the alias and it drifts when the
    // net is renamed, while the id written into automations.yaml stays put.
    _automationOf(net) {
        const h = this._hass;
        const id = String((net && net.ha_id) || '');
        if (!h || !h.states || !id) return null;
        for (const eid of Object.keys(h.states)) {
            if (!eid.startsWith('automation.')) continue;
            const st = h.states[eid];
            if (st && st.attributes && String(st.attributes.id || '') === id) return st;
        }
        return null;
    }

    _netHasTrigger(net) {
        const walk = (els) => (els || []).some(el =>
            el.isTrigger || (el.type === 'parallel' && (el.branches || []).some(walk)));
        return (net.rungs || []).some(r => walk(r.elements));
    }

    // [ADDED v3.13.0] The state of a net, in the terms Home Assistant uses. on means the triggers
    // are armed, off means they are disabled. A script and a scene have no such state, and neither
    // does an automation that was never compiled, so those get no switch at all.
    // [ADDED v3.15.0] Does any block of this net carry a structural error right now.
    _netHasErrors(net) {
        const walk = (els) => (els || []).some(el => el.structuralError
            || (el.type === 'parallel' && (el.branches || []).some(walk))
            || (el.type === 'repeat' && walk(el.sequence)));
        return (net.rungs || []).some(r => walk(r.elements));
    }

    _netState(net) {
        if (this.core.netLevel(net) !== 'automation') return { show: false };
        if (!this._netHasTrigger(net)) return { show: false };
        const st = this._automationOf(net);
        if (!st) {
            return { show: true, on: false, ready: false, entity: '',
                     tip: 'Save and compile first. Home Assistant creates the automation entity, and only then can its triggers be armed or disabled.' };
        }
        if (st.state === 'unavailable' || st.state === 'unknown') {
            return { show: true, on: false, ready: false, entity: st.entity_id,
                     tip: `${st.entity_id} is ${st.state} right now.` };
        }
        const on = st.state === 'on';
        // [ADDED v3.15.0] An automation that does not lint cannot be armed. Disabling one is always
        // allowed, because switching off something broken should never be blocked.
        const broken = this._netHasErrors(net);
        if (broken && !on) {
            return { show: true, on: false, ready: false, entity: st.entity_id, broken: true,
                     tip: 'This net has errors, so its triggers cannot be armed. Fix the red blocks first.' };
        }
        return { show: true, on, ready: true, entity: st.entity_id, broken,
                 tip: broken
                    ? `Armed, but this net has errors. ${st.entity_id}`
                    : (on ? `Triggers armed. ${st.entity_id}` : `Triggers disabled, the automation will not run. ${st.entity_id}`) };
    }

    _netStateHtml(net) {
        const s = this._netState(net);
        if (!s.show) return '';
        const cls = s.ready ? 'ha-switch' : 'ha-switch disabled';
        return `<div class="net-state-wrap" title="${this._esc(s.tip)}">
            <label class="${cls}" data-nid="${net.id}" data-entity="${this._esc(s.entity)}">
                <input type="checkbox" class="net-state-toggle" data-nid="${net.id}" data-entity="${this._esc(s.entity)}" data-broken="${s.broken ? '1' : '0'}" ${s.on ? 'checked' : ''} ${s.ready ? '' : 'disabled'} />
                <span class="track"></span><span class="knob"></span>
            </label>
        </div>`;
    }

    _readFlag(key) {
        try { return localStorage.getItem(key) === '1'; }
        catch (err) { return false; }
    }

    _readNum(key, fallback, lo, hi) {
        try {
            const raw = parseInt(localStorage.getItem(key), 10);
            if (!isNaN(raw)) return Math.min(hi, Math.max(lo, raw));
        } catch (err) { /* private mode, or storage disabled */ }
        return fallback;
    }

    _saveSidebar() {
        try {
            localStorage.setItem('libi_sidebar_w', String(this._sidebarW));
            localStorage.setItem('libi_sidebar_h', String(this._sidebarH));
            localStorage.setItem('libi_sidebar_rail', this._sidebarRail ? '1' : '0');
        } catch (err) { /* nothing to do, the session still works */ }
    }

    // [ADDED v3.12.0] Anything that puts new content in the sidebar calls this. A closed sidebar
    // opens back to the width that was saved, not to some default, so clicking an element always
    // shows it at the size the user last chose.
    _wakeSidebar() {
        // [ADDED v3.46.0] The open AI chat fills the whole sidebar and hides the Inspector, so new
        // Inspector content (a clicked element, a net's YAML) closes the chat and shows it.
        if (this.aiChat && this.aiChat.open) this.aiChat.setOpen(false);
        if (!this._sidebarRail) return;
        this._sidebarRail = false;
        this._saveSidebar();
    }

    _applySidebarSize() {
        const host = this.shadowRoot && this.shadowRoot.querySelector('.panel-layout');
        if (host) {
            host.style.setProperty('--libi-sidebar-w', this._sidebarW + 'px');
            host.style.setProperty('--libi-sidebar-h', this._sidebarH + 'px');
        }
        const bar = this.shadowRoot && this.shadowRoot.getElementById('sidebarContainer');
        if (bar) bar.classList.toggle('rail', this._sidebarRail);
    }

    // [ADDED v3.12.0] Pointer events rather than mouse events, so the grip works with a finger and
    // with a pen as well as with a mouse, and a single capture keeps the drag alive over the canvas.
    _bindSidebarGrip() {
        const sr = this.shadowRoot;
        const grip = sr.getElementById('sidebarGrip');
        const bar = sr.getElementById('sidebarContainer');
        if (!grip || !bar) return;

        const vertical = () => window.innerWidth <= 768;
        let startPos = 0, startSize = 0;

        const move = (ev) => {
            if (vertical()) {
                const next = startSize + (startPos - ev.clientY);
                this._sidebarH = Math.min(Math.round(window.innerHeight * 0.8), Math.max(160, Math.round(next)));
            } else {
                const next = startSize + (startPos - ev.clientX);
                this._sidebarW = Math.min(this.SIDEBAR_MAX, Math.max(this.SIDEBAR_MIN, Math.round(next)));
            }
            this._applySidebarSize();
        };
        const up = (ev) => {
            grip.classList.remove('active');
            bar.classList.remove('dragging');
            try { grip.releasePointerCapture(ev.pointerId); } catch (err) { /* already released */ }
            grip.removeEventListener('pointermove', move);
            grip.removeEventListener('pointerup', up);
            grip.removeEventListener('pointercancel', up);
            this._saveSidebar();
        };

        grip.addEventListener('pointerdown', (ev) => {
            if (this._sidebarRail) return;
            ev.preventDefault();
            startPos = vertical() ? ev.clientY : ev.clientX;
            startSize = vertical() ? this._sidebarH : this._sidebarW;
            grip.classList.add('active');
            bar.classList.add('dragging');
            try { grip.setPointerCapture(ev.pointerId); } catch (err) { /* fall back to bubbling */ }
            grip.addEventListener('pointermove', move);
            grip.addEventListener('pointerup', up);
            grip.addEventListener('pointercancel', up);
        });

        // A double click on the grip goes back to the width the panel ships with.
        grip.addEventListener('dblclick', () => {
            this._sidebarW = 320;
            this._sidebarH = 320;
            this._saveSidebar();
            this._applySidebarSize();
        });
    }

    _lblStyle(el) {
        const w = this.core.labelWidth(el);
        return `width:${w}px;max-width:${w}px;`;
    }

    _elBody(el, errs) {
        // [ADDED v3.86.0] A pin shows the entity id, or the name the user gave it in LIBI; the hover keeps the id.
        // [CHANGED v3.88.0] A recipient of LIBI Global by its name there: its script's id says nothing of whose it is.
        const pinShown = (v) => {
            if (typeof v !== 'string') return v;
            const recipient = this.core.recipientOf(v);
            const local = this.core.localName(v) || (recipient ? recipient.name : '');
            return local ? local + ((v.match(/\s*\+\d+$/) || [''])[0]) : v;
        };
        // [CHANGED v3.96.0] swatch: the colour a pin holds, beside its value.
        const varPin = (side, name, val, errClass, propName, extra = '', swatch = '') => {
            if (!name && val === null) return `<div class="plc-col-${side} empty"></div>`;
            return `
                <div class="plc-col-${side} ${extra} ${errClass ? 'has-error' : ''}">
                    ${name ? `<span class="pin-lbl">${this._esc(name)}</span>` : ''}
                    ${val !== null ? `<div class="pin-val ${errClass ? 'has-error' : ''}" data-prop="${propName}" title="${this._esc(val)}" dir="auto">${swatch ? `<span class="pin-swatch" style="background:${swatch}"></span>` : ''}${this._formatDisplayVal(pinShown(val))}</div>` : ''}
                </div>
            `;
        };

        let innerBody = '';
        if (el.type === 'cmp_rng') {
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">${String(el.sourceA || '') === 'time' ? 'CMP TIME RANGE' : 'CMP RANGE'}</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                <div class="plc-row">
                    ${varPin('l', 'IN', clockIn1(String(el.sourceA || '')) || el.sourceA || '?', errs.srcA, 'sourceA', clockIn1(String(el.sourceA || '')) ? 'clock' : '')}
                    ${varPin('r', '', null, false, '')}
                </div>
                <div class="plc-row">
                    ${varPin('l', 'MIN', el.sourceB === undefined || el.sourceB === '' ? '?' : el.sourceB, false, 'sourceB')}
                    ${varPin('r', 'MAX', el.sourceC === undefined || el.sourceC === '' ? '?' : el.sourceC, false, 'sourceC')}
                </div>
            </div>`;
        } else if (el.type === 'move') {
            const mode = el.mode || 'value';
            // [CHANGED v3.8.0] One generic title per mode. A title built from the service verb
            // invented a new kind of block for every domain, which is exactly what the standard
            // forbids: MOVE ACTION sits alongside MOVE TTS and MOVE NOTIFY and nothing else.
            const head = mode === 'notify' ? 'MOVE NOTIFY'
                       : mode === 'tts' ? 'MOVE TTS'
                       : mode === 'both' ? 'MOVE NOTIFY/TTS'
                       : (el.moveKind === 'action' || el.service ? 'MOVE ACTION' : 'MOVE');
            let rows = '';
            if (mode === 'value') {
                // [CHANGED v3.96.0] A colour shows its colour, and what a MOVE sets on a device is written under it. 0 is
                // a value: it was shown as ?.
                const set = this._moveSet(el);
                const rgb = el.valueKey === 'rgb_color' || (set && set.key === 'rgb_color') ? colorOf(el.source) : null;
                const inVal = el.source === undefined || el.source === null || String(el.source).trim() === '' ? '?' : el.source;
                rows = `<div class="plc-row">
                    ${varPin('l', 'IN', inVal, errs.src, 'source', '', rgb ? hexOf(rgb) : '')}
                    ${varPin('r', 'OUT', el.target || '?', errs.tgt, el.moveKind === 'action' ? null : 'target')}
                </div>`;
                if (set && !HELPER_SET_DOMAINS.has(set.domain) && MOVE_VALUES[set.key]) {
                    rows += `<div class="plc-note move-key">${this._esc(MOVE_VALUES[set.key].name)}</div>`;
                }
            } else if (mode === 'tts') {
                rows = `<div class="plc-row">
                    ${varPin('l', 'TTS', el.tts || '?', errs.src, 'tts')}
                    ${varPin('r', 'TGT', el.target || '?', errs.tgt, 'target')}
                </div>`;
            } else {
                rows = `<div class="plc-row">
                    ${varPin('l', 'MSG', el.source || '?', errs.src, 'source')}
                    ${varPin('r', 'TGT', el.target || '?', errs.tgt, 'target')}
                </div>`;
                if (mode === 'both') {
                    rows += `<div class="plc-row">
                        ${varPin('l', 'TTS', el.tts || el.source || '?', false, 'tts')}
                        ${varPin('r', '', null, false, '')}
                    </div>`;
                }
            }
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">${head}</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                ${rows}
            </div>`;
        } else if (el.type.startsWith('cmp')) {
            const op = this.core.opSymbol(el.type);
            const aSide = String(el.sourceA || '');
            const heading = aSide === 'time' ? 'CMP TIME' : aSide === 'weekday' ? 'CMP DAY'
                          : aSide === 'datetime' ? 'CMP DATETIME' : aSide === 'sun' ? 'CMP SUN' : `CMP ${op}`;
            // [ADDED v3.96.0] EVERY: how often, on one pin - 10 s, 5 min - or the pattern as it is.
            const every = aSide === 'time pattern' ? patternEvery(el.sourceB) : null;
            // [ADDED v3.71.0] A schedule on IN2: the days and hours it holds, which the clock is compared with.
            const week = aSide === 'datetime' && String(el.sourceB || '').startsWith('schedule.') ? this._scheduleText(el.sourceB) : '';
            const clock = clockIn1(aSide);  // [ADDED v3.77.0] datetime.time.now / datetime.day.now
            innerBody = aSide === 'time pattern' ? `
            <div class="plc-block">
                <div class="plc-header">EVERY</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                <div class="plc-row">
                    ${varPin('l', 'PT', every ? `${every.n} ${PATTERN_SHORT[every.unit]}` : (el.sourceB || '?'), errs.srcB, 'sourceB')}
                    ${varPin('r', '', null, false, '')}
                </div>
            </div>` : `
            <div class="plc-block">
                <div class="plc-header">${heading === `CMP ${op}` ? heading : heading + ' ' + op}</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                <div class="plc-row">
                    ${varPin('l', 'IN1', clock || el.sourceA || '?', errs.srcA, 'sourceA', clock ? 'clock' : '')}
                    ${varPin('r', '', null, false, '')}
                </div>
                <div class="plc-row">
                    ${varPin('l', 'IN2', el.sourceB || '?', errs.srcB, 'sourceB')}
                    ${varPin('r', '', null, false, '')}
                </div>
                ${week ? `<div class="plc-note" dir="ltr" title="${this._esc(week)}">${this._esc(week)}</div>` : ''}
                ${el.opaque ? '<div class="plc-note opaque-tag" title="LIBI has no drawing for this condition: it is kept exactly as Home Assistant has it">kept as it is</div>' : ''}
            </div>`;
        } else if (el.type === 'math_rand') {
            // [ADDED v3.96.0] RAND: a random whole number from MIN to MAX into OUT.
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">RAND</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                <div class="plc-row">
                    ${varPin('l', 'MIN', el.sourceA === undefined || el.sourceA === '' ? '?' : el.sourceA, errs.srcA, 'sourceA')}
                    ${varPin('r', 'OUT', el.target || '?', errs.tgt, 'target')}
                </div>
                <div class="plc-row">
                    ${varPin('l', 'MAX', el.sourceB === undefined || el.sourceB === '' ? '?' : el.sourceB, errs.srcB, 'sourceB')}
                    ${varPin('r', '', null, false, '')}
                </div>
                ${el.notSame ? '<div class="plc-note calc-tag">never the one OUT holds</div>' : ''}
            </div>`;
        } else if (el.type === 'mux') {
            // [ADDED v3.96.0] MUX: K and OUT, then a row for each input; what it sets on a device under them.
            const set = this._moveSet(el);
            const inputs = Array.isArray(el.inputs) ? el.inputs : [];
            const swatchOf = (v) => (set && set.key === 'color_name' && COLOR_NAMES.includes(String(v).trim())) ? String(v).trim()
                : (colorOf(v) ? hexOf(colorOf(v)) : '');
            const rows = inputs.map((v, i) => `<div class="plc-row">
                    ${varPin('l', `IN${i}`, String(v || '').trim() === '' ? '?' : v, errs.src && String(v || '').trim() === '', `inputs.${i}`, '', swatchOf(v))}
                    ${varPin('r', '', null, false, '')}
                </div>`).join('');
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">MUX</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                <div class="plc-row">
                    ${varPin('l', 'K', el.sourceA === undefined || el.sourceA === '' ? '?' : el.sourceA, errs.srcA, 'sourceA')}
                    ${varPin('r', 'OUT', el.target || '?', errs.tgt, 'target')}
                </div>
                ${rows || `<div class="plc-row">${varPin('l', 'IN0', '?', true, 'inputs.0')}${varPin('r', '', null, false, '')}</div>`}
                ${set && !HELPER_SET_DOMAINS.has(set.domain) && MOVE_VALUES[set.key] ? `<div class="plc-note move-key">${this._esc(MOVE_VALUES[set.key].name)}</div>` : ''}
            </div>`;
        } else if (el.type.startsWith('math')) {
            let op = this.core.opSymbol(el.type);
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">MATH ${op}</div>
                <div class="power-row"><div class="pin-lbl">EN</div><div class="pin-lbl">ENO</div></div>
                <div class="plc-row">
                    ${varPin('l', 'IN1', el.sourceA || '?', errs.srcA, 'sourceA')}
                    ${varPin('r', 'OUT', el.target || '?', errs.tgt, 'target')}
                </div>
                <div class="plc-row">
                    ${varPin('l', 'IN2', el.sourceB || '?', errs.srcB, 'sourceB')}
                    ${varPin('r', '', null, false, '')}
                </div>
                ${(el.more || []).map((v, i) => `<div class="plc-row">${varPin('l', `IN${i + 3}`, String(v || '').trim() === '' ? '?' : v, errs.src && String(v || '').trim() === '', `more.${i}`)}${varPin('r', '', null, false, '')}</div>`).join('')}
            </div>`;
        } else if (el.type.startsWith('timer')) {
            let tName = el.type === 'timer_ton' ? 'TON' : 'TOF';
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">${tName}</div>
                <div class="power-row"><div class="pin-lbl">IN</div><div class="pin-lbl">Q</div></div>
                <div class="plc-row">
                    ${varPin('l', 'PT', el.label || '1s', errs.lbl, 'label')}
                    ${varPin('r', 'ET', '0s', false, '')}
                </div>
            </div>`;
        } else if (el.type === 'ctu') {
            innerBody = `
            <div class="plc-block">
                <div class="plc-header">CTU</div>
                <div class="power-row"><div class="pin-lbl">CU</div><div class="pin-lbl">Q</div></div>
                <div class="plc-row">
                    ${varPin('l', 'PV', el.value || '?', errs.lbl, 'value')}
                    ${varPin('r', 'CV', el.source || '?', errs.src, 'source')}
                </div>
            </div>`;
        } else if (el.type === 'wait') {
            innerBody = `<div class="el-lbl ${errs.lbl?'has-error':''}" style="${this._lblStyle(el)}" title="${this._esc(el.label || '')}" dir="auto">${this._formatDisplayVal(el.label, true) || '...'}</div><div class="el-ico"><span style="font-weight:900;font-size:12px;">WAIT</span></div>`;
        } else {
            // [CHANGED v3.68.0] el.type: there is no `type` here, so a block with no icon of its own (an old Send
            // Notification) threw and stopped the whole canvas from drawing.
            let svgKey = LIBI_ICONS[el.type] ? el.type
                       : (el.type.startsWith('contact') ? 'contact_no' : (el.type.startsWith('coil') ? 'coil' : 'custom'));
            
            // [CHANGED v3.9.0] The name the house uses goes above the element, and the hover carries
            // the entity id plus every target by name.
            const named = this.core.displayLabel(el, this._hass);
            let displayLbl = named || (el.raw_trigger && el.raw_trigger.type ? el.raw_trigger.type : el.label);
            const tip = this.core.elementTooltip(el, this._hass) || String(el.label || '');
            // [ADDED v3.10.0] The domain sits on its own line under the name, quieter and smaller,
            // so the block says both what it is called and what kind of thing it is.
            const dom = this.core.domainText(el, this._hass);
            const domHtml = dom
                ? `<div style="font-size:9px; font-weight:600; color:#78909c; letter-spacing:.2px; line-height:1.1; margin-top:1px; direction:ltr;">${this._esc(dom)}</div>`
                : '';

            innerBody = `<div class="el-lbl ${errs.lbl?'has-error':''}" style="${this._lblStyle(el)}" title="${this._esc(tip)}" dir="auto"><div>${this._formatDisplayVal(displayLbl, !named) || '...'}</div>${domHtml}</div><div class="el-ico">${LIBI_ICONS[svgKey] || LIBI_ICONS.custom}</div>`;
        }

        return innerBody;
    }

    // [CHANGED v3.15.2] Every group of bindings is wrapped. One failure used to abort the method
    // and leave the whole panel dead with nothing in the console pointing at the cause. Now the
    // failure is named and everything after it still gets wired.
    _bindEvents() {
        const groups = [];
        this._bindGroup = (label, fn) => {
            try { fn(); } catch (err) {
                console.error(`[LIBI ${LIBI_BUILD}] the "${label}" bindings failed and those controls will not respond:`, err);
                groups.push(label);
            }
        };
        try { this._bindEventsInner(); } catch (err) {
            console.error(`[LIBI ${LIBI_BUILD}] _bindEvents stopped early, controls after this point are dead:`, err);
        }
        if (groups.length) console.error(`[LIBI ${LIBI_BUILD}] broken binding groups:`, groups.join(', '));
    }

    _bindEventsInner() {
        const sr = this.shadowRoot;

        // [FIXED v3.15.1] These two helpers are declared first and nowhere else. They used to sit in
        // the middle of this method, so any binding added above them threw a temporal dead zone
        // ReferenceError on the first call, which aborted the whole method and left every single
        // button in the panel dead. Declaring them at the top makes that impossible.
        const on = (id, ev, fn) => { 
            const el = sr.getElementById(id); 
            if (el) el.addEventListener(ev, fn); 
        };
        
        const all = (sel, ev, fn) => {
            sr.querySelectorAll(sel).forEach(el => el.addEventListener(ev, fn));
        };
        

        // [ADDED v3.12.0] The size is applied from state on every render, so a resize survives a
        // redraw, and the button flips between the saved width and the 40 pixel rail.
        this._applySidebarSize();
        this._bindSidebarGrip();
        this._applyVarsSize();
        this._bindVarsGrip();
        // [CHANGED v3.17.0] The bar of variables along the bottom: two tabs, the scope and type
        // filters, editing a type in the table, and dragging a row onto a block.
        // [ADDED v3.32.0] The entity chooser.
        this._bindGroup('entity picker', () => {
            on('epTabHelpers', 'click', (e) => { e.stopPropagation(); this._epTab = 'helpers'; this._render(); });
            on('epTabTarget', 'click', (e) => { e.stopPropagation(); this._epTab = 'target'; this._render(); });
            on('epTabType', 'click', (e) => { e.stopPropagation(); this._epTab = 'type'; this._render(); });
            all('.ep-fold', 'click', e => {
                e.stopPropagation();
                const k = e.currentTarget.getAttribute('data-k');
                this._epOpen[k] = !this._epOpen[k];
                // [FIXED v3.33.0] Opening a group rebuilt the list and threw the view back to the
                // top, so the group that had just been opened was off screen and had to be scrolled
                // back to. The position is carried across the redraw.
                const body = sr.querySelector('.ep-body');
                this._epScroll = body ? body.scrollTop : 0;
                this._render();
            });
            all('.ep-pick', 'click', e => {
                e.stopPropagation();
                this._applyPickedEntity(e.currentTarget.getAttribute('data-eid'));
            });
            all('.ep-kind', 'click', e => {
                e.stopPropagation();
                this._applyTriggerKind(e.currentTarget.getAttribute('data-k'));
            });
            // Put the view back where it was before the redraw.
            const epBody = sr.querySelector('.ep-body');
            if (epBody && this._epScroll) { epBody.scrollTop = this._epScroll; this._epScroll = 0; }

            const es = sr.getElementById('epSearch');
            if (es) {
                es.addEventListener('click', e => e.stopPropagation());
                es.addEventListener('input', (e) => {
                    this._epQuery = e.target.value;
                    clearTimeout(this._epTimer);
                    this._epTimer = setTimeout(() => {
                        this._render();
                        const box = this.shadowRoot.getElementById('epSearch');
                        if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
                    }, 200);
                });
                es.focus();
            }
            // Clicking the name written above a block opens the chooser for that block.
            all('.el-lbl', 'click', e => {
                // [CHANGED v3.94.0] In Online the click is the block's: its Online menu (FORCE), not the chooser.
                if (this.online && this.online.enabled) return;
                const block = e.currentTarget.closest('.libi-el');
                if (!block) return;
                e.stopPropagation();
                this._openEntityPicker(block.getAttribute('data-nid'),
                    block.getAttribute('data-rid'), block.getAttribute('data-eid'), null);
            });
        });

        // [ADDED v3.28.0] The right click menu on the name of a block.
        this._bindGroup('rename menu', () => {
            // [CHANGED v3.86.0] The same menu on a pin that holds an entity (IN1, IN2, OUT, ...): the variables inside a
            // block had none, so they could not be renamed - the user's report (2026-11-04).
            const openCtx = (e, block, eid, prop) => {
                if (!/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(eid)) return;  // nothing to rename
                e.preventDefault();
                e.stopPropagation();
                // [CHANGED v3.86.0] Where the click was; _placeCtxMenu keeps it on the screen by its real size.
                this._ctx = { entityId: eid, x: e.clientX, y: e.clientY, prop,
                              netId: block.getAttribute('data-nid'), rungId: block.getAttribute('data-rid'),
                              elId: block.getAttribute('data-eid') };
                this._render();
            };
            const elOf = (block) => this.core.findEl(block.getAttribute('data-nid'),
                block.getAttribute('data-rid'), block.getAttribute('data-eid'));
            all('.el-lbl', 'contextmenu', e => {
                const block = e.currentTarget.closest('.libi-el');
                if (!block) return;
                const el = elOf(block);
                openCtx(e, block, String((el && (el.label || el.target)) || '').replace(/\s*\+\d+$/, '').trim(), null);
            });
            all('.pin-val[data-prop]', 'contextmenu', e => {
                const block = e.currentTarget.closest('.libi-el');
                const prop = e.currentTarget.getAttribute('data-prop');
                if (!block || !prop || prop === 'null') return;
                const el = elOf(block);
                const val = el ? pinGet(el, prop) : '';
                openCtx(e, block, typeof val === 'string' ? val.replace(/\s*\+\d+$/, '').trim() : '', prop);
            });
            on('ctxChange', 'click', (e) => {
                e.stopPropagation();
                const c = this._ctx;
                this._ctx = null;
                if (c) this._openEntityPicker(c.netId, c.rungId, c.elId, c.prop || null);
            });
            on('ctxRename', 'click', (e) => {
                e.stopPropagation();
                this._renameFor = this._ctx ? this._ctx.entityId : '';
                this._renameFrom = this._ctx && this._ctx.prop ? 'pin' : 'label';
                this._renameTo = this.core.friendlyName(this._renameFor, this._hass) || '';
                this._ctx = null;
                this._modal = 'rename_entity';
                this._render();
            });
            on('ctxMoreInfo', 'click', (e) => {
                e.stopPropagation();
                const eid = this._ctx ? this._ctx.entityId : '';
                this._ctx = null;
                this._render();
                if (eid) this.dispatchEvent(new CustomEvent('hass-more-info', {
                    bubbles: true, composed: true, detail: { entityId: eid } }));
            });
            on('ctxCopy', 'click', (e) => {
                e.stopPropagation();
                try { navigator.clipboard.writeText(this._ctx.entityId); } catch (err) { /* refused */ }
                this._ctx = null;
                this._render();
            });
            const ri = sr.getElementById('renameInput');
            if (ri) {
                ri.addEventListener('input', ev => { this._renameTo = ev.target.value; });
                // [CHANGED v3.86.0] Enter is the dialog's first choice: in Home Assistant, or in LIBI only.
                ri.addEventListener('keydown', ev => {
                    if (ev.key !== 'Enter') return;
                    if (this._renameInHaFirst()) this._doRename();
                    else this._doRenameLocal();
                });
                ri.focus();
            }
            on('renameOk', 'click', (e) => { e.stopPropagation(); this._doRename(); });
            // [ADDED v3.86.0] A name in LIBI only, and taking it away again.
            on('renameLocal', 'click', (e) => { e.stopPropagation(); this._doRenameLocal(); });
            on('renameLocalClear', 'click', (e) => { e.stopPropagation(); this._renameTo = ''; this._doRenameLocal(); });
        });

        this._bindGroup('variables bar', () => {
            on('varsFold', 'click', (e) => {
                e.stopPropagation();
                this._varsOpen = !this._varsOpen;
                this._saveVars();
                if (this._varsOpen) this._varsRefreshIds().then(() => this._render());
                else this._render();
            });
            on('varsTabHelper', 'click', (e) => { e.stopPropagation(); this._varsTab = 'helper'; this._varsOpen = true; this._saveVars(); this._render(); });
            on('varsTabVars', 'click', (e) => { e.stopPropagation(); this._varsTab = 'vars'; this._varsOpen = true; this._saveVars(); this._render(); });
            on('varsTabSearch', 'click', (e) => { e.stopPropagation(); this._varsTab = 'search'; this._varsOpen = true; this._saveVars(); this._render(); });
            // [ADDED v3.88.0] LIBI Global. A name typed is kept as it is typed, without drawing the page again (the box
            // keeps its focus); a phone ticked draws the card again.
            on('varsTabGlobal', 'click', (e) => { e.stopPropagation(); this._openGlobal(); });
            const keyOf = (e) => e.currentTarget.getAttribute('data-key');
            all('.glob-name', 'click', e => e.stopPropagation());
            all('.glob-name', 'input', e => {
                const key = keyOf(e);
                this._global.drafts[key] = { name: e.currentTarget.value, phones: [...this._globalDraft(key).phones] };
                const btn = [...sr.querySelectorAll('.glob-save')].find(b => b.getAttribute('data-key') === key);
                if (btn) btn.disabled = !this._globalCanSave(key);
            });
            all('.glob-name', 'keydown', e => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                if (this._globalCanSave(keyOf(e))) this._globalSave(keyOf(e));
            });
            all('.glob-tick', 'click', e => e.stopPropagation());
            all('.glob-tick', 'change', e => {
                const key = keyOf(e);
                const svc = e.currentTarget.getAttribute('data-svc');
                if (!svc) return;
                const base = this._globalDraft(key);
                const phones = base.phones.filter(s => s !== svc);
                if (e.currentTarget.checked) phones.push(svc);
                this._global.drafts[key] = { name: base.name, phones };
                this._render();
            });
            all('.glob-save', 'click', e => { e.stopPropagation(); this._globalSave(keyOf(e)); });
            // [CHANGED v3.88.1] Cancel closes the editor and drops what was not saved; a row of the table opens one.
            all('.glob-cancel', 'click', e => {
                e.stopPropagation();
                delete this._global.drafts[keyOf(e)];
                Object.assign(this._global, { editing: '', said: {} });
                this._render();
            });
            const openRow = (e) => {
                Object.assign(this._global, { editing: keyOf(e), said: {} });
                this._render();
            };
            all('.glob-row', 'click', e => { e.stopPropagation(); openRow(e); });
            all('.glob-row', 'keydown', e => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                openRow(e);
            });
            all('.glob-row-del', 'click', e => { e.stopPropagation(); this._globalDelete(keyOf(e)); });
            // [ADDED v3.92.0] Named in LIBI: a row renames, 🗑 takes the name in LIBI away.
            const eidOf = (e) => e.currentTarget.getAttribute('data-eid') || '';
            all('.glob-tag-row', 'click', e => { e.stopPropagation(); this._globalTagRename(eidOf(e)); });
            all('.glob-tag-row', 'keydown', e => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                this._globalTagRename(eidOf(e));
            });
            all('.glob-tag-del', 'click', e => { e.stopPropagation(); this._globalTagForget(eidOf(e)); });
            all('.glob-move-open', 'click', e => { e.stopPropagation(); this._openGlobalMove(keyOf(e)); });
            all('.glob-del', 'click', e => { e.stopPropagation(); this._globalDelete(keyOf(e)); });
            on('globAdd', 'click', (e) => {
                e.stopPropagation();
                this._global.drafts['+new'] = { name: '', phones: [] };
                Object.assign(this._global, { editing: '+new', said: {} });
                this._render();
                const box = this.shadowRoot.querySelector('.glob-name[data-key="+new"]');
                if (box) box.focus();
            });
            on('varsScopeNet', 'click', (e) => { e.stopPropagation(); this._varsScope = 'net'; this._render(); });
            on('varsScopeAll', 'click', (e) => { e.stopPropagation(); this._varsScope = 'all'; this._render(); });
            // [ADDED v3.86.0] Every NET of the project, from the chip in the bar or from the project's name in the header.
            on('varsScopeProject', 'click', (e) => { e.stopPropagation(); this._varsScope = 'project'; this._render(); });
            on('projectChip', 'click', (e) => { e.stopPropagation(); this._selectProject(); });
            on('projectChip', 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._selectProject(); }
            });
            all('.vars-filter', 'click', e => {
                e.stopPropagation();
                this._varsFilter = e.currentTarget.getAttribute('data-f');
                this._render();
            });
            on('varsClear', 'click', (e) => { e.stopPropagation(); this._varsQuery = ''; this._render(); });

            const q = sr.getElementById('varsQuery');
            if (q) {
                q.addEventListener('click', e => e.stopPropagation());
                q.addEventListener('input', (e) => {
                    this._varsQuery = e.target.value;
                    clearTimeout(this._varsTimer);
                    this._varsTimer = setTimeout(() => {
                        this._render();
                        const box = this.shadowRoot.getElementById('varsQuery');
                        if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
                    }, 220);
                });
            }
            const nameBox = sr.getElementById('varsNewName');
            if (nameBox) {
                nameBox.addEventListener('click', e => e.stopPropagation());
                nameBox.addEventListener('input', e => { this._varsNewName = e.target.value; });
                nameBox.addEventListener('keydown', e => { if (e.key === 'Enter') this._varsCreate(); });
            }
            const typeBox = sr.getElementById('varsNewType');
            if (typeBox) {
                typeBox.addEventListener('click', e => e.stopPropagation());
                typeBox.addEventListener('change', e => { this._varsNewType = e.target.value; });
            }
            on('varsCreate', 'click', (e) => { e.stopPropagation(); this._varsCreate(); });
            on('helperCreate', 'click', (e) => { e.stopPropagation(); this._openCreateHelper(); });

            // The Create helper dialog of LIBI, shown only when Home Assistant's own is not loaded.
            all('.hk-kind', 'click', e => { e.stopPropagation(); this._hkPickKind(e.currentTarget.getAttribute('data-d')); });
            on('hkBack', 'click', (e) => { e.stopPropagation(); this._hkPick = null; this._render(); });
            on('hkCreate', 'click', (e) => { e.stopPropagation(); this._hkCreate(); });
            on('hkMore', 'click', (e) => {
                e.stopPropagation();
                try { window.open('/config/helpers', '_blank'); } catch (err) { /* popup blocked */ }
            });
            const hkq = sr.getElementById('hkSearch');
            if (hkq) hkq.addEventListener('input', (e) => {
                this._hkQuery = e.target.value;
                clearTimeout(this._hkTimer);
                this._hkTimer = setTimeout(() => {
                    this._render();
                    const box = this.shadowRoot.getElementById('hkSearch');
                    if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
                }, 200);
            });
            const hkn = sr.getElementById('hkName');
            if (hkn) {
                hkn.addEventListener('input', e => { this._hkForm.name = e.target.value; });
                hkn.addEventListener('keydown', e => { if (e.key === 'Enter') this._hkCreate(); });
            }
            all('.hk-f', 'input', e => {
                const k = e.currentTarget.getAttribute('data-k');
                if (e.currentTarget.type !== 'checkbox') this._hkForm[k] = e.currentTarget.value;
            });
            all('.hk-f', 'change', e => {
                const k = e.currentTarget.getAttribute('data-k');
                this._hkForm[k] = e.currentTarget.type === 'checkbox' ? e.currentTarget.checked : e.currentTarget.value;
            });
            all('.hk-day-on', 'change', e => {
                const d = e.currentTarget.getAttribute('data-d');
                this._hkForm.week = this._hkForm.week || {};
                this._hkForm.week[d] = this._hkForm.week[d] || { from: '08:00', to: '17:00' };
                this._hkForm.week[d].on = e.currentTarget.checked;
                this._render();
            });
            all('.hk-day-t', 'change', e => {
                const d = e.currentTarget.getAttribute('data-d');
                const edge = e.currentTarget.getAttribute('data-e');
                this._hkForm.week = this._hkForm.week || {};
                this._hkForm.week[d] = this._hkForm.week[d] || { on: false, from: '08:00', to: '17:00' };
                this._hkForm.week[d][edge] = e.currentTarget.value;
            });
            on('helperClear', 'click', (e) => { e.stopPropagation(); this._helperQuery = ''; this._render(); });
            all('.helper-row', 'click', e => {
                e.stopPropagation();
                this._openHelperSettings(e.currentTarget.getAttribute('data-eid'));
            });
            const hs = sr.getElementById('helperSearch');
            if (hs) {
                hs.addEventListener('click', e => e.stopPropagation());
                hs.addEventListener('input', (e) => {
                    this._helperQuery = e.target.value;
                    clearTimeout(this._helperTimer);
                    this._helperTimer = setTimeout(() => {
                        this._render();
                        const box = this.shadowRoot.getElementById('helperSearch');
                        if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
                    }, 200);
                });
            }

            all('.vars-type', 'click', e => e.stopPropagation());
            all('.vars-type', 'change', e => {
                e.stopPropagation();
                this._varsChangeType(e.currentTarget.getAttribute('data-eid'), e.currentTarget.value);
            });
            all('.vars-del', 'click', e => {
                e.stopPropagation();
                if (e.currentTarget.hasAttribute('disabled')) return;
                this._varsDelete(e.currentTarget.getAttribute('data-eid'));
            });

            // Dragging a row out of the table and onto the ladder.
            all('.vars-drag', 'dragstart', e => {
                this._draggedVar = e.currentTarget.getAttribute('data-eid');
                this._draggedEl = null;
                e.currentTarget.classList.add('dragging');
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'copy';
                    e.dataTransfer.setData('text/plain', this._draggedVar);
                }
            });
            all('.vars-drag', 'dragend', e => {
                e.currentTarget.classList.remove('dragging');
                this._draggedVar = null;
            });
        });

        // The blocks accept a dropped variable. A pin takes it in its own field, the block itself
        // takes it wherever that kind of block keeps its entity.
        this._bindGroup('variable drop targets', () => {
            const over = (e) => {
                if (!this._draggedVar) return;
                e.preventDefault();
                e.stopPropagation();
                if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
                e.currentTarget.classList.add('var-drop');
            };
            const leave = (e) => e.currentTarget.classList.remove('var-drop');

            all('.pin-val', 'dragover', over);
            all('.pin-val', 'dragleave', leave);
            all('.pin-val', 'drop', e => {
                e.currentTarget.classList.remove('var-drop');
                if (!this._draggedVar) return;
                e.preventDefault();
                e.stopPropagation();
                const block = e.currentTarget.closest('.libi-el');
                if (!block) return;
                const done = this._applyDroppedVar(this._draggedVar,
                    block.getAttribute('data-nid'), block.getAttribute('data-rid'),
                    block.getAttribute('data-eid'), e.currentTarget.getAttribute('data-prop'));
                this._draggedVar = null;
                if (done) this._render();
            });

            all('.libi-el', 'dragover', over);
            all('.libi-el', 'dragleave', leave);
            all('.libi-el', 'drop', e => {
                e.currentTarget.classList.remove('var-drop');
                if (!this._draggedVar) return;
                e.preventDefault();
                const done = this._applyDroppedVar(this._draggedVar,
                    e.currentTarget.getAttribute('data-nid'), e.currentTarget.getAttribute('data-rid'),
                    e.currentTarget.getAttribute('data-eid'), null);
                this._draggedVar = null;
                if (done) this._render();
            });
        });

        // [ADDED v3.14.0] The four project actions.
        on('projNewBtn', 'click', () => { this._hdrMenu = false; this._modal = 'project_new'; this._render(); });
        // [ADDED v3.97.0] LIBI UI: the dashboards as they are, fixed with Home Assistant's own parts.
        on('uiBtn', 'click', () => this.ui.show());
        on('mUi', 'click', () => { this._hdrMenu = false; this._render(); this.ui.show(); });
        on('projOpenBtn', 'click', async () => {
            this._hdrMenu = false;
            await this._projectRefreshList();
            this._modal = 'project_open';
            this._render();
        });
        on('projCloseBtn', 'click', () => { this._hdrMenu = false; this._projectClose(); });
        on('projDeleteBtn', 'click', () => { this._hdrMenu = false; this._modal = 'project_delete'; this._render(); });

        on('projNewOk', 'click', () => {
            const box = sr.getElementById('projNewName');
            const name = box ? String(box.value || '').trim() : '';
            if (!name) { alert('A project needs a name.'); return; }
            this._projectCreate(name);
        });
        all('.project-item', 'click', e => this._projectOpen(e.currentTarget.getAttribute('data-slug')));
        on('projDeleteOk', 'click', () => { if (this._project) this._projectDelete(this._project.slug); });

        // [ADDED v3.13.0] The overflow menu of the header.
        const hdrBtn = sr.getElementById('hdrMenuBtn');
        if (hdrBtn) hdrBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._hdrMenu = !this._hdrMenu;
            const menu = sr.getElementById('hdrMenu');
            if (menu) menu.classList.toggle('show', this._hdrMenu);
        });

        // [ADDED v3.13.0] The switch calls automation.toggle, which is the very action the Home
        // Assistant automation list calls, so the two stay in step with no state of our own.
        all('.net-state-toggle', 'click', e => e.stopPropagation());
        all('.net-state-toggle', 'change', async e => {
            const input = e.currentTarget;
            const entity = input.getAttribute('data-entity');
            if (!entity || !this._hass) return;
            const wanted = input.checked;
            // A net with errors may be switched off but never on.
            if (wanted && input.getAttribute('data-broken') === '1') {
                input.checked = false;
                alert('This net has errors, so its triggers cannot be armed. Fix the red blocks first.');
                return;
            }
            try {
                await this._hass.callService('automation', 'toggle', { entity_id: entity });
            } catch (err) {
                console.error('LIBI could not toggle', entity, err);
                input.checked = !wanted;   // Home Assistant refused, so put the switch back
                alert('Could not change the state of ' + entity + ': ' + (err && err.message ? err.message : err));
            }
        });

        // [ADDED v3.39.0] On the collapsed rail, CHAT AI opens the sidebar straight into the chat.
        const railAi = sr.getElementById('railAiBtn');
        if (railAi) railAi.addEventListener('click', (e) => {
            e.stopPropagation();
            this._sidebarRail = false;
            this._saveSidebar();
            this.aiChat.setOpen(true);
            this._render();
        });

        const sbToggle = sr.getElementById('sidebarToggle');
        if (sbToggle) sbToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            this._sidebarRail = !this._sidebarRail;
            this._saveSidebar();
            this._render();
        });
        
        sr.addEventListener('click', () => this._closePopups());

        // [CHANGED v3.45.0] The same four actions from the header and, on a phone, from the menu.
        const doUndo = () => { this._hdrMenu = false; if (this.core.undo()) this._render(); else this._render(); };
        const doRedo = () => { this._hdrMenu = false; if (this.core.redo()) this._render(); else this._render(); };
        on('undoBtn', 'click', doUndo);
        on('redoBtn', 'click', doRedo);
        on('mUndo', 'click', (e) => { e.stopPropagation(); doUndo(); });
        // Opens Home Assistant's sidebar. Where nothing listens for the event, the press does nothing.
        on('haMenuBtn', 'click', (e) => {
            e.stopPropagation();
            this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
        });
        on('mRedo', 'click', (e) => { e.stopPropagation(); doRedo(); });

        // [CHANGED v3.5.0] ADD NET asks which kind of logic to create instead of always producing
        // an automation. The net itself is created by the level picker below.
        const addNet = () => { 
            this._modal = 'pick_level'; 
            this._render(); 
        };
        on('addNetTop', 'click', addNet);
        on('addNetBottom', 'click', addNet);
        
        const doCollapse = () => {
            this._hdrMenu = false;
            const allClosed = this.core.nets.length > 0 && this.core.nets.every(n => n.collapsed);
            this.core.nets.forEach(n => { n.collapsed = !allClosed; });
            this._render();
        };
        on('collapseAllBtn', 'click', doCollapse);
        on('mCollapse', 'click', (e) => { e.stopPropagation(); doCollapse(); });

        const doOnline = () => {
            this._hdrMenu = false;
            this.online.enabled = !this.online.enabled;
            // [ADDED v3.93.0] Leaving Online leaves nothing forced or simulated behind (33a.1).
            if (!this.online.enabled) this.online.reset();
            // [ADDED v3.94.0] A block's menu is Online's or the editor's: it does not survive the switch (33a.1). Nor
            // the right-click menu, the entity chooser, or a window that edits - Traces is read only.
            this._floatingMenu = null;
            this._ctx = null;
            this._ep = null;
            if (this.online.enabled && this._modal && this._modal !== 'ask' && this._modal !== 'logs') this._modal = null;
            this._render();
            this._paintOnline();
            if (this.online.enabled) this._pollTraces().then(() => this._paintOnline());
        };
        on('onlineBtn', 'click', doOnline);
        on('mOnline', 'click', (e) => { e.stopPropagation(); doOnline(); });
        // [ADDED v3.93.0] The Online bar: Simulate or Real, and FORCE on the block chosen.
        all('.online-mode', 'click', e => {
            e.stopPropagation();
            this.online.setMode(e.currentTarget.getAttribute('data-mode'));
            this._render();
            this._paintOnline();
        });
        // [ADDED v3.94.0] The menu of a block in Online.
        all('.onl-btn', 'click', e => {
            e.stopPropagation();
            const act = e.currentTarget.getAttribute('data-onl');
            const fm = this._floatingMenu;
            this._floatingMenu = null;
            if (!fm) { this._render(); return; }
            if (act === 'force-true' || act === 'force-false' || act === 'release') {
                this._onlineForce(fm.netId, fm.rungId, fm.elId, act === 'force-true' ? true : act === 'force-false' ? false : null);
                return;
            }
            if (act === 'simulate') this.online.setMode('simulate');
            this._render();
            this._paintOnline();
            if (act === 'fire') this._onlineRealRun(fm.netId, fm.elId);
        });
        on('onlineRelease', 'click', (e) => {
            e.stopPropagation();
            this.online.forces.clear();
            this._render();
            this._paintOnline();
        });

        // [ADDED v3.93.0] The buttons of a NET's monitor, which the Online engine writes again each second.
        const canvas = this.shadowRoot.querySelector('.canvas');
        if (canvas && !canvas._libiOnline) {
            canvas._libiOnline = true;
            canvas.addEventListener('click', (e) => {
                const btn = e.target.closest && e.target.closest('[data-online]');
                if (!btn) return;
                e.stopPropagation();
                const nid = btn.getAttribute('data-nid');
                const net = (this.core.nets || []).find(n => n.id === nid);
                const act = btn.getAttribute('data-online');
                if (!net) return;
                if (act === 'skip') this.online.skipSim(net, this._hass);
                else if (act === 'stop') { this.online.stopSim(nid); this._render(); }
                else if (act === 'run') { this._onlineRealRun(nid); return; }
                this._paintOnline();
            });
        }

        on('saveBtn', 'click', () => { 
            this._saveToBackend(); 
        });
        
        // [CHANGED v3.90.0] The question says what the next save does with them (the HACS review, 2026-11-05).
        on('clearAllBtn', 'click', () => {
            if(confirm('Clear all NETs from the editor?\n\nNothing is deleted from Home Assistant now. When you then press SAVE & COMPILE, an automation opened from Home Assistant stays there as it is, and leaves this project; what LIBI made for this project is deleted only if you agree when LIBI asks.')) {
                this.core.nets = []; 
                this.core.pushHistory(); 
                this._render(); 
            } 
        });
        
        on('logsBtn', 'click', () => { 
            this._modal = 'logs'; 
            this._render(); 
        });

        on('closeModalBtn', 'click', () => { 
            this._modal = null; 
            this._activeNetForLoad = null; 
            this._render(); 
        });
        
        all('.auto-item', 'click', e => { 
            const haId = e.currentTarget.getAttribute('data-id'); 
            // [ADDED v3.5.0] The level picker reuses the auto-item styling but carries no data-id,
            // so it must not be mistaken for an automation to import.
            if (!haId) return; 
            this._importAutomation(haId, e.currentTarget.getAttribute('data-domain') || 'automation'); 
        });
        on('loadFilter', 'input', e => this._filterLoadList(e.target.value));

        // [ADDED v3.5.0] Choosing a kind in the ADD NET dialog is what actually creates the net.
        all('.level-item', 'click', e => { 
            const lvl = e.currentTarget.getAttribute('data-level'); 
            const names = { automation: 'Automation Name', script: 'Script Name', scene: 'Scene Name' }; 
            this.core.nets.push(this.core.mkNet(names[lvl] || 'Automation Name', '', lvl)); 
            this._modal = null; 
            this.core.pushHistory(); 
            this._render(); 
        });

        // [ADDED v3.6.0] Changing the kind revalidates straight away, so the red blocks appear or
        // clear the moment the net becomes a script or a scene.
        all('.net-level-select', 'click', e => e.stopPropagation());
        all('.net-level-select', 'change', e => {
            const net = this.core.nets.find(n => n.id === e.target.getAttribute('data-nid'));
            if (!net) return;
            net.level = this.core.netLevel({ level: e.target.value });
            this.core.pushHistory();
            this._render();
        });

        // [ADDED v3.86.0] The title of a NET chooses it, the bar at the bottom lists its variables; folding is the arrow.
        all('.net-name[data-sel]', 'click', e => {
            if (e.target.closest('button, select, .net-name-input')) return;
            e.stopPropagation();
            this._selectNet(e.currentTarget.getAttribute('data-sel'));
        });

        // [CHANGED v3.86.0] Clicking into the name chooses the NET too; the redraw gives the caret back where it was.
        all('.net-name-input', 'click', e => {
            e.stopPropagation();
            const nid = e.target.getAttribute('data-nid');
            if (this._selectedNetId === nid && this._varsScope === 'net' && this._varsTab === 'vars' && this._varsOpen) return;
            const at = [e.target.selectionStart, e.target.selectionEnd];
            this._selectNet(nid);
            const box = [...this.shadowRoot.querySelectorAll('.net-name-input')].find(b => b.getAttribute('data-nid') === nid);
            if (box) {
                box.focus({ preventScroll: true });
                try { box.setSelectionRange(at[0], at[1]); } catch (err) { /* no caret to give back */ }
            }
        });
        
        all('.net-name-input', 'change', e => { 
            const net = this.core.nets.find(n => n.id === e.target.getAttribute('data-nid')); 
            if (net) { 
                net.name = e.target.value; 
                this.core.pushHistory(); 
            } 
        });
        
        all('.net-kebab', 'click', e => {
            e.stopPropagation(); 
            const nid = e.currentTarget.getAttribute('data-menu-id'); 
            const dropdown = sr.getElementById(`dropdown-${nid}`);
            const isShowing = dropdown.classList.contains('show'); 
            
            sr.querySelectorAll('.net-menu-dropdown.show').forEach(d => d.classList.remove('show'));
            if (!isShowing) dropdown.classList.add('show');
        });

        all('.duplicate-net-btn', 'click', e => {
            e.stopPropagation();
            const nid = e.currentTarget.getAttribute('data-nid');
            const src = this.core.nets.find(n => n.id === nid);
            if (!src) return;
            const copy = this.core.duplicateNet(src);
            const at = this.core.nets.findIndex(n => n.id === nid);
            this.core.nets.splice(at + 1, 0, copy);
            this.core.pushHistory();
            this._render();
        });

        // [ADDED v3.47.0] The badge and the menu item open the same list.
        all('.ver-badge, .versions-net-btn', 'click', e => {
            e.stopPropagation();
            this._openVersions(e.currentTarget.getAttribute('data-nid'));
        });
        all('.ver-use', 'click', e => {
            e.stopPropagation();
            this._useVersion(Number(e.currentTarget.getAttribute('data-v')));
        });

        all('.show-yaml-btn', 'click', async e => {
            e.stopPropagation(); 
            const nid = e.currentTarget.getAttribute('data-nid'); 
            this._inspectedEl = null; 
            this._inspectedNetYaml = nid;
            this._selectedNetId = nid;
            this._netYamlKind = 'yaml';
            this._wakeSidebar();
            this._previewYamlContent = 'Generating YAML...';
            
            sr.querySelectorAll('.net-menu-dropdown.show').forEach(d => d.classList.remove('show')); 
            this._render(); 
            
            const net = this.core.nets.find(n => n.id === nid);
            if (net && this._hass && this._hass.connection) {
                try { 
                    const response = await this._hass.connection.sendMessagePromise({ type: 'libi/preview_yaml', net: net }); 
                    this._previewYamlContent = response.yaml || 'Error generating YAML.'; 
                } catch(err) { 
                    this._previewYamlContent = 'Error: ' + err.message; 
                }
                if (this._inspectedNetYaml === nid) this._render();
            }
        });
        
        on('closeYamlSidebar', 'click', () => {
            this._inspectedNetYaml = null;
            this._render();
        });

        // [ADDED v3.63.0] The dashboard card of a NET, built by LIBI from what the NET compiles to: the settings it
        // reads and the devices it switches. The card the AI chat showed was gone once the chat was.
        // [CHANGED v3.99.8] Straight on LIBI UI - the user (2026-11-30): "the NET's dashboard button goes to the UI design
        // screen" - where it is copied, or added to a dashboard ([CHANGED v3.99.9] never put in the place of a card). In
        // Traces the panel is read only and LIBI UI with it: the card is shown here, to copy, as before.
        all('.card-net-btn', 'click', async e => {
            e.stopPropagation();
            const nid = e.currentTarget.getAttribute('data-nid');
            this._inspectedEl = null;
            this._inspectedNetYaml = nid;
            this._selectedNetId = nid;
            this._netYamlKind = 'card';
            this._wakeSidebar();
            this._previewYamlContent = 'Building the card...';
            sr.querySelectorAll('.net-menu-dropdown.show').forEach(d => d.classList.remove('show'));
            this._render();
            const net = this.core.nets.find(n => n.id === nid);
            if (net && this._hass && this._hass.connection) {
                let card = null;
                let yaml = '';
                try {
                    const res = await this._hass.connection.sendMessagePromise({ type: 'libi/net_card', net: net });
                    yaml = (res && typeof res.yaml === 'string') ? res.yaml : '';
                    this._previewYamlContent = yaml || 'This NET reads no setting and switches no device, so there is nothing to put on a card.';
                    card = (res && res.card && typeof res.card === 'object') ? res.card : null;
                } catch (err) {
                    this._previewYamlContent = 'Error: ' + err.message;
                }
                if (this._inspectedNetYaml !== nid || this._netYamlKind !== 'card') return;  // another chosen meanwhile
                if (card && !(this.online && this.online.enabled) && !this.ui.isOpen()) {
                    this._inspectedNetYaml = null;
                    this._render();
                    this.ui.show({ card, label: net.name, yaml });
                    return;
                }
                this._render();
            }
        });
        on('copyNetCard', 'click', e => {
            const btn = e.currentTarget;
            const done = () => { btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = 'Copy'; }, 1500); };
            const byHand = () => {
                const box = sr.querySelector('.yaml-preview-box');
                if (!box) return;
                box.select();
                try { if (document.execCommand('copy')) done(); } catch (err) { /* selected: the user copies it */ }
            };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(this._previewYamlContent || '').then(done, byHand);
            else byHand();
        });

        // [CHANGED v3.77.0] Removing or deleting a NET asks whether its local variables go too, the user's request: the
        // helpers it uses that nothing else uses. Asked before anything is removed, deleted only once the NET is gone
        // and nothing runs with them - a NET whose automation stays in Home Assistant keeps them.
        // [CHANGED v3.85.0] One way to delete a NET, which asks what becomes of its entry in Home Assistant (_deleteNet) - it
        // took the place of Remove from Net and Delete File. The answers of a question of the panel's own (_ask).
        all('.delete-net-btn', 'click', e => {
            e.stopPropagation();
            this.shadowRoot.querySelectorAll('.net-menu-dropdown.show').forEach(d => d.classList.remove('show'));
            this._deleteNet(e.currentTarget.getAttribute('data-nid'));
        });
        all('.ask-answer', 'click', e => this._answerAsk(e.currentTarget.getAttribute('data-answer')));
        // [ADDED v3.89.0] The question to replace a phone with a global variable: a tick is kept without drawing the dialog
        // again; Replace in N follows the ticks.
        all('.gm-tick', 'change', e => {
            const m = this._globalMove;
            if (!m) return;
            const id = e.currentTarget.getAttribute('data-id');
            m.picked = m.picked.filter(x => x !== id);
            if (e.currentTarget.checked) m.picked.push(id);
            const go = this.shadowRoot.getElementById('gmGo');
            const can = this._globalMoveItems(m.key).filter(i => i.can && m.picked.includes(i.id)).length;
            if (go) { go.textContent = `Replace in ${can}`; go.disabled = !can || m.busy; }
        });
        on('gmGo', 'click', () => this._globalMoveRun());
        on('gmCancel', 'click', () => this._closeGlobalMove());

        all('.load-net-btn', 'click', e => { 
            e.stopPropagation(); 
            this._activeNetForLoad = e.currentTarget.getAttribute('data-nid'); 
            this._fetchAutomationsList(); 
        });
        
        all('[data-tog]', 'click', e => { 
            // [CHANGED v3.86.0] Not the title either: it chooses the NET (below).
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' || e.target.closest('.net-menu-wrapper') || e.target.closest('.net-name')) return; 
            const net = this.core.nets.find(n => n.id === e.currentTarget.getAttribute('data-tog')); 
            if (net) { 
                net.collapsed = !net.collapsed; 
                this._render(); 
            } 
        });

        all('.link-cut', 'click', e => {
            e.stopPropagation();
            if (this.core.removeLink(e.currentTarget.getAttribute('data-nid'), e.currentTarget.getAttribute('data-lid'))) {
                this.core.pushHistory();
                this._render();
            }
        });

        all('.rung-note-num', 'click', e => {
            const rid = e.currentTarget.getAttribute('data-rid');
            const rung = sr.querySelector(`.rung[data-rid="${rid}"]`);
            if (!rung) return;
            rung.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            rung.classList.add('rung-flash');
            setTimeout(() => rung.classList.remove('rung-flash'), 900);
        });

        all('.net-notice-x', 'click', e => {
            const nid = e.currentTarget.getAttribute('data-nid');
            if (this._verify) delete this._verify[nid];
            this._render();
        });

        let panCtx = null;
        const syncPan = () => {};

        all('.rung-scroll', 'pointerdown', e => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            if (e.target.closest('.wire-ins, .libi-el, input, textarea, button, select')) return;
            const sc = e.currentTarget;
            if (sc.scrollWidth <= sc.clientWidth + 2) return;
            panCtx = { sc, startX: e.clientX, startLeft: sc.scrollLeft, moved: false };
            sc.classList.add('panning');
        });

        all('.rung-scroll', 'pointermove', e => {
            if (!panCtx) return;
            const dx = e.clientX - panCtx.startX;
            if (Math.abs(dx) > 2) panCtx.moved = true;
            const left = Math.max(0, panCtx.startLeft - dx);
            panCtx.sc.scrollLeft = left;
            e.preventDefault();
        });

        const endPan = () => { if (panCtx) { panCtx.sc.classList.remove('panning'); panCtx = null; } };
        all('.rung-scroll', 'pointerup', endPan);
        all('.rung-scroll', 'pointercancel', endPan);
        all('.rung-scroll', 'pointerleave', endPan);

        all('.rung-scroll', 'wheel', e => {
            const sc = e.currentTarget;
            if (sc.scrollWidth <= sc.clientWidth + 2) return;
            if (!e.shiftKey && Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
            sc.scrollLeft += (e.deltaX || e.deltaY);
            e.preventDefault();
        });

        all('#addRungBtn', 'click', e => { 
            const net = this.core.nets.find(n => n.id === e.target.getAttribute('data-nid')); 
            net.rungs.push(this.core.mkRung()); 
            this.core.pushHistory(); 
            this._render(); 
        });
        
        all('.rung-comment-input', 'change', e => { 
            const net = this.core.nets.find(n => n.id === e.target.getAttribute('data-nid')); 
            if (net) { 
                const rung = net.rungs.find(r => r.id === e.target.getAttribute('data-rid')); 
                if (rung) { 
                    rung.comment = e.target.value; 
                    this.core.pushHistory(); 
                } 
            } 
        });

        all('.libi-el', 'click', e => {
            e.stopPropagation(); 
            const parent = e.currentTarget;
            if (!parent || parent.getAttribute('data-eid').endsWith('-end')) return; 
            
            let focusProp = null;
            if (e.target.closest('.pin-val')) {
                focusProp = e.target.closest('.pin-val').getAttribute('data-prop');
            }

            // [ADDED v3.86.0] And its NET, for the variables bar.
            this._selectedNetId = parent.getAttribute('data-nid');
            this._inspectedEl = { 
                netId: parent.getAttribute('data-nid'), 
                rungId: parent.getAttribute('data-rid'), 
                elId: parent.getAttribute('data-eid'),
                focusProp: focusProp 
            }; 
            this._inspectedNetYaml = null; 
            // [ADDED v3.12.0] New content in the sidebar means the sidebar should be showing. [CHANGED v3.94.0] Not in
            // Online: the block's own menu is the answer there, and on a phone the sidebar would cover it.
            const online = !!(this.online && this.online.enabled);
            if (!online) this._wakeSidebar();

            // [CHANGED v3.94.0] In Online a click anywhere on a block opens its Online menu (FORCE), not the editing one.
            if (online) {
                const rect = parent.getBoundingClientRect();
                this._floatingMenu = { type: 'element', online: true, netId: parent.getAttribute('data-nid'), rungId: parent.getAttribute('data-rid'),
                    elId: parent.getAttribute('data-eid'), x: rect.left + rect.width / 2, y: rect.top, bottom: rect.bottom };
                this._inspectedEl.focusProp = null;
            } else if (e.target.closest('.el-ico') || e.target.closest('.plc-block')) { 
                const rect = parent.getBoundingClientRect(); 
                this._floatingMenu = { 
                    type: 'element', 
                    netId: parent.getAttribute('data-nid'), 
                    rungId: parent.getAttribute('data-rid'), 
                    elId: parent.getAttribute('data-eid'), 
                    x: rect.left + rect.width/2, 
                    y: rect.top,
                    bottom: rect.bottom
                }; 
            } else { 
                this._floatingMenu = null; 
            }
            this._render();
        });

        on('fmOverlay', 'click', () => { 
            this._floatingMenu = null; 
            this._render(); 
        });
        
        all('.pal-btn', 'click', e => {
            e.stopPropagation(); 
            const action = e.currentTarget.getAttribute('data-action'); 
            const val = e.currentTarget.getAttribute('data-val'); 
            const fm = this._floatingMenu;
            // [ADDED v3.96.0] A category opens its blocks, Back the categories again: the menu stays open.
            if (action === 'cat' || action === 'back') {
                const was = fm.category;
                fm.category = action === 'cat' ? val : '';
                fm.tall = 0;
                this._render();
                const box = this.shadowRoot.getElementById('fmBox');
                const next = box && (action === 'cat' ? box.querySelector('.pal-item') : box.querySelector(`.pal-cat[data-val="${was}"]`));
                if (next) next.focus();
                return;
            }
            
            if (action === 'add') { 
                this.core.insertElement(fm.netId, fm.rungId, fm.path, val); 
            } else if (action === 'mod') { 
                let el = this.core.findEl(fm.netId, fm.rungId, fm.elId); 
                if (el) el.type = val; 
            } else if (action === 'mode') { 
                let el = this.core.findEl(fm.netId, fm.rungId, fm.elId); 
                if (el) el.mode = val; 
            } else if (action === 'trigger') { 
                let el = this.core.findEl(fm.netId, fm.rungId, fm.elId); 
                if (el) el.isTrigger = !el.isTrigger; 
            } else if (action === 'cut') { 
                this.core.cutElement(fm.netId, fm.rungId, fm.elId); 
                if (this._inspectedEl && this._inspectedEl.elId === fm.elId) this._inspectedEl = null; 
            } else if (action === 'copy') { 
                this.core.copyElement(fm.netId, fm.rungId, fm.elId); 
            } else if (action === 'paste') { 
                this.core.pasteElement(fm.netId, fm.rungId, fm.path); 
            } else if (action === 'delete') { 
                this.core.removeElement(fm.netId, fm.rungId, fm.elId); 
                if (this._inspectedEl && this._inspectedEl.elId === fm.elId) this._inspectedEl = null; 
            } else if (action === 'unclose_block') { 
                const match = fm.path.match(/^(.*)\.b(\d+)\.\d+$/); 
                if (match) { 
                    let pInfo = this.core.getArrTarget(fm.netId, fm.rungId, match[1]); 
                    if (pInfo && pInfo.arr[pInfo.idx]) pInfo.arr[pInfo.idx].closed = false; 
                } 
            } else if (action === 'delete_branch' || action === 'delete_block') { 
                const match = fm.path.match(/^(.*)\.b(\d+)\.\d+$/); 
                if (match) { 
                    let pInfo = this.core.getArrTarget(fm.netId, fm.rungId, match[1]); 
                    if (pInfo && pInfo.arr[pInfo.idx]) { 
                        if (action === 'delete_block') { 
                            this.core.removeElement(fm.netId, fm.rungId, pInfo.arr[pInfo.idx].id); 
                        } else { 
                            let pEl = pInfo.arr[pInfo.idx]; 
                            pEl.branches.splice(parseInt(match[2],10), 1); 
                            if (pEl.branches.length === 1) pInfo.arr.splice(pInfo.idx, 1, ...pEl.branches[0]); 
                        } 
                    } 
                } 
            }
            this._floatingMenu = null; 
            this.core.pushHistory(); 
            this._render();
        });

        let dragCtx = null;
        
        all('.wire-ins', 'pointerdown', e => { 
            e.stopPropagation(); 
            const rect = e.currentTarget.getBoundingClientRect(); 
            dragCtx = { 
                el: e.currentTarget, 
                netId: e.currentTarget.getAttribute('data-nid'), 
                rungId: e.currentTarget.getAttribute('data-rid'), 
                path: e.currentTarget.getAttribute('data-path'), 
                startX: rect.left + rect.width/2, 
                startY: rect.top + rect.height/2, 
                pointerX: e.clientX, 
                pointerY: e.clientY, 
                active: false, 
                targetIns: null 
            }; 
            e.currentTarget.setPointerCapture(e.pointerId); 
        });
        
        all('.wire-ins', 'pointermove', e => { 
            if (!dragCtx) return; 
            const dx = e.clientX - dragCtx.pointerX; 
            const dy = e.clientY - dragCtx.pointerY; 
            
            if (!dragCtx.active && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) { 
                dragCtx.active = true; 
                const overlay = sr.getElementById('dragOverlay'); 
                if (overlay) overlay.style.display = 'block'; 
                
                sr.querySelectorAll('.wire-ins').forEach(dot => { 
                    if (dot === dragCtx.el) return; 
                    if (dot.getAttribute('data-nid') !== dragCtx.netId) return;

                    if (dot.getAttribute('data-rid') !== dragCtx.rungId) {
                        const info = this.core.pathInfo(dot.getAttribute('data-path'));
                        if (info.idx > 0) dot.classList.add('valid-target', 'join-target');
                        return;
                    }

                    const dRect = dot.getBoundingClientRect(); 
                    const cx = dRect.left + dRect.width / 2; 
                    if (cx <= dragCtx.startX + 24) return;
                    
                    const rel = this.core.connectRelation(dragCtx.path, dot.getAttribute('data-path'));
                    if (rel) dot.classList.add('valid-target'); 
                });
            } 
            
            if (dragCtx.active) { 
                const path = sr.getElementById('dragPath'); 
                if (path) { 
                    let targetX = e.clientX; 
                    let targetY = e.clientY; 
                    let closestDot = null; 
                    let minDist = 30; 
                    
                    sr.querySelectorAll('.wire-ins.valid-target').forEach(dot => { 
                        const dRect = dot.getBoundingClientRect(); 
                        const cx = dRect.left + dRect.width / 2; 
                        const cy = dRect.top + dRect.height / 2; 
                        
                        const dist = Math.sqrt(Math.pow(cx - e.clientX, 2) + Math.pow(cy - e.clientY, 2)); 
                        if (dist < minDist) { 
                            minDist = dist; 
                            closestDot = dot; 
                        } 
                    }); 
                    
                    if (closestDot) { 
                        const tRect = closestDot.getBoundingClientRect(); 
                        targetX = tRect.left + tRect.width / 2; 
                        targetY = tRect.top + tRect.height / 2; 
                        path.setAttribute('stroke', '#9c27b0'); 
                        dragCtx.targetIns = closestDot; 
                    } else { 
                        path.setAttribute('stroke', '#03a9f4'); 
                        dragCtx.targetIns = null; 
                    } 
                    path.setAttribute('d', `M ${dragCtx.startX} ${dragCtx.startY} L ${dragCtx.startX} ${targetY} L ${targetX} ${targetY}`); 
                } 
            } 
        });
        
        all('.wire-ins', 'pointerup', e => { 
            if (!dragCtx) return; 
            e.currentTarget.releasePointerCapture(e.pointerId); 
            const overlay = sr.getElementById('dragOverlay'); 
            if (overlay) overlay.style.display = 'none'; 
            
            sr.querySelectorAll('.wire-ins.valid-target').forEach(dot => dot.classList.remove('valid-target'));
            
            const netId = e.currentTarget.getAttribute('data-nid'); 
            const rungId = e.currentTarget.getAttribute('data-rid'); 
            const originPath = e.currentTarget.getAttribute('data-path'); 
            
            if (!dragCtx.active) { 
                const rect = e.currentTarget.getBoundingClientRect(); 
                this._floatingMenu = { 
                    type: 'dot', 
                    netId, 
                    rungId, 
                    path: originPath, 
                    x: rect.left + rect.width/2, 
                    y: rect.top,
                    bottom: rect.bottom
                }; 
                this._render(); 
            } else { 
                if (dragCtx.targetIns) { 
                    const tNet = dragCtx.targetIns.getAttribute('data-nid');
                    const tRung = dragCtx.targetIns.getAttribute('data-rid');
                    if (tNet !== dragCtx.netId) {
                        dragCtx = null;
                        sr.querySelectorAll('.wire-ins').forEach(d => d.classList.remove('valid-target', 'join-target', 'drag-over'));
                        const ov = sr.getElementById('dragOverlay');
                        if (ov) ov.style.display = 'none';
                        return;
                    }
                    if (tRung !== dragCtx.rungId) {
                        if (this.core.linkRungs(netId, dragCtx.rungId, originPath, tRung,
                                                dragCtx.targetIns.getAttribute('data-path'))) {
                            this.core.pushHistory();
                            this._render();
                        }
                        dragCtx = null;
                        return;
                    }
                    const endPath = dragCtx.targetIns.getAttribute('data-path');
                    const rel = this.core.connectRelation(originPath, endPath);
                    let changed = false;
                    
                    if (rel && rel.type === 'same-array') {
                        changed = this.core.wrapRange(netId, rungId, rel);
                    } else if (rel) {
                        changed = this.core.closeBranchAt(netId, rungId, rel);
                    }
                    
                    if (changed) { 
                        this.core.pushHistory(); 
                        this._render(); 
                    }
                } else if (e.clientY > dragCtx.startY + 30) { 
                    this.core.openBranchAt(netId, rungId, originPath); 
                    this.core.pushHistory(); 
                    this._render(); 
                } 
            } 
            dragCtx = null; 
        });

        all('.libi-el', 'dragstart', e => { 
            this._draggedVar = null;
            this._draggedEl = { 
                netId: e.currentTarget.getAttribute('data-nid'), 
                rungId: e.currentTarget.getAttribute('data-rid'), 
                elId: e.currentTarget.getAttribute('data-eid') 
            }; 
            e.dataTransfer.effectAllowed = 'move'; 
            e.dataTransfer.setData('text/plain', this._draggedEl.elId); 
        });
        
        all('.wire-ins', 'dragover', e => { 
            e.preventDefault(); 
            e.currentTarget.classList.add('drag-over'); 
        });
        
        all('.wire-ins', 'dragleave', e => { 
            e.currentTarget.classList.remove('drag-over'); 
        });
        
        all('.wire-ins', 'drop', e => { 
            e.preventDefault(); 
            e.currentTarget.classList.remove('drag-over'); 
            if (!this._draggedEl) return; 
            
            this.core.cutElement(this._draggedEl.netId, this._draggedEl.rungId, this._draggedEl.elId); 
            this.core.pasteElement(e.currentTarget.getAttribute('data-nid'), e.currentTarget.getAttribute('data-rid'), e.currentTarget.getAttribute('data-path')); 
            
            this._draggedEl = null; 
            this.core.pushHistory(); 
            this._render(); 
        });

        const bindProp = (id, prop, isCheckbox = false) => { 
            on(id, 'change', e => { 
                let el = this.core.findEl(this._inspectedEl.netId, this._inspectedEl.rungId, this._inspectedEl.elId); 
                if (el) { 
                    el[prop] = isCheckbox ? e.target.checked : (e.target.value || e.detail?.value); 
                    this.core.pushHistory(); 
                    this._render(); 
                } 
            }); 
        };
        
        bindProp('propType', 'type'); 
        bindProp('propSource', 'source'); 
        bindProp('propSourceA', 'sourceA'); 
        bindProp('propSourceB', 'sourceB'); 
        bindProp('propTarget', 'target'); 
        bindProp('propValue', 'value'); 
        bindProp('propLabel', 'label');
        bindProp('propIsTrigger', 'isTrigger', true);

        on('propDelete', 'click', () => { 
            this.core.removeEntity ? null : this.core.removeElement(this._inspectedEl.netId, this._inspectedEl.rungId, this._inspectedEl.elId); 
            this._inspectedEl = null; 
            this.core.pushHistory(); 
            this._render(); 
        });
    }
}

console.info(`%c⚡ LIBI ${LIBI_BUILD} loaded`, 'background:#03a9f4;color:#fff;padding:2px 8px;border-radius:4px;font-weight:700;');
customElements.define('libi-panel', LibiPanel);