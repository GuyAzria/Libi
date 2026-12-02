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
 * LIBI Panel - Styles
 * v3.99.9
 */
// [CHANGED v3.99.8 | 2026-11-30] Purpose: LIBI UI's "Put the card on a dashboard": a new card or in the place of one
//   (.ui-target-modes), and the card it would replace drawn, acting on nothing (.ui-target-card).
// [CHANGED v3.99.9 | 2026-11-30] Purpose: a NET's card is only added to a dashboard, never put in the place of a card
//   (the user, 2026-11-30): .ui-target-modes and .ui-target-card are taken out with the choice they drew.
export const getStyles = () => `
:host { display: block; height: 100vh; overflow-y: hidden; background: var(--primary-background-color, #f5f5f5); color: var(--primary-text-color, #212121); font-family: var(--primary-font-family, sans-serif); box-sizing: border-box; direction: ltr !important; text-align: left; }
/* [ADDED v3.35.0] Colour tokens. The light values are the colours the panel always used; the
   dark set applies when Home Assistant itself is in dark mode (the panel sets [dark] on the host
   from hass.themes.darkMode, which follows the user's HA theme, not the operating system). */
:host { --libi-tint: rgba(0,0,0,.02); --libi-hover: rgba(0,0,0,.05); --libi-toolbar-bg: #fdfdfd; --libi-label-bg: #ffffff; --libi-pin-lbl: #333; --libi-pin-bg: #e3f2fd; --libi-pin-fg: #0277bd; --libi-pin-border: #03a9f4; --libi-pin-hover-bg: #b3e5fc; --libi-pin-hover-border: #0288d1; --libi-trig-bg: #fff8e1; --libi-trig-head: #d97706; --libi-trig-fg: #a16207; --libi-coe-bg: #fdecea; --libi-coe-fg: #c62828; --libi-err-bg: #ffebee; --libi-notice-bg: #fff8e1; --libi-notice-border: #ffcc80; --libi-notice-head: #e65100; --libi-notice-x: #a1887f; --libi-notice-list: #5d4037; --libi-link-bg: #ede7f6; --libi-link-fg: #5e35b1; --libi-link-border: #b39ddb; --libi-ok: #2e7d32; --libi-ok-strong: #1b5e20; --libi-ok-bg: #e8f5e9; --libi-ok-border: #a5d6a7; --libi-type-bool-bg: #e8f5e9; --libi-type-bool-fg: #2e7d32; --libi-type-int-bg: #e3f2fd; --libi-type-int-fg: #1565c0; --libi-type-float-bg: #ede7f6; --libi-type-float-fg: #5e35b1; --libi-type-text-bg: #fff8e1; --libi-type-text-fg: #ef6c00; --libi-type-time-bg: #fce4ec; --libi-type-time-fg: #ad1457; --libi-type-ha-bg: #eceff1; --libi-type-ha-fg: #546e7a; --libi-force: #c2185b; --libi-force-bg: #fce4ec; --libi-active: #0277bd; --libi-active-bg: #e1f5fe; }
:host([dark]) { --libi-tint: rgba(255,255,255,.04); --libi-hover: rgba(255,255,255,.08); --libi-toolbar-bg: rgba(255,255,255,.03); --libi-label-bg: #2b2e33; --libi-pin-lbl: #e0e0e0; --libi-pin-bg: rgba(3,169,244,.16); --libi-pin-fg: #81d4fa; --libi-pin-border: #29b6f6; --libi-pin-hover-bg: rgba(3,169,244,.28); --libi-pin-hover-border: #4fc3f7; --libi-trig-bg: rgba(249,168,37,.14); --libi-trig-head: #ffca28; --libi-trig-fg: #ffd54f; --libi-coe-bg: rgba(244,67,54,.16); --libi-coe-fg: #ef9a9a; --libi-err-bg: rgba(244,67,54,.18); --libi-notice-bg: rgba(255,152,0,.12); --libi-notice-border: rgba(255,183,77,.5); --libi-notice-head: #ffb74d; --libi-notice-x: #bcaaa4; --libi-notice-list: #d7ccc8; --libi-link-bg: rgba(126,87,194,.22); --libi-link-fg: #d1c4e9; --libi-link-border: #9575cd; --libi-ok: #81c784; --libi-ok-strong: #a5d6a7; --libi-ok-bg: rgba(46,125,50,.22); --libi-ok-border: rgba(129,199,132,.5); --libi-type-bool-bg: rgba(46,125,50,.22); --libi-type-bool-fg: #81c784; --libi-type-int-bg: rgba(33,150,243,.2); --libi-type-int-fg: #90caf9; --libi-type-float-bg: rgba(126,87,194,.22); --libi-type-float-fg: #b39ddb; --libi-type-text-bg: rgba(255,152,0,.16); --libi-type-text-fg: #ffb74d; --libi-type-time-bg: rgba(233,30,99,.18); --libi-type-time-fg: #f48fb1; --libi-type-ha-bg: rgba(144,164,174,.2); --libi-type-ha-fg: #b0bec5; --libi-force: #f48fb1; --libi-force-bg: rgba(233,30,99,.2); --libi-active: #4fc3f7; --libi-active-bg: rgba(3,169,244,.2); }
*, *::before, *::after { box-sizing: border-box; }

.panel-layout { display: flex; flex-direction: column; height: 100vh; }
.header { display: flex; justify-content: space-between; align-items: center; padding: 0 16px; min-height: 56px; background: var(--app-header-background-color, var(--primary-background-color, #fff)); border-bottom: 1px solid var(--divider-color, #e0e0e0); z-index: 200; direction: ltr; }
.header-title { font-size: 20px; font-weight: 500; }
/* [ADDED v3.35.0] The brand logo and the name, top left. */
.hdr-logo { height: 38px; width: auto; display: block; flex: 0 0 auto; }
.hdr-wordmark { margin-inline: 8px 12px; font-size: 22px; font-weight: 900; letter-spacing: 1px; line-height: 1; color: var(--app-header-text-color, var(--primary-text-color, #212121)); }
@media (max-width: 768px) { .hdr-logo { height: 32px; } .hdr-wordmark { font-size: 18px; margin-inline: 6px 8px; } }
.header-acts { display: flex; gap: 8px; align-items: center; }

/* [CHANGED v3.17.0] The bar at the bottom takes its share of the height, so the row above it just
   fills whatever is left rather than claiming the whole viewport. */
.main-content { display: flex; flex-direction: row; flex: 1 1 auto; min-height: 0; overflow: hidden; }
.canvas { flex: 1; overflow: auto; padding: 20px; display: flex; flex-direction: column; gap: 20px; -webkit-overflow-scrolling: touch; }
/* [CHANGED v3.12.0] The width is no longer written here. It lives in --libi-sidebar-w, which the
   panel sets from what was saved last, so there is no fixed width other than the first ever run. */
.sidebar { width: var(--libi-sidebar-w, 320px); flex: 0 0 var(--libi-sidebar-w, 320px); min-width: 40px; background: var(--card-background-color, #fff); border-left: 1px solid var(--divider-color, #e0e0e0); display: flex; flex-direction: column; box-shadow: -2px 0 8px rgba(0,0,0,0.05); z-index: 10; position: relative; }
.sidebar.rail { width: 40px !important; flex: 0 0 40px !important; overflow: hidden; }
.sidebar.dragging { transition: none; user-select: none; }

/* [ADDED v3.12.0] The grip that resizes the sidebar. It sits on the edge that faces the ladder and
   widens on hover so it is easy to grab without stealing pixels from the canvas when it is idle. */
.sidebar-grip { position: absolute; left: -3px; top: 0; bottom: 0; width: 7px; cursor: col-resize; z-index: 30; background: transparent; touch-action: none; }
.sidebar-grip:hover, .sidebar-grip.active { background: var(--primary-color, #03a9f4); opacity: .35; }
.sidebar.rail .sidebar-grip { display: none; }

/* [ADDED v3.12.0] The bar across the top of the sidebar: the title and the collapse button. */
.sidebar-top { display: flex; align-items: center; gap: 6px; padding: 6px 8px; border-bottom: 1px solid var(--divider-color, #eee); background: var(--libi-tint); min-height: 36px; box-sizing: border-box; }
.sidebar-top .grow { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 700; color: var(--secondary-text-color, #757575); text-transform: uppercase; letter-spacing: .3px; }
.sidebar-toggle { border: 1px solid var(--divider-color, #ddd); background: var(--card-background-color, #fff); color: var(--secondary-text-color, #757575); border-radius: 6px; width: 24px; height: 24px; line-height: 1; font-size: 13px; cursor: pointer; flex: 0 0 auto; padding: 0; }
.sidebar-toggle:hover { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
.sidebar.rail .sidebar-top { padding: 6px 7px; justify-content: center; }
.sidebar.rail .sidebar-top .grow { display: none; }
.sidebar-content { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; }
.sidebar.rail .sidebar-content { display: none; }
/* The word LIBI running up the closed rail, so the strip is not a blank column. */
.sidebar-rail-tag { writing-mode: vertical-rl; text-orientation: mixed; margin: 10px auto 0 auto; font-size: 10px; font-weight: 800; letter-spacing: 2px; color: var(--secondary-text-color, #9e9e9e); user-select: none; }
.sidebar:not(.rail) .sidebar-rail-tag { display: none; }
/* [ADDED v3.39.0] CHAT AI on the collapsed rail, its letters upright one under the other. */
.sidebar-rail-ai { display: none; }
.sidebar.rail .sidebar-rail-ai { display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; text-orientation: upright; margin: 14px auto 0 auto; width: 30px; min-height: 40px; padding: 10px 0; border: 1px solid var(--divider-color, #ddd); border-radius: 8px; background: var(--card-background-color, #fff); color: var(--primary-color, #03a9f4); font: 800 11px var(--primary-font-family, sans-serif); letter-spacing: 1px; line-height: 1; cursor: pointer; }
.sidebar.rail .sidebar-rail-ai:hover, .sidebar.rail .sidebar-rail-ai:focus-visible { border-color: var(--primary-color, #03a9f4); background: var(--libi-pin-bg); outline: none; }

@media (max-width: 768px) {
    .main-content { flex-direction: column; }
    /* On a phone the sidebar is a sheet at the bottom, so the same saved number is a height and the
       grip drags up and down instead of sideways. */
    .sidebar { width: 100% !important; flex: 0 0 auto !important; border-left: none; border-top: 2px solid var(--primary-color, #03a9f4); height: var(--libi-sidebar-h, 40vh); max-height: 60vh; min-height: 40px; box-shadow: 0 -2px 8px rgba(0,0,0,0.1); }
    .sidebar.rail { width: 100% !important; height: 40px !important; flex: 0 0 40px !important; flex-direction: row; align-items: center; }
    /* [CHANGED v3.39.0] The collapsed sheet is a 40px strip, so its parts sit side by side: stacked, everything
       after the toggle fell below the strip and was clipped. */
    .sidebar.rail .sidebar-top { border-bottom: none; background: none; min-height: 0; }
    .sidebar-grip { left: 0; right: 0; top: -3px; bottom: auto; width: auto; height: 7px; cursor: row-resize; }
    .sidebar-rail-tag { writing-mode: horizontal-tb; margin: 0 0 0 6px; }
    .sidebar.rail .sidebar-rail-ai { writing-mode: horizontal-tb; text-orientation: mixed; width: auto; min-height: 30px; padding: 0 10px; margin: 0 0 0 8px; }
    .header-acts .ha-text-btn { font-size: 11px; padding: 0 6px; }
    .canvas { padding: 10px; }
}

.sidebar-hdr { padding: 16px; border-bottom: 1px solid var(--divider-color, #eee); font-weight: bold; font-size: 16px; background: var(--libi-tint); }
.sidebar-body { padding: 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 16px; }

.fgrp { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.fgrp label { font-size: 12px; color: var(--secondary-text-color,#757575); font-weight: 600; text-transform: uppercase; }
.fgrp input, .fgrp select, .fgrp textarea { padding: 10px 12px; border: 1.5px solid var(--divider-color,#ddd); border-radius: 7px; font-size: 14px; background: var(--secondary-background-color,#fafafa); color: var(--primary-text-color,#212121); outline: none; font-family: inherit; direction: ltr; }
.fgrp input[type="checkbox"] { width: 18px; height: 18px; cursor: pointer; }
.fgrp input:focus, .fgrp select:focus, .fgrp textarea:focus { border-color: var(--primary-color,#03a9f4); }
.checkbox-grp { flex-direction: row; align-items: center; gap: 10px; }

.net { background: var(--card-background-color,#fff); border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,.08); overflow: hidden; border-left: 6px solid var(--rc, var(--divider-color,#ddd)); transition: box-shadow 0.3s; flex: 0 0 auto; }
.net-hdr { display: flex; justify-content: space-between; align-items: center; padding: 13px 16px; background: var(--libi-tint); border-bottom: 1px solid var(--divider-color,#eee); cursor: pointer; user-select: none; }
.net-hdr-l { display: flex; align-items: center; gap: 8px; flex: 1; }
.net-hdr-r { display: flex; align-items: center; gap: 8px; }
.net-name { font-size: 15px; flex: 1; display:flex; align-items:center; gap:8px; flex-wrap: nowrap; overflow: hidden; }
.net-name span { white-space: nowrap; flex-shrink: 0; }
.net-name input { border:none; background:transparent; font-size:15px; font-weight:700; color:inherit; outline:none; width:100%; direction: ltr; min-width: 150px; }
.net-body { display: flex; flex-direction: column; align-items: stretch; overflow: hidden; max-height: 40000px; transition: max-height 0.3s ease; flex: 0 0 auto; }
.net.collapsed .net-body { max-height: 0 !important; border-bottom: none; }

.net-toolbar { display: flex; gap: 12px; padding: 8px 16px; background: var(--libi-toolbar-bg); border-bottom: 1px solid var(--divider-color,#eee); align-items: center; }
.rung-comment-input { width: 100%; margin-left: 16px; border: none; border-bottom: 1px dashed var(--divider-color,#ccc); background: transparent; font-size: 13px; font-style: italic; color: var(--secondary-text-color,#555); padding: 4px 8px; margin-bottom: 8px; outline: none; transition: border-color 0.2s; direction: ltr; }
.rung-comment-input:focus { border-bottom-color: var(--primary-color,#03a9f4); }

.net-menu-wrapper { position: relative; }
.net-kebab { background: none; border: none; cursor: pointer; color: var(--secondary-text-color, #757575); padding: 6px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
.net-kebab:hover { background: var(--libi-hover); color: var(--primary-text-color, #212121); }
.net-kebab svg { width: 24px; height: 24px; }
.net-menu-dropdown { position: absolute; right: 0; top: 100%; background: var(--card-background-color, #fff); box-shadow: 0 4px 12px rgba(0,0,0,0.15); border: 1px solid var(--divider-color, #e0e0e0); border-radius: 6px; min-width: 180px; z-index: 1000; display: none; flex-direction: column; overflow: hidden; }
.net-menu-dropdown.show { display: flex; }
.net-menu-item { padding: 12px 16px; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--primary-text-color, #212121); display: flex; align-items: center; gap: 8px; background: transparent; border: none; border-bottom: 1px solid var(--divider-color, #f0f0f0); text-align: left; width: 100%; transition: background 0.2s; }
.net-menu-item:last-child { border-bottom: none; }
.net-menu-item:hover { background: var(--secondary-background-color, #f5f5f5); }
.net-menu-item.danger { color: var(--error-color, #f44336); }
.net-menu-item.danger:hover { background: rgba(244,67,54,0.08); }

.yaml-preview-box { width: 100%; flex: 1; min-height: 400px; font-family: monospace; font-size: 12px; background: #1e1e1e; color: #d4d4d4; border: none; border-radius: 6px; padding: 12px; outline: none; resize: vertical; box-sizing: border-box; direction: ltr; }

/* RUNG & WIRE BASE CSS */
.rail { width: 5px; flex-shrink: 0; background: var(--divider-color,#ddd); }
.rail-l { background: var(--rc, var(--divider-color,#ddd)); margin: 0 0 0 16px; }
.rail-r { margin: 0 16px 0 6px; }
.rungs { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 0 8px 0 0; min-width: 0; }
.rung { display: flex; flex-direction: column; width: 100%; padding-left: 0; padding-bottom: 40px; flex: 0 0 auto; }
.rung-scroll { cursor: grab; touch-action: pan-x pan-y; }
.rung-scroll.panning { cursor: grabbing; user-select: none; }
.rung-scroll::-webkit-scrollbar { display: none; }
.canvas-empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 0; }
.canvas-empty-text { color: var(--secondary-text-color, #757575); font-size: 14px; }
.add-net-btn { align-self: flex-start; margin: 4px 0 8px 4px; }
.rung-scroll { overflow-x: auto; overflow-y: hidden; width: 100%; scrollbar-width: none; }
.rung-wire { display: block; position: relative; min-width: 100%; padding-top: 0; margin: 0; }
.rung-wire > .libi-el { position: absolute; margin: 0; }
.rung-wire > .wire-ins { position: absolute; margin: 0; }

/* MATHEMATICAL ALIGNMENT FOR Y=38px */
.libi-el { position: relative; z-index: 2; display: inline-flex; flex-direction: column; align-items: center; justify-content: flex-start; cursor: grab; padding: 0; margin: 0 24px; }
.libi-el:active { cursor: grabbing; }
.libi-el.selected .el-ico, .libi-el.selected .plc-block { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }

/* DOT */
.wire-ins { position: relative; z-index: 5; width: 16px; height: 16px; border-radius: 50%; background: var(--primary-color,#03a9f4); border: none; display: inline-flex; align-items: center; justify-content: center; margin: 30px 0 0 0; color: transparent; transition: transform .15s, background .15s, box-shadow .15s; cursor: pointer; touch-action: none; padding: 0; }
.wire-ins::after { content: ''; position: absolute; top: -14px; left: -14px; right: -14px; bottom: -14px; background: transparent; border-radius: 50%; }
.wire-ins:hover, .wire-ins.drag-over { transform: scale(1.6); color: white; background: var(--success-color, #4caf50); z-index: 15; }

/* VALID TARGET HIGHLIGHT (Smart UX Dragging) */
.wire-ins.valid-target { transform: scale(1.5); background: #9c27b0; box-shadow: 0 0 10px rgba(156, 39, 176, 0.7); z-index: 10; animation: pulseTarget 1.2s infinite; }
@keyframes pulseTarget { 0% { box-shadow: 0 0 0 0 rgba(156, 39, 176, 0.9); } 70% { box-shadow: 0 0 0 12px rgba(156, 39, 176, 0); } 100% { box-shadow: 0 0 0 0 rgba(156, 39, 176, 0); } }

/* CONTACT */
.el-ico { width: 56px; height: 36px; display: inline-flex; align-items: center; justify-content: center; background: var(--card-background-color, #fff); border-radius: 5px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); transition: all 0.2s; border: 1px solid transparent; cursor: pointer; z-index: 2; margin-top: 20px; }
.el-ico:hover { background: var(--secondary-background-color, #f5f5f5); transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); }
.el-ico svg { width: 100%; height: 100%; }

.el-lbl { position: absolute; bottom: calc(100% - 16px); left: 50%; transform: translateX(-50%); font-size: 11px; font-weight: 700; color: var(--primary-text-color, #111); background: var(--libi-label-bg); border: 1.5px solid var(--divider-color, #c0c0c0); border-radius: 5px; padding: 3px 6px; min-width: 40px; text-align: center; line-height: 1.2; white-space: normal; word-wrap: break-word; word-break: break-word; box-shadow: 0 2px 5px rgba(0,0,0,0.12); z-index: 4; cursor: pointer; direction: ltr; unicode-bidi: plaintext; }
.el-lbl:hover { background: var(--secondary-background-color, #f0f0f0); border-color: var(--primary-color, #03a9f4); }

/* VERTICAL EXPANDING PLC BLOCKS */
.plc-block { display: flex; flex-direction: column; width: 100%; background: var(--card-background-color, #f8f9fa); border: 1.5px solid var(--primary-text-color, #555); border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); position: relative; align-items: stretch; cursor: default; z-index: 2; transition: all 0.2s; margin: 6px auto 0 auto; min-height: 60px; padding-bottom: 6px; }
.plc-block:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); }
.plc-header { height: 20px; line-height: 14px; font-weight: 900; font-size: 11px; text-align: center; border-bottom: 1px solid var(--divider-color, #ccc); background: var(--libi-hover); padding: 3px; box-sizing: border-box; cursor: pointer; }
.power-row { display: flex; justify-content: space-between; padding: 0 6px; height: 24px; align-items: center; box-sizing: border-box; font-size: 10px; font-weight: bold; }
.plc-row { display: flex; justify-content: space-between; padding: 4px 6px; box-sizing: border-box; }
/* [ADDED v3.71.0] What a block compares with, read only: the days and hours of a schedule. */
.plc-note { padding: 0 6px 2px; font-size: 10px; line-height: 1.3; font-weight: 700; color: var(--libi-pin-lbl); text-align: left; overflow-wrap: anywhere; }
.insp-note { font-size: 12px; line-height: 1.45; color: var(--secondary-text-color, #757575); overflow-wrap: anywhere; }
/* [ADDED v3.96.0] A condition the ladder has no drawing for, kept as it is: its tag on the block, its node in the Inspector. */
.plc-note.opaque-tag { font-style: italic; font-weight: 600; }
/* [ADDED v3.96.0] A MOVE's value: what it sets on a device and the colour it holds on the block; the palette, its
   swatches and the slider in the Inspector. */
.plc-note.move-key { font-weight: 600; text-align: center; }
.pin-swatch { display: inline-block; width: 10px; height: 10px; margin-inline-end: 4px; vertical-align: -1px; border-radius: 3px; border: 1px solid rgba(0,0,0,.3); }
.move-color .color-row, .move-range .range-row { display: flex; align-items: center; gap: 10px; min-width: 0; }
.move-color input[type="color"] { flex: 0 0 auto; width: 52px; height: 40px; padding: 2px; border: 1px solid var(--divider-color, #ddd); border-radius: 8px; background: var(--card-background-color, #fff); cursor: pointer; }
.move-color .color-text { font-family: monospace; font-size: 12px; color: var(--secondary-text-color, #757575); }
.swatches { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.swatch { width: 30px; height: 30px; padding: 0; border-radius: 50%; border: 1px solid rgba(0,0,0,.25); cursor: pointer; }
.swatch.on { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
.move-range input[type="range"] { flex: 1 1 auto; min-width: 0; accent-color: var(--primary-color, #03a9f4); }
.move-range input[type="number"] { flex: 0 0 auto; width: 88px; }
.insp-note.move-why, .insp-note.why { color: var(--error-color, #f44336); font-weight: 600; }
/* [ADDED v3.96.0] RAND and MUX. */
.plc-note.calc-tag { font-size: 10px; text-align: center; color: var(--secondary-text-color, #757575); }
@media (pointer: coarse) { .swatch { width: 40px; height: 40px; } }
.opaque-config { margin: 0; padding: 8px; max-height: 40vh; overflow: auto; font-size: 11px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; border: 1px solid var(--divider-color, #ddd); border-radius: 6px; background: var(--secondary-background-color, #fafafa); color: var(--primary-text-color, #212121); }
/* [ADDED v3.96.0] LOAD's filter by name; a row or a heading it hides. */
.auto-filter { width: 100%; box-sizing: border-box; min-height: 36px; padding: 8px 10px; border: 1.5px solid var(--divider-color, #ddd); border-radius: 7px; font-size: 14px; background: var(--secondary-background-color, #fafafa); color: var(--primary-text-color, #212121); }
.auto-list [hidden] { display: none !important; }
@media (pointer: coarse) { .auto-filter { min-height: 40px; } }
/* [ADDED v3.95.3] The Inspector's editor of a schedule's days and hours (CMP DATETIME). */
.sched-edit .sched-days { display: flex; flex-wrap: wrap; gap: 4px; }
.sched-edit .sched-day { min-width: 36px; min-height: 36px; padding-inline: 6px; border-radius: 18px; border: 1.5px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #fafafa); color: var(--primary-text-color, #212121); font-size: 12px; font-weight: 700; cursor: pointer; }
.sched-edit .sched-day.on { background: var(--primary-color, #03a9f4); border-color: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
.sched-edit .sched-times { display: flex; flex-wrap: wrap; gap: 8px; }
.sched-edit .sched-time { display: flex; flex-direction: column; gap: 4px; flex: 1 1 110px; min-width: 0; text-transform: none; }
.sched-edit .sched-time input { width: 100%; box-sizing: border-box; min-height: 36px; }
.sched-edit .sched-save { align-self: flex-start; min-height: 36px; }
.sched-edit .sched-warn { color: var(--error-color, #db4437); }
@media (pointer: coarse) { .sched-edit .sched-day, .sched-edit .sched-time input, .sched-edit .sched-save { min-height: 40px; } .sched-edit .sched-day { min-width: 40px; } }

.plc-col-l { display: flex; flex-direction: column; align-items: flex-start; max-width: 49%; gap: 3px; }
.plc-col-r { display: flex; flex-direction: column; align-items: flex-end; max-width: 48%; gap: 3px; }
.plc-col-l.empty, .plc-col-r.empty { width: 48%; }
/* [ADDED v3.77.0] IN1 of a CMP TIME / CMP DAY - datetime.time.now, datetime.day.now - on one line: no pin to its right. */
.plc-col-l.clock { max-width: 100%; }
.plc-col-l.clock + .plc-col-r.empty { width: 0; }

.pin-lbl { font-size: 10px; font-weight: 800; color: var(--libi-pin-lbl); line-height: 1; pointer-events: none; }
.pin-val { background: var(--libi-pin-bg); color: var(--libi-pin-fg); border: 1px solid var(--libi-pin-border); border-radius: 4px; padding: 4px; font-size: 10px; font-family: monospace; white-space: normal; word-wrap: break-word; overflow-wrap: anywhere; word-break: normal; max-width: 100%; box-sizing: border-box; cursor: pointer; transition: all 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.05); direction: ltr; unicode-bidi: plaintext; text-align: left; }
.pin-val:hover { background: var(--libi-pin-hover-bg); border-color: var(--libi-pin-hover-border); transform: translateY(-1px); box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
.plc-col-l .pin-val { text-align: left; }
.plc-col-r .pin-val { text-align: right; }

/* ⚡ IS_TRIGGER STYLES */
.libi-el.is-trigger .el-ico { background-color: var(--libi-trig-bg); border-color: #f9a825; box-shadow: 0 1px 4px rgba(249, 168, 37, 0.4); }
.libi-el.is-trigger .plc-block { background-color: var(--libi-trig-bg); border-color: #f9a825; }
.libi-el.is-trigger .plc-header { background-color: rgba(249, 168, 37, 0.18); color: var(--libi-trig-head); border-bottom-color: #f9a825; }
.trigger-bottom-lbl { position: absolute; top: calc(100% + 4px); left: 50%; transform: translateX(-50%); font-size: 10px; font-weight: 800; color: var(--libi-trig-fg); background: var(--libi-trig-bg); padding: 2px 6px; border-radius: 4px; border: 1px solid #f9a825; z-index: 5; pointer-events: none; }

/* [CHANGED v3.25.0] continue_on_error used to be a dashed bypass drawn over the rung. It sat on top
   of the labels of the blocks either side and hid them, so it is a badge under the block instead,
   in the same place and the same shape as the Trigger badge, in red. */
/* [ADDED v3.28.0] The little menu a right click on a block name opens. */
/* [ADDED v3.86.0] The NET whose variables the bar lists, and the project's name while the bar lists every NET. The arrow
   on the right of a NET's header folds it, its title chooses it. */
.net.net-selected { box-shadow: 0 0 0 2px var(--primary-color, #03a9f4), 0 2px 8px rgba(0,0,0,.08); }
.net-name[data-sel] { cursor: pointer; }
.net-fold { min-width: 40px; min-height: 32px; justify-content: center; }
.project-chip { cursor: pointer; }
.project-chip.on { border-color: var(--primary-color, #03a9f4); box-shadow: inset 0 0 0 1px var(--primary-color, #03a9f4); }
@media (pointer: coarse) { .net-fold { min-height: 40px; } }
.ctx-menu { position: fixed; z-index: 900; min-width: 190px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,.2); padding: 5px 0; }
.ctx-item { display: flex; align-items: center; gap: 9px; width: 100%; background: none; border: none; text-align: left; padding: 9px 14px; font-size: 13px; color: var(--primary-text-color, #212121); cursor: pointer; font-family: inherit; }
.ctx-item:hover { background: var(--secondary-background-color, #f2f2f2); }
/* [ADDED v3.32.0] The entity chooser, laid out the way the Add condition dialog of Home Assistant
   lays it out: a search box, two tabs, and a list of groups that open. */
.ep-modal { width: min(940px, 94vw); max-height: 86vh; display: flex; flex-direction: column; }
.ep-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.ep-top input { flex: 1; }
.ep-tabs { display: flex; border-radius: 6px; overflow: hidden; border: 1px solid var(--divider-color, #e0e0e0); flex: 0 0 auto; margin-bottom: 10px; }
.ep-tab { flex: 1; border: none; background: var(--secondary-background-color, #eee); color: var(--secondary-text-color, #757575); padding: 10px 16px; font-size: 14px; font-weight: 600; cursor: pointer; font-family: inherit; }
.ep-tab.on { background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
.ep-body { flex: 1; min-height: 0; overflow: auto; border: 1px solid var(--divider-color, #eee); border-radius: 8px; }
.ep-sec { background: var(--secondary-background-color, #f4f4f4); padding: 7px 16px; font-size: 12px; font-weight: 800; color: var(--secondary-text-color, #757575); position: sticky; top: 0; z-index: 2; }
.ep-group { display: flex; align-items: center; gap: 12px; padding: 10px 16px; cursor: pointer; border-bottom: 1px solid var(--divider-color, #f4f4f4); }
.ep-group:hover { background: var(--secondary-background-color, #f7f7f7); }
.ep-group .chev { width: 12px; color: var(--secondary-text-color, #bdbdbd); font-size: 11px; transition: transform .15s; }
.ep-group.open .chev { transform: rotate(90deg); }
.ep-group .ico { width: 22px; text-align: center; font-size: 15px; color: var(--secondary-text-color, #616161); }
.ep-group .nm { flex: 1; font-size: 14px; }
.ep-group .ct { font-size: 12px; color: var(--secondary-text-color, #9e9e9e); }
.ep-item { display: flex; align-items: center; gap: 12px; padding: 8px 16px 8px 50px; cursor: pointer; border-bottom: 1px solid var(--divider-color, #f7f7f7); }
.ep-item:hover { background: rgba(3,169,244,.10); }
.ep-item.cur { background: rgba(3,169,244,.16); }
.ep-item .txt { flex: 1; min-width: 0; }
.ep-item .nm { font-size: 13.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ep-item .eid { font-family: monospace; font-size: 11px; color: var(--secondary-text-color, #9e9e9e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ep-item .st { font-size: 11px; font-weight: 700; color: var(--secondary-text-color, #757575); }
.ep-empty { padding: 26px 16px; text-align: center; font-size: 13px; color: var(--secondary-text-color, #9e9e9e); }
.ep-cur { font-size: 12px; color: var(--secondary-text-color, #757575); margin: 0 0 8px 0; font-family: monospace; }
.el-lbl { cursor: pointer; }

.ctx-head { padding: 5px 14px 7px 14px; font-size: 11px; color: var(--secondary-text-color, #9e9e9e); border-bottom: 1px solid var(--divider-color, #eee); margin-bottom: 4px; font-family: monospace; word-break: break-all; }
.el-lbl { cursor: context-menu; }

.coe-bottom-lbl { position: absolute; top: calc(100% + 4px); left: 50%; transform: translateX(-50%); font-size: 10px; font-weight: 800; color: var(--libi-coe-fg); background: var(--libi-coe-bg); padding: 2px 6px; border-radius: 4px; border: 1px solid #e57373; z-index: 5; pointer-events: none; white-space: nowrap; }

/* ERROR LINTER STYLES */
.libi-el.has-error .plc-block { border-color: var(--error-color, #f44336) !important; box-shadow: 0 0 8px rgba(244,67,54,0.4) !important; }
.libi-el.has-error .el-ico { border-color: var(--error-color, #f44336) !important; box-shadow: 0 0 8px rgba(244,67,54,0.4) !important; }
.pin-val.has-error, .el-lbl.has-error { border-color: var(--error-color, #f44336) !important; color: var(--error-color, #f44336) !important; background: var(--libi-err-bg) !important; }
.err-tooltip { position: absolute; top: calc(100% + 24px); left: 50%; transform: translateX(-50%); background: var(--error-color, #f44336); color: white; font-size: 10px; padding: 4px 8px; border-radius: 4px; white-space: nowrap; z-index: 20; box-shadow: 0 2px 5px rgba(0,0,0,0.2); pointer-events: none; }
.err-tooltip::after { content: ''; position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); border-width: 4px; border-style: solid; border-color: transparent transparent var(--error-color, #f44336) transparent; }

/* Floating Menus */
.fm-overlay { position: fixed; inset: 0; z-index: 999; }
.palette { position: fixed; z-index: 1000; transform: translate(-50%, -100%); background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e0e0e0); border-radius: 12px; box-shadow: 0 6px 20px rgba(0,0,0,.18); padding: 6px; max-width: min(360px, 92vw); }
.palette::after { content: ''; position: absolute; left: var(--arrow-x, 50%); bottom: -7px; width: 12px; height: 12px; background: inherit; border-right: 1px solid var(--divider-color, #e0e0e0); border-bottom: 1px solid var(--divider-color, #e0e0e0); transform: translateX(-50%) rotate(45deg); }
.palette-row { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: thin; padding-bottom: 2px; }
.palette-row::-webkit-scrollbar { height: 6px; }
.palette-row::-webkit-scrollbar-thumb { background: var(--divider-color, #ddd); border-radius: 3px; }
.palette-sep { height: 1px; background: var(--divider-color, #eee); margin: 6px 2px; }
.pal-btn { flex: 0 0 auto; min-width: 42px; height: 40px; padding: 0 8px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e8e8e8); border-radius: 9px; display: flex; align-items: center; justify-content: center; gap: 4px; cursor: pointer; color: var(--primary-text-color, #212121); font-size: 13px; font-weight: 700; }
.pal-btn:hover { background: var(--secondary-background-color, #f5f5f5); border-color: var(--primary-color, #03a9f4); }
.pal-btn.selected { border-color: var(--primary-color, #03a9f4); background: rgba(3,169,244,.08); }
.pal-btn.danger { color: var(--error-color, #f44336); }
.pal-btn.trigger-on { border-color: #f9a825; background: var(--libi-trig-bg); color: var(--libi-trig-fg); }
.pal-btn small { font-size: 10px; font-weight: 800; letter-spacing: .3px; }
.pal-btn small.glyph-big { font-size: 17px; font-weight: 700; letter-spacing: 0; }
/* [ADDED v3.96.0] The + point's menu: the blocks in groups, each with its name; it scrolls inside on a short screen. */
.palette-body { overflow-y: auto; overscroll-behavior: contain; }
/* [ADDED v3.96.0] Categories, then the blocks of one, each a row with its symbol and its name; Back on top. */
.palette-cats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.pal-btn.pal-cat, .pal-btn.pal-item { justify-content: flex-start; width: 100%; min-height: 44px; height: auto; padding: 6px 8px; gap: 8px; text-align: start; }
.pal-cat-icon { flex: 0 0 34px; display: flex; align-items: center; justify-content: center; color: var(--primary-color, #03a9f4); }
.pal-cat-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pal-cat-count { font-size: 11px; font-weight: 700; color: var(--secondary-text-color, #757575); }
.pal-cat-more { font-size: 18px; line-height: 1; color: var(--secondary-text-color, #757575); }
.palette-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.pal-btn.pal-back { min-width: 84px; min-height: 40px; font-size: 13px; }
.palette-title { font-size: 13px; font-weight: 800; letter-spacing: .3px; text-transform: uppercase; color: var(--secondary-text-color, #757575); }
.palette-items { display: flex; flex-direction: column; gap: 4px; }
.pal-item-text { display: flex; flex-direction: column; min-width: 0; font-weight: 400; line-height: 1.25; }
.pal-item-text b { font-weight: 800; }
.pal-item-more { font-size: 11px; color: var(--secondary-text-color, #757575); white-space: normal; }
.palette { width: min(360px, 92vw); }
/* [ADDED v3.96.0] An IN pin: a value typed, or a variable; the button that chooses one; − takes an input away. */
.in-row { display: flex; align-items: center; gap: 6px; }
.in-row input { flex: 1 1 auto; min-width: 0; }
.in-var { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; padding: 4px 8px; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; background: var(--secondary-background-color, #f5f5f5); }
.in-var b { font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.in-var .in-eid, .in-var .in-now { font-size: 11px; color: var(--secondary-text-color, #757575); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.in-var.in-empty { font-size: 12px; color: var(--secondary-text-color, #757575); font-style: italic; }
.in-pick, .in-clear, .in-del { flex: 0 0 auto; min-height: 36px; padding: 0 10px; }
.in-clear, .in-del { min-width: 36px; padding: 0; }
@media (pointer: coarse) { .in-pick, .in-clear, .in-del { min-height: 40px; } .in-clear, .in-del { min-width: 40px; } }
.in-add { width: 100%; }
.fan-menu-container { position: fixed; z-index: 1000; width: 0; height: 0; pointer-events: none; }
.fan-btn { position: absolute; width: 44px; height: 44px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #eee); border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; cursor: pointer; transform: translate(-50%, -50%); pointer-events: auto; transition: transform 0.15s, background 0.15s; color: var(--primary-text-color, #212121); padding: 0; }
.fan-btn:hover { transform: translate(-50%, -50%) scale(1.15); background: var(--secondary-background-color, #f5f5f5); }
.fan-btn.danger { color: var(--error-color, #f44336); }

/* Parallel branch layout */
.parallel-branch { display: inline-flex; align-items: flex-start; }
.repeat-sequence-wrapper { display:inline-flex; border-bottom: 2px dashed #9c27b0; padding-bottom: 12px; margin: 0 4px; border-radius:4px; background: rgba(156, 39, 176, 0.03); }

/* Absolute layout skins. */
.rung-wire > .libi-parallel { display: block; background: transparent; cursor: pointer; }
.rung-wire > .libi-parallel.selected { outline: 2px dashed var(--primary-color, #03a9f4); outline-offset: 4px; border-radius: 8px; }
.rung-wire > .repeat-sequence-wrapper { position: absolute; display: block; margin: 0; padding: 0; pointer-events: none; }

.net-notice { margin: 4px 16px 0 16px; border: 1px solid var(--libi-notice-border); background: var(--libi-notice-bg); border-radius: 8px; padding: 10px 12px; max-width: 900px; }
.net-notice-head { display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 13px; color: var(--libi-notice-head); }
.net-notice-x { border: none; background: transparent; cursor: pointer; font-size: 13px; color: var(--libi-notice-x); padding: 0 4px; }
.net-notice-x:hover { color: var(--libi-notice-head); }
.net-notice-body { font-size: 12px; color: var(--secondary-text-color, #616161); margin: 4px 0 6px 0; }
.net-notice-list { margin: 0; padding-inline-start: 18px; font-size: 12px; font-family: monospace; color: var(--libi-notice-list); max-height: 160px; overflow: auto; }
.net-notice-more { font-size: 11px; color: var(--libi-notice-x); margin-top: 4px; }

.link-cut { position: absolute; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--libi-link-border); background: var(--libi-link-bg); color: var(--libi-link-fg); font-size: 10px; line-height: 1; cursor: pointer; z-index: 6; opacity: 0; transition: opacity .15s; padding: 0; }
.rung-wire:hover .link-cut { opacity: 1; }
.link-cut:hover { background: #7e57c2; color: #fff; border-color: #7e57c2; }

.wire-ins.join-target { background: #7e57c2; color: #fff; box-shadow: 0 0 0 4px rgba(126, 87, 194, .25); }

.rung-notes { display: flex; flex-direction: column; gap: 2px; padding: 6px 16px 2px 16px; border-bottom: 1px solid var(--divider-color, #f0f0f0); }
.rung-note { display: flex; align-items: center; gap: 8px; }
.rung-note-num { flex: 0 0 auto; width: 20px; height: 20px; border-radius: 50%; border: 1px solid var(--divider-color, #e0e0e0); background: var(--secondary-background-color, #fafafa); color: var(--secondary-text-color, #757575); font-size: 11px; font-weight: 800; cursor: pointer; line-height: 1; }
.rung-note-num:hover { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
.rung-notes .rung-comment-input { flex: 1; margin: 0; border: none; border-bottom: 1px dashed transparent; background: transparent; font-style: italic; font-size: 12px; color: var(--secondary-text-color, #616161); padding: 2px 0; }
.rung-notes .rung-comment-input:hover { border-bottom-color: var(--divider-color, #ddd); }
.rung-notes .rung-comment-input:focus { outline: none; border-bottom-color: var(--primary-color, #03a9f4); color: var(--primary-text-color, #212121); }
.rung.rung-flash { background: rgba(3, 169, 244, .07); border-radius: 8px; transition: background .3s; }

.ha-text-btn.online-on { color: var(--libi-ok); font-weight: 700; }

/* [ADDED v3.13.0] The save button is the one filled control in the header, the way Home Assistant
   marks the primary action of an editor. */
.ha-btn-primary { display: inline-flex; align-items: center; gap: 8px; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); border: none; border-radius: 20px; height: 36px; padding: 0 18px 0 14px; font-size: 14px; font-weight: 500; cursor: pointer; transition: filter .15s, box-shadow .15s; box-shadow: 0 1px 3px rgba(0,0,0,.2); }
.ha-btn-primary:hover { filter: brightness(1.08); box-shadow: 0 2px 6px rgba(0,0,0,.28); }
.ha-btn-primary svg { width: 20px; height: 20px; fill: currentColor; }
.ha-icon-btn svg { fill: currentColor; }

/* [ADDED v3.13.0] The overflow menu of the header, drawn like the one in the automation editor. */
.hdr-menu-wrap { position: relative; }
.hdr-menu { position: absolute; right: 0; top: 46px; min-width: 232px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,.18); padding: 6px 0; z-index: 400; display: none; }
.hdr-menu.show { display: block; }
.hdr-menu-item { display: flex; align-items: center; gap: 10px; width: 100%; background: none; border: none; text-align: left; padding: 10px 16px; font-size: 14px; color: var(--primary-text-color, #212121); cursor: pointer; font-family: inherit; }
.hdr-menu-item:hover { background: var(--secondary-background-color, #f2f2f2); }
.hdr-menu-item.danger { color: var(--error-color, #db4437); }
.hdr-menu-item[disabled] { opacity: .45; cursor: default; }
.hdr-menu-item[disabled]:hover { background: none; }
.hdr-menu-sep { height: 1px; background: var(--divider-color, #e0e0e0); margin: 6px 0; }

/* [ADDED v3.13.0] The Home Assistant toggle, rebuilt so a net can show the very state that the
   automation list shows: on means the triggers are armed, off means they are disabled. */
.ha-switch { position: relative; display: inline-block; width: 36px; height: 20px; flex: 0 0 auto; }
.ha-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
.ha-switch .track { position: absolute; inset: 0; border-radius: 20px; background: var(--switch-unchecked-track-color, #9e9e9e); opacity: .5; transition: background .2s, opacity .2s; }
.ha-switch .knob { position: absolute; top: 1px; left: 1px; width: 18px; height: 18px; border-radius: 50%; background: var(--switch-unchecked-button-color, #fafafa); box-shadow: 0 1px 3px rgba(0,0,0,.4); transition: transform .2s, background .2s; }
.ha-switch input:checked ~ .track { background: var(--switch-checked-track-color, var(--primary-color, #03a9f4)); opacity: .5; }
.ha-switch input:checked ~ .knob { transform: translateX(16px); background: var(--switch-checked-button-color, var(--primary-color, #03a9f4)); }
.ha-switch.disabled { opacity: .38; }
.ha-switch.disabled .knob, .ha-switch.disabled .track { cursor: default; }
.net-state-wrap { display: flex; align-items: center; gap: 6px; margin-right: 4px; }

/* [ADDED v3.14.0] The name of the open project, next to the logo. */
.project-chip { display: inline-flex; align-items: center; gap: 6px; margin-left: 14px; padding: 4px 10px; border-radius: 14px; background: var(--secondary-background-color, #f2f2f2); border: 1px solid var(--divider-color, #e0e0e0); font-size: 13px; font-weight: 600; color: var(--primary-text-color, #212121); max-width: 260px; }
.project-chip .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--primary-color, #03a9f4); flex: 0 0 auto; }
.project-chip .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.project-chip.none { color: var(--secondary-text-color, #757575); font-weight: 500; }
.project-chip.none .dot { background: var(--secondary-text-color, #bdbdbd); }
.project-chip .dirty { color: var(--warning-color, #ffa600); font-weight: 800; }
@media (max-width: 768px) { .project-chip { max-width: 120px; margin-left: 6px; } }

/* [CHANGED v3.17.0] The variables moved out of the right sidebar into a bar of their own that runs
   the whole width of the screen along the bottom. It behaves like the sidebar: a grip to resize, a
   remembered size, and one button that folds it down to a rail. */
.vars-bar { display: flex; flex-direction: column; flex: 0 0 auto; height: var(--libi-vars-h, 280px); min-height: 40px; max-height: 78vh; background: var(--card-background-color, #fff); border-top: 1px solid var(--divider-color, #e0e0e0); box-shadow: 0 -2px 8px rgba(0,0,0,.06); position: relative; z-index: 12; }
.vars-bar.rail { height: 40px !important; }
.vars-bar.dragging { user-select: none; }
.vars-grip { position: absolute; left: 0; right: 0; top: -3px; height: 7px; cursor: row-resize; z-index: 30; touch-action: none; }
.vars-grip:hover, .vars-grip.active { background: var(--primary-color, #03a9f4); opacity: .35; }
.vars-bar.rail .vars-grip { display: none; }

/* The row that stays visible when the bar is folded: the title, the two tabs, the fold button. */
.vars-top { display: flex; align-items: center; gap: 8px; padding: 5px 10px; min-height: 40px; box-sizing: border-box; border-bottom: 1px solid var(--divider-color, #eee); background: var(--libi-tint); flex: 0 0 auto; }
.vars-title { font-size: 12px; font-weight: 800; letter-spacing: .3px; text-transform: uppercase; color: var(--secondary-text-color, #757575); flex: 0 0 auto; }
.vars-tabs { display: flex; gap: 4px; }
.vars-tab { border: 1px solid transparent; background: none; border-radius: 16px; padding: 5px 14px; font-size: 13px; font-weight: 600; color: var(--secondary-text-color, #757575); cursor: pointer; font-family: inherit; }
.vars-tab:hover { background: var(--libi-hover); }
.vars-tab.on { background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
.vars-tab .n { opacity: .75; font-weight: 700; margin-left: 5px; }
.vars-top .spacer { flex: 1; }
.vars-fold { border: 1px solid var(--divider-color, #ddd); background: var(--card-background-color, #fff); color: var(--secondary-text-color, #757575); border-radius: 6px; width: 26px; height: 26px; line-height: 1; font-size: 13px; cursor: pointer; flex: 0 0 auto; padding: 0; }
.vars-fold:hover { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
.vars-body { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: auto; padding: 10px 12px 12px 12px; gap: 8px; }
.vars-bar.rail .vars-body { display: none; }

/* [CHANGED v3.21.0] The Helper tab used to hold /config/helpers in a frame. That meant a second
   whole copy of the Home Assistant frontend inside the bar, with its own sidebar and its own
   WebSocket, which is why there were two sidebars and why everything crawled. The list is drawn
   here instead, from state the panel already holds, and every dialog it opens is Home Assistant's
   own, so nothing is reimplemented and nothing is loaded twice. */
.helper-view { display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 8px; }
.helper-top { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; flex-wrap: wrap; }
.helper-top input[type="text"] { flex: 1; min-width: 160px; }
.helper-count { font-size: 12px; color: var(--secondary-text-color, #9e9e9e); white-space: nowrap; }
.helper-scroll { flex: 1; min-height: 0; overflow: auto; }
.helper-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.helper-table th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .3px; color: var(--secondary-text-color, #9e9e9e); font-weight: 800; padding: 6px 8px; border-bottom: 2px solid var(--divider-color, #e0e0e0); position: sticky; top: 0; background: var(--card-background-color, #fff); z-index: 2; }
.helper-table td { padding: 6px 8px; border-bottom: 1px solid var(--divider-color, #f4f4f4); vertical-align: middle; }
.helper-table tbody tr { cursor: pointer; }
.helper-table tbody tr:hover { background: var(--secondary-background-color, #f5f5f5); }
.helper-table .h-ico { width: 26px; text-align: center; font-size: 15px; color: var(--secondary-text-color, #757575); }
.helper-table .h-name { font-weight: 600; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.helper-table .h-eid { font-family: monospace; font-size: 11px; color: var(--secondary-text-color, #9e9e9e); max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.helper-table .h-area, .helper-table .h-val { color: var(--secondary-text-color, #757575); white-space: nowrap; }
.helper-foot { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; padding-top: 2px; border-top: 1px solid var(--divider-color, #f0f0f0); margin-top: 2px; padding-top: 8px; }
.helper-foot .note { font-size: 11px; color: var(--secondary-text-color, #9e9e9e); }

/* [ADDED v3.22.0] The Create helper dialog, laid out the way Home Assistant lays out its own: a
   search box over a scrolling list of kinds, each row an icon, a name and a chevron. */
.hk-list { max-height: 52vh; overflow: auto; margin: 4px -10px 0 -10px; }
.hk-item { display: flex; align-items: center; gap: 14px; padding: 11px 18px; cursor: pointer; }
.hk-item:hover { background: var(--secondary-background-color, #f2f2f2); }
.hk-item .i { width: 26px; text-align: center; font-size: 17px; color: var(--primary-color, #03a9f4); flex: 0 0 auto; }
.hk-item .n { flex: 1; font-size: 14px; }
.hk-item .c { color: var(--secondary-text-color, #bdbdbd); font-size: 18px; }
.hk-back { background: none; border: none; color: var(--primary-color, #03a9f4); font-size: 13px; cursor: pointer; padding: 0; margin-bottom: 6px; font-family: inherit; }
.hk-note { font-size: 12px; color: var(--secondary-text-color, #9e9e9e); margin: 10px 0 0 0; line-height: 1.5; }
.hk-note a { color: var(--primary-color, #03a9f4); cursor: pointer; text-decoration: underline; }
.hk-item.flow .i { color: var(--secondary-text-color, #9e9e9e); }
.hk-sec { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .3px; color: var(--secondary-text-color, #9e9e9e); padding: 10px 18px 4px 18px; }
.hk-form { max-height: 56vh; overflow: auto; margin-right: -6px; padding-right: 6px; }
.hk-row { display: flex; gap: 8px; }
.hk-row > * { flex: 1; min-width: 0; }

/* [ADDED v3.23.0] The week editor of a Schedule: a row per day, each with a switch and a span. */
.hk-days { display: flex; flex-direction: column; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 6px; overflow: hidden; }
.hk-day { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border-bottom: 1px solid var(--divider-color, #f2f2f2); }
.hk-day:last-child { border-bottom: none; }
.hk-day .d { width: 40px; font-size: 12px; font-weight: 700; color: var(--primary-text-color, #212121); }
.hk-day input[type="time"] { width: 104px; font-family: inherit; }
.hk-day.off input[type="time"] { opacity: .4; pointer-events: none; }
.hk-day .to { font-size: 12px; color: var(--secondary-text-color, #9e9e9e); }
.hk-flow { font-size: 13px; color: var(--primary-text-color, #212121); line-height: 1.6; }


/* The scope and type filters. */
.vars-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 0 0 auto; }
.vars-chip { border: 1px solid var(--divider-color, #ddd); background: var(--card-background-color, #fff); border-radius: 14px; padding: 4px 11px; font-size: 12px; font-weight: 600; color: var(--secondary-text-color, #757575); cursor: pointer; font-family: inherit; }
.vars-chip:hover { border-color: var(--primary-color, #03a9f4); }
.vars-chip.on { background: var(--primary-color, #03a9f4); border-color: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
.vars-sep { width: 1px; align-self: stretch; background: var(--divider-color, #e0e0e0); margin: 0 4px; }
.vars-filters input[type="text"] { flex: 1; min-width: 160px; }

/* The table itself. */
.vars-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.vars-table th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .3px; color: var(--secondary-text-color, #9e9e9e); font-weight: 800; padding: 6px 8px; border-bottom: 2px solid var(--divider-color, #e0e0e0); position: sticky; top: 0; background: var(--card-background-color, #fff); z-index: 2; }
.vars-table td { padding: 5px 8px; border-bottom: 1px solid var(--divider-color, #f4f4f4); vertical-align: middle; }
.vars-table tbody tr { cursor: grab; }
.vars-table tbody tr:hover { background: var(--secondary-background-color, #f5f5f5); }
.vars-table tbody tr.dragging { opacity: .45; }
.vars-table .c-name { font-weight: 600; max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vars-table .c-eid { font-family: monospace; font-size: 11px; color: var(--secondary-text-color, #9e9e9e); max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vars-table .c-val { font-weight: 700; color: var(--primary-text-color, #212121); white-space: nowrap; }
.vars-table .c-act { text-align: right; white-space: nowrap; }
.vars-table select { font-size: 12px; padding: 2px 4px; }
.vars-table .grab { color: var(--disabled-text-color, #bdbdbd); cursor: grab; user-select: none; }
.type-tag { display: inline-block; font-size: 10px; font-weight: 800; letter-spacing: .4px; padding: 2px 7px; border-radius: 10px; }
.type-BOOL { background: var(--libi-type-bool-bg); color: var(--libi-type-bool-fg); }
.type-INT { background: var(--libi-type-int-bg); color: var(--libi-type-int-fg); }
.type-FLOAT { background: var(--libi-type-float-bg); color: var(--libi-type-float-fg); }
.type-TEXT { background: var(--libi-type-text-bg); color: var(--libi-type-text-fg); }
.type-TIME { background: var(--libi-type-time-bg); color: var(--libi-type-time-fg); }
.type-HA { background: var(--libi-type-ha-bg); color: var(--libi-type-ha-fg); }
.vars-del { border: none; background: none; color: var(--error-color, #db4437); cursor: pointer; font-size: 14px; padding: 2px 5px; border-radius: 4px; }
.vars-del:hover { background: var(--libi-coe-bg); }
.vars-del[disabled] { color: var(--disabled-text-color, #cfcfcf); cursor: default; }
.vars-del[disabled]:hover { background: none; }
.vars-empty { font-size: 12px; color: var(--secondary-text-color, #9e9e9e); padding: 14px 4px; }

/* Adding a variable, inline under the table. */
.vars-new { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; border: 1px dashed var(--divider-color, #ddd); border-radius: 6px; padding: 8px; flex: 0 0 auto; }
.vars-new input, .vars-new select { min-width: 0; }
.vars-new .name { flex: 1; min-width: 170px; }
.vars-new .note { font-size: 11px; color: var(--secondary-text-color, #9e9e9e); flex-basis: 100%; }

/* [ADDED v3.88.0] LIBI Global: the recipients of messages, a card each, the phones as chips to tick. */
.glob-view { display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 8px; }
.glob-top { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; flex: 0 0 auto; }
.glob-title { font-weight: 800; font-size: 13px; }
.glob-note { font-size: 12px; color: var(--secondary-text-color, #757575); }
.glob-scroll, .glob-edit { flex: 1; min-height: 0; overflow: auto; }
.glob-edit .glob-card { max-width: 760px; }
.glob-table { table-layout: fixed; }
.glob-table .c-name { max-width: none; }
.glob-table tbody tr { cursor: pointer; }
.glob-table tbody tr:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; }
.glob-table td { vertical-align: top; }
.glob-table .glob-dev div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.glob-table .glob-dev div.gone { color: var(--error-color, #db4437); }
.glob-table .glob-used { text-align: center; font-weight: 700; }
.glob-table .glob-row-del, .glob-table .glob-tag-del { min-width: 36px; min-height: 36px; }
.glob-sub { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin-block: 14px 4px; }
.glob-sub-title { font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--secondary-text-color, #757575); }
.glob-flag { display: inline-block; margin-inline-start: 6px; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 8px; vertical-align: middle; }
.glob-flag.warn { background: var(--libi-notice-bg); color: var(--libi-notice-head); }
.glob-flag.err { background: var(--libi-err-bg); color: var(--error-color, #db4437); }
.type-RCPT { background: var(--libi-link-bg); color: var(--libi-link-fg); }
.glob-view .btn[disabled] { opacity: .45; cursor: default; }
.glob-card { border: 1px solid var(--divider-color, #e0e0e0); border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; background: var(--card-background-color, #fff); min-width: 0; }
.glob-card.dirty { border-color: var(--primary-color, #03a9f4); }
.glob-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.glob-name { flex: 1 1 160px; min-width: 0; font-weight: 700; min-height: 36px; padding-inline: 8px; }
.glob-id { font-family: monospace; font-size: 11px; color: var(--secondary-text-color, #9e9e9e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
.glob-phones { display: flex; flex-wrap: wrap; gap: 6px; }
.glob-phone { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--divider-color, #ddd); border-radius: 16px; padding-block: 4px; padding-inline: 8px 12px; font-size: 12px; cursor: pointer; min-height: 36px; max-width: 100%; min-width: 0; }
.glob-phone .nm { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px; }
.glob-phone .who { color: var(--secondary-text-color, #9e9e9e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 170px; }
.glob-phone.on { border-color: var(--primary-color, #03a9f4); background: var(--libi-pin-bg); }
.glob-phone.off { opacity: .55; cursor: not-allowed; }
.glob-phone.gone, .glob-phone.gone .who { border-color: var(--error-color, #db4437); color: var(--error-color, #db4437); }
.glob-warn { font-size: 12px; color: var(--warning-color, #b26a00); overflow-wrap: anywhere; }
.glob-err { font-size: 12px; color: var(--error-color, #db4437); overflow-wrap: anywhere; }
.glob-uses { font-size: 12px; color: var(--secondary-text-color, #757575); overflow-wrap: anywhere; }
.glob-uses b { color: var(--primary-text-color, #212121); font-weight: 600; }
.glob-foot, .glob-new { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 0 0 auto; }
.glob-foot .btn, .glob-new .btn { min-height: 36px; }
.glob-foot .glob-del { color: var(--error-color, #db4437); }
.glob-said { font-size: 12px; overflow-wrap: anywhere; flex: 1 1 200px; min-width: 0; }
.glob-said.ok { color: var(--libi-ok); }
.glob-said.err { color: var(--error-color, #db4437); }
/* [FIXED v3.89.0] In the table's column the message is a line of its own: flex 1 1 200px, made for the editor's row of
   buttons, made it 200px high there and the table moved down after every save (the user, 2026-11-05). */
.glob-view > .glob-said, .glob-view > .glob-moves { flex: 0 0 auto; }
/* [ADDED v3.89.0] Automations that still send straight to a global variable's phone, and the question to replace it. */
.glob-moves { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; padding: 6px 10px; border-radius: 8px; background: var(--libi-notice-bg); color: var(--primary-text-color, #212121); overflow-wrap: anywhere; }
.glob-moves > span { flex: 1 1 220px; min-width: 0; }
.glob-move-open { min-height: 36px; }
.glob-uses .glob-move-open { margin-inline-start: 6px; }
.gm-modal { width: 560px; max-width: calc(100vw - 32px); box-sizing: border-box; }
.gm-text { margin: 0; font-size: 14px; overflow-wrap: anywhere; }
.gm-list { display: flex; flex-direction: column; gap: 4px; overflow: auto; min-height: 0; max-height: 46vh; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; padding: 6px; }
.gm-item { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-height: 36px; padding-inline: 6px; border-radius: 6px; font-size: 13px; cursor: pointer; min-width: 0; }
.gm-item:hover { background: var(--libi-hover); }
.gm-item input { width: 18px; height: 18px; flex: 0 0 auto; }
.gm-item .nm { font-weight: 600; flex: 1 1 160px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gm-item .what, .gm-item .why { font-size: 11px; color: var(--secondary-text-color, #757575); overflow-wrap: anywhere; min-width: 0; }
.gm-item.off { cursor: default; opacity: .8; }
.gm-item.off:hover { background: none; }
.gm-item.off .why { flex: 1 1 100%; padding-bottom: 4px; }
.gm-sec { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .3px; color: var(--secondary-text-color, #9e9e9e); padding: 8px 6px 2px; }
.gm-said { font-size: 12px; overflow-wrap: anywhere; }
.gm-said.ok { color: var(--libi-ok); }
.gm-said.err { color: var(--error-color, #db4437); }
.gm-modal .modal-actions { flex-wrap: wrap; }
.gm-modal .btn { min-height: 40px; }
.gm-modal .btn[disabled] { opacity: .45; cursor: default; }
@media (pointer: coarse) { .glob-phone, .glob-foot .btn, .glob-new .btn, .glob-name, .glob-table .glob-row-del, .glob-table .glob-tag-del, .glob-move-open, .gm-item { min-height: 40px; } .glob-table td { height: 40px; } .glob-phone input { width: 20px; height: 20px; } }

/* An element that a variable is being dragged over. */
.libi-el.var-drop, .pin-val.var-drop { outline: 2px dashed var(--primary-color, #03a9f4); outline-offset: 2px; background: rgba(3,169,244,.10); }

@media (max-width: 768px) {
    .vars-bar { max-height: 70vh; }
    .vars-title { display: none; }
    .vars-table .c-eid { display: none; }
    .glob-table .glob-used { display: none; }
    .glob-phone .nm, .glob-phone .who { max-width: 40vw; }
}

.libi-el.live-on .el-ico { background: var(--libi-ok-bg); border-color: var(--libi-ok); box-shadow: 0 0 0 2px rgba(46,125,50,.18); }
.libi-el.live-on .plc-block { border-color: var(--libi-ok); box-shadow: 0 0 0 2px rgba(46,125,50,.15); }
.libi-el.live-on .plc-header { background: rgba(46,125,50,.16); color: var(--libi-ok-strong); border-bottom-color: var(--libi-ok); }
.libi-el.live-off .el-ico, .libi-el.live-off .plc-block { opacity: .78; }
.libi-el.live-unknown .el-ico, .libi-el.live-unknown .plc-block { border-style: dashed; opacity: .6; }
.libi-el.live-fresh .el-ico, .libi-el.live-fresh .plc-block { animation: livePulse 1.2s ease-out 2; }
@keyframes livePulse { 0% { box-shadow: 0 0 0 0 rgba(46,125,50,.55); } 100% { box-shadow: 0 0 0 12px rgba(46,125,50,0); } }
.live-val { position: absolute; top: calc(100% + 2px); left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; gap: 2px; align-items: center; white-space: nowrap; pointer-events: none; z-index: 6; }
.live-now { font-size: 11px; font-weight: 800; color: var(--libi-ok-strong); background: var(--libi-ok-bg); border: 1px solid var(--libi-ok-border); border-radius: 4px; padding: 1px 5px; }
.live-now.off { color: var(--secondary-text-color, #9e9e9e); background: var(--secondary-background-color, #f5f5f5); border-color: var(--divider-color, #e0e0e0); }
.live-prev { font-size: 10px; color: var(--secondary-text-color, #9e9e9e); background: var(--secondary-background-color, #f5f5f5); border: 1px solid var(--divider-color, #e0e0e0); border-radius: 4px; padding: 1px 5px; }

.rung.rung-live { background: rgba(46,125,50,.05); border-radius: 8px; }
.net-live-note { font-size: 11px; color: var(--libi-ok); background: var(--libi-ok-bg); border: 1px solid var(--libi-ok-border); border-radius: 10px; padding: 2px 8px; margin-left: 8px; }

/* [ADDED v3.93.0] Online as a PLC's online view and tracer. */
.online-bar { position: sticky; top: -20px; z-index: 8; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 8px 12px; background: var(--card-background-color, #fff); border: 1px solid var(--libi-ok-border); border-radius: 10px; box-shadow: 0 2px 6px rgba(0,0,0,.08); min-width: 0; }
.online-title { font-weight: 900; font-size: 12px; color: var(--libi-ok); letter-spacing: .5px; }
.online-clock { font-family: monospace; font-weight: 800; font-size: 13px; }
.online-seg { display: inline-flex; border: 1px solid var(--divider-color, #ccc); border-radius: 18px; overflow: hidden; }
.online-mode { border: none; background: none; padding-inline: 14px; min-height: 34px; font-weight: 700; cursor: pointer; color: var(--primary-text-color, #212121); }
.online-mode.on { background: var(--libi-ok-bg); color: var(--libi-ok-strong); }
.online-note { font-size: 12px; color: var(--secondary-text-color, #757575); min-width: 0; flex: 1 1 260px; }
#onlineRelease { min-height: 34px; }
.net-monitor { display: flex; flex-direction: column; gap: 4px; padding: 6px 12px; background: var(--libi-tint); border-bottom: 1px solid var(--divider-color, #eee); min-width: 0; }
.mon-line { display: flex; flex-wrap: wrap; gap: 4px 6px; align-items: center; min-width: 0; }
.mon-chip { font-size: 11px; border-radius: 10px; padding: 2px 8px; border: 1px solid var(--divider-color, #ddd); background: var(--card-background-color, #fff); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; box-sizing: border-box; }
.mon-clock { font-family: monospace; font-weight: 800; }
.mon-ok { color: var(--libi-ok); border-color: var(--libi-ok-border); background: var(--libi-ok-bg); }
.mon-err, .mon-var.bad, .mon-run.run-error { color: var(--error-color, #db4437); background: var(--libi-err-bg); border-color: var(--error-color, #db4437); }
.mon-active, .mon-run.run-active { color: var(--libi-active); background: var(--libi-active-bg); border-color: var(--libi-active); }
.mon-run.run-false { color: var(--libi-notice-head); background: var(--libi-notice-bg); border-color: var(--libi-notice-border); }
.mon-muted { color: var(--secondary-text-color, #757575); }
.mon-simstate { font-weight: 700; color: var(--libi-force); background: var(--libi-force-bg); border-color: var(--libi-force); }
.mon-btn { min-height: 34px; font-size: 12px; }
.libi-el.live-offline .el-ico, .libi-el.live-offline .plc-block { border-color: var(--error-color, #db4437) !important; border-style: dashed; }
.libi-el.live-missing .el-ico, .libi-el.live-missing .plc-block { border-color: var(--error-color, #db4437) !important; opacity: .55; }
.libi-el.live-forced .el-ico, .libi-el.live-forced .plc-block { outline: 2px solid var(--libi-force); outline-offset: 2px; }
.live-force { font-size: 10px; font-weight: 900; color: #fff; background: var(--libi-force); border-radius: 4px; padding: 1px 5px; }
.live-state { font-size: 10px; font-weight: 900; color: var(--error-color, #db4437); background: var(--libi-err-bg); border: 1px solid var(--error-color, #db4437); border-radius: 4px; padding: 1px 5px; }
.live-timer { font-size: 11px; font-weight: 800; font-family: monospace; color: var(--libi-active); background: var(--libi-active-bg); border: 1px solid var(--libi-active); border-radius: 4px; padding: 1px 5px; }
.live-sim { font-size: 10px; font-weight: 800; color: var(--libi-force); background: var(--libi-force-bg); border-radius: 4px; padding: 1px 5px; }
.live-val.below-tag { top: calc(100% + 25px); }
.live-run { font-size: 10px; font-weight: 900; border-radius: 4px; padding: 1px 5px; border: 1px solid; }
.live-run.run-fired, .live-run.run-true, .live-run.run-done { color: var(--libi-ok-strong); background: var(--libi-ok-bg); border-color: var(--libi-ok); }
.live-run.run-false { color: var(--libi-notice-head); background: var(--libi-notice-bg); border-color: var(--libi-notice-border); }
.live-run.run-error { color: var(--error-color, #db4437); background: var(--libi-err-bg); border-color: var(--error-color, #db4437); }
.live-run.run-active { color: var(--libi-active); background: var(--libi-active-bg); border-color: var(--libi-active); font-family: monospace; font-size: 11px; }
.live-run.run-skip, .live-run.run-idle { color: var(--secondary-text-color, #757575); background: var(--secondary-background-color, #f5f5f5); border-color: var(--divider-color, #e0e0e0); font-weight: 700; }
.online-menu { width: 320px; max-width: calc(100vw - 24px); box-sizing: border-box; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; }
.onl-what { font-weight: 800; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.onl-line { font-size: 12px; overflow-wrap: anywhere; }
.onl-acts { display: flex; flex-wrap: wrap; gap: 6px; }
.online-menu .onl-btn { min-height: 38px; flex: 1 1 auto; border: 1px solid var(--libi-force); color: var(--libi-force); background: var(--card-background-color, #fff); }
.online-menu .onl-btn.on { background: var(--libi-force); color: #fff; }
.online-menu .onl-btn.onl-real { border-color: var(--error-color, #db4437); color: #fff; background: var(--error-color, #db4437); }
.onl-note { font-size: 11px; color: var(--secondary-text-color, #757575); }
.trace-lock .wire-ins, .trace-lock #addRungBtn, .trace-lock #addNetTop, .trace-lock #addNetBottom { visibility: hidden; pointer-events: none; }
.trace-lock #undoBtn, .trace-lock #redoBtn, .trace-lock #saveBtn, .trace-lock #mUndo, .trace-lock #mRedo, .trace-lock #projNewBtn, .trace-lock #projOpenBtn, .trace-lock #projCloseBtn, .trace-lock #projDeleteBtn, .trace-lock #clearAllBtn, .trace-lock .load-net-btn, .trace-lock .net-level-select, .trace-lock .versions-net-btn, .trace-lock .duplicate-net-btn, .trace-lock .delete-net-btn, .trace-lock .ai-mount, .trace-lock #railAiBtn { opacity: .38; cursor: not-allowed; }
.trace-lock .libi-el { cursor: pointer; }
.trace-toast { position: fixed; top: 72px; left: 50%; transform: translateX(-50%); z-index: 3000; width: max-content; max-width: calc(100vw - 32px); box-sizing: border-box; padding: 10px 16px; border-radius: 10px; background: var(--libi-force); color: #fff; font-size: 13px; font-weight: 700; text-align: center; box-shadow: 0 4px 14px rgba(0,0,0,.25); opacity: 0; pointer-events: none; transition: opacity .2s; }
.trace-toast.show { opacity: 1; }
.trace-locked-note { display: flex; flex-direction: column; gap: 6px; padding: 12px; border: 1px solid var(--libi-force); border-radius: 10px; background: var(--libi-force-bg); color: var(--primary-text-color, #212121); font-size: 13px; line-height: 1.4; }
.trace-locked-note b { color: var(--libi-force); }
.libi-el.run-active .el-ico, .libi-el.run-active .plc-block { box-shadow: 0 0 0 3px var(--libi-active-bg); border-color: var(--libi-active); }
.libi-el.run-error .el-ico, .libi-el.run-error .plc-block { border-color: var(--error-color, #db4437) !important; }
@media (pointer: coarse) { .online-mode, #onlineRelease, .mon-btn, .online-menu .onl-btn { min-height: 40px; } }
@media (max-width: 768px) { .online-bar { position: static; } }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; }
.modal { background: var(--card-background-color, #fff); padding: 24px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); width: 450px; max-width: 90vw; display: flex; flex-direction: column; gap: 16px; max-height: 80vh; direction: ltr; }
.modal-title { font-size: 18px; font-weight: bold; margin: 0; }
.auto-list { flex: 1; overflow-y: auto; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 6px; display: flex; flex-direction: column; background: var(--secondary-background-color, #fafafa); }
.auto-item { padding: 12px; cursor: pointer; border-bottom: 1px solid var(--divider-color, #eee); transition: background 0.2s; display: flex; flex-direction: column; gap: 4px; }
.auto-item:hover { background: rgba(3, 169, 244, 0.1); }
.auto-item-name { font-weight: bold; font-size: 14px; color: var(--primary-text-color, #212121); }
.auto-item-id { font-size: 11px; color: var(--secondary-text-color, #888); font-family: monospace; }
/* [ADDED v3.95.0] LOAD's window: under IN USE the automations a project holds - shown with where they are, not chosen. */
.auto-sec { position: sticky; top: 0; z-index: 1; padding: 10px 12px 6px; font-size: 12px; font-weight: 800; letter-spacing: .08em; color: var(--secondary-text-color, #757575); background: var(--card-background-color, #fff); border-bottom: 1px solid var(--divider-color, #eee); }
.auto-sec-note { padding: 6px 12px; font-size: 12px; line-height: 1.4; color: var(--secondary-text-color, #757575); border-bottom: 1px solid var(--divider-color, #eee); }
.auto-used { padding: 12px; border-bottom: 1px solid var(--divider-color, #eee); display: flex; flex-direction: column; gap: 4px; cursor: default; opacity: .65; }
.auto-used .auto-where { font-family: var(--primary-font-family, sans-serif); font-weight: 700; }
.auto-none { padding: 16px; text-align: center; font-size: 13px; color: var(--secondary-text-color, #757575); }
.auto-warn { margin: 0; font-size: 12px; line-height: 1.4; color: var(--error-color, #c62828); }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
/* [ADDED v3.85.0] A question with answers of its own: Yes and No when leaving with changes not saved, the ways a NET can
   be deleted. The text keeps its lines; the answers wrap on a phone and are large enough for a finger. */
.ask-modal { width: 480px; max-width: calc(100vw - 32px); }
.ask-text { margin: 0 0 8px 0; font-size: 14px; white-space: pre-line; }
.ask-note { margin: 0 0 6px 0; font-size: 13px; color: var(--secondary-text-color, #757575); }
/* [ADDED v3.90.0] What a save would delete: it scrolls on its own, so the answers below it stay in view on a phone; a long
   name ends in an ellipsis (the whole name is its title). */
.ask-modal { overflow-y: auto; }
.ask-list { margin: 0 0 8px 0; padding: 6px 8px; padding-inline-start: 24px; list-style: disc; flex: 0 1 auto; min-height: 48px; max-height: 32vh; overflow-y: auto; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; font-size: 13px; }
.ask-list li { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 2px 0; }
.ask-actions { flex-wrap: wrap; }
.ask-actions .btn { min-height: 40px; }
.ver-original { font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 8px; background: var(--primary-color, #03a9f4); color: #fff; }
.btn { padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600; }
.btn-primary { background: var(--primary-color,#03a9f4); color: #fff; }
.btn-danger { background: var(--error-color,#f44336); color: #fff; }
.btn-ghost { background: transparent; border: 1px solid var(--divider-color, #e0e0e0); color: var(--primary-text-color, #212121); }
.ha-icon-btn { background: none; border: none; cursor: pointer; color: var(--app-header-text-color, var(--primary-text-color, #212121)); opacity: 0.7; width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: background-color .15s, opacity .15s; padding: 0; }
.ha-icon-btn svg { width: 24px; height: 24px; }
.ha-icon-btn:hover { background-color: rgba(127, 127, 127, 0.15); opacity: 1; }
.ha-text-btn { background: none; border: none; cursor: pointer; color: var(--primary-color, #03a9f4); font-weight: 500; font-size: 14px; padding: 0 12px; height: 36px; transition: background 0.2s; border-radius: 4px; }
.ha-text-btn:hover { background: rgba(3, 169, 244, 0.1); }
.ha-text-btn.danger { color: var(--error-color, #f44336); }
.ha-text-btn.danger:hover { background: rgba(244, 67, 54, 0.1); }
/* [ADDED v3.36.0] AI chat, under the Inspector in the same sidebar. Open, it shares the height with
   the Inspector; closed, only its header shows. Every colour comes from the theme or the tokens. */
.ai-mount { flex: 0 0 auto; display: flex; flex-direction: column; min-height: 0; border-top: 2px solid var(--divider-color, #e0e0e0); }
.ai-mount.ai-open { flex: 1 1 auto; border-top: none; }
/* [CHANGED v3.39.0] The open chat takes the whole sidebar, from the top; the inspector comes back when
   the chat is closed. */
.sidebar.ai-full .sidebar-content { display: none; }
.sidebar.rail .ai-mount { display: none; }
.ai-chat { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.ai-head { display: flex; align-items: center; gap: 6px; padding: 6px 8px; background: var(--libi-tint); border-bottom: 1px solid var(--divider-color, #e0e0e0); min-height: 36px; box-sizing: border-box; }
.ai-head .grow { flex: 1; min-width: 0; font-size: 12px; font-weight: 700; color: var(--secondary-text-color, #757575); text-transform: uppercase; letter-spacing: .3px; }
.ai-model { font-size: 11px; color: var(--secondary-text-color, #757575); max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ai-new, .ai-all { font-size: 12px; padding: 4px 8px; min-height: 32px; }
.ai-body { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.ai-log { flex: 1; min-height: 0; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.ai-msg { padding: 8px 10px; border-radius: 10px; font-size: 13px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; max-width: 92%; }
.ai-msg.user { align-self: flex-end; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
.ai-msg.ai { align-self: flex-start; background: var(--secondary-background-color, #f2f2f2); color: var(--primary-text-color, #212121); }
.ai-msg.error { align-self: stretch; max-width: none; background: var(--libi-coe-bg); color: var(--libi-coe-fg); }
.ai-msg.error ul { margin: 6px 0 0; padding-inline-start: 18px; }
.ai-hint, .ai-busy { font-size: 12px; color: var(--secondary-text-color, #757575); line-height: 1.45; }
.ai-busy { font-style: italic; }
/* [ADDED v3.40.0] Sharing the nets on the page, the current device in a change, Replace NET. */
.ai-share { display: flex; align-items: center; gap: 8px; padding: 6px 10px 0; font-size: 12px; color: var(--secondary-text-color, #757575); cursor: pointer; min-height: 32px; }
.ai-share input { width: 18px; height: 18px; margin: 0; flex: 0 0 auto; }
.ai-current { margin-inline-start: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 1px 5px; border-radius: 4px; background: var(--libi-ok-bg); color: var(--libi-ok); }
.ai-replace { width: 100%; min-height: 40px; }
/* [ADDED v3.59.0] The net's name is in these buttons, and a name without spaces must not push them wider. */
.ai-replace, .ai-add { overflow-wrap: anywhere; }
/* [CHANGED v3.82.0] The local variables of the NET in one window, first in the plan: each Use a helper that exists or
   New, made with one button. It took the place of the list of helpers to create (v3.43.0). */
.ai-vars { display: flex; flex-direction: column; gap: 8px; padding: 8px; border: 1px dashed var(--primary-color, #03a9f4); border-radius: 8px; min-width: 0; }
.ai-var { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding-block-end: 8px; border-block-end: 1px solid var(--divider-color, #e0e0e0); }
.ai-var-opt { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px; }
.ai-var-opt input[type="radio"] { flex: 0 0 auto; margin: 0; width: 18px; height: 18px; }
.ai-var-kind { flex: 0 0 auto; min-width: 34px; }
.ai-var-pick, .ai-var-name { flex: 1 1 auto; min-width: 0; max-width: 100%; min-height: 32px; box-sizing: border-box; }
.ai-var-pick { border: 1.5px solid var(--divider-color, #e0e0e0); border-radius: 8px; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font: inherit; font-size: 12px; padding: 4px 6px; }
.ai-var-what { padding-inline-start: 24px; }
.ai-var-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.ai-create-helpers { flex: 1 1 auto; min-height: 40px; }
@media (pointer: coarse) { .ai-var-pick, .ai-var-name { min-height: 40px; } .ai-var-opt input[type="radio"] { width: 22px; height: 22px; } }
.ai-compose { display: flex; gap: 6px; padding: 8px; border-top: 1px solid var(--divider-color, #e0e0e0); align-items: flex-end; }
/* [CHANGED v3.61.0] No max-height: the chat makes the box as tall as its text, up to half the chat (_fitInput). */
.ai-input { flex: 1; resize: none; min-height: 40px; padding: 8px 10px; border: 1.5px solid var(--divider-color, #e0e0e0); border-radius: 8px; font: inherit; font-size: 13px; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-sizing: border-box; }
.ai-input:focus, .ai-filter:focus { outline: none; border-color: var(--primary-color, #03a9f4); }
.ai-send, .ai-build, .ai-add { min-height: 40px; }
.ai-build, .ai-add { width: 100%; }
.ai-chat .btn:disabled { opacity: .55; cursor: default; }
.ai-plan { border: 1px solid var(--divider-color, #e0e0e0); border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 12px; background: var(--libi-tint); }
.ai-plan-title { font-weight: 700; font-size: 13px; }
.ai-level { font-size: 10px; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: var(--libi-pin-bg); color: var(--libi-pin-fg); }
.ai-role { display: flex; flex-direction: column; gap: 4px; }
.ai-role-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: 13px; }
.ai-count { font-size: 11px; color: var(--secondary-text-color, #757575); flex: 0 0 auto; }
.ai-list { max-height: 180px; overflow-y: auto; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; background: var(--card-background-color, #fff); }
.ai-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; min-height: 40px; box-sizing: border-box; cursor: pointer; border-bottom: 1px solid var(--divider-color, #e0e0e0); }
.ai-item:last-child { border-bottom: none; }
/* [CHANGED v3.49.0] Only the checkbox is 18px; the helper name field fills the row. */
.ai-item input[type="checkbox"] { width: 18px; height: 18px; flex: 0 0 auto; margin: 0; }
.ai-on-canvas { background: var(--libi-pin-bg); color: var(--libi-pin-fg); text-transform: none; }
.ai-item-text { display: flex; flex-direction: column; min-width: 0; }
.ai-item-name { font-size: 13px; color: var(--primary-text-color, #212121); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ai-item-id { font-size: 11px; font-family: monospace; color: var(--secondary-text-color, #757575); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ai-filter { width: 100%; padding: 6px 8px; min-height: 34px; border: 1.5px solid var(--divider-color, #e0e0e0); border-radius: 7px; font-size: 13px; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-sizing: border-box; }
.ai-role-acts { display: flex; gap: 4px; }
.ai-note { font-size: 12px; color: var(--secondary-text-color, #757575); line-height: 1.4; }
.ai-note.warn { color: var(--libi-notice-head); }
.ai-note.danger { color: var(--libi-coe-fg); background: var(--libi-coe-bg); padding: 6px 8px; border-radius: 6px; font-weight: 600; }
/* [ADDED v3.67.0] What saving a NET from the chat did, one line each. */
.ai-save { display: flex; flex-direction: column; gap: 2px; }
.ai-note.ok { color: var(--libi-ok); }
.ai-question { display: flex; flex-direction: column; gap: 6px; }
/* [ADDED v3.80.0] LIBI's own questions, set apart from the AI's; Build waits for their answers, so a finger reaches every
   choice (RULE 36). */
.ai-libi-asks { display: flex; flex-direction: column; gap: 10px; padding: 8px; border: 1px dashed var(--primary-color, #03a9f4); border-radius: 8px; min-width: 0; overflow-wrap: anywhere; }
.ai-q-note { font-size: 12px; }
@media (pointer: coarse) { .ai-chip { min-height: 40px; } }
.ai-q-text { font-size: 13px; font-weight: 600; }
.ai-choices { display: flex; flex-wrap: wrap; gap: 6px; }
.ai-chip { border: 1px solid var(--divider-color, #e0e0e0); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); border-radius: 16px; padding: 6px 12px; font-size: 12px; cursor: pointer; min-height: 32px; }
.ai-chip.on { border-color: var(--primary-color, #03a9f4); background: var(--libi-pin-bg); color: var(--libi-pin-fg); }
.ai-result { display: flex; flex-direction: column; gap: 8px; }
.ai-yaml summary { cursor: pointer; font-size: 12px; color: var(--secondary-text-color, #757575); }
.ai-yaml pre, .ai-card pre { margin: 6px 0 0; padding: 8px; background: #1e1e1e; color: #d4d4d4; border-radius: 6px; font-size: 11px; overflow: auto; max-height: 220px; white-space: pre; direction: ltr; text-align: start; }
.ai-card { border: 1px dashed var(--divider-color, #e0e0e0); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 4px; }
.ai-card-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
/* [ADDED v3.73.0] The request line by line: before the build, and after it with a mark for each line. */
.ai-reqs ul { margin: 4px 0 0; padding-inline-start: 18px; font-size: 12px; }
.ai-checklist { border: 1px solid var(--libi-ok-border); background: var(--libi-ok-bg); border-radius: 8px; padding: 6px 8px; display: flex; flex-direction: column; gap: 4px; }
.ai-checklist.missing { border-color: var(--libi-coe-fg); background: var(--libi-coe-bg); }
.ai-checklist-head { font-size: 12px; font-weight: 600; }
.ai-check-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.ai-check { display: flex; gap: 6px; align-items: flex-start; font-size: 12px; text-align: start; }
.ai-check-mark { flex: 0 0 14px; text-align: center; font-weight: 700; }
.ai-check.ok .ai-check-mark { color: var(--libi-ok); }
.ai-check.missing .ai-check-mark, .ai-check.missing .ai-check-where { color: var(--libi-coe-fg); }
.ai-check.unchecked .ai-check-mark { color: var(--secondary-text-color, #757575); }
.ai-check-text { display: flex; flex-direction: column; min-width: 0; overflow-wrap: anywhere; }
.ai-check-where, .ai-check-how { font-size: 11px; color: var(--secondary-text-color, #757575); }
.ai-setup { padding: 12px; }
.ai-setup p { margin: 0 0 8px; font-size: 13px; }
.ai-path { font-family: monospace; font-size: 12px; }
.ai-copy-buffer { position: absolute; inset-inline-start: -9999px; }
@media (max-width: 768px) { .ai-list { max-height: 150px; } .ai-mount.ai-open { flex: 1 1 auto; } }
/* [ADDED v3.45.0] Phone. Nothing may be wider than the screen: the page never scrolls sideways. The header
   holds, left to right, the hamburger that opens Home Assistant's sidebar, the logo, the project, Save and
   the menu (on the right, as on a desktop); Undo, Redo, Collapse and Traces are in the menu. Rows that do
   not fit wrap instead of pushing the page wider. */
.hdr-menu-item.phone-only, .hdr-menu-sep.phone-only { display: none; }
.hdr-ha-menu { display: none; flex: 0 0 auto; }
:host([narrow]) .hdr-ha-menu { display: flex; }
@media (max-width: 768px) {
    .header { padding: 0 6px; gap: 4px; }
    .header-acts { display: contents; }
    .header .hide-phone { display: none !important; }
    .hdr-ha-menu { display: flex; order: -1; width: 40px; height: 40px; }
    .header-title { order: 0; flex: 1 1 auto; min-width: 0; overflow: hidden; }
    .header #saveBtn { order: 1; flex: 0 0 auto; width: 40px; height: 40px; padding: 0; justify-content: center; border-radius: 50%; }
    .hdr-menu-wrap { order: 2; flex: 0 0 auto; }
    .header .hdr-menu-wrap .ha-icon-btn { width: 40px; height: 40px; }
    .save-lbl { display: none; }
    .hdr-menu { right: 0; left: auto; max-width: calc(100vw - 12px); }
    .hdr-menu-item.phone-only { display: flex; }
    .hdr-menu-sep.phone-only { display: block; }
    .hdr-menu-item.online-on { color: var(--libi-ok); }
    .project-chip { margin-left: 6px; min-width: 0; max-width: 100%; overflow: hidden; }
    .main-content, .canvas, .net, .net-body { min-width: 0; }
    .net-hdr { padding: 10px 10px; }
    .net-hdr-l { min-width: 0; }
    .net-name { flex-wrap: wrap; min-width: 0; row-gap: 4px; }
    .net-name input { min-width: 0; flex: 1 1 110px; }
    .net-toolbar { flex-wrap: wrap; gap: 6px; padding: 6px 10px; }
    .net-toolbar .net-level-select { margin-left: 0 !important; }
    .vars-top { gap: 4px; padding: 5px 6px; min-width: 0; }
    .vars-title { display: none; }
    .vars-tabs { min-width: 0; overflow-x: auto; flex: 1 1 auto; }
    .vars-tab { padding: 5px 10px; white-space: nowrap; flex: 0 0 auto; }
}
@media (max-width: 420px) { .hdr-wordmark { display: none; } }
/* [ADDED v3.47.0] Net versions. The badge sits in the net header next to the name; amber when an earlier
   version was chosen, so the newest saved version is visibly not the one running. */
.ver-badge { font-size: 11px; font-weight: 800; padding: 2px 8px; margin-inline-start: 8px; border-radius: 10px; cursor: pointer; border: 1px solid var(--libi-ok-border); background: var(--libi-ok-bg); color: var(--libi-ok); min-height: 22px; white-space: nowrap; }
.ver-badge.older { border-color: var(--libi-notice-border); background: var(--libi-notice-bg); color: var(--libi-notice-head); }
.ver-badge:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); }
.ver-modal { width: 640px; max-width: calc(100vw - 32px); box-sizing: border-box; }
.ver-list { max-height: 55vh; }
.ver-item { padding: 10px 12px; border-bottom: 1px solid var(--divider-color, #eee); display: flex; flex-direction: column; gap: 4px; }
.ver-item.running { background: var(--libi-ok-bg); }
.ver-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ver-num { font-weight: 900; font-size: 14px; color: var(--primary-text-color, #212121); }
.ver-when { font-size: 12px; color: var(--secondary-text-color, #757575); }
.ver-run { font-size: 11px; font-weight: 800; color: var(--libi-ok); }
.ver-why { font-size: 12px; color: var(--secondary-text-color, #757575); overflow-wrap: anywhere; }
.ver-use { min-height: 36px; }
.ver-yaml summary { cursor: pointer; font-size: 12px; font-weight: 700; color: var(--primary-color, #03a9f4); padding: 4px 0; }
.ver-yaml pre { margin: 4px 0 0; padding: 8px; max-height: 240px; overflow: auto; font-size: 11px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e0e0e0); border-radius: 4px; white-space: pre; text-align: left; }
.ver-error { font-size: 13px; color: var(--error-color, #f44336); margin: 0; }
@media (max-width: 768px) {
    .ver-modal { padding: 16px; max-height: 90vh; }
    .ver-use { width: 100%; }
}
/* [ADDED v3.97.0] LIBI UI: the dashboards, over the whole panel as LIBI's dialogs are; the cards drawn by Home Assistant
   itself. One breakpoint, the panel's (768px): a phone shows the list or one card, with the way back to the list. */
.ui-screen { display: none; }
.ui-screen.open { display: flex; flex-direction: column; position: fixed; inset: 0; z-index: 1500; background: var(--primary-background-color, #fafafa); color: var(--primary-text-color, #212121); text-align: start; }
.ui-top { display: flex; align-items: center; gap: 8px; padding-block: 8px; padding-inline: 16px; border-bottom: 1px solid var(--divider-color, #e0e0e0); background: var(--app-header-background-color, var(--card-background-color, #fff)); }
.ui-title { flex: 1 1 auto; min-width: 0; font-size: 18px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-top-acts { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.ui-close { font-size: 20px; width: 40px; padding: 0; }
.ui-status { display: flex; flex-wrap: wrap; gap: 4px 12px; padding-block: 6px; padding-inline: 16px; font-size: 13px; min-height: 20px; }
.ui-busy, .ui-summary { color: var(--secondary-text-color, #757575); }
.ui-error { color: var(--error-color, #f44336); overflow-wrap: anywhere; }
.ui-ok { color: var(--success-color, #43a047); overflow-wrap: anywhere; }
.ui-body { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(260px, 38%) minmax(0, 1fr); }
.ui-list { overflow: auto; border-inline-end: 1px solid var(--divider-color, #e0e0e0); padding: 8px; }
.ui-detail { overflow: auto; padding-block: 12px; padding-inline: 16px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ui-filters { display: flex; gap: 6px; flex-wrap: wrap; margin-block-end: 8px; }
.ui-chip { min-height: 40px; padding-inline: 14px; border-radius: 20px; border: 1px solid var(--divider-color, #e0e0e0); background: transparent; color: inherit; cursor: pointer; font: inherit; }
.ui-chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
.ui-all { width: 100%; margin-block-end: 8px; }
.ui-groupby { align-items: center; }
/* [ADDED v3.97.2] What Apply or Back to the original did, beside them; the original of a dashboard, kept for good. */
.ui-result { padding: 10px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; border-inline-start: 4px solid var(--res); background: var(--card-background-color, #fff); overflow-wrap: anywhere; }
.ui-result.ok { --res: var(--success-color, #43a047); }
.ui-result.bad { --res: var(--error-color, #f44336); color: var(--error-color, #f44336); }
.ui-original { padding-block: 6px; border-block-end: 1px solid var(--divider-color, #e0e0e0); font-weight: 600; }
/* [ADDED v3.97.1] A group of the list - a category, a room, a dashboard: folds, with its count and its worst. */
.ui-cat { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; padding-block: 8px; padding-inline: 8px; margin-block-start: 4px; border: none; border-radius: 8px; background: rgba(127, 127, 127, .08); color: inherit; font: inherit; font-weight: 700; cursor: pointer; text-align: start; }
.ui-cat-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-cat-count { flex: 0 0 auto; min-width: 24px; padding-inline: 8px; border-radius: 12px; background: var(--primary-color, #03a9f4); color: #fff; font-size: 12px; text-align: center; }
.ui-cat-fold { flex: 0 0 auto; width: 16px; color: var(--secondary-text-color, #757575); }
.ui-item-label bdi, .ui-item-type bdi { unicode-bidi: isolate; }
.ui-group { font-size: 12px; font-weight: 700; color: var(--secondary-text-color, #757575); padding-block: 10px 4px; padding-inline: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-item, .ui-res { display: flex; align-items: flex-start; gap: 8px; width: 100%; text-align: start; padding: 10px 8px; min-height: 44px; border: none; border-radius: 8px; background: transparent; color: inherit; cursor: pointer; font: inherit; }
.ui-res { cursor: default; flex-wrap: wrap; }
.ui-item.sel { background: rgba(127, 127, 127, .14); }
@media (hover: hover) { .ui-item:hover { background: rgba(127, 127, 127, .10); } }
.ui-dot { flex: 0 0 10px; width: 10px; height: 10px; border-radius: 50%; margin-block-start: 5px; background: var(--success-color, #43a047); }
.ui-item-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.ui-item-label { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-item-sub { font-size: 12px; color: var(--secondary-text-color, #757575); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
.ui-item-type { flex: 0 0 auto; max-width: 30%; font-size: 11px; color: var(--secondary-text-color, #757575); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lvl-error { --lvl: var(--error-color, #f44336); }
.lvl-warning { --lvl: var(--warning-color, #ff9800); }
.lvl-info { --lvl: var(--info-color, #039be5); }
.lvl-idea { --lvl: var(--success-color, #43a047); }
.ui-dot.lvl-error, .ui-dot.lvl-warning, .ui-dot.lvl-info, .ui-dot.lvl-idea { background: var(--lvl); }
.ui-detail-head { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ui-detail-head b { font-size: 17px; overflow-wrap: anywhere; }
/* [ADDED v3.99.7] The card's name and, beside it, the pencil that names it in LIBI's list. */
.ui-detail-name { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ui-detail-name b { min-width: 0; }
.ui-findings { display: flex; flex-direction: column; gap: 8px; }
.ui-finding { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px; border-radius: 8px; border-inline-start: 4px solid var(--lvl); background: var(--card-background-color, #fff); }
.ui-badge { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 10px; background: var(--lvl); color: #fff; }
.ui-finding-text { flex: 1 1 240px; min-width: 0; font-size: 13px; overflow-wrap: anywhere; }
.ui-finding-acts, .ui-acts, .ui-box-acts { display: flex; gap: 8px; flex-wrap: wrap; }
.ui-screen .btn { min-height: 40px; background: var(--primary-color, #03a9f4); color: #fff; }
.ui-screen .btn.btn-ghost { background: transparent; color: var(--primary-text-color, #212121); border: 1px solid var(--divider-color, #e0e0e0); }
.ui-screen .btn.danger { background: var(--error-color, #f44336); color: #fff; }
.ui-screen .btn:disabled { opacity: .55; cursor: default; }
.ui-box { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 8px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e0e0e0); min-width: 0; }
.ui-box-title { font-weight: 700; overflow-wrap: anywhere; }
.ui-box input[type=text], .ui-box select, .ui-box textarea { min-height: 40px; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--divider-color, #e0e0e0); background: var(--primary-background-color, #fafafa); color: inherit; font: inherit; max-width: 100%; min-width: 0; }
.ui-ai-text { width: 100%; resize: vertical; }
/* [ADDED v3.99.0] The design conversation: LIBI's AI chat bubbles, the newest at the bottom. */
.ui-chat { display: flex; flex-direction: column; gap: 6px; max-height: 320px; overflow-y: auto; padding: 4px; border-radius: 6px; background: var(--primary-background-color, #fafafa); }
.ui-fix-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.ui-fix-row > * { flex: 1 1 140px; }
.ui-fix-result { font-size: 20px; font-weight: 700; overflow-wrap: anywhere; }
.ui-note { font-size: 12px; color: var(--secondary-text-color, #757575); overflow-wrap: anywhere; }
.ui-version { display: flex; gap: 8px; align-items: center; justify-content: space-between; flex-wrap: wrap; font-size: 13px; }
.ui-colors { display: flex; flex-wrap: wrap; gap: 6px; }
.ui-swatch { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--divider-color, #e0e0e0); background: var(--sw); cursor: pointer; padding: 0; }
.ui-swatch.on { border: 3px solid var(--primary-text-color, #212121); }
.ui-tick { display: flex; gap: 8px; align-items: center; min-height: 40px; }
/* [CHANGED v3.99.6] The card now and the new card side by side at the top (.ui-stage), each as wide as its dashboard
   draws it in this window - the width set on it (libi-ui.js dashWidth) - never wider than the page; where two do not
   fit (a phone, a tablet beside the list), the new card comes under the card now. */
.ui-stage { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 12px; min-width: 0; }
.ui-preview { flex: 0 1 auto; min-width: 0; max-width: 100%; }
.ui-preview-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 40px; font-size: 12px; font-weight: 700; color: var(--secondary-text-color, #757575); margin-block-end: 4px; }
.ui-preview-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-screen .btn.ui-pencil { flex: 0 0 auto; min-width: 40px; padding-inline: 10px; font-size: 18px; line-height: 1; }
/* [ADDED v3.99.6] Edit mode: the card - acting on no device meanwhile - and its editor beside it, under it where the two
   do not fit (a phone, a tablet beside the list). The editor's parts: a row for each, a grid's cards in its rows, laid
   the way Home Assistant reads (dir on .ui-mini-grid); every target 40px high. */
.ui-stage.editing .ui-card-slot { pointer-events: none; }
.ui-editor { flex: 1 1 300px; min-width: 0; max-width: 560px; display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 8px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, #e0e0e0); }
.ui-editor-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.ui-outline { display: flex; flex-direction: column; gap: 4px; max-height: 360px; overflow-y: auto; }
.ui-part { display: flex; align-items: center; gap: 6px; min-height: 40px; padding-block: 4px; padding-inline: calc(8px + var(--depth, 0) * 14px) 8px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer; min-width: 0; }
.ui-part-kind { flex: 0 0 auto; font-size: 11px; font-weight: 700; color: var(--secondary-text-color, #757575); }
.ui-part-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-mini-grid { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 4px; margin-inline-start: calc(8px + var(--depth, 0) * 14px); }
.ui-cell { min-height: 44px; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 4px; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 6px; background: var(--primary-background-color, #fafafa); color: inherit; font: inherit; font-size: 11px; cursor: pointer; }
.ui-cell bdi { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-cell ha-icon { --mdc-icon-size: 18px; }
.ui-part.sel, .ui-cell.sel { border-color: var(--primary-color, #03a9f4); background: rgba(3, 169, 244, .12); }
@media (hover: hover) { .ui-part:hover, .ui-cell:hover { background: rgba(127, 127, 127, .10); } }
.ui-props { display: flex; flex-direction: column; gap: 10px; padding-block-start: 10px; border-block-start: 1px solid var(--divider-color, #e0e0e0); }
.ui-props-title { font-weight: 700; overflow-wrap: anywhere; }
.ui-prop { display: flex; flex-direction: column; gap: 4px; font-size: 12px; min-width: 0; }
.ui-prop > span:first-child, .ui-ticks { color: var(--secondary-text-color, #757575); }
.ui-ticks { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; }
.ui-editor input[type=text], .ui-editor input[type=search], .ui-editor select { min-height: 40px; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--divider-color, #e0e0e0); background: var(--primary-background-color, #fafafa); color: inherit; font: inherit; max-width: 100%; min-width: 0; }
.ui-moves { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.ui-moves .btn { min-width: 40px; }
.ui-count { min-width: 24px; text-align: center; font-weight: 700; }
.ui-swatch.none { background: transparent; color: var(--secondary-text-color, #757575); font-size: 16px; line-height: 1; }
/* [ADDED v3.99.7] Any colour: none, the browser's own picker and a #rrggbb in a row; a palette of ten hues from light to
   deep and ten greys - its cells as wide as the editor gives them, square; Home Assistant's own colours folded under
   them. A table of icons, each a 44px target, scrolled in its own box. */
.ui-color-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.ui-color-any { flex: 0 0 auto; width: 56px; height: 40px; padding: 2px; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 6px; background: transparent; cursor: pointer; }
.ui-palette { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; max-width: 440px; }
.ui-pal { aspect-ratio: 1; min-width: 0; min-height: 24px; padding: 0; border: 1px solid rgba(127, 127, 127, .35); border-radius: 4px; background: var(--sw); cursor: pointer; }
.ui-pal.on { outline: 3px solid var(--primary-text-color, #212121); outline-offset: 1px; }
.ui-theme-colors > summary { padding-block: 10px; cursor: pointer; color: var(--secondary-text-color, #757575); }
.ui-icon-now { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; flex: 0 0 auto; }
.ui-editor .ui-color-row input.ui-edit-text { flex: 1 1 8em; }
.ui-editor .ui-color-row input.ui-hex { flex: 0 1 9em; width: 9em; }
.ui-icon-picker { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ui-icon-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 4px; max-height: 264px; overflow-y: auto; padding: 2px; }
.ui-icon-cell { min-height: 44px; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 4px; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 6px; background: var(--primary-background-color, #fafafa); color: inherit; font: inherit; cursor: pointer; }
.ui-icon-cell.on { border-color: var(--primary-color, #03a9f4); background: rgba(3, 169, 244, .12); }
.ui-icon-name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9px; }
@media (hover: hover) { .ui-icon-cell:hover, .ui-pal:hover { filter: brightness(.95); } }
.ui-card-slot { min-height: 60px; }
.ui-after-yaml { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ui-yaml { width: 100%; font-family: monospace; font-size: 12px; min-height: 160px; border-radius: 6px; border: 1px solid var(--divider-color, #e0e0e0); background: var(--card-background-color, #fff); color: inherit; padding: 8px; direction: ltr; text-align: start; }
.ui-yaml-mini { font-size: 11px; max-height: 200px; overflow: auto; background: var(--card-background-color, #fff); padding: 8px; border-radius: 6px; white-space: pre-wrap; overflow-wrap: anywhere; direction: ltr; text-align: start; }
.ui-empty { padding: 24px; color: var(--secondary-text-color, #757575); text-align: center; }
.ui-back { display: none; align-self: flex-start; }
@media (max-width: 768px) {
    .ui-top { padding-inline: 8px; }
    .ui-title { font-size: 16px; }
    .ui-status { padding-inline: 8px; }
    .ui-body { grid-template-columns: minmax(0, 1fr); }
    .ui-screen.detail-open .ui-list { display: none; }
    .ui-screen:not(.detail-open) .ui-detail { display: none; }
    .ui-list { border-inline-end: none; }
    .ui-back { display: inline-flex; }
    .ui-detail { padding-inline: 8px; }
}
`;