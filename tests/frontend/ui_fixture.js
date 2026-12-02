// LIBI for Home Assistant - Copyright (C) 2026 Guy Azria - GPL-3.0-or-later
// Shared by test_panel_ui*.html. The user (2026-11-19) - "something that sees the UI as it is today and proposes
//   design, layout, conversions - on one condition: if LIBI is deleted, everything keeps working". The UI screen of the
//   real panel against canned answers of Home Assistant and LIBI: the dashboards read through Home Assistant's own API,
//   the findings, the 212 fixed by a helper, the modern card drawn by Home Assistant's card engine, applied with the
//   version kept first - and refused when the card changed meanwhile or the version cannot be kept - the days row made
//   of Home Assistant's parts, a version put back, every thermostat at once, a NET's card, and the phone's list.

// [CHANGED v1.0.12 | 2026-11-30] Purpose: the user (2026-11-30) - "the NET's dashboard button goes to the UI design
//   screen; copy the YAML or ADD, then the dashboard to add it to, or a card to replace": straight on LIBI UI (in Traces
//   the card to copy, as before), copied and added as it is, refused when the view moved, put in the place of a card -
//   named as LIBI's list names it, asked once more, the card kept first - and refused when that card changed.
// [CHANGED v1.0.13 | 2026-11-30] Purpose: the user (2026-11-30) - "cancel my request to replace an existing card - it is
//   against the rules in CLAUDE.md": a NET's card, and the modern card made of it, only ever added - at the end of a
//   view, in a section of its own on a sections view - every card already there, and the other dashboards, as they
//   were; no card offered to put it in the place of, Cancel writing nothing. And the release review: only views that
//   draw an added card offered; the very same card already on the view said, the button "Add another copy"; LIBI's
//   card file in place before such a card is added; an answer or a reading that
//   comes back after the screen was opened on another NET's card dropped; the days script's key checked again before
//   Home Assistant writes it; a version put back read back, and said so only then.
import HE from '../fixtures/user_text_he.json' with { type: 'json' };

const sleep =(ms) => new Promise(r => setTimeout(r, ms));
const until = async (cond, ms = 3000) => { const end = Date.now() + ms; while (!cond() && Date.now() < end) await sleep(10); return cond(); };
const clone = (x) => JSON.parse(JSON.stringify(x));

const AC_CARD = { type: 'thermostat', entity: 'climate.pynt_vkl', features: [{ type: 'climate-hvac-modes', hvac_modes: ['off', 'cool', 'heat'] }] };
const GARDEN_CARD = { type: 'entities', title: 'Garden', entities: ['input_number.watering_days', { type: 'custom:libi-days-row', entity: 'input_number.watering_days' }] };
const SALON_CARD = { type: 'thermostat', entity: 'climate.slvn' };
const XSS = '<img src=x onerror="window.__xss=1">';
const XSS_CARD = { type: 'entities', title: XSS, entities: ['sensor.power'] };
const BOARDS = () => ({
  '': { views: [{ title: 'Home', cards: [clone(AC_CARD), clone(GARDEN_CARD), clone(SALON_CARD), clone(XSS_CARD)] }] },
  garden: { views: [{ title: 'Valve', type: 'sections', sections: [{ type: 'grid', cards: [{ type: 'tile', entity: 'sensor.power' }] }] }] },
  wall: { views: [{ title: 'Wall', cards: [clone(SALON_CARD)] }] },
});
const MODERN = { type: 'vertical-stack', cards: [{ type: 'gauge', entity: 'sensor.dining_corner_indoor' }, { type: 'tile', entity: 'climate.pynt_vkl', color: 'green' }] };
const NET_CARD = { type: 'entities', title: 'Watering', entities: ['input_boolean.watering_enabled'] };
// [ADDED v1.0.2] What the garden's Power card was before LIBI changed it, and the Overview before LIBI's first change.
const GARDEN_ORIGINAL = { type: 'entities', entities: ['sensor.power'] };
const OVERVIEW_ORIGINAL = { views: [{ title: 'Original', cards: [{ type: 'markdown', content: 'as it was' }] }] };
// [ADDED v1.0.4] The Living room's AC card as LIBI's thermostat card: the same card, its reading from LIBI's helper.
const LIBI_SALON = { ...SALON_CARD, type: 'custom:libi-thermostat-card', current_temperature_entity: 'sensor.slvn_current_temperature' };
const CARD_FILE = { installed: false, ours: false, version: null, current: '1.0.0', url: '/local/libi/libi-cards.js?v=1.0.0' };
// [ADDED v1.0.6] LIBI's thermostat card as LIBI's previews draw it: by the name this LIBI's card file gives it.
const OWN = () => `custom:${(window.LIBI_CARDS || {}).tag}`;

const CATEGORIES = ['Climate', 'Lighting', 'Covers & valves', 'Security', 'Sensors', 'Energy', 'Media', 'People & places', 'Weather & calendar', 'Switches & helpers', 'Other'];
const PLACE = { 'climate.pynt_vkl': ['Climate', 'Salon'], 'climate.slvn': ['Climate', 'Salon'], 'input_number.watering_days': ['Switches & helpers', 'Garden'],
  'sensor.power': ['Energy', ''] };

function item(dashboard, title, editable, path, card, label, findings) {
  const eid = card.entity || (card.entities || [])[0] || '';
  const [category, area] = PLACE[eid] || ['Other', ''];
  return { dashboard, dashboard_title: title, editable, view: 0, view_title: dashboard === 'garden' ? 'Valve' : (dashboard === 'wall' ? 'Wall' : 'Home'),
    path, type: card.type, label, entities: [], card: clone(card), findings, category, area };
}

// [ADDED v1.0.1] A long list: 14 cards - its groups folded.
function big() {
  const cards = [];
  for (let i = 0; i < 14; i++) cards.push({ ...item('', 'Overview', true, ['views', 0, 'cards', i], { type: 'tile', entity: `light.x${i}` }, `Light ${i}`,
    [{ code: 'unavailable', level: 'warning', text: 'unavailable', fix: null }]), category: i < 9 ? 'Lighting' : 'Climate', area: '' });
  return { ...report(), cards, resources: [] };
}

// [ADDED v1.0.5] The helper LIBI made for each AC's reading.
const HELPER_OF = { 'climate.slvn': 'sensor.slvn_current_temperature', 'climate.pynt_vkl': 'sensor.dining_corner_indoor' };
// [ADDED v1.0.5] The Dining corner once its helper is made: its card still shows the device's 212 - Fix it in this card.
function fixedReport() {
  const r = report();
  r.cards[0].findings = [{ code: 'implausible_value', level: 'warning', entity: 'climate.pynt_vkl', attribute: 'current_temperature', fix: { kind: 'libi_card' },
    fixed_by: 'sensor.dining_corner_indoor', text: 'Dining corner: this card still shows its current temperature as the device sends it, 212 °C.' },
  { code: 'old_card', level: 'idea', fix: { kind: 'faceplate' }, text: 'A modern card can do more here.' }];
  return r;
}

// [ADDED v1.0.4] The Living room's thermostat still shows the device's reading LIBI's helper holds right.
function sameReport() {
  const r = report();
  r.cards[2].findings = [{ code: 'implausible_value', level: 'warning', entity: 'climate.slvn', attribute: 'current_temperature', fix: { kind: 'libi_card' },
    fixed_by: 'sensor.slvn_current_temperature', text: 'Living room: this card still shows its current temperature as the device sends it, 230 °C.' }];
  return { ...r, card_file: clone(CARD_FILE), libi_cards: { cards: [], resource: null, url: '/local/libi/libi-cards.js' } };
}
// [ADDED v1.0.4] The Living room's card is LIBI's thermostat card, its card file in place ([CHANGED v1.0.5] this one).
function fileReport(card = LIBI_SALON) {
  const r = report();
  r.cards[2] = item('', 'Overview', true, ['views', 0, 'cards', 2], card, 'Living room', [{ code: 'libi_card', level: 'info', fix: null, text: "LIBI's thermostat card." }]);
  return { ...r, card_file: { ...CARD_FILE, installed: true, ours: true, version: '1.0.0' },
    libi_cards: { cards: [{ dashboard: '', dashboard_title: 'Overview', editable: true, path: ['views', 0, 'cards', 2], card: clone(card), label: 'Living room' }],
      resource: 'r9', url: '/local/libi/libi-cards.js' } };
}

function report() {
  const scale = { kind: 'scale', entity: 'climate.pynt_vkl', attribute: 'current_temperature', factor: 10, above: 60, decimals: 1, value: 212, fixed: 21.2, unit: '°C' };
  return {
    cards: [
      item('', 'Overview', true, ['views', 0, 'cards', 0], AC_CARD, 'Dining corner', [
        { code: 'implausible_value', level: 'warning', entity: 'climate.pynt_vkl', attribute: 'current_temperature', fix: scale,
          text: 'Dining corner: its current temperature reads 212 °C - most likely 21.2 °C sent without its decimal point.' },
        { code: 'old_card', level: 'idea', fix: { kind: 'faceplate' }, text: 'A modern card can do more here.' }]),
      item('', 'Overview', true, ['views', 0, 'cards', 1], GARDEN_CARD, 'Garden', [
        { code: 'libi_dependency', level: 'error', at: ['entities', 1], fix: { kind: 'days_row', entity: 'input_number.watering_days', at: ['entities', 1] },
          text: "Uses LIBI's own custom:libi-days-row: if LIBI is deleted, this card shows an error in its place." }]),
      item('', 'Overview', true, ['views', 0, 'cards', 2], SALON_CARD, 'Living room', [
        { code: 'old_card', level: 'idea', fix: { kind: 'faceplate' }, text: 'A modern card can do more here.' }]),
      item('', 'Overview', true, ['views', 0, 'cards', 3], XSS_CARD, XSS, [
        { code: 'too_many_decimals', level: 'info', entity: 'sensor.power', fix: { kind: 'precision', entity: 'sensor.power', decimals: 2 }, text: `${XSS} shows 123.456789` },
        { code: 'raw_name', level: 'info', entity: 'sensor.power', fix: { kind: 'rename', entity: 'sensor.power', suggestion: 'Kitchen' }, text: 'sensor.power is named by its id.' }]),
      item('garden', 'Garden', true, ['views', 0, 'sections', 0, 'cards', 0], { type: 'tile', entity: 'sensor.power' }, 'Power', [
        { code: 'libi_changed', level: 'info', fix: { kind: 'original' }, original: clone(GARDEN_ORIGINAL), original_yaml: 'type: entities\n',
          text: 'LIBI changed this card on 2026-11-19 07:30 (modern card). Its original is kept.' }]),
      item('wall', 'Wall', false, ['views', 0, 'cards', 0], SALON_CARD, 'Living room', [
        { code: 'old_card', level: 'idea', fix: { kind: 'faceplate' }, text: 'A modern card can do more here.' }]),
    ],
    views: [],
    resources: [{ id: 'b', url: 'URL: /hacsfiles/clock-weather-card/clock-weather-card.js', findings: [
      { code: 'broken_resource', level: 'warning', fix: { kind: 'resource_delete', id: 'b' }, text: 'The address is no address the browser can load.' }] }],
    summary: { dashboards: 3, cards: 6, error: 1, warning: 2, info: 2, idea: 3, libi: 1 },
    made: [], style: { color: 'green', modes: 'icons', heading: true, gauge: true, history: 0 }, record_unreadable: false, ha_version: '2026.11.2', ai: true,
    categories: CATEGORIES,
  };
}

function makeHass(world) {
  const hass = {
    states: {
      'climate.pynt_vkl': { entity_id: 'climate.pynt_vkl', state: 'cool', attributes: { friendly_name: 'Dining corner', current_temperature: 212, temperature: 24 } },
      'climate.slvn': { entity_id: 'climate.slvn', state: 'off', attributes: { friendly_name: 'Living room', current_temperature: 23 } },
      'sensor.power': { entity_id: 'sensor.power', state: '123.456789', attributes: { friendly_name: 'Power', unit_of_measurement: 'W' } },
      'input_number.watering_days': { entity_id: 'input_number.watering_days', state: '10', attributes: { friendly_name: 'Watering days' } },
      'input_boolean.watering_enabled': { entity_id: 'input_boolean.watering_enabled', state: 'on', attributes: { friendly_name: 'Watering enabled' } },
    },
    entities: { 'sensor.power': { entity_id: 'sensor.power', display_precision: null } }, devices: {}, areas: {}, themes: { darkMode: false },
    language: 'en', locale: { language: 'en' }, panels: { lovelace: { config: { mode: 'storage' } } },
    user: { is_admin: true }, localize: (k) => k, callService: async () => {},
    callApi: async (method, path, body) => { world.log.push({ type: `api ${method} ${path}`, body }); return { result: 'ok' }; },
    connection: {
      sendMessagePromise: async (m) => {
        world.log.push(clone(m));
        if (m.type === 'libi/ai_status') return { configured: false };
        if (m.type === 'libi/project_list') return { projects: [{ slug: 'p', name: 'Home', nets: 1, revision: 1 }] };
        if (m.type === 'libi/project_open') return { slug: 'p', name: 'Home', revision: 1, stats: {}, versions: {}, nets: [
          { id: 'n1', name: 'Watering', level: 'automation', collapsed: false, links: [], rungs: [{ id: 'r1', comment: '', elements: [
            { id: 'e1', type: 'contact_no', label: 'input_boolean.watering_enabled', isTrigger: true }, { id: 'e2', type: 'coil_s', label: 'switch.valve' }] }] }] };
        if (m.type === 'libi/net_card') return { yaml: 'type: entities\n', card: clone(NET_CARD) };
        if (m.type === 'libi/ui_card_from_text') return /type:/.test(m.text) ? { card: clone(AC_CARD), request: 'Modern and green', label: 'Dining corner' } : { card: null };
        if (m.type === 'lovelace/dashboards/list') return [...(world.migrated ? [{ url_path: 'lovelace', title: 'Overview', mode: 'storage' }] : []),
          { url_path: 'garden', title: 'Garden', mode: 'storage' }, { url_path: 'wall', title: 'Wall', mode: 'yaml' }];
        if (m.type === 'lovelace/config') {
          const key = m.url_path === 'lovelace' && world.migrated ? '' : (m.url_path || '');  // [ADDED v1.0.3] as Home Assistant 2026.2+
          if (world.tamper && world.tamper[key]) { const t = world.tamper[key]; delete world.tamper[key]; world.boards[key] = t(clone(world.boards[key])); }
          return clone(world.boards[key]);
        }
        if (m.type === 'lovelace/config/save') {
          world.boards[m.url_path || ''] = clone(m.config);
          // [ADDED v1.0.2] Home Assistant keeping something other than what it was sent - read back, it shows
          if (world.afterSave) { world.boards[m.url_path || ''] = world.afterSave(world.boards[m.url_path || '']); world.afterSave = null; }
          return null;
        }
        if (m.type === 'lovelace/resources') return clone(world.resources);
        // [ADDED v1.0.4] resources Home Assistant keeps - refused as when they are kept in YAML
        if (m.type === 'lovelace/resources/create') {
          if (world.refuseResource) { const e = new Error('Resources are kept in YAML'); e.code = 'not_supported'; throw e; }
          const made = { id: 'r9', url: m.url, type: m.res_type }; world.resources.push(made); return made;
        }
        if (m.type === 'lovelace/resources/update') { const r = world.resources.find(x => x.id === m.resource_id); Object.assign(r, { url: m.url, type: m.res_type }); return r; }
        if (m.type === 'lovelace/resources/delete') { world.resources = world.resources.filter(r => r.id !== m.resource_id); return null; }
        if (m.type === 'libi/ui_card_file') return m.action === 'remove' ? { removed: true }
          : { url: '/local/libi/libi-cards.js?v=1.0.0', version: '1.0.0', written: true, www_existed: true };
        if (m.type === 'libi/ui_scan') {
          const answer = world.report || report();
          // [ADDED v1.0.13] a reading of every dashboard that comes back slowly
          if (world.scanHold && !(m.dashboards || []).some(d => d.mode === 'none')) await world.scanHold;
          return answer;
        }
        if (m.type === 'libi/ui_fix_plan') return { ok: true, spec: { ...m.spec }, state: '{{ x }}', name: 'Dining corner - current temperature', unit_of_measurement: '°C',
          device_class: 'temperature', state_class: 'measurement', now: '21.2', before: '212', existing: null };
        if (m.type === 'libi/ui_fix_create') { world.hass.states['sensor.dining_corner_indoor'] = { entity_id: 'sensor.dining_corner_indoor', state: '21.2', attributes: {} };
          world.report = fixedReport();  // [ADDED v1.0.5] read again, the card says what is left to do
          return { entity_id: 'sensor.dining_corner_indoor', created: true, now: '21.2', recorded: true }; }
        // [CHANGED v1.0.5] the card it was sent, as LIBI's thermostat card reading its helper
        if (m.type === 'libi/ui_redesign' && m.same) { if (world.aiHold) await world.aiHold;
          return { ok: true, card: { ...clone(m.card), type: 'custom:libi-thermostat-card', current_temperature_entity: HELPER_OF[m.card.entity] },
            yaml: 'type: custom:libi-thermostat-card\n', notes: ['One card.'], card_file: true }; }
        if (m.type === 'libi/ui_redesign') { if (world.aiHold) await world.aiHold; return { ok: true, card: clone(MODERN), yaml: 'type: vertical-stack\n', notes: [] }; }
        if (m.type === 'libi/ui_design_ai') {
          if (world.aiHold) await world.aiHold;  // [ADDED v1.0.6] the model still answering
          return world.aiAnswer ? clone(world.aiAnswer) : { ok: true, card: { type: 'tile', entity: 'climate.pynt_vkl', color: 'green' }, yaml: 'type: tile\n', notes: ['Green.'] };
        }
        if (m.type === 'libi/ui_record') { if (world.refuseRecord) { const e = new Error('ui.versions.json could not be read, so the dashboard\'s version could not be kept: nothing was saved'); e.code = 'read_failed'; throw e; }
          world.versions.push({ stamp: `s${world.versions.length + 1}`, label: m.label, cards: m.cards, before: clone(m.before), after: clone(m.after) }); return { stamp: `s${world.versions.length}` }; }
        if (m.type === 'libi/ui_versions') {
          if (m.original) return { original: { stamp: 's0', config: clone(OVERVIEW_ORIGINAL), yaml: 'views: []\n' } };
          if (m.stamp) return { version: clone(world.versions.find(v => v.stamp === m.stamp)) };
          return { versions: world.versions.slice().reverse().map(v => ({ stamp: v.stamp, label: v.label, cards: v.cards })), original: { stamp: 's0' } };
        }
        if (m.type === 'libi/ui_style') return { style: { color: 'green', modes: 'icons', heading: true, gauge: true, ...(m.style || {}) } };
        // [ADDED v1.0.11] a card's name and category in LIBI's list, kept in ui.json - or ui.json not readable
        if (m.type === 'libi/ui_name') {
          if (world.refuseName) { const e = new Error('ui.json could not be read, so the name was not saved'); e.code = 'read_failed'; throw e; }
          return { named: m.name || m.category ? { name_id: m.name_id || 'a1b2c3d4e5f6', name: m.name, category: m.category } : null };
        }
        if (m.type === 'config/entity_registry/update') return { entity_entry: {} };
        if (m.type === 'libi/ui_days') {
          const days = [1, 2, 4, 8, 16, 32, 64].map((bit, i) => ({ bit, name: `Watering days - ${m.names[i]}`, template: 'x', entity_id: m.create ? `binary_sensor.watering_days_${i}` : null }));
          // [CHANGED v1.0.13] world.daysKey: the key taken in Home Assistant since the plan - the next free one planned
          const out = { entity: m.entity, days, script: { key: world.daysKey || 'libi_days_toggle', exists: false, config: { alias: 'Days - switch a day', sequence: [] } } };
          if (m.create && m.card) { const card = clone(m.card); card.entities[1] = { type: 'buttons', entities: days.map(d => ({ entity: d.entity_id })) }; Object.assign(out, { row: card.entities[1], card, yaml: 'type: entities\n' }); }
          return out;
        }
        return [];
      },
      subscribeEvents: async () => () => {}, subscribeMessage: async () => () => {},
    },
  };
  return hass;
}

export async function uiChecks(check, { phone = false, tablet = false } = {}) {
  window.alert = () => {};
  window.confirm = () => false;
  window.prompt = () => null;
  if (!customElements.get('ha-entity-picker')) customElements.define('ha-entity-picker', class extends HTMLElement {});
  // Home Assistant's card engine: the cards it was asked to draw, each a plain element that says which.
  const drawn = [];
  window.loadCardHelpers = async () => ({ createCardElement: (config) => {
    drawn.push(clone(config));
    config.changed_by_the_card_engine = true;  // [ADDED v1.0.2] what it was given is no longer what LIBI read
    // [ADDED v1.0.5] As Home Assistant: a card its own check refuses ("Specify an entity") is drawn as its error card.
    if (config.type === 'tile' && !config.entity) { const err = document.createElement('hui-error-card'); err.textContent = 'Configuration error'; return err; }
    // [ADDED v1.0.9] A grid as Home Assistant's grid card lays one: a CSS grid of its columns, filled the way the page
    // around it reads.
    if (config.type === 'grid') {
      const grid = document.createElement('div');
      grid.className = 'fake-ha-card fake-grid';
      grid.style.cssText = `display: grid; grid-template-columns: repeat(${Number(config.columns) || 3}, minmax(0, 1fr)); gap: 8px;`;
      for (const c of config.cards || []) grid.appendChild(Object.assign(document.createElement('div'), { textContent: c.name || c.type }));
      return grid;
    }
    const el = document.createElement('div');
    el.className = 'fake-ha-card';
    el.textContent = `card:${config.type}`;
    return el;
  } });
  localStorage.clear();
  // [ADDED v1.0.2] What was scrolled into view. The runner's virtual time gives no animation frame (measured in
  // test_ai_chat.html: none in 300 ms), so the next frame is called as the browser would call it.
  const scrolled = [];
  // [ADDED v1.0.3] What LIBI UI says in the browser's console (F12), kept for the checks and passed on.
  const said = [];
  for (const level of ['info', 'warn', 'error']) {
    const real = console[level].bind(console);
    console[level] = (...args) => { if (typeof args[0] === 'string' && args[0].startsWith('[libi] UI')) said.push(`${level} ${args[0]}`); real(...args); };
  }
  Element.prototype.scrollIntoView = function () { scrolled.push(String(this.className)); };
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
  const world = { log: [], boards: BOARDS(), versions: [], tamper: null, refuseRecord: false, report: null, migrated: false,
    resources: [{ id: 'b', url: 'URL: /hacsfiles/clock-weather-card/clock-weather-card.js', type: 'module' }], refuseResource: false,
    refuseName: false, iconsFail: false };
  // [ADDED v1.0.11] Home Assistant's list of its icons (its /static/mdi/iconList.json): a short one as Home Assistant
  // writes it - eight of the house's icons, a speaker and sixty more - or none, as when it cannot be read.
  const ICON_LIST = [{ name: 'power', keywords: ['on', 'off'] }, { name: 'television', keywords: ['tv'] },
    { name: 'volume-plus', keywords: ['audio', 'louder'] }, { name: 'volume-minus', keywords: ['audio'] }, { name: 'volume-mute', keywords: ['audio', 'silent'] },
    { name: 'speaker', keywords: ['audio', 'sound'] }, { name: 'lightbulb', keywords: ['light', 'lamp'] }, { name: 'arrow-left', keywords: [] },
    { name: 'arrow-left-bold', keywords: [] }, ...Array.from({ length: 60 }, (_, i) => ({ name: `shape-${i}`, keywords: ['shape'] }))];
  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opts) => {
    if (String(url).endsWith('/static/mdi/iconList.json')) {
      world.log.push({ type: 'fetch iconList.json' });
      if (world.iconsFail) throw new TypeError('Failed to fetch');
      return new Response(JSON.stringify(ICON_LIST), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return realFetch(url, opts);
  };
  const panel = document.createElement('libi-panel');
  panel.style.height = '800px';
  document.body.appendChild(panel);
  world.hass = makeHass(world);
  panel.hass = world.hass;
  await until(() => panel._initialized && panel._project && panel.core.nets.length === 1);
  await sleep(60);
  const sr = panel.shadowRoot;
  const q = (sel) => sr.querySelector(sel);
  const qa = (sel) => [...sr.querySelectorAll(sel)];
  const click = async (sel, ms = 40) => { const el = typeof sel === 'string' ? q(sel) : sel; if (el) el.click(); await sleep(ms); return !!el; };
  const sent = (type) => world.log.filter(m => m.type === type);
  // [ADDED v1.0.5] Read again, and on as soon as the screen is idle: fixed waits filled the runner's virtual 10 s.
  const rescan = async () => { await click('#uiRescan', 0); await until(() => !panel.ui.busy, 1000); await sleep(20); };
  const screen = () => q('.ui-screen');

  // ---- opening it: the dashboards read through Home Assistant's own API, then checked by LIBI
  check('the menu offers LIBI UI on every size', !!q('#mUi') && /UI - the dashboards/.test(q('#mUi').textContent));
  if (!phone) check('the header has its UI button', !!q('#uiBtn') && getComputedStyle(q('#uiBtn')).display !== 'none');
  await click(phone ? '#mUi' : '#uiBtn', 80);
  await until(() => sent('libi/ui_scan').length === 1);
  await sleep(40);
  check('the screen opens over the panel', !!screen() && screen().classList.contains('open'));
  const reads = sent('lovelace/config').map(m => m.url_path ?? null);
  check('every dashboard is read, the default one too', JSON.stringify(reads) === JSON.stringify([null, 'garden', 'wall']), JSON.stringify(reads));
  const scan = sent('libi/ui_scan')[0];
  check('LIBI is sent each dashboard with its config and its mode', scan.dashboards.length === 3 && scan.dashboards[2].mode === 'yaml' && Array.isArray(scan.dashboards[0].config.views),
        JSON.stringify(scan.dashboards.map(d => [d.url_path, d.mode])));
  check('and the resources and the decimals Home Assistant already sets', scan.resources.length === 1 && 'precision' in scan);
  check('the summary says what breaks without LIBI', /1 would break without LIBI/.test(q('.ui-status').textContent), q('.ui-status').textContent);
  const labels = () => qa('.ui-item .ui-item-label').map(e => e.textContent);
  // [CHANGED v1.0.3] the user (2026-11-19): "All by default"
  check('the list starts with every card: All', (q('.ui-chip.on') || { getAttribute: () => '' }).getAttribute('data-filter') === 'all' && labels().length === 6,
        JSON.stringify(labels()));
  await click('[data-filter="problems"]');
  check('To check lists the cards with something wrong', JSON.stringify(labels()) === JSON.stringify(['Dining corner', 'Garden']), JSON.stringify(labels()));
  check('and the broken resource', qa('.ui-res').length === 1 && !!q('[data-res="b"]'));
  await click('[data-filter="all"]');
  check('All lists every card', labels().length === 6, JSON.stringify(labels()));
  // [ADDED v1.0.3] Home Assistant 2026.2+: the Overview is the dashboard 'lovelace', and the default (null) is that one
  // too - the user's list had every card twice. Read once.
  world.migrated = true;
  world.log.length = 0;
  await rescan();
  const once = sent('lovelace/config').map(m => m.url_path ?? null);
  check('on Home Assistant 2026.2+ the Overview is read once, as lovelace', JSON.stringify(once) === JSON.stringify(['lovelace', 'garden', 'wall']), JSON.stringify(once));
  check('and LIBI is sent each dashboard once', JSON.stringify(sent('libi/ui_scan')[0].dashboards.map(d => d.url_path)) === JSON.stringify(['lovelace', 'garden', 'wall']));
  world.migrated = false;
  await rescan();
  check('a name with markup stays text', labels().includes(XSS) && !sr.querySelector('.ui-screen img') && window.__xss === undefined);
  const cats = () => qa('.ui-cat').map(b => `${b.querySelector('.ui-cat-name').textContent}:${b.querySelector('.ui-cat-count').textContent}`);
  check("the cards are in their categories, in LIBI's order, each with how many", JSON.stringify(cats()) === JSON.stringify(['Climate:3', 'Energy:2', 'Switches & helpers:1']),
        JSON.stringify(cats()));
  check('a finding reads left to right, and a name keeps its own way', qa('.ui-item-sub').every(e => e.getAttribute('dir') === 'ltr')
        && qa('.ui-item-label > bdi').length === labels().length);
  await click('[data-group-by="room"]');
  check('by room, the cards in no room last', JSON.stringify(cats()) === JSON.stringify(['Garden:1', 'Salon:3', 'No room:2']), JSON.stringify(cats()));
  await click('[data-group-by="dashboard"]');
  check('by dashboard and view', JSON.stringify(cats()) === JSON.stringify(['Overview ▸ Home:4', 'Garden ▸ Valve:1', 'Wall ▸ Wall:1']), JSON.stringify(cats()));
  await click('[data-group-by="category"]');
  world.report = big();
  await rescan();
  check('a long list shows its groups folded', qa('.ui-cat').length === 2 && qa('.ui-item').length === 0 && qa('.ui-cat-fold').length === 2,
        `${qa('.ui-cat').length} groups, ${qa('.ui-item').length} cards`);
  await click('[data-group="c:Lighting"]');
  check('a tap opens one group', qa('.ui-item').length === 9 && q('[data-group="c:Lighting"]').getAttribute('aria-expanded') === 'true');
  world.report = null;
  await rescan();

  // ---- the AC: 212 fixed by a helper - then the card as it is, reading it; the modern card only when asked for
  await click('[data-key="|views.0.cards.0"]', 60);
  check('the card shows its findings, the worst first', qa('.ui-finding').map(f => f.dataset.code).join() === 'implausible_value,old_card');
  check('and Home Assistant draws it as it is now', drawn.some(c => c.type === 'thermostat' && c.entity === 'climate.pynt_vkl') && !!q('.ui-preview.before .fake-ha-card'));
  // [ADDED v1.0.8] the user (2026-11-27): "the NOW at the very top, and everything else below, the chat and the
  // recommendations too" - only the way back (a phone's) and the card's name above it. The parts in their order:
  // [CHANGED v1.0.9] the top of the page: the card now - with the new card beside it - then what Apply needs
  const pagePart = (e) => e.classList.contains('ui-back') ? 'back' : e.classList.contains('ui-detail-head') ? 'name'
    : e.classList.contains('ui-stage') ? (e.querySelector('.ui-preview.after') ? 'now + new card' : 'now') : e.classList.contains('ui-after-yaml') ? 'apply'
    : e.classList.contains('ui-result') ? 'result' : e.classList.contains('ui-findings') ? 'findings' : e.classList.contains('ui-acts') ? 'buttons'
    : e.classList.contains('ui-chat-box') ? 'chat' : e.classList.contains('ui-box') ? 'box' : e.className;
  const pageParts = () => [...q('.ui-detail').children].map(pagePart);
  const rect = (sel) => q(sel).getBoundingClientRect();
  check('the card as it is comes first - its findings and the buttons under it', JSON.stringify(pageParts()) === JSON.stringify(['back', 'name', 'now', 'findings', 'buttons'])
        && rect('.ui-detail-head').bottom <= rect('.ui-preview.before').top && rect('.ui-preview.before').bottom <= rect('.ui-findings').top, JSON.stringify(pageParts()));
  const paneWidth = () => { const d = q('.ui-detail'); const cs = getComputedStyle(d); return d.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); };
  // [CHANGED v1.0.10] as wide as its dashboard draws it in this window, by Home Assistant's rules (their numbers, each
  // case, in test_ui_card_tools.html): the dashboard is as wide as the panel - here the page less its scrollbar, and
  // Chrome opens no window under 500px - and the Overview's view a masonry view of 4 cards: a column for each of
  // 300/600/900/1200px the window reaches, 500px at most (600 under 600px), each card 8px less (none less under 500px).
  // Never wider than the page.
  const W = panel.getBoundingClientRect().width;
  const vw = window.innerWidth;
  const DASH = Math.min(vw <= 599 ? 600 : 500, (W - 8) / Math.min(4, [300, 600, 900, 1200].filter(b => vw >= b).length)) - (vw <= 500 ? 0 : 8);
  const trueWide = (sel) => Math.abs(parseFloat(q(sel).style.width) - DASH) < 0.01 && Math.abs(rect(sel).width - Math.min(DASH, paneWidth())) < 1;
  const size = phone ? 'phone' : tablet ? 'tablet' : 'desktop';
  check(`on a ${size} (a page of ${vw}px) the card now is as wide as its dashboard draws it in this window: ${DASH.toFixed(2)}px`,
        trueWide('.ui-preview.before') && q('.ui-preview.before .ui-preview-name').textContent === `Now · ${Math.round(DASH)}px`,
        `${q('.ui-preview.before').style.width} / ${rect('.ui-preview.before').width} of ${paneWidth()}: ${q('.ui-preview.before .ui-preview-name').textContent}`);
  check('and says why, in its title', /4 columns|3 columns|1 column/.test(q('.ui-preview.before .ui-preview-name').title), q('.ui-preview.before .ui-preview-name').title);
  // [ADDED v1.0.10] a card in a sections view: the garden's tile - 6 of the 12 columns, 8px apart, of its one section,
  // 500px at most, the page less its gaps at the sides (32px, 8 under 600px)
  const sideGap = vw <= 600 ? 8 : 32;
  const SECTION = (Math.min(W - 2 * sideGap, 500) - 11 * 8) / 12 * 6 + 5 * 8;
  if (phone) check('on a phone the card takes the place of the list', screen().classList.contains('detail-open') && getComputedStyle(q('.ui-list')).display === 'none');
  await click('[data-fix="implausible_value"]', 80);
  const plan = sent('libi/ui_fix_plan')[0];
  check('the fix is the finding\'s: divide by 10 above 60', !!plan && plan.spec.factor === 10 && plan.spec.above === 60 && plan.spec.attribute === 'current_temperature', JSON.stringify(plan));
  check('the result is shown before anything is made', /212 → 21\.2 °C/.test((q('.ui-fix-result') || {}).textContent || ''), (q('.ui-fix-result') || {}).textContent);
  const name = q('#uiFixName');
  name.value = 'Dining corner indoor';
  name.dispatchEvent(new Event('input'));
  world.log.length = 0;
  drawn.length = 0;
  await click('#uiFixMake', 120);
  await until(() => sent('libi/ui_redesign').length === 1, 1000);
  await sleep(60);
  const made = sent('libi/ui_fix_create')[0];
  check('the helper is made with the name typed', !!made && made.spec.name === 'Dining corner indoor' && made.spec.factor === 10, JSON.stringify(made));
  // [CHANGED v1.0.5] the user (2026-11-22): "I only asked to fix the decimal point - it changed the whole design to
  // light green" (the modern card, in the house colour). The card as it is, reading the helper.
  await until(() => !!q('.ui-preview.after .fake-ha-card'), 1000);  // drawn once LIBI's card file is loaded
  const steps0 = world.log.map(m => m.type);
  const asked0 = sent('libi/ui_redesign');
  check('then read again, and the card as it is asked for - never the modern card', asked0.length === 1 && asked0[0].same === true
        && JSON.stringify(asked0[0].card) === JSON.stringify(AC_CARD) && steps0.indexOf('libi/ui_fix_create') < steps0.indexOf('libi/ui_scan')
        && steps0.indexOf('libi/ui_scan') < steps0.indexOf('libi/ui_redesign'), JSON.stringify(steps0));
  check("drawn under it: LIBI's thermostat card, every option of it kept, its reading from the helper", !!q('.ui-preview.after .fake-ha-card')
        && drawn.some(c => c.type === OWN() && c.current_temperature_entity === 'sensor.dining_corner_indoor'
          && JSON.stringify(c.features) === JSON.stringify(AC_CARD.features)) && !drawn.some(c => c.type === 'vertical-stack'), JSON.stringify(drawn.map(c => c.type)));
  // [ADDED v1.0.6] drawn by this LIBI's own card file, whichever copy a dashboard loaded first - and saved as it is
  const ownName = `libi-thermostat-card-${String(window.LIBI_CARDS_VERSION).replace(/\./g, '-')}`;
  check("by this LIBI's own card file: the name of its version", OWN() === `custom:${ownName}` && !!customElements.get(ownName), `${OWN()} / ${ownName}`);
  check("and it says what draws it: LIBI's card file, which stays without LIBI", /drawn by LIBI's card file/.test(q('.ui-after-yaml').textContent)
        && (q('#uiYaml') || {}).value === 'type: custom:libi-thermostat-card\n');
  // the modern card: its own button, when the user asks for it
  await click('#uiModern', 80);
  // [CHANGED v1.0.9] beside the card now, at the top - Apply under the two
  check('the modern card, asked for, drawn by Home Assistant beside the old one at the top - Apply under the two', !!q('.ui-preview.after .fake-ha-card') && drawn.some(c => c.type === 'vertical-stack')
        && JSON.stringify(pageParts()) === JSON.stringify(['back', 'name', 'now + new card', 'apply', 'findings', 'buttons']), JSON.stringify(pageParts()));
  check('with its YAML to copy', (q('#uiYaml') || {}).value === 'type: vertical-stack\n' && !!q('#uiCopy'));
  check('and it says it keeps working without LIBI', /keeps working without LIBI/.test(q('.ui-after-yaml').textContent));

  // ---- applied: read again, the version kept, then Home Assistant's own save
  world.log.length = 0;
  await click('#uiApply');
  check('Apply asks first', !!q('.ui-confirm') && /LIBI keeps the dashboard as it is now/.test(q('.ui-confirm').textContent));
  check('and the question is brought to where the eye is', scrolled.some(c => /ui-confirm/.test(c)), JSON.stringify(scrolled));
  check('under the button that asked it, beside the new card - not above the cards', !!q('.ui-after-yaml .ui-confirm'));
  said.length = 0;
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1);
  const order = world.log.map(m => m.type).filter(t => ['lovelace/config', 'libi/ui_record', 'lovelace/config/save'].includes(t));
  check('read again, the version kept, saved, read back - in that order', JSON.stringify(order.slice(0, 4)) === JSON.stringify(['lovelace/config', 'libi/ui_record', 'lovelace/config/save', 'lovelace/config']),
        JSON.stringify(order));
  const rec = sent('libi/ui_record')[0];
  check('the version is the dashboard as it was', JSON.stringify(rec.before.views[0].cards[0]) === JSON.stringify(AC_CARD) && rec.url_path === null);
  check('and only that card changed', JSON.stringify(rec.after.views[0].cards[0]) === JSON.stringify(MODERN)
        && JSON.stringify(rec.after.views[0].cards.slice(1)) === JSON.stringify(BOARDS()[''].views[0].cards.slice(1)));
  check('the dashboard holds the modern card', JSON.stringify(world.boards[''].views[0].cards[0]) === JSON.stringify(MODERN));
  await until(() => /Saved on the dashboard/.test(q('.ui-status').textContent));
  check('and LIBI says so', /Saved on the dashboard/.test(q('.ui-status').textContent));
  check('saved although the card engine changed what it was given', !!q('#uiResult.ok') && /open it to see the new card/.test(q('#uiResult').textContent),
        (q('#uiResult') || {}).textContent);
  check('the result is brought into view', scrolled.some(c => /ui-result/.test(c)), JSON.stringify(scrolled));
  check('and each step is in the console', ['info [libi] UI: saving', 'info [libi] UI: the version before it is kept', 'info [libi] UI: saved by Home Assistant; read back as sent']
        .every(s => said.includes(s)), JSON.stringify(said));

  // ---- a card changed meanwhile, or a version that cannot be kept: nothing is saved
  await click('[data-filter="all"]');
  await click('[data-key="|views.0.cards.2"]', 60);
  await click('#uiModern', 80);
  world.log.length = 0;
  world.tamper = { '': (b) => { b.views[0].cards[2].name = 'Changed in HA'; return b; } };
  await click('#uiApply');
  await click('#uiYes', 150);
  check('a card changed since LIBI read it is not saved', sent('libi/ui_record').length === 0 && sent('lovelace/config/save').length === 0
        && /changed since LIBI read the dashboard/.test(q('.ui-status').textContent), q('.ui-status').textContent);
  check('and it says so beside the button', !!q('#uiResult.bad') && /Not saved/.test(q('#uiResult').textContent));
  check('and in the console, where it stopped', said.includes('warn [libi] UI: the card is not as LIBI read it') && said.includes('error [libi] UI: not saved'),
        JSON.stringify(said));
  world.boards = BOARDS();
  world.report = null;
  await rescan();
  await click('[data-filter="all"]');
  await click('[data-key="|views.0.cards.2"]', 60);
  await click('#uiModern', 80);
  world.log.length = 0;
  world.refuseRecord = true;
  await click('#uiApply');
  await click('#uiYes', 150);
  check('a version that cannot be kept: nothing is saved', sent('libi/ui_record').length === 1 && sent('lovelace/config/save').length === 0
        && /nothing was saved/.test(q('.ui-status').textContent), q('.ui-status').textContent);
  world.refuseRecord = false;

  // ---- a YAML dashboard: copy only
  await click('[data-key="wall|views.0.cards.0"]', 60);
  await click('#uiModern', 80);
  check('a card of a YAML dashboard is copied, never saved by LIBI', !q('#uiApply') && !!q('#uiCopy'));

  // ---- [ADDED v1.0.2] the originals: a card LIBI changed goes back to its own, its YAML to keep by hand
  await click('[data-filter="changed"]');
  check('Changed by LIBI lists the cards LIBI changed', JSON.stringify(labels()) === JSON.stringify(['Power']), JSON.stringify(labels()));
  await click('[data-key="garden|views.0.sections.0.cards.0"]', 60);
  // [ADDED v1.0.10] its sections view: one section, 500px at most - on the phone 384, the window less 8px each side - and
  // the tile on 6 of its 12 columns, 8px apart
  check(`a tile of a sections view is drawn on its share of its section: ${SECTION.toFixed(2)}px`, Math.abs(parseFloat(q('.ui-preview.before').style.width) - SECTION) < 0.01,
        q('.ui-preview.before').style.width);
  await click('[data-yaml="libi_changed"]');
  check("the original's YAML, for Home Assistant's raw editor - with LIBI or without it", (q('#uiOriginalText') || {}).value === 'type: entities\n');
  world.log.length = 0;
  await click('[data-fix="libi_changed"]');
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1);
  const back = sent('libi/ui_record')[0];
  check('Back to the original: kept as a version of its own, then saved', !!back && back.kind === 'restore_card'
        && JSON.stringify(world.boards.garden.views[0].sections[0].cards[0]) === JSON.stringify(GARDEN_ORIGINAL), JSON.stringify(back && back.kind));
  await until(() => /back to its original/.test((q('#uiResult') || {}).textContent || ''));
  check('and it says so beside the card', /back to its original/.test((q('#uiResult') || {}).textContent || ''));
  world.boards = BOARDS();
  await rescan();
  await click('[data-filter="all"]');

  // ---- the sensor's own settings: its decimals, its name
  await click(`[data-key="|views.0.cards.3"]`, 60);
  world.log.length = 0;
  await click('[data-fix="too_many_decimals"]');
  await click('#uiYes', 80);
  const prec = sent('config/entity_registry/update')[0];
  check('decimals are the sensor\'s own setting in Home Assistant', !!prec && prec.entity_id === 'sensor.power' && prec.options_domain === 'sensor' && prec.options.display_precision === 2,
        JSON.stringify(prec));
  await click(`[data-key="|views.0.cards.3"]`, 60);
  await click('[data-fix="raw_name"]');
  check('a name is offered from the area', (q('#uiRenameText') || {}).value === 'Kitchen');
  world.log.length = 0;
  q('#uiRenameText').value = 'Kitchen power';
  await click('#uiRenameGo', 80);
  const ren = sent('config/entity_registry/update')[0];
  check('and renamed in Home Assistant', !!ren && ren.name === 'Kitchen power' && ren.entity_id === 'sensor.power');

  // ---- LIBI's days row made of Home Assistant's parts
  await click('[data-filter="all"]');
  await click('[data-key="|views.0.cards.1"]', 60);
  world.log.length = 0;
  await click('[data-fix="libi_dependency"]', 80);
  const days = sent('libi/ui_days')[0];
  check('the days are planned with the week in Home Assistant\'s language, Sunday first', !!days && days.names.length === 7 && days.names[0] === 'Sun' && days.names[6] === 'Sat' && !days.create,
        JSON.stringify(days));
  check('the question says the automation does not change', /The automation does not change/.test(q('.ui-confirm').textContent));
  // [ADDED v1.0.13] a script made at that key in Home Assistant after the question: the key is checked again just
  // before Home Assistant writes it - nothing written over, nothing made, and said (CLAUDE.md RULE 38)
  world.daysKey = 'libi_days_toggle_2';
  await click('#uiYes', 150);
  await until(() => !panel.ui.busy, 1000);
  check('the key taken since the question: nothing sent to Home Assistant, nothing made - and said',
        !world.log.some(m => /^api POST/.test(m.type)) && !sent('libi/ui_days').some(m => m.create)
        && /made in Home Assistant after LIBI asked/.test(screen().textContent), JSON.stringify(world.log.map(m => m.type)));
  world.daysKey = null;
  world.log.length = 0;
  await click('[data-fix="libi_dependency"]', 80);
  await click('#uiYes', 150);
  await until(() => sent('libi/ui_days').some(m => m.create));
  await sleep(40);
  const script = world.log.find(m => m.type === 'api POST config/script/config/libi_days_toggle');
  check('the script is Home Assistant\'s own, through its config API', !!script && script.body.alias === 'Days - switch a day');
  const dayAt = world.log.map((m, i) => (m.type === 'libi/ui_days' ? i : -1)).filter(i => i >= 0);
  const postAt = world.log.indexOf(script);
  check('planned, its key checked again just before Home Assistant writes it, then the days made', dayAt.length === 3 && dayAt[1] < postAt && postAt < dayAt[2]
        && !sent('libi/ui_days')[1].create, JSON.stringify(world.log.map(m => m.type)));
  const create = sent('libi/ui_days')[2];
  check('then the seven sensors, and the card with the row in its place', create.create === true && JSON.stringify(create.at) === '["entities",1]' && create.card.type === 'entities');
  check('the new card is shown before it is applied', !!q('.ui-preview.after .fake-ha-card') && !!q('#uiApply'));

  // ---- a version put back: changed again since, it says so and asks again
  world.versions = [{ stamp: 's1', label: 'Dining corner: modern card', cards: [['views', 0, 'cards', 0]], before: BOARDS()[''], after: { views: [{ title: 'old after' }] } }];
  await click('#uiVersions', 80);
  check('Versions lists what LIBI changed', qa('[data-stamp]').length === 1 && /modern card/.test(q('.ui-box').textContent));
  world.log.length = 0;
  await click('[data-stamp="s1"]');
  await click('#uiYes', 120);
  check('changed again since: LIBI says it, and saves nothing yet', /changed again after this change/.test((q('.ui-confirm') || {}).textContent || '') && sent('lovelace/config/save').length === 0);
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1);
  check('asked again, the dashboard is put back, its version kept first', sent('libi/ui_record').length === 1 && JSON.stringify(world.boards['']) === JSON.stringify(BOARDS()['']));
  check('recorded as a version put back', sent('libi/ui_record')[0].kind === 'restore_version');
  // [ADDED v1.0.13] put back as every save is (_saveBoard): read back - and said so only when it reads back as sent
  await until(() => !!q('#uiResult'), 1000);
  check('said put back once it reads back as it was sent', !!q('#uiResult.ok') && /as it was before that change/.test(q('#uiResult').textContent)
        && world.log.map(m => m.type).lastIndexOf('lovelace/config') > world.log.map(m => m.type).indexOf('lovelace/config/save'), (q('#uiResult') || {}).textContent);
  world.afterSave = (b) => ({ ...b, title: 'kept otherwise by Home Assistant' });
  await click('#uiVersions', 80);
  await click('[data-stamp="s1"]');
  await click('#uiYes', 120);
  await click('#uiYes', 150);
  await until(() => !!q('#uiResult.bad'), 1000);
  check('read back otherwise, a version put back says so - never "as it was"', !!q('#uiResult.bad') && /reads back differently/.test(q('#uiResult').textContent),
        (q('#uiResult') || {}).textContent);

  // ---- [ADDED v1.0.2] the whole dashboard back as it was before LIBI's first change - kept for good
  await click('[data-key="|views.0.cards.0"]', 60);
  await click('#uiVersions', 80);
  check("Versions starts with the dashboard's original, kept for good", !!q('.ui-original') && /before LIBI's first change/.test(q('.ui-original').textContent));
  await click('#uiOriginalYaml', 60);
  check("the original dashboard's YAML, for Home Assistant's raw editor", (q('#uiOriginalText') || {}).value === 'views: []\n');
  await click('#uiVersions', 80);
  world.log.length = 0;
  await click('#uiOriginal');
  check('it asks first, and says what else goes back', /Everything changed on it since/.test((q('.ui-confirm') || {}).textContent || ''));
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1);
  const whole = sent('libi/ui_record')[0];
  const steps = world.log.map(m => m.type);
  check('the whole dashboard back: a version of its own kind first, then its original saved', !!whole && whole.kind === 'restore_dashboard'
        && steps.indexOf('libi/ui_record') < steps.indexOf('lovelace/config/save')
        && JSON.stringify(world.boards['']) === JSON.stringify(OVERVIEW_ORIGINAL), JSON.stringify(whole && whole.kind));
  await until(() => !!q('#uiResult'));
  check('and it says so, read back as it was', !!q('#uiResult.ok') && /back to its original/.test(q('#uiResult').textContent), (q('#uiResult') || {}).textContent);
  // read back otherwise than it was sent: never called put back
  world.afterSave = (b) => ({ ...b, title: 'kept otherwise by Home Assistant' });
  await click('#uiVersions', 80);
  await click('#uiOriginal');
  await click('#uiYes', 150);
  await until(() => !!q('#uiResult.bad'));
  check('read back otherwise, it says so - never "back to its original"', !!q('#uiResult.bad') && /reads back differently/.test(q('#uiResult').textContent),
        (q('#uiResult') || {}).textContent);

  // ---- every thermostat card at once
  world.boards = BOARDS();
  world.versions = [];
  await rescan();
  await click('[data-filter="ideas"]');
  check('the thermostat cards LIBI can save are offered together', /Make all 2 thermostat cards modern/.test((q('#uiAllModern') || {}).textContent || ''), (q('#uiAllModern') || {}).textContent);
  world.log.length = 0;
  await click('#uiAllModern', 150);
  check('each is made modern, and listed before anything is saved', sent('libi/ui_redesign').length === 2 && sent('lovelace/config/save').length === 0 && !!q('#uiAllGo'));
  await click('#uiAllGo', 200);
  await until(() => sent('lovelace/config/save').length >= 1);
  check('one dashboard, one version and one save for both', sent('libi/ui_record').length === 1 && sent('lovelace/config/save').length === 1
        && sent('libi/ui_record')[0].cards.length === 2, JSON.stringify(sent('libi/ui_record').map(r => r.cards)));

  // ---- the house style, in Home Assistant's own colours
  await click('#uiStyleBtn', 60);
  check('the style offers Home Assistant\'s colours', qa('.ui-swatch').length === 25);
  await click('[data-color="teal"]');
  const hist = q('#uiStyleHistory');
  hist.value = '6';
  hist.dispatchEvent(new Event('change'));
  world.log.length = 0;
  await click('#uiStyleSave', 80);
  check('and is saved in LIBI, the 6 hours of history with it', (sent('libi/ui_style')[0] || {}).style && sent('libi/ui_style')[0].style.color === 'teal'
        && sent('libi/ui_style')[0].style.history === 6, JSON.stringify(sent('libi/ui_style')[0]));

  // ---- [ADDED v1.0.4] the card as it is, in one card: LIBI's thermostat card - Home Assistant's own, its reading from
  // LIBI's helper (the user, 2026-11-19: "the original card with the circle was nicer; in one card")
  world.boards = BOARDS();
  world.versions = [];
  world.report = sameReport();
  await rescan();
  await click('[data-filter="all"]');
  await click('[data-key="|views.0.cards.2"]', 60);
  const fixHere = q('[data-fix="implausible_value"]');
  check('a thermostat whose reading LIBI fixed offers Fix it in this card', !!fixHere && fixHere.textContent === 'Fix it in this card', fixHere && fixHere.textContent);
  world.log.length = 0;
  await click('[data-fix="implausible_value"]', 150);
  await until(() => !!q('#uiApply'), 1000);
  check('the card as it is comes back, under the card now', sent('libi/ui_redesign').some(m => m.same === true) && !!q('.ui-preview.after'));
  check("LIBI's card file is loaded for the preview: its card is defined on the page", !!customElements.get('libi-thermostat-card'));
  world.log.length = 0;
  await click('#uiApply');
  const askFile = (q('.ui-after-yaml .ui-confirm') || {}).textContent || '';
  check("Apply says the card needs LIBI's card file - and that it stays without LIBI", /needs LIBI's card file/.test(askFile) && /keeps working if LIBI is deleted/.test(askFile), askFile);
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1, 1000);
  const flow = world.log.map(m => m.type).filter(x => ['libi/ui_card_file', 'lovelace/resources', 'lovelace/resources/create', 'libi/ui_record', 'lovelace/config/save'].includes(x));
  check('the card file first, then its resource, then the card - its version kept', JSON.stringify(flow.slice(0, 5)) === JSON.stringify(['libi/ui_card_file',
        'lovelace/resources', 'lovelace/resources/create', 'libi/ui_record', 'lovelace/config/save']), JSON.stringify(flow));
  const res9 = sent('lovelace/resources/create')[0] || {};
  check("the resource is LIBI's card file, a module", res9.res_type === 'module' && res9.url === '/local/libi/libi-cards.js?v=1.0.0', JSON.stringify(res9));
  check("the dashboard holds the card as it was - Home Assistant's own thermostat, its reading from the helper",
        JSON.stringify(world.boards[''].views[0].cards[2]) === JSON.stringify(LIBI_SALON), JSON.stringify(world.boards[''].views[0].cards[2]));
  check('and it says so', /Saved on the dashboard/.test((q('#uiResult') || {}).textContent || ''));
  // its resource refused - resources kept in YAML: the card is not saved, and LIBI says what to add by hand
  world.boards = BOARDS();
  world.resources = world.resources.filter(r => r.id === 'b');
  world.refuseResource = true;
  await rescan();
  await click('[data-key="|views.0.cards.2"]', 60);
  await click('[data-fix="implausible_value"]', 150);
  await until(() => !!q('#uiApply'), 1000);
  world.log.length = 0;
  await click('#uiApply');
  await click('#uiYes', 150);
  await until(() => !!q('#uiResult.bad'), 1000);
  check('the resource refused: the card is not saved, and LIBI says what to add by hand', sent('lovelace/config/save').length === 0 && sent('libi/ui_record').length === 0
        && /added by hand: \/local\/libi\/libi-cards\.js\?v=1\.0\.0/.test((q('#uiResult') || {}).textContent || ''), (q('#uiResult') || {}).textContent);
  world.refuseResource = false;

  // ---- [ADDED v1.0.4] LIBI's card file in the list - the designs deleted: Put the original cards back
  // ([CHANGED v1.0.5] a card on amber: its background is LIBI's card's own, gone with it - amber, not the AI's yellow
  // below: a card drawn once is moved, not drawn again)
  const AMBER_SALON = { ...LIBI_SALON, background: 'amber' };
  world.boards = BOARDS();
  world.boards[''].views[0].cards[2] = clone(AMBER_SALON);
  world.resources.push({ id: 'r9', url: '/local/libi/libi-cards.js?v=1.0.0', type: 'module' });
  world.report = fileReport(AMBER_SALON);
  await rescan();
  if (phone) await click('#uiBack');
  const fileRow = (q('#uiCardFile') || {}).textContent || '';
  check("LIBI's card file is in the list: what uses it, and that the designs stay if LIBI is deleted", /Used by 1 card/.test(fileRow)
        && /if LIBI is deleted, the cards keep their design/.test(fileRow), fileRow);
  world.log.length = 0;
  await click('#uiPutBack');
  const askBack = q('#uiCardFile + .ui-confirm');
  check('its question opens under it, and says what comes back', !!askBack && /back to Home Assistant's own thermostat card/.test(askBack.textContent));
  await click('#uiYes', 150);
  await until(() => sent('libi/ui_card_file').some(m => m.action === 'remove'), 1000);
  check("the card is Home Assistant's own thermostat card again, every option of it kept - and the theme's background", JSON.stringify(world.boards[''].views[0].cards[2]) === JSON.stringify(SALON_CARD),
        JSON.stringify(world.boards[''].views[0].cards[2]));
  const backFlow = world.log.map(m => m.type + (m.action ? ` ${m.action}` : ''));
  const at = (x) => backFlow.indexOf(x);
  check('the dashboard first, its version kept - then the resource and the file', at('libi/ui_record') > -1 && at('libi/ui_record') < at('lovelace/config/save')
        && at('lovelace/config/save') < at('lovelace/resources/delete') && at('lovelace/resources/delete') < at('libi/ui_card_file remove'), JSON.stringify(backFlow));
  check('its resource is gone', !world.resources.some(r => r.id === 'r9'));

  // ---- [ADDED v1.0.4] a dashboard resource's question, no card chosen: under the resource (it was drawn nowhere)
  world.report = null;
  world.boards = BOARDS();
  await rescan();
  panel.ui.selKey = null;
  panel.ui.detailOpen = false;
  panel.ui.render();
  world.log.length = 0;
  await click('[data-res="b"]');
  check("a resource's question opens under it - with no card chosen too", !!q('.ui-res + .ui-confirm'));
  await click('#uiYes', 100);
  check('and removes it', sent('lovelace/resources/delete').length === 1 && sent('lovelace/resources/delete')[0].resource_id === 'b');

  // ---- [ADDED v1.0.5] the AI's card - the user (2026-11-22): "I asked for a yellow background and got an error"
  world.boards = BOARDS();
  world.boards[''].views[0].cards[2] = clone(LIBI_SALON);
  world.versions = [];
  world.resources = [];
  world.report = fileReport();
  await rescan();
  await click('[data-filter="all"]');
  await click('[data-key="|views.0.cards.2"]', 60);
  const askAi = async (answer, words) => {
    world.aiAnswer = answer;
    await click('#uiAiOpen', 0);
    const area = q('#uiAiText');
    area.value = words;
    area.dispatchEvent(new Event('input'));
    world.log.length = 0;
    drawn.length = 0;
    await click('#uiAiGo', 0);
    await until(() => !panel.ui.busy, 1000);
    if (answer.ok) await until(() => !!q('.ui-preview.after .fake-ha-card, .ui-preview.after hui-error-card'), 1000);  // drawn
    await sleep(20);
  };
  const YELLOW = { ...LIBI_SALON, background: 'yellow' };
  const fileNote = "LIBI's thermostat card: Home Assistant's own thermostat card. It needs LIBI's card file.";
  await askAi({ ok: true, card: clone(YELLOW), yaml: 'type: custom:libi-thermostat-card\nbackground: yellow\n', unchanged: false,
    said: ['Yellow.'], notes: ['Yellow.', fileNote] }, 'a yellow background');
  const toAi = sent('libi/ui_design_ai')[0] || {};
  check('the words go to the AI with the card as it is - nothing before them', toAi.request === 'a yellow background' && JSON.stringify(toAi.card) === JSON.stringify(LIBI_SALON)
        && !('draft' in toAi) && !('history' in toAi), JSON.stringify(toAi));
  // [ADDED v1.0.7] the page has no dir: Home Assistant reads left to right
  check('the AI is told this Home Assistant reads left to right', toAi.rtl === false, JSON.stringify(toAi));
  check("the AI's card - LIBI's thermostat card on yellow - drawn beside the card now", drawn.some(c => c.type === OWN() && c.background === 'yellow')
        && !!q('.ui-preview.after .fake-ha-card') && !!q('#uiApply'), JSON.stringify(drawn.map(c => c.type)));
  // [CHANGED v1.0.9] the user (2026-11-29): the AI's card at the top too, "one next to the other", and the button that
  // applies it under the NOW - the findings, the buttons and the conversation under them
  check("the card now and the AI's card at the top, Apply under the two - then the findings, the buttons, the conversation",
        JSON.stringify(pageParts()) === JSON.stringify(['back', 'name', 'now + new card', 'apply', 'findings', 'buttons', 'chat'])
        && Math.max(rect('.ui-preview.before').bottom, rect('.ui-preview.after').bottom) <= rect('#uiApply').top
        && rect('#uiApply').bottom <= rect('.ui-findings').top && rect('.ui-acts').bottom <= rect('.ui-chat-box').top, JSON.stringify(pageParts()));
  const nowR = rect('.ui-preview.before'), newR = rect('.ui-preview.after');
  // [CHANGED v1.0.10] each as wide as the dashboard draws it: side by side where two fit (the desktop), one under the
  // other where they do not - the tablet's page beside the list, the phone
  const two = 2 * Math.min(DASH, paneWidth()) + 12 <= paneWidth();
  check(`on a ${size} two cards as wide as the dashboard draws them ${two ? 'fit side by side' : 'do not fit side by side'}`, two === (size === 'desktop'),
        `${DASH} x 2 in ${paneWidth()}`);
  if (two) check('so the two are side by side, the card now first - each as wide as the dashboard draws it',
        Math.abs(nowR.top - newR.top) < 1 && nowR.right <= newR.left && trueWide('.ui-preview.before') && trueWide('.ui-preview.after'),
        `${nowR.width}/${newR.width} of ${paneWidth()}, tops ${nowR.top}/${newR.top}`);
  else check("so the AI's card comes under the card now - each as wide as the dashboard draws it", nowR.bottom <= newR.top
        && trueWide('.ui-preview.before') && trueWide('.ui-preview.after'), `${nowR.width}/${newR.width} of ${paneWidth()}, ${nowR.bottom} > ${newR.top}`);
  check('Apply the first of its row: under the card now', Math.abs(rect('#uiApply').left - nowR.left) < 1
        && q('.ui-after-yaml .ui-box-acts').firstElementChild === q('#uiApply'), `${rect('#uiApply').left} / ${nowR.left}`);
  // [ADDED v1.0.6] the conversation on the screen: what was asked, what the AI said - its words there, not twice
  const bubbles = () => qa('#uiChat .ai-msg').map(m => `${m.classList.contains('user') ? 'you' : m.classList.contains('error') ? 'refused' : 'ai'}: ${m.textContent}`);
  check('the conversation shows the request and what the AI said', JSON.stringify(bubbles()) === JSON.stringify(['you: a yellow background', 'ai: Yellow.'])
        && (q('#uiAiText') || {}).value === '' && !!q('#uiAiRestart'), JSON.stringify(bubbles()));
  const under = () => (q('.ui-after-yaml') || {}).textContent || '';
  check("LIBI's own notes under its card, the AI's words in the conversation only", under().includes(fileNote) && !under().includes('Yellow.'), under());
  // the user (2026-11-25): "not light enough - make the yellow lighter, and the buttons in Home Assistant's light blue"
  const LIGHTER = { ...LIBI_SALON, background: '#fff9c4', buttons: 'light-blue' };
  // [ADDED v1.0.7] Home Assistant in Hebrew sets dir="rtl" on its document (the user's two Hebrew profiles, H: 2026-11-25)
  const dirBefore = document.dir;
  document.dir = 'rtl';
  try {
    await askAi({ ok: true, card: clone(LIGHTER), yaml: "type: custom:libi-thermostat-card\nbackground: '#fff9c4'\nbuttons: light-blue\n", unchanged: false,
      said: ['A lighter yellow, the buttons in light blue.'], notes: ['A lighter yellow, the buttons in light blue.', fileNote] }, 'lighter, and the buttons in light blue');
  } finally {
    document.dir = dirBefore;
  }
  const next = sent('libi/ui_design_ai')[0] || {};
  check('in Hebrew the AI is told this Home Assistant reads right to left', next.rtl === true, JSON.stringify(next));
  check("the next request goes on from the AI's card, with what was asked before - the card still the dashboard's", JSON.stringify(next.draft) === JSON.stringify(YELLOW)
        && JSON.stringify(next.card) === JSON.stringify(LIBI_SALON) && JSON.stringify(next.history) === JSON.stringify([{ request: 'a yellow background', reply: 'Yellow.' }]), JSON.stringify(next));
  check('both requests and both answers stay, the newest last', JSON.stringify(bubbles()) === JSON.stringify(['you: a yellow background', 'ai: Yellow.',
    'you: lighter, and the buttons in light blue', 'ai: A lighter yellow, the buttons in light blue.']), JSON.stringify(bubbles()));
  check('the lighter card is drawn with its buttons, by this LIBI\'s card file', drawn.some(c => c.type === OWN() && c.background === '#fff9c4' && c.buttons === 'light-blue'),
        JSON.stringify(drawn));
  world.log.length = 0;
  await click('#uiApply');
  check("Apply says it needs LIBI's card file", /needs LIBI's card file/.test((q('.ui-after-yaml .ui-confirm') || {}).textContent || ''));
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1, 1000);
  const aiFlow = world.log.map(m => m.type);
  check("the dashboard holds the lighter card, as the AI made it - LIBI's card file in place first, its version kept",
        JSON.stringify(world.boards[''].views[0].cards[2]) === JSON.stringify(LIGHTER) && aiFlow.indexOf('libi/ui_card_file') > -1
        && aiFlow.indexOf('libi/ui_card_file') < aiFlow.indexOf('libi/ui_record') && aiFlow.indexOf('libi/ui_record') < aiFlow.indexOf('lovelace/config/save'), JSON.stringify(aiFlow));
  await until(() => !panel.ui.busy, 1000);
  check('applied, the conversation stays', bubbles().length === 4 && !!q('#uiAiText'), JSON.stringify(bubbles()));
  // [ADDED v1.0.8] what Apply did, under the card now - above the findings
  check('what Apply did is said under the card now', JSON.stringify(pageParts()) === JSON.stringify(['back', 'name', 'now', 'result', 'findings', 'buttons', 'chat']),
        JSON.stringify(pageParts()));
  await askAi({ ok: true, card: clone(LIGHTER), yaml: 'type: custom:libi-thermostat-card\n', unchanged: false, said: ['Rounder.'], notes: ['Rounder.'] }, 'rounder');
  const goesOn = sent('libi/ui_design_ai')[0] || {};
  check('and goes on from the card on the dashboard, with all that was asked', !('draft' in goesOn) && (goesOn.history || []).length === 2
        && goesOn.history[1].request === 'lighter, and the buttons in light blue', JSON.stringify(goesOn));
  // Start over: the card as it is, nothing asked before
  await click('#uiAiRestart', 40);
  check('Start over: no conversation and no new card - the card as it is',!q('#uiChat') && !q('.ui-preview.after') && !!q('#uiAiText') && !q('#uiAiRestart'));
  await askAi({ ok: true, card: clone(YELLOW), yaml: 'type: custom:libi-thermostat-card\n', unchanged: false, said: ['Yellow.'], notes: ['Yellow.'] }, 'yellow');
  const anew = sent('libi/ui_design_ai')[0] || {};
  check('and the next request is the first again', !('draft' in anew) && !('history' in anew), JSON.stringify(anew));
  // a conversation is one card's: another card begins with none
  await click('[data-key="|views.0.cards.0"]', 60);
  check('another card: no conversation', !q('#uiChat') && !q('#uiAiText'));
  await click('[data-key="|views.0.cards.2"]', 60);
  check('back again: begun anew', !q('#uiChat'));
  // an answer that comes back after another card was chosen is not that card's - Apply would put it in its place
  let release = null;
  world.aiHold = new Promise(r => { release = r; });
  world.aiAnswer = { ok: true, card: clone(YELLOW), yaml: 'type: custom:libi-thermostat-card\n', unchanged: false, said: ['Yellow.'], notes: ['Yellow.'] };
  await click('#uiAiOpen', 0);
  q('#uiAiText').value = 'yellow';
  q('#uiAiText').dispatchEvent(new Event('input'));
  await click('#uiAiGo', 0);
  await click('[data-key="|views.0.cards.0"]', 30);  // the Dining corner chosen while the AI answers for the Living room
  release();
  world.aiHold = null;
  await until(() => !panel.ui.busy, 1000);
  await sleep(20);
  check("an answer that comes back after another card was chosen is never offered there to apply", !q('.ui-preview.after') && !q('#uiApply') && !q('#uiChat')
        && panel.ui.after === null, `${!!q('.ui-preview.after')} ${!!q('#uiApply')} ${JSON.stringify(panel.ui.after && panel.ui.after.card)}`);
  // the modern card the same
  world.aiHold = new Promise(r => { release = r; });
  await click('#uiModern', 0);
  await click('[data-key="|views.0.cards.2"]', 30);
  release();
  world.aiHold = null;
  await until(() => !panel.ui.busy, 1000);
  await sleep(20);
  check('a modern card that comes back after another card was chosen neither', !q('.ui-preview.after') && panel.ui.after === null);
  // and the card as it is (Fix it in this card)
  world.aiHold = new Promise(r => { release = r; });
  const fixing = panel.ui._sameCard(panel.ui._selected());
  await click('[data-key="|views.0.cards.0"]', 30);
  release();
  world.aiHold = null;
  await fixing;
  check('nor the card as it is, fixed for another card', !q('.ui-preview.after') && panel.ui.after === null);
  // a card Home Assistant cannot draw - its "Configuration error", what the user saw - has no Apply
  world.boards = BOARDS();
  world.boards[''].views[0].cards[2] = clone(LIBI_SALON);
  await rescan();
  await click('[data-key="|views.0.cards.2"]', 60);
  await askAi({ ok: true, card: { type: 'tile' }, yaml: 'type: tile\n', unchanged: false, notes: ['Built-in cards do not support setting a custom background color.'] }, 'yellow');
  await until(() => !!q('#uiBroken'), 1000);
  check('a card Home Assistant cannot draw has no Apply, and LIBI says why', !!q('#uiBroken') && !q('#uiApply') && /Configuration error/.test(q('#uiBroken').textContent)
        && !!q('.ui-preview.after hui-error-card'));
  // the card as it is - what the AI could not change - has nothing to apply
  await askAi({ ok: true, card: clone(LIBI_SALON), yaml: 'type: custom:libi-thermostat-card\n', unchanged: true,
    notes: ['A gradient is not possible.', "The AI's card is this card as it is now: nothing to apply."] }, 'a gradient');
  check('the card as it is has nothing to apply', !q('#uiApply') && !q('#uiBroken') && /nothing to apply/.test(q('.ui-after-yaml').textContent));
  // refused by LIBI: why - and what the AI said
  await askAi({ ok: false, errors: ['card: a tile card needs its entity - Home Assistant draws "Configuration error" without it.'],
    notes: ['Built-in cards do not support setting a custom background color.'] }, 'yellow');
  const status = q('.ui-status').textContent;
  check('refused, LIBI says why and what the AI said', /needs its entity/.test(status) && /The AI said: Built-in cards do not support/.test(status), status);
  // [ADDED v1.0.6] in the conversation too - and told to the AI with the next request
  const refused = qa('#uiChat .ai-msg.error').pop();
  check('the refusal is in the conversation', !!refused && /needs its entity/.test(refused.textContent));
  world.aiAnswer = null;

  // ---- [ADDED v1.0.9] the user's TV remote (2026-11-28): laid from the right for Hebrew, as the AI is told, it was drawn
  // mirrored here - the panel reads left to right - and the user asked the AI to swap its sides. Each card is drawn the
  // way Home Assistant reads, as its dashboard draws it.
  const REMOTE = { type: 'grid', columns: 3, square: false, cards: [{ type: 'button', name: 'Right', icon: 'mdi:chevron-right' },
    { type: 'button', name: 'OK', icon: 'mdi:circle-medium' }, { type: 'button', name: 'Left', icon: 'mdi:chevron-left' }] };
  world.report = { ...report(), cards: [item('', 'Overview', true, ['views', 0, 'cards', 0], REMOTE, 'TV remote', [])] };
  await rescan();
  await click('[data-key="|views.0.cards.0"]', 60);
  await until(() => !!q('.ui-preview.before .fake-grid'), 1000);
  const cells = () => qa('.ui-preview.before .fake-grid > *').map(c => [c.textContent, Math.round(c.getBoundingClientRect().left)]);
  const firstOnTheRight = () => { const c = cells(); return c.length === 3 && c[0][1] > c[1][1] && c[1][1] > c[2][1]; };
  const firstOnTheLeft = () => { const c = cells(); return c.length === 3 && c[0][1] < c[1][1] && c[1][1] < c[2][1]; };
  check('a page with no dir: the card is drawn left to right, its row from the left', (q('.ui-preview.before .ui-card-slot') || {}).dir === 'ltr' && firstOnTheLeft(),
        JSON.stringify(cells()));
  const dirWas = document.dir;
  document.dir = 'rtl';
  try {
    panel.ui.render();
    await until(() => !!q('.ui-preview.before .fake-grid'), 1000);
    const slot = q('.ui-preview.before .ui-card-slot');
    check('in Hebrew the card now is drawn as its dashboard draws it: its row from the right - the right arrow on the right',
          !!slot && slot.dir === 'rtl' && getComputedStyle(slot).direction === 'rtl' && firstOnTheRight(), JSON.stringify(cells()));
    check('the panel around it still reads left to right', getComputedStyle(q('.ui-detail')).direction === 'ltr'
          && getComputedStyle(q('.ui-detail-head')).direction === 'ltr');
    // the new card the same: the modern one, drawn beside it
    await click('#uiModern', 0);
    await until(() => !!q('.ui-preview.after .fake-ha-card'), 1000);
    const newSlot = q('.ui-preview.after .ui-card-slot');
    check('and the new card beside it too', !!newSlot && newSlot.dir === 'rtl' && getComputedStyle(newSlot).direction === 'rtl');
  } finally {
    document.dir = dirWas;
  }
  world.report = null;

  // ---- [ADDED v1.0.10] the user (2026-11-29): "an edit mode for the card on the right of the NOW, by a pencil - a colour
  // for each button, text in any language, move buttons from place to place, bigger, smaller". A TV remote as theirs: a
  // media control and two grids of buttons, each sending one key.
  const key = (name, icon, command) => ({ type: 'button', name, icon, show_name: true,
    tap_action: { action: 'perform-action', perform_action: 'remote.send_command', target: { entity_id: ['remote.tv'] }, data: { command } } });
  const TV = { type: 'vertical-stack', cards: [{ type: 'media-control', entity: 'media_player.tv' },
    { type: 'grid', columns: 3, square: false, cards: [key('Power', 'mdi:power', 'POWER'), key('Back', 'mdi:arrow-left', 'BACK'), key('Home', 'mdi:home', 'HOME'),
      key('Up', 'mdi:chevron-up', 'DPAD_UP'), key('OK', 'mdi:circle-medium', 'DPAD_CENTER'), key('Down', 'mdi:chevron-down', 'DPAD_DOWN')] },
    { type: 'grid', columns: 2, square: false, cards: [key('Mute', 'mdi:volume-mute', 'VOLUME_MUTE'), key('Settings', 'mdi:cog', 'SETTINGS')] }] };
  const commands = (card) => JSON.stringify(card.cards.flatMap(g => (g.cards || []).map(b => b.tap_action.data.command)).sort());
  const tvReport = (card) => ({ ...report(), cards: [item('', 'Overview', true, ['views', 0, 'cards', 0], card, 'TV remote', []),
    item('', 'Overview', true, ['views', 0, 'cards', 2], SALON_CARD, 'Living room', [])] });
  world.boards = BOARDS();
  world.boards[''].views[0].cards[0] = clone(TV);
  world.versions = [];
  world.report = tvReport(TV);
  await rescan();
  await click('[data-filter="all"]');
  await click('[data-key="|views.0.cards.0"]', 60);
  check('a pencil on the card now', !!q('#uiEditNow') && q('#uiEditNow').textContent === '✎' && !q('#uiEditor'));
  drawn.length = 0;
  await click('#uiEditNow', 60);
  const ed = () => panel.ui.after && panel.ui.after.card;  // the card being edited
  check('the pencil opens the editor: the card being edited, and its editor', !!q('#uiEditor') && !!q('.ui-stage.editing')
        && JSON.stringify(ed()) === JSON.stringify(TV) && /^Editing · /.test(q('.ui-preview .ui-preview-name').textContent));
  check('while it is edited the card acts on no device', getComputedStyle(q('.ui-stage.editing .ui-card-slot')).pointerEvents === 'none'
        && /its buttons do nothing/.test(q('.ui-after-yaml').textContent));
  check('as wide as its dashboard draws it, while edited too', trueWide('.ui-stage.editing .ui-preview'));
  // beside the card where both fit - the desktop - and under it where they do not: the tablet beside the list, the phone
  const cardR = rect('.ui-stage.editing .ui-preview'), edR = rect('#uiEditor');
  if (size === 'desktop') check('on the desktop the editor is on the right of the card', Math.abs(cardR.top - edR.top) < 1 && edR.left >= cardR.right,
        `${JSON.stringify(cardR)} ${JSON.stringify(edR)}`);
  else check(`on the ${size} the editor comes under the card`, edR.top >= cardR.bottom, `${cardR.bottom} > ${edR.top}`);
  const parts = () => qa('#uiOutline [data-part]').map(e => e.dataset.part);
  check('its parts as Home Assistant lays them out: the card, its media control, each grid with its buttons in its rows',
        JSON.stringify(parts()) === JSON.stringify(['card', 'cards.0', 'cards.1', 'cards.1.cards.0', 'cards.1.cards.1', 'cards.1.cards.2', 'cards.1.cards.3',
          'cards.1.cards.4', 'cards.1.cards.5', 'cards.2', 'cards.2.cards.0', 'cards.2.cards.1']), JSON.stringify(parts()));
  const grid1 = () => qa('#uiOutline .ui-mini-grid')[0];
  check('a grid in its columns, laid the way Home Assistant reads', grid1().getAttribute('dir') === 'ltr' && getComputedStyle(grid1()).gridTemplateColumns.split(' ').length === 3,
        getComputedStyle(grid1()).gridTemplateColumns);
  // a name in the user's language
  const setField = async (sel, value) => { const f = q(sel); f.value = value; f.dispatchEvent(new Event('change')); await sleep(20); };
  await click('[data-part="cards.1.cards.1"]', 20);
  check('a button chosen: its options', (q('#uiEdit-name') || {}).value === 'Back' && q('[data-part="cards.1.cards.1"]').classList.contains('sel'));
  await setField('#uiEdit-name', HE.ui_card_button);
  check("renamed in the user's language: drawn so and written so in its YAML - its key kept", ed().cards[1].cards[1].name === HE.ui_card_button
        && ed().cards[1].cards[1].tap_action.data.command === 'BACK' && (q('#uiYaml') || {}).value.includes(`name: ${JSON.stringify(HE.ui_card_button)}`)
        && drawn.some(c => JSON.stringify(c).includes(HE.ui_card_button)), (q('#uiYaml') || {}).value);
  check('something changed: Apply under the card', !!q('#uiApply') && !q('#uiEditSame'));
  await setField('#uiEdit-name', XSS);
  check('a name with markup stays text - in the editor, its card and its YAML', !q('#uiEditor img') && window.__xss === undefined
        && qa('#uiOutline bdi').some(b => b.textContent === XSS));
  await click('#uiEditUndo', 20);
  check('Undo: the name before it', ed().cards[1].cards[1].name === HE.ui_card_button);
  // a colour: its icon's, as Home Assistant's button card colours it
  await click('[data-key="color"][data-edit-color="red"]', 20);
  check('a colour for the button', ed().cards[1].cards[1].color === 'red' && q('[data-key="color"][data-edit-color="red"]').classList.contains('on'));
  await click('[data-key="color"][data-edit-color=""]', 20);
  check('and none again: as the theme', !('color' in ed().cards[1].cards[1]));
  await click('[data-key="color"][data-edit-color="light-blue"]', 20);
  // bigger and smaller: from about 40% of the button's width, as Home Assistant draws an icon of no size
  const SIZES = [24, 32, 40, 48, 64, 80, 96];
  const auto = 0.4 * ((DASH - 2 * 8) / 3);
  const up = SIZES.find(v => v > auto + 0.5);
  await click('#uiEditBigger', 20);
  check(`bigger: from about ${Math.round(auto)}px to ${up}px`, ed().cards[1].cards[1].icon_height === `${up}px`, ed().cards[1].cards[1].icon_height);
  await click('#uiEditBigger', 20);
  await click('#uiEditSmaller', 20);
  check('and smaller again', ed().cards[1].cards[1].icon_height === `${up}px`, ed().cards[1].cards[1].icon_height);
  // its place
  const names = (g) => ed().cards[g].cards.map(b => b.name);
  await click('#uiEditRight', 20);
  check('moved right, in its row - still the one chosen', JSON.stringify(names(1)) === JSON.stringify(['Power', 'Home', HE.ui_card_button, 'Up', 'OK', 'Down'])
        && q('[data-part="cards.1.cards.2"]').classList.contains('sel') && q('#uiEditRight').disabled, JSON.stringify(names(1)));
  await click('#uiEditDown', 20);
  check('and down a row', JSON.stringify(names(1)) === JSON.stringify(['Power', 'Home', 'Down', 'Up', 'OK', HE.ui_card_button]), JSON.stringify(names(1)));
  const dirWas2 = document.dir;
  document.dir = 'rtl';
  try {
    await click('[data-part="cards.1.cards.0"]', 20);
    check('in Hebrew a row is laid from the right, as on the dashboard: its first can go left only',
          q('#uiEditRight').disabled && !q('#uiEditLeft').disabled && grid1().getAttribute('dir') === 'rtl');
    await click('#uiEditLeft', 20);
    check('and left is the next of the row there', JSON.stringify(names(1).slice(0, 2)) === JSON.stringify(['Home', 'Power']), JSON.stringify(names(1)));
  } finally {
    document.dir = dirWas2;
  }
  await click('[data-part="cards.1.cards.3"]', 20);
  const into = q('#uiEditGroup');
  const groupNames = into ? [...into.options].map(o => o.textContent) : [];
  check('another grid of the card to move it into', JSON.stringify(groupNames) === JSON.stringify(['Move it into…', 'The card itself', 'Grid 3']), JSON.stringify(groupNames));
  into.value = '1';
  into.dispatchEvent(new Event('change'));
  await sleep(20);
  check('moved into it, as its last', JSON.stringify(names(2)) === JSON.stringify(['Mute', 'Settings', 'Up']) && names(1).length === 5
        && q('[data-part="cards.2.cards.2"]').classList.contains('sel'), JSON.stringify([names(1), names(2)]));
  check('every key of the remote kept, as it was', commands(ed()) === commands(TV), commands(ed()));
  // a text in any language: Home Assistant's heading card, above the grid of the button chosen
  await setField('#uiEditNewText', HE.ui_card_text);
  await click('#uiEditTextAbove', 20);
  check("a text in the user's language above its grid", ed().cards[2].type === 'heading' && ed().cards[2].heading === HE.ui_card_text
        && ed().cards[3].type === 'grid' && q('[data-part="cards.2"]').classList.contains('sel'), JSON.stringify(ed().cards.map(c => c.type)));
  // a grid: fewer columns make each button bigger
  await click('[data-part="cards.1"]', 20);
  await click('#uiEditFewer', 20);
  check('fewer columns', ed().cards[1].columns === 2 && q('#uiEditColumns').textContent === '2');
  await click('#uiEdit-square', 20);
  check('and square', ed().cards[1].square === true);
  await click('[data-part="cards.1.cards.0"]', 20);
  const kept = JSON.stringify(ed());
  await click('#uiEditRemove', 20);
  check('a button taken away', ed().cards[1].cards.length === 4);
  await click('#uiEditUndo', 20);
  check('and back by Undo', JSON.stringify(ed()) === kept);
  // a name left by pressing a button: drawn once the press is over, the button still there to be clicked
  await click('[data-part="cards.1.cards.1"]', 20);
  const doneBtn = q('#uiEditDone');
  doneBtn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
  q('#uiEdit-name').value = 'Pressed';
  q('#uiEdit-name').dispatchEvent(new Event('change'));
  await sleep(10);
  check('a change made while a button is pressed waits for the press: the button is still there', doneBtn.isConnected && ed().cards[1].cards[1].name === 'Pressed');
  window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  doneBtn.click();
  await sleep(40);
  check('and its click lands: Done - the card edited by hand beside the card now', !q('#uiEditor') && !!q('.ui-preview.after')
        && /^Edited by hand · /.test(q('.ui-preview.after .ui-preview-name').textContent) && !!q('#uiApply'));
  // applied as any new card: read again, the version kept first, Home Assistant's save
  const edited = clone(ed());
  world.log.length = 0;
  await click('#uiApply');
  await click('#uiYes', 150);
  await until(() => sent('lovelace/config/save').length === 1, 1000);
  const flowEdit = world.log.map(m => m.type);
  check('applied: the dashboard holds the card as edited, the version kept first', JSON.stringify(world.boards[''].views[0].cards[0]) === JSON.stringify(edited)
        && flowEdit.indexOf('libi/ui_record') > -1 && flowEdit.indexOf('libi/ui_record') < flowEdit.indexOf('lovelace/config/save')
        && (sent('libi/ui_record')[0] || {}).label === 'TV remote: edited by hand', JSON.stringify(flowEdit));
  check("its name in the user's language there, and every key of the remote", JSON.stringify(world.boards[''].views[0].cards[0]).includes(HE.ui_card_button)
        && commands(world.boards[''].views[0].cards[0]) === commands(TV));
  await until(() => !panel.ui.busy, 1000);
  check('and the editor closed', !q('#uiEditor') && !panel.ui.edit && !q('.ui-preview.after'));
  world.report = tvReport(edited);  // as LIBI reads it now
  await rescan();
  // Cancel: nothing of it stays
  await click('#uiEditNow', 60);
  await click('[data-part="cards.1"]', 20);
  await click('#uiEditMore', 20);
  await click('#uiEditCancel', 40);
  check('Cancel: what was edited is gone - the card as it is, nothing applied', !q('#uiEditor') && !q('.ui-preview.after') && panel.ui.after === null
        && sent('lovelace/config/save').length === 1);
  // the AI's answer while editing: the AI's card beside the card now - and its own pencil
  await click('#uiEditNow', 60);
  await askAi({ ok: true, card: clone(MODERN), yaml: 'type: vertical-stack\n', unchanged: false, said: ['Modern.'], notes: [] }, 'modern');
  check("the AI's answer while editing: the AI's card beside the card now, the editor closed", !q('#uiEditor') && !!q('.ui-preview.after')
        && /^The AI's card · /.test(q('.ui-preview.after .ui-preview-name').textContent));
  await click('#uiEditNew', 60);
  check("the AI's card has a pencil too: edited from the AI's card", !!q('#uiEditor') && JSON.stringify(ed()) === JSON.stringify(MODERN));
  await click('#uiEditCancel', 40);
  check("Cancel: the AI's card back", !q('#uiEditor') && panel.ui.after && panel.ui.after.kind === 'ai' && JSON.stringify(panel.ui.after.card) === JSON.stringify(MODERN));
  await click('#uiAiRestart', 40);
  check('Start over: no new card, no editor', !q('#uiEditor') && !q('.ui-preview.after'));
  // another card chosen: the editor is gone
  await click('#uiEditNow', 60);
  await click('[data-key="|views.0.cards.2"]', 60);
  check('another card chosen: the editor is gone', !q('#uiEditor') && !panel.ui.edit);
  // the card changed in Home Assistant while it was edited: Apply refuses the card made from it before
  await click('[data-key="|views.0.cards.0"]', 60);
  await click('#uiEditNow', 60);
  await click('[data-part="cards.1.cards.0"]', 20);
  await setField('#uiEdit-name', 'Edited before');
  const changed = clone(world.boards[''].views[0].cards[0]);
  changed.cards[1].cards[0].name = 'Changed in HA';
  world.boards[''].views[0].cards[0] = clone(changed);
  world.report = tvReport(changed);
  await rescan();
  check('read again while editing: still the card being edited', !!q('#uiEditor') && ed().cards[1].cards[0].name === 'Edited before');
  world.log.length = 0;
  await click('#uiApply');
  await click('#uiYes', 150);
  await until(() => !panel.ui.busy, 1000);
  check('Apply refuses it - nothing saved, no version kept', sent('libi/ui_record').length === 0 && sent('lovelace/config/save').length === 0
        && /changed on the dashboard after the new card was made from it/.test((q('#uiResult') || {}).textContent || ''), (q('#uiResult') || {}).textContent);
  check('and the card in Home Assistant is as it was changed there', JSON.stringify(world.boards[''].views[0].cards[0]) === JSON.stringify(changed));
  world.report = null;
  world.boards = BOARDS();
  world.versions = [];

  // ---- [ADDED v1.0.11] the user (2026-11-30): "the buttons that move a button under the choice of the buttons, then the
  // colour, then the name; a colour palette, not a few colours chosen; the icon from the table of the icons, not only text"
  world.boards[''].views[0].cards[0] = clone(TV);
  world.report = tvReport(TV);
  await rescan();
  await click('[data-key="|views.0.cards.0"]', 60);
  await click('#uiEditNow', 60);
  await click('[data-part="cards.1.cards.1"]', 20);
  const follows = (a, b) => !!(q(a) && q(b) && (q(a).compareDocumentPosition(q(b)) & Node.DOCUMENT_POSITION_FOLLOWING));
  check("the chosen button's place first - under the buttons it is chosen from - then its colour, then its name, then its icon",
        follows('#uiOutline', '#uiEditLeft') && follows('#uiEditLeft', '#uiProps .ui-palette') && follows('#uiProps .ui-palette', '#uiEdit-name')
        && follows('#uiEdit-name', '#uiEdit-icon') && q('#uiProps > .ui-prop').contains(q('#uiEditLeft')));
  const chosenBtn = () => ed().cards[1].cards[1];
  const pal = qa('#uiProps .ui-pal');
  check('a palette of 60 colours - ten hues from light to deep, ten greys - each a #rrggbb of its own',
        pal.length === 60 && pal.every(b => /^#[0-9a-f]{6}$/.test(b.dataset.editColor)) && new Set(pal.map(b => b.dataset.editColor)).size === 60
        && pal.slice(50).map(b => b.dataset.editColor)[0] === '#ffffff' && pal[59].dataset.editColor === '#000000');
  const chosen = pal[23].dataset.editColor;
  await click(pal[23], 20);
  check("a colour of the palette: the button's own, as #rrggbb - in its YAML too", chosenBtn().color === chosen && q(`#uiProps .ui-pal[data-edit-color="${chosen}"]`).classList.contains('on')
        && q('#uiEdit-color-hex').value === chosen && q('#uiEdit-color-any').value === chosen && (q('#uiYaml') || {}).value.includes(`color: "${chosen}"`), `${chosenBtn().color} ${chosen}`);
  const anyPick = q('#uiEdit-color-any');
  anyPick.value = '#123456';
  anyPick.dispatchEvent(new Event('change'));
  await sleep(20);
  check("any colour at all, from the browser's own colour picker", chosenBtn().color === '#123456' && !q('#uiProps .ui-pal.on'));
  await setField('#uiEdit-color-hex', 'ABCDEF');
  check('a colour typed, with its # or without', chosenBtn().color === '#abcdef');
  await setField('#uiEdit-color-hex', 'red-ish');
  check('what is no colour is not taken - and said', chosenBtn().color === '#abcdef' && /#ff8800/.test((q('#uiEditError') || {}).textContent || ''), (q('#uiEditError') || {}).textContent);
  const themes = () => q('#uiProps .ui-theme-colors');
  check("Home Assistant's own colours folded under them - they follow the theme", !!themes() && !themes().open && themes().querySelectorAll('.ui-swatch').length === 25);
  await click('#uiProps .ui-theme-colors [data-edit-color="teal"]', 20);
  check('one of them: by its name, and shown open', chosenBtn().color === 'teal' && themes().open && q('#uiProps .ui-theme-colors [data-edit-color="teal"]').classList.contains('on'));
  await click('#uiProps [data-key="color"][data-edit-color=""]', 20);
  check('and none: as the theme', !('color' in chosenBtn()));
  // the table of icons: Home Assistant's list not read - the remote's and the house's, and the name to type
  world.iconsFail = true;
  const iconCells = () => qa('#uiIconGrid [data-icon]').map(c => c.dataset.icon);
  await click('#uiIconPick', 20);
  await until(() => /could not be read/.test((q('#uiIconSaid') || {}).textContent || ''), 1000);
  check("Home Assistant's icons not read: the remote's and the house's to choose from, and the name to type", iconCells()[0] === 'mdi:power' && iconCells().length === 82
        && !!q('#uiEdit-icon') && qa('#uiIconGrid .ui-icon-name').length === 82, `${iconCells().length}: ${(q('#uiIconSaid') || {}).textContent}`);
  await click('#uiIconGrid [data-icon="mdi:volume-plus"]', 30);
  check("an icon chosen in the table: the button's, the table still open", chosenBtn().icon === 'mdi:volume-plus' && !!q('#uiIconPicker')
        && q('#uiIconGrid [data-icon="mdi:volume-plus"]').classList.contains('on') && (q('#uiYaml') || {}).value.includes('icon: mdi:volume-plus'));
  await click('#uiIconPick', 20);
  check('and closed', !q('#uiIconPicker') && q('#uiIconPick').textContent === 'Choose an icon…');
  // read now: the house's icons first, then the rest of Home Assistant's - 120 at a time
  world.iconsFail = false;
  const asks = sent('fetch iconList.json').length;
  await click('#uiIconPick', 20);
  await until(() => /in all/.test((q('#uiIconSaid') || {}).textContent || ''), 1000);
  check("opened again, Home Assistant's list is asked for again and read", sent('fetch iconList.json').length === asks + 1 && iconCells()[0] === 'mdi:power' && iconCells().length === 120
        && !q('#uiIconMore').hidden, `${iconCells().length}: ${(q('#uiIconSaid') || {}).textContent}`);
  await click('#uiIconMore', 20);
  check('and more of them: the 82 of the house and the 61 others of the list', iconCells().length === 82 + 61 && q('#uiIconMore').hidden, String(iconCells().length));
  const iconSearch = q('#uiIconSearch');
  iconSearch.focus();
  iconSearch.value = 'audio';
  iconSearch.dispatchEvent(new Event('input'));
  await sleep(20);
  check('a search finds by keyword too, the shortest first - and the search keeps the keyboard',
        JSON.stringify(iconCells()) === JSON.stringify(['mdi:speaker', 'mdi:volume-mute', 'mdi:volume-plus', 'mdi:volume-minus']) && sr.activeElement === iconSearch, JSON.stringify(iconCells()));
  iconSearch.value = 'volume';
  iconSearch.dispatchEvent(new Event('input'));
  await sleep(20);
  check('by its name first', JSON.stringify(iconCells()) === JSON.stringify(['mdi:volume-mute', 'mdi:volume-plus', 'mdi:volume-minus']), JSON.stringify(iconCells()));
  await click('#uiIconGrid [data-icon="mdi:volume-mute"]', 30);
  check('chosen from what was found: the search stays', chosenBtn().icon === 'mdi:volume-mute' && (q('#uiIconSearch') || {}).value === 'volume'
        && JSON.stringify(iconCells()) === JSON.stringify(['mdi:volume-mute', 'mdi:volume-plus', 'mdi:volume-minus']));
  q('#uiIconSearch').value = '';
  q('#uiIconSearch').dispatchEvent(new Event('input'));
  await sleep(20);
  const table = q('#uiIconGrid');
  const roll = Math.min(120, table.scrollHeight - table.clientHeight);
  table.scrollTop = roll;
  await click('#uiIconGrid [data-icon="mdi:shape-30"]', 30);
  check('an icon chosen far down: the table stays scrolled where it was', roll > 40 && chosenBtn().icon === 'mdi:shape-30' && Math.abs(q('#uiIconGrid').scrollTop - roll) < 2,
        `${roll} -> ${q('#uiIconGrid').scrollTop}`);
  await setField('#uiEdit-icon', 'mdi:television');
  check('and its name typed still works', chosenBtn().icon === 'mdi:television');
  check('every key of the remote kept', commands(ed()) === commands(TV));
  await click('#uiEditCancel', 40);

  // ---- [ADDED v1.0.11] the user (2026-11-30): "let me change the card's name as the list shows it - the TV remote shows
  // vertical-stack: I want it 'TV remote', under Media". LIBI's own name: the dashboard is not changed.
  const remoteItem = (named) => ({ ...item('', 'Overview', true, ['views', 0, 'cards', 0], TV, (named && named.name) || 'vertical-stack', []),
    category: (named && named.category) || 'Other', auto_label: 'vertical-stack', auto_category: 'Other', named: named || null });
  const namesReport = (named) => ({ ...report(), cards: [remoteItem(named), item('', 'Overview', true, ['views', 0, 'cards', 2], SALON_CARD, 'Living room', [])] });
  const groupOf = (key) => { let e = q(`[data-key="${key}"]`); while (e && !e.classList.contains('ui-cat')) e = e.previousElementSibling; return e ? e.dataset.group : ''; };
  const headName = () => q('.ui-detail-head b').textContent;
  world.report = namesReport(null);
  await rescan();
  await click('[data-group-by="category"]');
  await click('[data-key="|views.0.cards.0"]', 60);
  check('as LIBI names it: vertical-stack, under Other - a pencil by its name', headName() === 'vertical-stack' && !!q('#uiNameIt') && groupOf('|views.0.cards.0') === 'c:Other');
  await click('#uiNameIt', 40);
  check("the pencil opens its name and category, LIBI's name as the hint", !!q('#uiNameBox') && q('#uiNameText').placeholder === 'vertical-stack' && q('#uiNameText').value === ''
        && !q('#uiNameIt') && [...q('#uiNameCategory').options].map(o => o.value).join('|') === ['', ...CATEGORIES].join('|'));
  world.log.length = 0;
  const typeName = (words) => { const f = q('#uiNameText'); f.value = words; f.dispatchEvent(new Event('input')); };
  typeName(`  ${HE.ui_card_name}  `);
  q('#uiNameCategory').value = 'Media';
  q('#uiNameCategory').dispatchEvent(new Event('change'));
  await click('#uiNameSave', 40);
  await until(() => !panel.ui.busy, 1000);
  const asked = sent('libi/ui_name')[0] || {};
  check("kept by LIBI: the card as the dashboard holds it, its name in the user's language, under Media", asked.url_path === null
        && JSON.stringify(asked.path) === JSON.stringify(['views', 0, 'cards', 0]) && JSON.stringify(asked.card) === JSON.stringify(TV)
        && asked.name === HE.ui_card_name && asked.category === 'Media' && asked.name_id === '', JSON.stringify(asked));
  check('the list names it so, under Media - and its page', headName() === HE.ui_card_name && groupOf('|views.0.cards.0') === 'c:Media'
        && q('[data-key="|views.0.cards.0"] .ui-item-label').textContent === HE.ui_card_name && /named in LIBI/.test(q('.ui-detail-head .ui-item-sub').textContent) && !q('#uiNameBox'));
  check('and nothing on the dashboard changed', sent('lovelace/config/save').length === 0 && sent('libi/ui_record').length === 0
        && JSON.stringify(world.boards[''].views[0].cards[0]) === JSON.stringify(TV));
  await click('#uiNameIt', 40);
  check('opened again: the name it has, to change', q('#uiNameText').value === HE.ui_card_name && q('#uiNameCategory').value === 'Media');
  typeName(XSS);
  await click('#uiNameSave', 40);
  await until(() => !panel.ui.busy, 1000);
  check('a name with markup stays text - in the list and on its page', headName() === XSS && q('[data-key="|views.0.cards.0"] .ui-item-label').textContent === XSS
        && !screen().querySelector('img') && window.__xss === undefined && (sent('libi/ui_name')[1] || {}).name_id === 'a1b2c3d4e5f6');
  world.refuseName = true;
  await click('#uiNameIt', 40);
  typeName('Remote');
  await click('#uiNameSave', 40);
  await until(() => !panel.ui.busy, 1000);
  check('not kept by LIBI: said where it was asked - the name as it was', /could not be read/.test((q('#uiNameError') || {}).textContent || '') && headName() === XSS && !!q('#uiNameBox'));
  world.refuseName = false;
  await click('#uiNameCancel', 40);
  check('Cancel: nothing more asked of LIBI', !q('#uiNameBox') && sent('libi/ui_name').length === 3);
  await click('#uiNameIt', 40);
  await click('#uiNameAuto', 40);
  await until(() => !panel.ui.busy, 1000);
  const autoAsk = sent('libi/ui_name').slice(-1)[0] || {};
  check('as LIBI names it again: no name, no category - vertical-stack under Other', autoAsk.name === '' && autoAsk.category === '' && autoAsk.name_id === 'a1b2c3d4e5f6'
        && headName() === 'vertical-stack' && groupOf('|views.0.cards.0') === 'c:Other' && !/named in LIBI/.test(q('.ui-detail-head .ui-item-sub').textContent));
  await click('#uiNameIt', 40);
  await click('[data-key="|views.0.cards.2"]', 60);
  check('another card chosen: the name box is gone', !q('#uiNameBox') && !panel.ui.naming);
  // the card saved by LIBI: its name goes with it - the card as Home Assistant reads it back, after the save
  const NAMED = { name_id: 'a1b2c3d4e5f6', name: HE.ui_card_name, category: 'Media' };
  const editAndApply = async () => {
    await click('[data-key="|views.0.cards.0"]', 60);
    await click('#uiEditNow', 60);
    await click('[data-part="cards.1.cards.0"]', 20);
    await setField('#uiEdit-name', 'On');
    await click('#uiEditDone', 40);
    world.log.length = 0;
    await click('#uiApply');
    await click('#uiYes', 150);
    await until(() => !panel.ui.busy && sent('libi/ui_scan').length > 0, 1500);
  };
  world.report = namesReport(NAMED);
  await rescan();
  await editAndApply();
  const flowName = world.log.map(m => m.type);
  const follow = sent('libi/ui_name')[0] || {};
  check('applied: its name in LIBI goes with the card as Home Assistant reads it back - after the save', flowName.indexOf('libi/ui_name') > flowName.indexOf('lovelace/config/save')
        && flowName.indexOf('lovelace/config/save') > -1 && follow.name_id === NAMED.name_id && follow.name === NAMED.name && follow.category === 'Media'
        && JSON.stringify(follow.card) === JSON.stringify(world.boards[''].views[0].cards[0]) && follow.card.cards[1].cards[0].name === 'On', JSON.stringify(flowName));
  world.boards = BOARDS();
  world.boards[''].views[0].cards[0] = clone(TV);
  world.refuseName = true;
  await rescan();
  await editAndApply();
  check('its name not kept with it: the save done - and that said too', sent('lovelace/config/save').length === 1 && q('#uiResult').classList.contains('ok')
        && /could not be kept with the card/.test((q('#uiResult') || {}).textContent || ''), (q('#uiResult') || {}).textContent);
  world.refuseName = false;
  world.report = null;
  world.boards = BOARDS();
  world.versions = [];

  // ---- closing: Escape, and no key of the ladder works under the screen - an undo there would undo the canvas
  panel.core.pushHistory();
  panel.core.nets[0].name = 'Edited before the screen';
  panel.core.pushHistory();
  const before = JSON.stringify(panel.core.nets);
  panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
  await sleep(40);
  check('a Ctrl+Z typed under the screen undoes nothing on the canvas', JSON.stringify(panel.core.nets) === before && panel.core.nets[0].name === 'Edited before the screen');
  panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await sleep(40);
  check('Escape closes the screen', !screen().classList.contains('open'));

  // ---- a NET's card - [CHANGED v1.0.12] the user (2026-11-30): "the NET's dashboard button goes to the UI design
  // screen; there, copy the YAML or ADD". Straight on LIBI UI, no Design button between. [CHANGED v1.0.13] Only ever
  // added - the user (2026-11-30): "cancel my request to replace an existing card - it is against the rules".
  world.log.length = 0;
  world.boards = BOARDS();
  world.report = { cards: [item('', 'Watering', false, [], NET_CARD, 'Watering', [])], views: [], resources: [], summary: { cards: 1 }, made: [], style: {}, ai: false };
  sr.querySelector('.card-net-btn').click();
  await until(() => panel.ui.isOpen() && sent('libi/ui_scan').length === 1 && !panel.ui.busy, 1500);
  await sleep(20);
  check("the NET's dashboard card opens on LIBI UI - no sidebar, no Design button between", panel.ui.isOpen() && sent('libi/net_card').length === 1
        && !q('#designNetCard') && !/^Dashboard card/.test((q('.sidebar-hdr') || {}).textContent || ''), (q('.sidebar-hdr') || {}).textContent);
  const one = sent('libi/ui_scan')[0];
  check('it is checked as a card of its own, on no dashboard', one.dashboards.length === 1 && one.dashboards[0].mode === 'none' && JSON.stringify(one.dashboards[0].config.views[0].cards[0]) === JSON.stringify(NET_CARD));
  check('as it is: Copy the YAML and Add to a dashboard under it - the YAML LIBI wrote for the NET', (q('#uiYaml') || {}).value === 'type: entities\n'
        && !!q('#uiCopy') && !!q('#uiAddTo') && !q('#uiApply') && follows('.ui-stage', '#uiAddTo'));
  const copied = [];
  const clipWas = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { copied.push(t); } }, configurable: true });
  await click('#uiCopy', 20);
  check('Copy the YAML: the YAML, as it is', copied[0] === 'type: entities\n' && q('#uiCopy').textContent === 'Copied', JSON.stringify(copied));
  if (clipWas) Object.defineProperty(navigator, 'clipboard', clipWas); else delete navigator.clipboard;
  // added as it is, to the Overview's Home
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiTarget') && !panel.ui.busy, 1000);
  const target = q('#uiTarget');
  check('the dashboards LIBI can save are offered', !!target && [...target.options].map(o => o.textContent).join('|') === 'Overview ▸ Home|Garden ▸ Valve', target && [...target.options].map(o => o.textContent).join('|'));
  check('only ever a new card, at the end of the view - no card of the view offered to put it in the place of, none scanned for it',
        !!q('#uiAddGo') && !q('#uiTargetReplace') && !q('#uiTargetCard') && !q('#uiReplaceGo') && !q('input[name="uiTargetMode"]')
        && /^A new card, at the end of the view: the cards already there stay as they are\./.test((q('#uiTargetWhere') || {}).textContent || '')
        && sent('libi/ui_scan').length === 1 && !q('#uiTargetTwice') && q('#uiAddGo').textContent === 'Add it', (q('#uiTargetWhere') || {}).textContent);
  // Cancel: the box goes, nothing read or written
  world.log.length = 0;
  await click('#uiTargetCancel', 20);
  check('Cancel: nothing added, nothing kept', !q('#uiTargetBox') && world.log.length === 0, JSON.stringify(world.log.map(m => m.type)));
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiAddGo') && !panel.ui.busy, 1000);
  // a view put before it in Home Assistant meanwhile: the card is not added to another view
  world.tamper = { '': (b) => { b.views.unshift({ title: 'New view', cards: [] }); return b; } };
  world.log.length = 0;
  await click('#uiAddGo', 40);
  await until(() => !panel.ui.busy, 1000);
  check('the dashboard changed since: nothing added, no version kept - and said', sent('libi/ui_record').length === 0 && sent('lovelace/config/save').length === 0
        && /not where it was/.test((q('#uiResult') || {}).textContent || ''), (q('#uiResult') || {}).textContent);
  world.boards = BOARDS();
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiAddGo') && !panel.ui.busy, 1000);
  world.log.length = 0;
  await click('#uiAddGo', 40);
  await until(() => sent('lovelace/config/save').length === 1 && !panel.ui.busy, 1000);
  const flowAdd = world.log.map(m => m.type);
  const home = () => world.boards[''].views[0].cards;
  check("the NET's card as it is, at the end of the view - the version kept first, read back after", home().length === 5 && JSON.stringify(home()[4]) === JSON.stringify(NET_CARD)
        && (sent('libi/ui_record')[0] || {}).kind === 'add' && flowAdd.indexOf('libi/ui_record') < flowAdd.indexOf('lovelace/config/save')
        && flowAdd.lastIndexOf('lovelace/config') > flowAdd.indexOf('lovelace/config/save') && /Added to Overview ▸ Home/.test((q('#uiResult') || {}).textContent || ''), JSON.stringify(flowAdd));
  // [ADDED v1.0.13] the same card again on that view - the user's Overview got a NET's card twice, 30 s apart: said, and
  // the button says it adds another copy; on a view without it, as before
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiAddGo') && !panel.ui.busy, 1000);
  check('the very same card already on the view: said, and the button adds "another copy"', !!q('#uiTargetTwice') && q('#uiAddGo').textContent === 'Add another copy',
        (q('#uiAddGo') || {}).textContent);
  q('#uiTarget').value = '1';
  q('#uiTarget').dispatchEvent(new Event('change'));
  await sleep(20);
  check('a view without it: nothing said, Add it', !q('#uiTargetTwice') && q('#uiAddGo').textContent === 'Add it');
  world.log.length = 0;
  await click('#uiTargetCancel', 20);
  check('and Cancel adds nothing', world.log.length === 0 && home().length === 5);
  // [CHANGED v1.0.13] the modern card added to a sections view: a section of its own - every card already there as it was
  world.boards = BOARDS();
  await click('#uiModern', 80);
  check('made modern: Add to a dashboard, never Apply over another card', !q('#uiApply') && !!q('#uiAddTo'));
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiTarget') && !panel.ui.busy, 1000);
  q('#uiTarget').value = '1';
  q('#uiTarget').dispatchEvent(new Event('change'));
  await sleep(20);
  check('a sections view: said to be a section of its own', /^A new card, in a section of its own, at the end of the view: the cards already there stay as they are\./.test((q('#uiTargetWhere') || {}).textContent || ''),
        (q('#uiTargetWhere') || {}).textContent);
  world.log.length = 0;
  await click('#uiAddGo', 40);
  await until(() => sent('lovelace/config/save').length === 1 && !panel.ui.busy, 1000);
  const flowNew = world.log.map(m => m.type);
  const valve = world.boards.garden.views[0].sections;
  check('added in a section of its own, the version kept first - every card already there, and the other dashboards, as they were', valve.length === 2
        && JSON.stringify(valve[1]) === JSON.stringify({ type: 'grid', cards: [MODERN] }) && JSON.stringify(valve[0]) === JSON.stringify(BOARDS().garden.views[0].sections[0])
        && JSON.stringify(world.boards['']) === JSON.stringify(BOARDS()['']) && JSON.stringify(world.boards.wall) === JSON.stringify(BOARDS().wall)
        && (sent('libi/ui_record')[0] || {}).kind === 'add' && flowNew.indexOf('libi/ui_record') < flowNew.indexOf('lovelace/config/save')
        && /Added to Garden ▸ Valve/.test((q('#uiResult') || {}).textContent || ''), JSON.stringify(flowNew));
  // [ADDED v1.0.13] only a view that draws a card added to it: not one Home Assistant builds by itself, not a panel view
  // with its one card - and a sections view with no section yet gets its first
  world.boards = BOARDS();
  world.boards.garden.views.push({ title: 'Map', type: 'panel', cards: [{ type: 'map' }] }, { title: 'Auto', strategy: { type: 'original-states' } },
    { title: 'Empty panel', type: 'panel' }, { title: 'New', type: 'sections' });
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiTarget') && !panel.ui.busy, 1000);
  const offered = [...q('#uiTarget').options].map(o => o.textContent);
  check('only the views that draw a card added to them are offered', JSON.stringify(offered) === JSON.stringify(['Overview ▸ Home', 'Garden ▸ Valve', 'Garden ▸ Empty panel', 'Garden ▸ New']),
        JSON.stringify(offered));
  q('#uiTarget').value = '3';
  q('#uiTarget').dispatchEvent(new Event('change'));
  await sleep(20);
  check('a sections view with no section yet: a section of its own', /^A new card, in a section of its own/.test((q('#uiTargetWhere') || {}).textContent || ''));
  world.log.length = 0;
  await click('#uiAddGo', 40);
  await until(() => sent('lovelace/config/save').length === 1 && !panel.ui.busy, 1000);
  check('its first section, holding the card', JSON.stringify(world.boards.garden.views[4]) === JSON.stringify({ title: 'New', type: 'sections', sections: [{ type: 'grid', cards: [MODERN] }] }),
        JSON.stringify(world.boards.garden.views[4]));
  // [ADDED v1.0.13] a card drawn by LIBI's card file: said where it goes, the file and its resource in place before it is
  // added - as Apply does; without them Home Assistant draws an error in its place
  panel.ui.close();
  world.boards = BOARDS();
  world.resources = [];
  world.report = { cards: [item('', 'Watering', false, [], NET_CARD, 'Watering', [])], views: [], resources: [], summary: { cards: 1 }, made: [], style: {}, ai: true };
  sr.querySelector('.card-net-btn').click();
  await until(() => panel.ui.isOpen() && !panel.ui.busy && !!q('#uiAiOpen'), 1500);
  await askAi({ ok: true, card: clone(LIBI_SALON), yaml: 'type: custom:libi-thermostat-card\n', unchanged: false, said: ['One card.'], notes: [] }, 'one card');
  await click('#uiAddTo', 20);
  await until(() => !!q('#uiTarget') && !panel.ui.busy, 1000);
  check("where it goes says it needs LIBI's card file", /It needs LIBI's card file/.test((q('#uiTargetWhere') || {}).textContent || ''), (q('#uiTargetWhere') || {}).textContent);
  world.log.length = 0;
  await click('#uiAddGo', 40);
  await until(() => sent('lovelace/config/save').length === 1 && !panel.ui.busy, 1000);
  const fileFlow = world.log.map(m => m.type).filter(x => ['libi/ui_card_file', 'lovelace/resources/create', 'libi/ui_record', 'lovelace/config/save'].includes(x));
  check("the card file and its resource first, then the card added - its version kept", JSON.stringify(fileFlow) === JSON.stringify(['libi/ui_card_file',
        'lovelace/resources/create', 'libi/ui_record', 'lovelace/config/save']) && JSON.stringify(world.boards[''].views[0].cards[4]) === JSON.stringify(LIBI_SALON),
        JSON.stringify(fileFlow));
  // [ADDED v1.0.13] an answer made for one NET's card that comes back after the screen was opened on another's: never
  // shown as the other's (CLAUDE.md RULE 39)
  world.report = { cards: [item('', 'Watering', false, [], NET_CARD, 'Watering', [])], views: [], resources: [], summary: { cards: 1 }, made: [], style: {}, ai: false };
  let answerNow;
  world.aiHold = new Promise(r => { answerNow = r; });
  panel.ui.close();
  sr.querySelector('.card-net-btn').click();
  await until(() => panel.ui.isOpen() && !panel.ui.busy && !!q('#uiModern'), 1500);
  await click('#uiModern', 20);
  const OTHER_NET = { type: 'entities', title: 'Lights', entities: ['light.hall'] };
  world.report = { cards: [item('', 'Lights', false, [], OTHER_NET, 'Lights', [])], views: [], resources: [], summary: { cards: 1 }, made: [], style: {}, ai: false };
  panel.ui.close();
  await panel.ui.show({ card: OTHER_NET, label: 'Lights', yaml: 'type: entities\n' });
  answerNow();
  await sleep(80);
  world.aiHold = null;
  check("the first NET's new card is not shown as the second's", panel.ui.after === null && !q('.ui-preview.after') && /Lights/.test(q('.ui-title').textContent));
  // [ADDED v1.0.13] a reading of every dashboard that comes back after a NET's card was opened: dropped, never that card's
  let scanNow;
  world.scanHold = new Promise(r => { scanNow = r; });
  world.report = null;
  panel.ui.close();
  panel.ui.show();
  await sleep(60);
  panel.ui.close();
  world.report = { cards: [item('', 'Watering', false, [], NET_CARD, 'Watering', [])], views: [], resources: [], summary: { cards: 1 }, made: [], style: {}, ai: false };
  sr.querySelector('.card-net-btn').click();
  await until(() => panel.ui.isOpen() && !panel.ui.busy && !!panel.ui.single, 1500);
  scanNow();
  await sleep(80);
  world.scanHold = null;
  check("the dashboards' late reading is not shown as the NET's card", panel.ui._items().length === 1 && JSON.stringify(panel.ui._items()[0].card) === JSON.stringify(NET_CARD)
        && JSON.stringify((panel.ui._selected() || {}).card) === JSON.stringify(NET_CARD), JSON.stringify(panel.ui._items().map(i => i.card && i.card.type)));
  world.boards = BOARDS();
  // in Traces the panel is read only - LIBI UI with it: the card is shown to copy, as before
  panel.ui.close();
  world.log.length = 0;
  panel.online.enabled = true;
  sr.querySelector('.card-net-btn').click();
  await until(() => sent('libi/net_card').length === 1 && /Traces is on/.test((q('.net-card-hint') || {}).textContent || ''), 1000);
  check('in Traces: the card in the sidebar to copy - LIBI UI not opened, and why', !panel.ui.isOpen() && !!q('#copyNetCard')
        && (q('.yaml-preview-box') || {}).value === 'type: entities\n' && /turn it off, and the card opens on LIBI UI/.test(q('.net-card-hint').textContent));
  panel.online.enabled = false;
  await click('#closeYamlSidebar', 20);

  // ---- a card pasted in the AI chat: opened on LIBI UI, the words as the AI's request - never drawn as a NET
  panel.ui.close();
  world.log.length = 0;
  world.report = { cards: [item('', 'Dining corner', false, [], AC_CARD, 'Dining corner', [])], views: [], resources: [], summary: { cards: 1 }, made: [], style: {}, ai: true };
  panel.aiChat.draft = 'My AC card:\ntype: thermostat\nentity: climate.pynt_vkl\nModern and green';
  await panel.aiChat.send();
  await until(() => !!q('#uiAiText'));
  check('a card in the chat goes to LIBI UI, not to the NET planner', sent('libi/ui_card_from_text').length === 1 && sent('libi/ai_plan').length === 0 && panel.ui.isOpen());
  check('with the words of the message as the AI\'s request', (q('#uiAiText') || {}).value === 'Modern and green', (q('#uiAiText') || {}).value);

  // ---- the screen
  const root = screen();
  check(`on a ${phone ? 'phone' : tablet ? 'tablet' : 'desktop'} nothing scrolls sideways`, root.scrollWidth <= root.clientWidth + 1, `${root.scrollWidth} > ${root.clientWidth}`);
  if (phone) {
    await click('#uiBack');
    check('on a phone the way back leads to the list', !root.classList.contains('detail-open') && getComputedStyle(q('.ui-list')).display !== 'none');
    const btn = q('#uiClose').getBoundingClientRect();
    check('the close button is a target a finger can hit', btn.width >= 40 && btn.height >= 40, `${btn.width}x${btn.height}`);
  } else {
    check('list and card side by side', getComputedStyle(q('.ui-list')).display !== 'none' && getComputedStyle(q('.ui-detail')).display !== 'none');
  }
  panel.ui.close();
  panel._markSaved && panel._markSaved();
  panel.remove();
}
