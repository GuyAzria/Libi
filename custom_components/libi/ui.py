# -*- coding: utf-8 -*-
# LIBI for Home Assistant
# Copyright (C) 2026 Guy Azria
#
# This program is free software: you can redistribute it and/or modify it
# under the terms of the GNU General Public License as published by the Free
# Software Foundation, either version 3 of the License, or (at your option)
# any later version.
#
# This program is distributed in the hope that it will be useful, but WITHOUT
# ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
# FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
# more details. <https://www.gnu.org/licenses/>.
# [CHANGED v3.99.7 | 2026-11-30] Purpose: The user (2026-11-30): "change the card's name as the list shows it - TV remote,
#   and under Media", and "a colour palette, not a few colours". A card's name and category in LIBI's list are LIBI's own
#   (ui.json, set_name): the dashboard is not changed; the card is found again by what it is (match_names) - after an
#   edit in Home Assistant's editor too - and a card taken away gives its name to no other card. A colour of a card is
#   one of Home Assistant's names or #rrggbb (is_colour): its button and tile cards draw a #rrggbb as it is
#   (computeCssColor, hass_frontend 20260930), so a colour the user chose stays when the AI designs the card on.
# [CHANGED v3.99.9 | 2026-11-30] Purpose: The release review (CLAUDE.md RULE 41). A pasted automation is not a card:
#   card_from_text takes only a type Home Assistant draws (HA_CARD_TYPES) or a plugin's (custom:) - a device trigger's
#   `type: motion` went to LIBI UI and the request was never planned. A card on no dashboard (a NET's) is given no
#   record of the Overview's (scan): its "Back to the original" would have been the Overview's.
"""LIBI UI: the dashboards as they are, what is wrong on them, and fixes made of Home Assistant's own parts only.

The user's condition (2026-11-19): delete LIBI, and everything on the dashboards keeps working. So nothing here puts LIBI
on a dashboard:
- a card LIBI designs is made of Home Assistant's built-in cards (clean_card refuses every custom: type) - or of LIBI's
  thermostat card, whose file LIBI puts among the dashboard resources as a HACS card is: it stays, and keeps working,
  when LIBI is deleted (the user allowed it, 2026-11-19);
- a value LIBI fixes or converts is a template sensor of Home Assistant's own template integration, created through
  its config flow exactly as Settings > Helpers creates one (async_create_fix);
- a name or a number of decimals is the entity's own setting in Home Assistant (the panel sends it to the registry).
LIBI remembers only what it made (ui.json, written by websocket.py): delete LIBI and every card, helper and setting
stays, and works.

The model never writes a template, a service or an entity id that reaches Home Assistant unchecked (CLAUDE.md RULES
7-11): LIBI writes every template itself (fix_template), every entity of a card LIBI returns is one the card already
showed, the same device in another of Home Assistant's integrations (same_device), or one LIBI made for it
(clean_card), every action a tap may call is the entity's own - a TV's with only its own keys, channels, apps and
sources (_device_action) - and a lock, an alarm, a cover, a valve or a siren asks before it moves. Nothing is written
here: the scan, the plans and the designs are answers; the dashboard is saved by the panel, through Home Assistant's
own API, when the user applies.
"""
from __future__ import annotations

import asyncio
import copy
import json
import logging
import math
import re
import unicodedata
from collections.abc import Mapping
from typing import Any
from urllib.parse import urlparse

import yaml
from homeassistant.core import HomeAssistant

from .ai import SENSITIVE_DOMAINS

_LOGGER = logging.getLogger(__name__)

# ---------------------------------------------------------------------------------------- Home Assistant's parts
# The card types LIBI designs with: Home Assistant's built-in ones (its frontend, checked in hass_frontend 20260930).
# What LIBI reads may be any card; what it writes is one of these.
CARD_TYPES = frozenset({
    "tile", "heading", "gauge", "entities", "glance", "grid", "vertical-stack", "horizontal-stack", "markdown",
    "thermostat", "humidifier", "light", "sensor", "entity", "button", "history-graph", "statistic",
    "statistics-graph", "conditional", "media-control", "weather-forecast",
})
# The special rows of an entities card.
ROW_TYPES = frozenset({"attribute", "button", "buttons", "conditional", "divider", "section", "simple-entity"})
BADGE_TYPES = frozenset({"entity"})
# The tile features, each in Home Assistant's frontend (hass_frontend 20260930), and the domains they belong to.
FEATURES = {
    "target-temperature": ("climate", "water_heater"),
    "climate-hvac-modes": ("climate",), "climate-fan-modes": ("climate",), "climate-swing-modes": ("climate",),
    "climate-preset-modes": ("climate",),
    "light-brightness": ("light",), "light-color-temp": ("light",),
    "cover-open-close": ("cover",), "cover-position": ("cover",), "cover-tilt": ("cover",),
    "cover-tilt-position": ("cover",),
    "valve-open-close": ("valve",), "valve-position": ("valve",),
    "fan-speed": ("fan",), "fan-preset-modes": ("fan",), "fan-direction": ("fan",), "fan-oscillate": ("fan",),
    "humidifier-modes": ("humidifier",), "humidifier-toggle": ("humidifier",), "target-humidity": ("humidifier",),
    "media-player-volume-slider": ("media_player",), "lock-commands": ("lock",), "alarm-modes": ("alarm_control_panel",),
    "water-heater-operation-modes": ("water_heater",),
    "toggle": ("switch", "input_boolean", "light", "fan", "climate", "humidifier", "media_player", "automation"),
    "numeric-input": ("input_number", "number"), "select-options": ("input_select", "select"),
    # [ADDED v3.97.1] A sensor's history inside its own tile (hours_to_show): a reading and its graph in one card - Home
    # Assistant's own area card shows temperature and humidity this way.
    "trend-graph": ("sensor",),
}
# Home Assistant's own named colours (its frontend's THEME_COLORS), the only colours a card of LIBI's names.
HA_COLORS = ("primary", "accent", "red", "pink", "purple", "deep-purple", "indigo", "blue", "light-blue", "cyan", "teal",
             "green", "light-green", "lime", "yellow", "amber", "orange", "deep-orange", "brown", "light-grey", "grey",
             "dark-grey", "blue-grey", "black", "white")
# The colours of a gauge's segments: the theme's own, so a gauge follows the user's theme.
SEGMENT_COLORS = ("var(--info-color)", "var(--success-color)", "var(--warning-color)", "var(--error-color)",
                  "var(--primary-color)", "var(--accent-color)")
_HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
ACTION_KEYS = ("tap_action", "hold_action", "double_tap_action", "icon_tap_action", "icon_hold_action",
               "icon_double_tap_action")
ACTIONS = ("more-info", "toggle", "none", "perform-action", "call-service", "navigate")
# [ADDED v3.99.1] A TV's remote, of Home Assistant's own button cards: each button sends one key (remote.send_command).
# The keys each integration's remote takes, as its own library names them. androidtv_remote: androidtvremote2 0.3.2's
# RemoteKeyCode (Home Assistant 2026.10's pin), without its "KEYCODE_" - a name it does not know fails there, and
# "text:..." would type text on the TV - so a key a card sends is one of these, exactly. A remote of an integration not
# here is sent no key (fail closed).
REMOTE_KEYS: dict[str, tuple[str, ...]] = {
    "androidtv_remote": (
        "DPAD_UP", "DPAD_DOWN", "DPAD_LEFT", "DPAD_RIGHT", "DPAD_CENTER", "BACK", "HOME", "MENU", "SETTINGS", "SEARCH",
        "INFO", "GUIDE", "TV", "TV_INPUT", "CHANNEL_UP", "CHANNEL_DOWN", "LAST_CHANNEL", "VOLUME_UP", "VOLUME_DOWN",
        "VOLUME_MUTE", "MEDIA_PLAY_PAUSE", "MEDIA_PLAY", "MEDIA_PAUSE", "MEDIA_STOP", "MEDIA_NEXT", "MEDIA_PREVIOUS",
        "MEDIA_REWIND", "MEDIA_FAST_FORWARD", "POWER", "CAPTIONS", "PROG_RED", "PROG_GREEN", "PROG_YELLOW", "PROG_BLUE",
        "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"),
}
REMOTE_ACTIONS = ("turn_on", "turn_off", "toggle", "send_command")
MAX_KEYS = 10
# A TV that turns to a channel by its number: media_player.play_media with media_content_type "channel" - Home
# Assistant's androidtv_remote presses its digits. A number only: an app or an address is never a card's to open.
CHANNEL_BY_NUMBER = frozenset({"androidtv_remote"})
_CHANNEL = re.compile(r"[0-9]{1,4}")
# [ADDED v3.99.2] A TV that opens one of its own apps by its name: media_player.play_media with media_content_type "app"
# - Home Assistant's braviatv looks the name up among the apps the TV told it (coordinator.async_source_find, the same in
# 2025.3 and 2026.10) and opens the one of that name. LIBI reads the list through Home Assistant's own
# media_player.browse_media action (2025.3+), as its media browser shows it (async_apps): a card opens a name of it only.
APPS_BY_NAME = frozenset({"braviatv"})
# A Sony lists 50 to 80 apps, its own among them, by title: YouTube comes near the end - the list is kept whole.
MAX_APPS = 100
# braviatv reads a name that starts so as an address of its own, not as an app's name: never one a card sends.
_APP_ADDRESS = ("extInput:", "tv:", "com.sony.dtv.")
# What the model is told of such a TV whose apps LIBI could not read - with this Home Assistant's browse_media or without.
NO_APPS = {True: "none listed now - the TV tells Home Assistant its apps while it is on: turn it on, and ask again",
           False: "none - this Home Assistant lists no TV's apps; Home Assistant 2025.3 or newer does"}
# [ADDED v3.99.2] What a card may use of the same device in another of Home Assistant's integrations (same_device).
SAME_DEVICE_DOMAINS = ("media_player", "remote")
# A media player's actions a card may call (Home Assistant's media_player/services.py, 2026.10): the features each needs -
# one of the masks, each mask whole, as Home Assistant checks them (MediaPlayerEntityFeature: PAUSE 1, VOLUME_SET 4,
# VOLUME_MUTE 8, PREVIOUS_TRACK 16, NEXT_TRACK 32, TURN_ON 128, TURN_OFF 256, PLAY_MEDIA 512, VOLUME_STEP 1024,
# SELECT_SOURCE 2048, STOP 4096, PLAY 16384, SELECT_SOUND_MODE 65536) - and the one value it takes, if any.
MEDIA_ACTIONS: dict[str, tuple[tuple[int, ...], str | None]] = {
    "turn_on": ((128,), None), "turn_off": ((256,), None), "toggle": ((384,), None),
    "volume_up": ((4, 1024), None), "volume_down": ((4, 1024), None), "volume_mute": ((8,), "is_volume_muted"),
    "media_play_pause": ((16385,), None), "media_play": ((16384,), None), "media_pause": ((1,), None),
    "media_stop": ((4096,), None), "media_next_track": ((32,), None), "media_previous_track": ((16,), None),
    "select_source": ((2048,), "source"), "select_sound_mode": ((65536,), "sound_mode"),
    "play_media": ((512,), "media_content_id"),
}
# A lock, an alarm, a cover (a garage door, a gate), a valve, a siren: a tap that moves one asks first (CLAUDE.md RULE 9).
# The AI chat's own list (ai.SENSITIVE_DOMAINS): one list.
# What a card may never carry: styles (card-mod, a plugin, or nothing), and addresses (a link, an image) the model chose.
_DROPPED_KEYS = ("card_mod", "style", "styles")
_FORBIDDEN_KEYS = ("url", "url_path", "image", "camera_image", "camera_view", "entity_picture", "aspect_ratio")
_ENTITY_ID = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+$")
_ATTRIBUTE = re.compile(r"^[a-z0-9_]+$")
_CURRENCY = re.compile(r"^[A-Z]{3}$")
_NAV_PATH = re.compile(r"^/[a-z0-9_\-/]*$")
MAX_DEPTH = 8
MAX_CARD_BYTES = 24000
MAX_TEXT = 120
MAX_CONTENT = 2000

# The colour and the ways of a card LIBI designs, until the user sets a house style of their own.
DEFAULT_STYLE = {"color": "green", "modes": "icons", "heading": True, "gauge": True, "history": 0}
STYLE_MODES = ("icons", "dropdown")
# [ADDED v3.97.1] The hours of history a modern card shows under a reading LIBI fixed (0: none) - the user (2026-11-19): "a
# history graph of the last 6 hours of the room's temperature, in the same card, at the bottom".
STYLE_HISTORY = (0, 6, 12, 24)
# [ADDED v3.97.1] Home Assistant's named colours as its default theme draws them (the Material palette), for the shades of a
# gauge: one hue from light to full - the user: "softer, not a traffic light". primary and accent are the default theme's.
COLOR_HEX = {"primary": "#03a9f4", "accent": "#ff9800", "red": "#f44336", "pink": "#e91e63", "purple": "#9c27b0",
             "deep-purple": "#673ab7", "indigo": "#3f51b5", "blue": "#2196f3", "light-blue": "#03a9f4", "cyan": "#00bcd4",
             "teal": "#009688", "green": "#4caf50", "light-green": "#8bc34a", "lime": "#cddc39", "yellow": "#ffeb3b",
             "amber": "#ffc107", "orange": "#ff9800", "deep-orange": "#ff5722", "brown": "#795548",
             "light-grey": "#bdbdbd", "grey": "#9e9e9e", "dark-grey": "#616161", "blue-grey": "#607d8b",
             "black": "#424242", "white": "#bdbdbd"}


def shades(color: str) -> list[str]:
    """[ADDED v3.97.1] Four shades of one of Home Assistant's colours, light to full - a gauge's calm segments."""
    base = COLOR_HEX.get(color, COLOR_HEX["green"])
    r, g, b = (int(base[i:i + 2], 16) for i in (1, 3, 5))
    out = []
    for white in (0.72, 0.52, 0.30, 0.0):
        out.append("#" + "".join(f"{round(c + (255 - c) * white):02x}" for c in (r, g, b)))
    return out

# ---------------------------------------------------------------------------------------- reading a value
# What a reading in a home can be: a temperature outside these is no reading but a fault - most often the same value
# sent without its decimal point (212 for 21.2: the user's Tadiran ACs on Tuya, 2026-11-18).
TEMPERATURE_RANGES = {"°C": (-40.0, 60.0), "°F": (-40.0, 140.0), "K": (233.0, 333.0)}
HUMIDITY_RANGE = (0.0, 100.0)
# The readings of a device that are attributes, not a state of their own.
READING_ATTRIBUTES = {"climate": ("current_temperature", "current_humidity"),
                      "humidifier": ("current_humidity",), "water_heater": ("current_temperature",),
                      "weather": ("temperature", "humidity")}
_ICONS = {"climate": "mdi:air-conditioner", "light": "mdi:lightbulb", "cover": "mdi:window-shutter", "fan": "mdi:fan",
          "switch": "mdi:toggle-switch", "sensor": "mdi:gauge", "lock": "mdi:lock", "media_player": "mdi:speaker",
          "humidifier": "mdi:air-humidifier", "valve": "mdi:valve", "water_heater": "mdi:water-boiler"}


def _number(value: Any) -> float | None:
    """A finite number, or None: a state is text, and "unavailable" is no number."""
    try:
        out = float(value)
    except (TypeError, ValueError):
        return None
    return out if math.isfinite(out) else None


def _plain(value: float) -> str:
    """A number as a template writes it: 10, not 10.0; 0.25, never 2.5e-01."""
    value = float(value)
    if value.is_integer():
        return str(int(value))
    return format(value, ".10f").rstrip("0").rstrip(".")


def _decimals(text: Any) -> int:
    match = re.fullmatch(r"-?\d+\.(\d+)", str(text).strip())
    return len(match.group(1)) if match else 0


def _temperature_unit(hass: HomeAssistant, state) -> str:
    """The unit of a device's temperature: its own, or the system's - a climate entity reports in the system's unit."""
    unit = (state.attributes.get("unit_of_measurement") if state is not None else None) or ""
    if unit in TEMPERATURE_RANGES:
        return unit
    return str(hass.config.units.temperature_unit)


def _plausible(kind: str, unit: str, value: float) -> bool:
    low, high = TEMPERATURE_RANGES.get(unit, TEMPERATURE_RANGES["°C"]) if kind == "temperature" else HUMIDITY_RANGE
    return low <= value <= high


def reading_kind(state, attribute: str | None) -> str | None:
    """temperature or humidity for a reading LIBI can check, else None."""
    if attribute:
        return "temperature" if "temperature" in attribute else ("humidity" if "humidity" in attribute else None)
    device_class = state.attributes.get("device_class") if state is not None else None
    return device_class if device_class in ("temperature", "humidity") else None


def scale_fault(hass: HomeAssistant, entity_id: str, attribute: str | None = None) -> dict | None:
    """A reading that cannot be real, and the factor that makes it real: 212 °C is 21.2 sent without its decimal point.
    The fix divides only above the highest real reading, so it stays right if the device is ever corrected."""
    state = hass.states.get(entity_id)
    if state is None:
        return None
    kind = reading_kind(state, attribute)
    if kind is None:
        return None
    value = _number(state.attributes.get(attribute) if attribute else state.state)
    if value is None:
        return None
    unit = _temperature_unit(hass, state) if kind == "temperature" else "%"
    if _plausible(kind, unit, value):
        return None
    for factor in (10, 100):
        if _plausible(kind, unit, value / factor):
            high = TEMPERATURE_RANGES.get(unit, TEMPERATURE_RANGES["°C"])[1] if kind == "temperature" else HUMIDITY_RANGE[1]
            return {"kind": "scale", "entity": entity_id, "attribute": attribute, "factor": factor, "above": high,
                    "decimals": 1, "unit": unit, "reading": kind, "value": value, "fixed": round(value / factor, 1)}
    return None


# ---------------------------------------------------------------------------------------- walking a dashboard

def view_cards(view: dict) -> list[tuple[list, dict]]:
    """Every card of a view with its place (the keys and indexes from the view): a masonry or a panel view holds cards,
    a sections view holds sections of cards."""
    out: list[tuple[list, dict]] = []
    if not isinstance(view, dict):
        return out
    for i, card in enumerate(view.get("cards") or []):
        if isinstance(card, dict):
            out.append((["cards", i], card))
    for s, section in enumerate(view.get("sections") or []):
        if isinstance(section, dict):
            for i, card in enumerate(section.get("cards") or []):
                if isinstance(card, dict):
                    out.append((["sections", s, "cards", i], card))
    return out


def walk(node: Any, path: list | None = None):
    """Every dict inside a card, with its place in the card: a nested card, a row, a feature, a badge."""
    path = path or []
    if isinstance(node, dict):
        yield path, node
        for key, value in node.items():
            yield from walk(value, path + [key])
    elif isinstance(node, list):
        for i, value in enumerate(node):
            yield from walk(value, path + [i])


def card_entities(card: Any) -> list[str]:
    """The entities a card shows, in order and once each: entity, entity_id, and the items of entities."""
    out: list[str] = []
    for _path, node in walk(card):
        for key in ("entity", "entity_id"):
            value = node.get(key)
            if isinstance(value, str) and _ENTITY_ID.match(value):
                out.append(value)
        items = node.get("entities")
        for item in items if isinstance(items, list) else []:
            if isinstance(item, str) and _ENTITY_ID.match(item):
                out.append(item)
        if node.get("type") == LIBI_CARD:  # [ADDED v3.98.0] the sensors its readings come from
            for key in LIBI_CARD_READINGS.values():
                value = node.get(key)
                if isinstance(value, str) and _ENTITY_ID.match(value):
                    out.append(value)
    return list(dict.fromkeys(out))


def card_targets(card: Any) -> list[str]:
    """[ADDED v3.99.1] The entities a card's taps act on - an action's target or its data's entity_id, one or a list - in
    order and once each. A remote's buttons name it there, not as their entity: LIBI writes every target as a list."""
    out: list[str] = []
    for _path, node in walk(card):
        for key in ACTION_KEYS:
            action = node.get(key)
            for source in (action.get("target"), action.get("data"), action.get("service_data")) if isinstance(
                    action, dict) else ():
                value = source.get("entity_id") if isinstance(source, dict) else None
                for eid in value if isinstance(value, list) else [value]:
                    if isinstance(eid, str) and _ENTITY_ID.match(eid):
                        out.append(eid)
    return list(dict.fromkeys(out))


# [ADDED v3.98.0] LIBI's own card (frontend/libi-cards.js): Home Assistant's thermostat card, every option of the card
# it replaces kept, its readings from the sensors that hold them right - the user (2026-11-19): "the original card with
# the circle, in one card; code in the background as mushroom's is fine, so the design stays if LIBI is deleted". It is a
# dashboard resource of its own in /config/www/libi: it needs nothing of LIBI.
LIBI_CARD = "custom:libi-thermostat-card"
LIBI_CARD_READINGS = {"current_temperature": "current_temperature_entity", "current_humidity": "current_humidity_entity"}
CARD_FILE_URL = "/local/libi/libi-cards.js"
# [ADDED v3.98.1] LIBI's thermostat card's own look, which Home Assistant's thermostat card does not have: its background,
# one of Home Assistant's colour names or #rrggbb (frontend/libi-cards.js 1.1.0) - the user (2026-11-22): "a yellow
# background". [CHANGED v3.99.0] And its buttons' colour (libi-cards.js 1.2.0) - the user (2026-11-25): "the buttons in
# Home Assistant's light blue".
LIBI_CARD_LOOK = ("background", "buttons")
CARD_FILE_NOTE = ("It needs LIBI's card file - LIBI puts it in /config/www/libi and adds it to the dashboard resources, "
                  "as a HACS card is: it stays and keeps working if LIBI is deleted.")

# [ADDED v3.98.1] What each card cannot be without: Home Assistant draws "Configuration error" in its place (each card's
# own check, read in hass_frontend 20260930: "Specify an entity", "Entities must be specified", "Content required",
# "Statistic type must be specified" ...) - the user's AI card came back as a tile with no entity (2026-11-22).
CARD_NEEDS: dict[str, tuple[str, ...]] = {
    "tile": ("entity",), "gauge": ("entity",), "entity": ("entity",), "weather-forecast": ("entity",),
    "statistic": ("entity", "stat_type", "period"), "thermostat": ("entity",), "humidifier": ("entity",),
    "light": ("entity",), "sensor": ("entity",), "media-control": ("entity",), LIBI_CARD: ("entity",),
    "entities": ("entities",), "glance": ("entities",), "history-graph": ("entities",),
    "statistics-graph": ("entities",), "vertical-stack": ("cards",), "horizontal-stack": ("cards",),
    "grid": ("cards",), "conditional": ("conditions", "card"), "markdown": ("content",),
}
# The cards of one device that take a device of their own domain only ("Specify an entity from within the climate or
# water_heater domain").
CARD_DOMAINS: dict[str, tuple[str, ...]] = {
    "thermostat": ("climate", "water_heater"), LIBI_CARD: ("climate", "water_heater"), "humidifier": ("humidifier",),
    "light": ("light",), "sensor": ("sensor",), "media-control": ("media_player",),
}


def _as_libi_card(node: dict, reads: dict) -> dict:
    """[ADDED v3.98.1] A thermostat card as LIBI's thermostat card - every option of it kept - its readings from the
    helpers LIBI made (reads: attribute -> helper). One place for Fix it in this card, the modern card made one card
    again, and the AI's card."""
    out = {**copy.deepcopy(node), "type": LIBI_CARD}
    for attribute, helper in reads.items():
        out[LIBI_CARD_READINGS[attribute]] = helper
    return out


# [ADDED v3.97.3] What a tile shows when its card names nothing: Home Assistant's own default (DEFAULT_STATE_CONTENT_DOMAINS
# in its frontend, read in the 2026.09.30 build); a domain it does not list shows its state only.
TILE_STATE_CONTENT = {"climate": ("state", "current_temperature"), "humidifier": ("state", "current_humidity")}
# Cards that show the readings of what they are given: a thermostat its current temperature, a humidifier card its
# humidity, a weather forecast its temperature, a history graph the line of each, and an entities card's row of a
# climate, a humidifier or a water heater its current reading.
_SHOWS_READINGS = {"thermostat", "humidifier", "weather-forecast", "history-graph", "entities"}


def reading_shown(card: Any, entity_id: str, attribute: str | None) -> bool:
    """[ADDED v3.97.3] Whether a card shows this reading of an entity - its value (attribute None) or an attribute
    such as a thermostat's current temperature. A card that does not show a reading cannot show it wrong: LIBI's
    modern card shows the helper that holds it right instead (the user, 2026-11-19: "it says fixed - and the dashboard
    still shows 201"). A card LIBI does not know (a plugin's) is taken to show it."""
    if attribute is None:
        return entity_id in card_entities(card)
    domain = entity_id.split(".", 1)[0]
    for _path, node in walk(card):
        kind = node.get("type") if isinstance(node.get("type"), str) else ""
        own = node.get("entity") == entity_id or node.get("entity_id") == entity_id
        rows = node.get("entities") if isinstance(node.get("entities"), list) else []
        listed = any(r == entity_id or (isinstance(r, dict) and r.get("entity") == entity_id) for r in rows)
        if not (own or listed):
            continue
        if kind == LIBI_CARD and own:
            # [ADDED v3.98.0] LIBI's thermostat card: a reading it names a sensor for is that sensor's, not the device's
            if not node.get(LIBI_CARD_READINGS.get(attribute, "")):
                return True
        elif kind == "tile" and own:
            content = node.get("state_content", TILE_STATE_CONTENT.get(domain, ("state",)))
            if attribute in ([content] if isinstance(content, str) else content or ()):
                return True
        elif kind in ("entity", "attribute", "state-label") and own:
            if node.get("attribute") == attribute:
                return True
        elif kind in _SHOWS_READINGS or kind.startswith("custom:"):
            return True
    return False


def get_at(config: Any, path: list) -> Any:
    node = config
    for key in path:
        if isinstance(node, dict) and isinstance(key, str) and key in node:
            node = node[key]
        elif isinstance(node, list) and isinstance(key, int) and 0 <= key < len(node):
            node = node[key]
        else:
            return None
    return node


def card_label(hass: HomeAssistant, card: dict) -> str:
    """[ADDED v3.97.0] What a card is called: its title or heading, else its first entity's name."""
    return _label(hass, card)


def _label(hass: HomeAssistant, card: dict) -> str:
    for key in ("title", "heading", "name"):
        if isinstance(card.get(key), str) and card[key].strip():
            return card[key].strip()[:MAX_TEXT]
    for eid in card_entities(card):
        state = hass.states.get(eid)
        return str(state.name if state is not None else eid)[:MAX_TEXT]
    return str(card.get("type") or "card")


def _area_name(hass: HomeAssistant, entity_id: str) -> str:
    from homeassistant.helpers import area_registry as ar
    from homeassistant.helpers import device_registry as dr
    from homeassistant.helpers import entity_registry as er
    entry = er.async_get(hass).async_get(entity_id)
    area_id = entry.area_id if entry else None
    if not area_id and entry and entry.device_id:
        device = dr.async_get(hass).async_get(entry.device_id)
        area_id = device.area_id if device else None
    area = ar.async_get(hass).async_get_area(area_id) if area_id else None
    return area.name if area else ""


# [ADDED v3.97.1] The categories of the list - the user (2026-11-19): "all the cards in a mess; sort them by climate,
# lighting, locations ...". A card's category is its kind (a thermostat card is climate), else what most of its
# entities are; a sensor by its class (a door is security, a power reading is energy).
CATEGORIES = ("Climate", "Lighting", "Covers & valves", "Security", "Sensors", "Energy", "Media", "People & places",
              "Weather & calendar", "Switches & helpers", "Other")
_DOMAIN_CATEGORY = {
    "climate": "Climate", "fan": "Climate", "humidifier": "Climate", "water_heater": "Climate",
    "light": "Lighting",
    "cover": "Covers & valves", "valve": "Covers & valves",
    "lock": "Security", "alarm_control_panel": "Security", "camera": "Security", "siren": "Security",
    "media_player": "Media", "remote": "Media",
    "person": "People & places", "device_tracker": "People & places", "zone": "People & places",
    "weather": "Weather & calendar", "sun": "Weather & calendar", "calendar": "Weather & calendar",
    "todo": "Weather & calendar",
    "switch": "Switches & helpers", "input_boolean": "Switches & helpers", "input_number": "Switches & helpers",
    "input_select": "Switches & helpers", "input_text": "Switches & helpers", "input_datetime": "Switches & helpers",
    "input_button": "Switches & helpers", "button": "Switches & helpers", "counter": "Switches & helpers",
    "timer": "Switches & helpers", "schedule": "Switches & helpers", "automation": "Switches & helpers",
    "script": "Switches & helpers", "scene": "Switches & helpers", "number": "Switches & helpers",
    "select": "Switches & helpers", "sensor": "Sensors", "binary_sensor": "Sensors",
}
_SECURITY_CLASSES = frozenset({"door", "window", "garage_door", "opening", "motion", "occupancy", "presence", "smoke",
                               "gas", "carbon_monoxide", "safety", "tamper", "lock", "vibration", "sound", "moisture"})
_ENERGY_CLASSES = frozenset({"power", "energy", "voltage", "current", "apparent_power", "reactive_power", "power_factor",
                             "monetary", "energy_storage", "water", "gas"})
_CARD_CATEGORY = {"thermostat": "Climate", "humidifier": "Climate", "light": "Lighting", "map": "People & places",
                  "weather-forecast": "Weather & calendar", "calendar": "Weather & calendar",
                  "todo-list": "Weather & calendar", "media-control": "Media", "alarm-panel": "Security",
                  "picture-glance": "Security", "energy-distribution": "Energy", "energy-usage-graph": "Energy"}
# A card of a plugin, by its name: mushroom-light-card is lighting.
_NAME_CATEGORY = (("climate", "Climate"), ("thermostat", "Climate"), ("fan", "Climate"), ("light", "Lighting"),
                  ("cover", "Covers & valves"), ("lock", "Security"), ("alarm", "Security"), ("media", "Media"),
                  ("person", "People & places"), ("weather", "Weather & calendar"), ("clock", "Weather & calendar"))


def entity_category(hass: HomeAssistant, entity_id: str) -> str:
    domain = entity_id.split(".", 1)[0]
    if domain in ("sensor", "binary_sensor"):
        state = hass.states.get(entity_id)
        device_class = state.attributes.get("device_class") if state is not None else None
        if domain == "binary_sensor" and device_class in _SECURITY_CLASSES:
            return "Security"
        if domain == "sensor" and device_class in _ENERGY_CLASSES:
            return "Energy"
    return _DOMAIN_CATEGORY.get(domain, "Other")


def card_category(hass: HomeAssistant, card: dict) -> str:
    """[ADDED v3.97.1] What a card is about: its kind, else what most of its entities are (the first wins a tie)."""
    from collections import Counter
    kind = str(card.get("type") or "")
    if kind in _CARD_CATEGORY:
        return _CARD_CATEGORY[kind]
    votes = Counter(entity_category(hass, e) for e in card_entities(card))
    if votes:
        return votes.most_common(1)[0][0]
    # By whole words of its name: the clock-weather card is no lock.
    words = set(re.split(r"[-:_.]", kind.lower()))
    for word, category in _NAME_CATEGORY:
        if word in words:
            return category
    return "Other"


def card_area(hass: HomeAssistant, card: dict) -> str:
    """[ADDED v3.97.1] The room most of a card's entities are in - '' when none is in a room."""
    from collections import Counter
    rooms = Counter(a for a in (_area_name(hass, e) for e in card_entities(card)) if a)
    return rooms.most_common(1)[0][0] if rooms else ""


def _looks_like_an_id(name: str, entity_id: str) -> bool:
    """A name that is the device's id, not a name: 'c629e14a', or the object id itself."""
    name = (name or "").strip()
    return bool(re.fullmatch(r"[0-9a-f]{6,}", name.lower())) or name == entity_id.split(".", 1)[1]


# ---------------------------------------------------------------------------------------- a card's name in LIBI
# [ADDED v3.99.7] The user (2026-11-30): "let me change the card's name as the list shows it: the TV remote shows
# vertical-stack - I want it 'TV remote', under Media". A name and a category the user gives a card are LIBI's own, in
# ui.json (websocket.py, libi/ui_name): the dashboard is not changed - Home Assistant's cards have no name of a card - and
# if LIBI is deleted nothing on a dashboard misses it. A name is found again by what its card is: the card as it was
# named, or as LIBI saved it since (NAME_CONTENTS of them); else - the card edited in Home Assistant's editor - by its kind
# and the devices it shows and acts on, the one card of the dashboard so, or the one at the name's place. A card taken
# away gives its name to no other card: never by its place alone.
MAX_NAMES = 100      # the names of one dashboard
NAME_CONTENTS = 3    # the cards a name is found by: as it was named, and as LIBI saved it since
NAME_ID = re.compile(r"^[0-9a-f]{12}$")


def clean_name(value: Any) -> str:
    """[ADDED v3.99.7] A name as the user typed it, in any language: no control character, one space between words."""
    text = "".join(" " if unicodedata.category(ch) == "Cc" else ch for ch in str(value or ""))
    return " ".join(text.split())[:MAX_TEXT]


def card_signature(card: Any) -> list:
    """[ADDED v3.99.7] What a card is besides its looks: its kind, and the devices it shows and its taps act on."""
    if not isinstance(card, dict):
        return ["", []]
    return [str(card.get("type") or ""), sorted(set(card_entities(card)) | set(card_targets(card)))]


def name_records(names: Any, key: str) -> list[dict]:
    """[ADDED v3.99.7] The names LIBI keeps for one dashboard (ui.json's names), oldest first - each one whole."""
    board = names.get(key) if isinstance(names, dict) else None
    return [r for r in board if isinstance(r, dict) and NAME_ID.match(str(r.get("name_id") or ""))
            and isinstance(r.get("name"), str) and isinstance(r.get("category"), str)] if isinstance(board, list) else []


def match_names(records: list[dict], cards: list[tuple[list, dict]]) -> dict[int, dict]:
    """[ADDED v3.99.7] The card each name belongs to on one dashboard: cards - [(its path, the card)] -> {its index:
    the name}. The newest name first; one name a card, one card a name."""
    found: dict[int, dict] = {}
    taken: set[str] = set()
    newest = list(reversed(records))
    for rec in newest:  # the card itself - as it was named, or as LIBI saved it since
        contents = [c for c in rec.get("cards") or [] if isinstance(c, dict)]
        same = [i for i, (_path, card) in enumerate(cards) if i not in found and card in contents]
        if same:
            pick = next((i for i in same if cards[i][0] == rec.get("path")), same[0])
            found[pick] = rec
            taken.add(rec["name_id"])
    for rec in newest:  # edited since: the same kind of card for the same devices - one, or the one at its place
        entities = rec.get("entities")
        if rec["name_id"] in taken or not isinstance(entities, list) or not entities:
            continue
        sig = [str(rec.get("type") or ""), sorted(str(e) for e in entities)]
        alike = [i for i, (_path, card) in enumerate(cards) if i not in found and card_signature(card) == sig]
        pick = alike[0] if len(alike) == 1 else next((i for i in alike if cards[i][0] == rec.get("path")), None)
        if pick is not None:
            found[pick] = rec
            taken.add(rec["name_id"])
    return found


def set_name(data: dict, key: str, *, name_id: str, name: str, category: str, card: dict, path: list, stamp: str,
             new_id: str) -> tuple[dict, dict | None]:
    """[ADDED v3.99.7] ui.json with a card's name and category in LIBI - name_id: the name the card has now ('' none),
    found again by the card LIBI saves there (card). No name and no category: the card is named as LIBI names it again,
    and its record goes. Returns the data and the record (None when it went)."""
    names = dict(data.get("names")) if isinstance(data.get("names"), dict) else {}
    records = name_records(names, key)
    mine = next((r for r in records if name_id and r.get("name_id") == name_id), None)
    records = [r for r in records if r is not mine]
    rec = None
    if name or category:
        kind, entities = card_signature(card)
        older = [c for c in (mine or {}).get("cards") or [] if isinstance(c, dict) and c != card]
        rec = {"name_id": (mine or {}).get("name_id") or new_id, "name": name, "category": category, "type": kind,
               "entities": entities, "cards": [copy.deepcopy(card), *older][:NAME_CONTENTS], "path": list(path),
               "stamp": stamp}
        records.append(rec)
    names[key] = records[-MAX_NAMES:]
    return {**data, "libi_ui": 1, "names": names}, rec


def scan(hass: HomeAssistant, dashboards: list[dict], resources: list[dict] | None = None,
         made: list[dict] | None = None, precision: dict[str, Any] | None = None,
         changed: dict[str, list] | None = None, names: dict | None = None) -> dict:
    """[ADDED v3.97.0] What is on each dashboard and what is wrong with it - read only. precision: entity_id -> the
    display precision its registry entry already sets (None: none), as the panel knows it (hass.entities).
    [CHANGED v3.99.7] names: the names and categories the user gave cards in LIBI (ui.json) - each card's label and
    category then, with LIBI's own beside them (auto_label, auto_category)."""
    precision = precision or {}
    changed = changed or {}
    fixed = {(m.get("source"), m.get("attribute")): m.get("entity_id") for m in made or [] if m.get("source")}
    cards_out: list[dict] = []
    views_out: list[dict] = []
    for dash in dashboards or []:
        if not isinstance(dash, dict) or not isinstance(dash.get("config"), dict):
            continue
        url_path = dash.get("url_path") or ""
        editable = dash.get("mode", "storage") == "storage"
        on_board: list[tuple[int, str, list, dict]] = []
        for v, view in enumerate(dash["config"].get("views") or []):
            if not isinstance(view, dict):
                continue
            view_title = str(view.get("title") or view.get("path") or f"View {v + 1}")[:MAX_TEXT]
            kind = view.get("type") or "masonry"
            cards = view_cards(view)
            if kind == "masonry" and cards:
                views_out.append({"dashboard": url_path, "view": v, "title": view_title, "findings": [{
                    "code": "masonry_view", "level": "idea",
                    "text": "This view uses the older masonry layout. The sections layout lines the cards up in rows and "
                            "columns that follow the screen - a phone, a tablet, a wall screen.", "fix": None}]})
            on_board.extend((v, view_title, place, card) for place, card in cards)
        # [ADDED v3.99.7] the names the user gave its cards - none for a card on no dashboard (a NET's)
        records = [] if dash.get("mode") == "none" else name_records(names, dashboard_key(url_path))
        named = match_names(records, [(["views", v, *place], card) for v, _title, place, card in on_board])
        for index, (v, view_title, place, card) in enumerate(on_board):
            findings = card_findings(hass, card, fixed, precision)
            # [ADDED v3.97.2] A card LIBI changed: its original is kept, found by the card's content - after a
            # restart too, wherever the card was moved. [CHANGED v3.99.9] Never for a card on no dashboard (a NET's):
            # its url_path is none, and the Overview's records would have been read as its own.
            entry = None if dash.get("mode") == "none" else changed_entry(changed.get(dashboard_key(url_path)), card)
            if entry is not None:
                findings.append(original_finding(entry))
            label, category = _label(hass, card), card_category(hass, card)
            rec = named.get(index)
            cards_out.append({
                "named": {"name_id": rec["name_id"], "name": rec["name"], "category": rec["category"]} if rec else None,
                "auto_label": label, "auto_category": category,
                "dashboard": url_path, "dashboard_title": str(dash.get("title") or "Overview")[:MAX_TEXT],
                "editable": editable, "view": v, "view_title": view_title, "path": ["views", v, *place],
                "type": str(card.get("type") or ""), "label": (rec and rec["name"]) or label,
                "category": (rec and rec["category"]) or category, "area": card_area(hass, card),
                "entities": card_entities(card), "card": card, "findings": findings})
    res_out = resource_findings(resources or [])
    # [ADDED v3.98.0] LIBI's thermostat cards, and whether the dashboards load their card file: without it Home
    # Assistant draws an error in their place.
    mine = libi_cards_of(cards_out)
    loaded = next((r.get("id") for r in resources or [] if isinstance(r, dict)
                   and str(r.get("url") or "").split("?")[0] == CARD_FILE_URL), None)
    if mine and loaded is None:
        places = {(c["dashboard"], tuple(c["path"])) for c in mine}
        for item in cards_out:
            if any(d == item["dashboard"] and list(p[:len(item["path"])]) == item["path"] for d, p in places):
                item["findings"].insert(0, {"code": "card_file_missing", "level": "error", "fix": {"kind": "card_file"},
                                            "text": "This is LIBI's thermostat card, and the dashboards do not load its "
                                                    "card file: Home Assistant shows an error in its place. Load LIBI's "
                                                    "card file puts it back."})
    summary = {"dashboards": len([d for d in dashboards or [] if isinstance(d, dict)]), "cards": len(cards_out)}
    for level in ("error", "warning", "info", "idea"):
        summary[level] = sum(1 for part in (cards_out, views_out, res_out) for item in part
                             for f in item["findings"] if f["level"] == level)
    summary["libi"] = sum(1 for c in cards_out for f in c["findings"] if f["code"] == "libi_dependency")
    return {"cards": cards_out, "views": views_out, "resources": res_out, "summary": summary,
            "categories": list(CATEGORIES),  # [ADDED v3.97.1] the order the list shows them in
            "libi_cards": {"cards": mine, "resource": loaded, "url": CARD_FILE_URL}}  # [ADDED v3.98.0]


# [ADDED v3.97.2] The versions kept of each dashboard (its original is kept besides, for good).
MAX_VERSIONS = 10


def dashboard_key(url_path: Any) -> str:
    """[ADDED v3.97.2] How LIBI names a dashboard in its files: the default one is lovelace."""
    return str(url_path) if url_path else "lovelace"


def changed_entry(entries: list | None, card: Any) -> dict | None:
    """[ADDED v3.97.2] The record of a card LIBI changed, found by what the card is now: exactly what LIBI put there.
    A card changed again since - in Home Assistant's editor - is no longer LIBI's to put back."""
    for entry in reversed(entries or []):
        if isinstance(entry, dict) and entry.get("libi") == card and isinstance(entry.get("original"), dict):
            return entry
    return None


def original_finding(entry: dict) -> dict:
    """[ADDED v3.97.2] What LIBI changed on a card, and the way back to its original."""
    import yaml
    when = str(entry.get("stamp") or "").split("#")[0].replace("T", " ").replace("+00:00", " UTC")
    return {"code": "libi_changed", "level": "info", "fix": {"kind": "original"}, "original": entry["original"],
            "original_yaml": yaml.dump(entry["original"], default_flow_style=False, allow_unicode=True, sort_keys=False),
            "text": f"LIBI changed this card on {when} ({entry.get('label') or 'a change'}). Its original is kept - after a "
                    "restart too: Back to the original puts it back."}


def record_version(data: dict, key: str, entry: dict, kind: str, cards: list, before: dict, after: dict,
                   stamp: str) -> dict:
    """[ADDED v3.97.2] ui.versions.json with one more version of a dashboard - and its originals kept for good: the
    dashboard as it was before LIBI's first change (never trimmed, never written over), and each card LIBI changed as
    it was before LIBI's first change of it, with the card LIBI put there (found by it later). kind: a change, a card
    put back (its record goes), the whole dashboard put back (every record goes), an addition (no card record),
    a version put back."""
    boards = data.get("dashboards") if isinstance(data.get("dashboards"), dict) else {}
    kept = [v for v in boards.get(key) or [] if isinstance(v, dict)]
    out = {**data, "libi_ui_versions": 1, "dashboards": {**boards, key: (kept + [{**entry, "stamp": stamp}])[-MAX_VERSIONS:]}}
    originals = dict(data.get("originals") or {}) if isinstance(data.get("originals"), dict) else {}
    if key not in originals:
        # Versions LIBI 3.97.0 and 3.97.1 kept have no original: the oldest of them is the dashboard before LIBI changed
        # it - the dashboard as it is now has been changed by LIBI already.
        oldest = next((v for v in kept if isinstance(v.get("before"), dict)), None)
        if oldest is not None:
            originals[key] = {"stamp": str(oldest.get("stamp") or stamp), "config": copy.deepcopy(oldest["before"])}
        elif kind in ("change", "add"):
            originals[key] = {"stamp": stamp, "config": copy.deepcopy(before)}
    out["originals"] = originals
    by_board = dict(data.get("cards") or {}) if isinstance(data.get("cards"), dict) else {}
    records = [dict(r) for r in by_board.get(key) or [] if isinstance(r, dict)]
    if kind == "restore_dashboard":
        records = []
    for path in cards if kind in ("change", "restore_card") else []:
        was, now = get_at(before, path), get_at(after, path)
        if not isinstance(was, dict):
            continue
        mine = next((r for r in reversed(records) if r.get("libi") == was), None)
        if kind == "restore_card":
            records = [r for r in records if r is not mine]
        elif mine is not None:
            mine.update(libi=copy.deepcopy(now), path=list(path), stamp=stamp)  # changed again: its original stays
        else:
            records.append({"path": list(path), "original": copy.deepcopy(was), "libi": copy.deepcopy(now),
                            "stamp": stamp, "label": entry.get("label") or ""})
    out["cards"] = {**by_board, key: records[-200:]}
    return out


def _thermostat_of(card: Any, entity_id: str) -> bool:
    """[ADDED v3.98.0] Whether the card holds Home Assistant's thermostat card of this device."""
    return any(node.get("type") == "thermostat" and node.get("entity") == entity_id for _path, node in walk(card))


def _card_readings(readings: dict | None) -> dict:
    """[ADDED v3.98.0] entity -> {attribute: helper}, only the readings LIBI's thermostat card takes from a sensor."""
    out = {e: {a: h for a, h in (r or {}).items() if a in LIBI_CARD_READINGS} for e, r in (readings or {}).items()}
    return {e: r for e, r in out.items() if r}


def _faceplate_of(node: Any, readings: dict) -> dict | None:
    """[ADDED v3.98.0] LIBI's modern card of one device whose reading LIBI fixed - a vertical stack of a heading, a gauge
    or a tile of the helper, the device's tile, a history of the helper, and nothing else - as one thermostat card: the
    tile's controls kept (but its set point: the dial is that). None for any other card: nothing of the user's is lost."""
    if not isinstance(node, dict) or node.get("type") != "vertical-stack" or not isinstance(node.get("cards"), list):
        return None
    tiles = [c for c in node["cards"] if isinstance(c, dict) and c.get("type") == "tile"
             and str(c.get("entity", "")).startswith("climate.") and c.get("entity") in readings]
    if len(tiles) != 1:
        return None
    device = tiles[0]
    helpers = set(readings[device["entity"]].values())
    for c in node["cards"]:
        if c is device:
            continue
        kind = c.get("type") if isinstance(c, dict) else None
        if kind == "heading" and not c.get("entities") and not c.get("badges"):
            continue
        if kind in ("gauge", "tile") and c.get("entity") in helpers:
            continue
        if kind == "history-graph" and set(c.get("entities") or []) <= helpers:
            continue
        return None
    out = _as_libi_card({"type": LIBI_CARD, "entity": device["entity"]}, readings[device["entity"]])
    features = [f for f in device.get("features") or [] if isinstance(f, dict) and f.get("type") != "target-temperature"]
    if features:
        out["features"] = copy.deepcopy(features)
    return out


def libi_card(hass: HomeAssistant, card: Any, readings: dict | None = None) -> tuple[dict | None, list]:
    """[ADDED v3.98.0] The card as it is, in one card, its readings from the helpers LIBI made: each thermostat card of a
    device whose reading LIBI fixed becomes LIBI's thermostat card - Home Assistant's own, every option kept, the reading
    read from the helper - and LIBI's modern card of such a device (a gauge above a tile) becomes one thermostat card
    again, its controls kept. readings: entity -> {attribute: helper}. (None, why) when nothing in it needs it."""
    readings = _card_readings(readings)
    if not isinstance(card, dict):
        return None, ["This is not a card."]
    changed: list[str] = []

    def mend(node: Any) -> Any:
        if isinstance(node, list):
            return [mend(item) for item in node]
        if not isinstance(node, dict):
            return node
        whole = _faceplate_of(node, readings)
        if whole is not None:
            changed.append(whole["entity"])
            return whole
        if node.get("type") == "thermostat" and node.get("entity") in readings:
            changed.append(node["entity"])
            return _as_libi_card(node, readings[node["entity"]])
        return {key: mend(value) for key, value in node.items()}

    out = mend(card)
    if not changed:
        return None, ["Nothing on this card reads a device LIBI fixed: it stays as it is."]
    names = ", ".join(sorted(set(changed)))
    return out, [f"One card - Home Assistant's own thermostat card, every option of yours kept: {names} reads its "
                 f"temperature from LIBI's helper. {CARD_FILE_NOTE}"]


def libi_cards_of(cards: list[dict]) -> list[dict]:
    """[ADDED v3.98.0] Every LIBI thermostat card on the dashboards scanned - nested ones too - with its place."""
    out = []
    for item in cards:
        for path, node in walk(item.get("card")):
            if node.get("type") == LIBI_CARD:
                out.append({"dashboard": item["dashboard"], "dashboard_title": item["dashboard_title"],
                            "editable": item["editable"], "path": [*item["path"], *path], "card": node,
                            "label": item["label"]})
    return out


def card_findings(hass: HomeAssistant, card: dict, fixed: dict | None = None,
                  precision: dict[str, Any] | None = None) -> list[dict]:
    """[ADDED v3.97.0] Each thing wrong on one card, worst first, each with the fix LIBI can make (or None)."""
    fixed = fixed or {}
    precision = precision or {}
    out: list[dict] = []
    # [ADDED v3.98.0] LIBI's modern card of a device whose reading LIBI fixed - a gauge above a tile, a frame each - can
    # be one thermostat card again (the user, 2026-11-19: "the original card with the circle was nicer; in one card").
    readings: dict = {}
    for (source, attribute), helper in fixed.items():
        readings.setdefault(source, {})[attribute] = helper
    readings = _card_readings(readings)
    for path, node in walk(card):
        whole = _faceplate_of(node, readings) if readings else None
        if whole is not None:
            helpers = ", ".join(str(whole[k]) for k in LIBI_CARD_READINGS.values() if whole.get(k))
            out.append({"code": "one_card", "level": "idea", "at": path, "fix": {"kind": "libi_card"},
                        "text": "LIBI's modern card: a gauge above a tile, each in a frame of its own. Fix it in this "
                                "card makes it one card again - Home Assistant's own thermostat card, the dial, its "
                                f"reading from {helpers}."})
    for path, node in walk(card):
        kind = node.get("type")
        if kind == LIBI_CARD:
            # [ADDED v3.98.0] LIBI's thermostat card needs its card file, not LIBI (scan says when the file is missing)
            reads = ", ".join(f"its {a.replace('_', ' ')} from {node[k]}" for a, k in LIBI_CARD_READINGS.items()
                              if isinstance(node.get(k), str) and node.get(k))
            out.append({"code": "libi_card", "level": "info", "at": path, "fix": None,
                        "text": "LIBI's thermostat card: Home Assistant's own thermostat card" + (f", {reads}" if reads else "")
                                + ". It needs LIBI's card file (/config/www/libi), a dashboard resource as a HACS card is - "
                                  "it stays and keeps working if LIBI is deleted."})
        elif isinstance(kind, str) and kind.startswith("custom:"):
            if kind.startswith("custom:libi-"):
                fix = ({"kind": "days_row", "entity": node.get("entity"), "at": path}
                       if kind == "custom:libi-days-row" and isinstance(node.get("entity"), str) else None)
                out.append({"code": "libi_dependency", "level": "error", "at": path, "fix": fix,
                            "text": f"Uses LIBI's own {kind}: if LIBI is deleted, this card shows an error in its "
                                    "place. It can be made of Home Assistant's own parts, with nothing changed in "
                                    "the automation."})
            else:
                out.append({"code": "custom_card", "level": "info", "at": path, "fix": None,
                            "text": f"{kind} is a card of a HACS plugin. It does not need LIBI, but it needs that "
                                    "plugin. LIBI designs with Home Assistant's built-in cards only."})
    for eid in card_entities(card):
        state = hass.states.get(eid)
        if state is None:
            out.append({"code": "missing_entity", "level": "warning", "entity": eid, "fix": None,
                        "text": f"{eid} does not exist in Home Assistant: the card shows that it is not available."})
            continue
        if state.state == "unavailable":
            out.append({"code": "unavailable", "level": "warning", "entity": eid, "fix": None,
                        "text": f"{state.name} is unavailable now: its device or integration does not answer."})
            continue
        domain = eid.split(".", 1)[0]
        for attribute in (*READING_ATTRIBUTES.get(domain, ()), None):
            if attribute is None and domain != "sensor":
                continue
            fault = scale_fault(hass, eid, attribute)
            if fault is None:
                continue
            # [ADDED v3.97.3] A reading this card does not show cannot read wrong on it.
            if not reading_shown(card, eid, attribute):
                continue
            what = f"its {attribute.replace('_', ' ')}" if attribute else "its value"
            done = fixed.get((eid, attribute))
            if done:
                # [CHANGED v3.97.3] LIBI's helper holds the reading right, but this card still shows the device's own -
                # said as it is, never "fixed" (the user, 2026-11-19: "it says 201 is fixed to 20.1, and the dashboard
                # still shows 201").
                helper = hass.states.get(done)
                right = (helper.state if helper is not None and helper.state not in ("unavailable", "unknown")
                         else _plain(fault["fixed"]))
                # [CHANGED v3.98.0] A thermostat card keeps its look: LIBI's thermostat card is the same card, reading
                # the helper - the user (2026-11-19): "the original card with the circle was nicer; in one card".
                same = attribute in LIBI_CARD_READINGS and _thermostat_of(card, eid)
                out.append({
                    "code": "implausible_value", "level": "warning", "entity": eid, "attribute": attribute,
                    "fix": {"kind": "libi_card"} if same else ({"kind": "faceplate"} if domain == "climate" else None),
                    "fixed_by": done,
                    "text": (f"{state.name}: this card still shows {what} as the device sends it, "
                             f"{_plain(fault['value'])} {fault['unit']}. {done} holds it right ({right} "
                             f"{fault['unit']}), but this card reads the device itself"
                             + (" - Fix it in this card keeps this card as it is and reads it from there." if same
                                else " - the modern card shows it from there." if domain == "climate"
                                else f" - show {done} in its place."))})
                continue
            out.append({
                "code": "implausible_value", "level": "warning", "entity": eid,
                "attribute": attribute, "fix": fault, "fixed_by": None,
                "text": (f"{state.name}: {what} reads {_plain(fault['value'])} {fault['unit']}, which no "
                         f"{fault['reading']} in a home is - most likely {_plain(fault['fixed'])} {fault['unit']} sent "
                         "without its decimal point.")})
        if domain == "sensor" and _decimals(state.state) >= 3 and precision.get(eid) is None:
            suggest = 1 if reading_kind(state, None) else 2
            out.append({"code": "too_many_decimals", "level": "info", "entity": eid,
                        "fix": {"kind": "precision", "entity": eid, "decimals": suggest},
                        "text": f"{state.name} shows {state.state}: {suggest} decimal{'s' if suggest > 1 else ''} "
                                "would be easier to read. It is the sensor's own setting in Home Assistant."})
        if _looks_like_an_id(state.name, eid):
            area = _area_name(hass, eid)
            out.append({"code": "raw_name", "level": "info", "entity": eid,
                        "fix": {"kind": "rename", "entity": eid, "suggestion": area},
                        "text": f"{eid} is named {state.name}, its id - in Home Assistant, in its history and to voice "
                                "assistants." + (f" It is in the area {area}." if area else "")})
    if card.get("type") == "thermostat" and isinstance(card.get("entity"), str) and hass.states.get(card["entity"]):
        out.append({"code": "old_card", "level": "idea", "fix": {"kind": "faceplate"},
                    "text": "A modern card can do more here: a tile with the temperature, every mode the device has "
                            "and its fan, in a colour of your choice - from Home Assistant's own cards."})
    order = {"error": 0, "warning": 1, "info": 2, "idea": 3}
    return sorted(out, key=lambda f: order.get(f["level"], 9))


def resource_findings(resources: list[dict]) -> list[dict]:
    """[ADDED v3.97.0] A dashboard resource the browser cannot load - its address is no address - and a file loaded twice."""
    items = [item for item in resources or [] if isinstance(item, dict)]

    def _file(url: str) -> str:
        return url.split("?", 1)[0].rsplit("/", 1)[-1]

    def _works(url: str) -> bool:
        return bool(re.match(r"^(/|https?://)", url))

    by_file: dict[str, list[str]] = {}
    for item in items:
        url = str(item.get("url") or "")
        by_file.setdefault(_file(url), []).append(url)
    out = []
    for item in items:
        url = str(item.get("url") or "")
        others = [u for u in by_file.get(_file(url), []) if u != url]
        if not _works(url):
            text = (f"The address {url!r} is no address the browser can load: the dashboard asks for it every time "
                    "and fails.")
            working = [u for u in others if _works(u)]
            if working:
                text += f" The same file is already loaded from {working[0]}."
            out.append({"id": item.get("id"), "url": url, "findings": [{
                "code": "broken_resource", "level": "warning", "text": text,
                "fix": {"kind": "resource_delete", "id": item.get("id")}}]})
        elif any(_works(u) for u in others) and by_file[_file(url)].index(url) > 0:
            out.append({"id": item.get("id"), "url": url, "findings": [{
                "code": "duplicate_resource", "level": "info", "fix": None,
                "text": f"{_file(url)} is loaded twice: also from {others[0]}."}]})
    return out


# ---------------------------------------------------------------------------------------- a value fixed by a helper

def _source(entity_id: str, attribute: str | None) -> str:
    """How a template reads the value: entity and attribute are checked before they get here - no quote can reach it."""
    return f"state_attr('{entity_id}', '{attribute}')" if attribute else f"states('{entity_id}')"


def fix_template(spec: dict) -> str:
    """[ADDED v3.97.0] The template of a value fixed or converted, written by LIBI, never by the model. It reads the
    value, does one sum, rounds it - and when the value is no number (the device is unavailable) it is none, which a
    template sensor shows as unknown, never as 0."""
    source = _source(spec["entity"], spec.get("attribute"))
    decimals = int(spec.get("decimals", 1))
    checks = "is_number(v)"
    head = "{% set v = " + source + " %}"
    kind = spec["kind"]
    if kind == "scale":
        factor = _plain(spec["factor"])
        if spec.get("above") is not None:
            above = _plain(spec["above"])
            value = f"((v | float) / {factor} if (v | float) > {above} else (v | float))"
        else:
            value = f"((v | float) / {factor})"
    elif kind == "multiply":
        rate = spec["rate"]
        if isinstance(rate, str):
            head += "{% set r = states('" + rate + "') %}"
            checks += " and is_number(r)"
            value = "((v | float) * (r | float))"
        else:
            value = f"((v | float) * {_plain(rate)})"
    elif kind == "offset":
        value = f"((v | float) + ({_plain(spec['offset'])}))"
    else:  # round: a value of its own, rounded - an attribute as a sensor
        value = "(v | float)"
    return head + "{{ (" + value + " | round(" + str(decimals) + ")) if " + checks + " else none }}"


def check_fix(hass: HomeAssistant, spec: Any) -> tuple[dict | None, str]:
    """[ADDED v3.97.0] The fix as LIBI will write it, or why it cannot be one. Nothing from the browser goes into a
    template unchecked: an entity id, an attribute and a number each by its own rule."""
    if not isinstance(spec, dict):
        return None, "The fix is not in the expected form."
    kind = spec.get("kind")
    if kind not in ("scale", "multiply", "offset", "round"):
        return None, "A fix divides, multiplies, adds or rounds."
    entity = str(spec.get("entity") or "")
    if not _ENTITY_ID.match(entity):
        return None, "The value to fix is no entity of Home Assistant."
    state = hass.states.get(entity)
    if state is None:
        return None, f"{entity} does not exist in Home Assistant."
    attribute = spec.get("attribute") or None
    if attribute is not None and (not isinstance(attribute, str) or not _ATTRIBUTE.match(attribute)
                                  or attribute not in state.attributes):
        return None, f"{state.name} has no {attribute}."
    decimals = spec.get("decimals", 1)
    if not isinstance(decimals, int) or isinstance(decimals, bool) or not 0 <= decimals <= 4:
        return None, "Decimals are 0 to 4."
    out = {"kind": kind, "entity": entity, "attribute": attribute, "decimals": decimals}
    if kind == "scale":
        factor = _number(spec.get("factor"))
        if factor is None or factor <= 0 or factor == 1:
            return None, "Divide by a number above 0, other than 1."
        out["factor"] = factor
        above = spec.get("above")
        if above is not None:
            above = _number(above)
            if above is None:
                return None, "Divide only above a number."
            out["above"] = above
    elif kind == "multiply":
        rate = spec.get("rate")
        if isinstance(rate, str) and _ENTITY_ID.match(rate):
            if hass.states.get(rate) is None:
                return None, f"{rate} does not exist in Home Assistant."
            out["rate"] = rate
        else:
            rate = _number(rate)
            if rate is None or rate <= 0:
                return None, "Multiply by a number above 0, or by a helper or a sensor that holds one."
            out["rate"] = rate
    elif kind == "offset":
        offset = _number(spec.get("offset"))
        if offset is None or offset == 0:
            return None, "Add a number other than 0 (below 0 takes it away)."
        out["offset"] = offset
    unit = spec.get("unit")
    if unit is not None:
        if not isinstance(unit, str) or len(unit) > 16 or not unit.strip():
            return None, "The unit is a short text, such as °C or ILS."
        out["unit"] = unit.strip()
    name = spec.get("name")
    if name is not None:
        name = " ".join(str(name).split())[:MAX_TEXT]
        if not name:
            return None, "The helper needs a name."
        out["name"] = name
    return out, ""


def _units(hass: HomeAssistant, spec: dict) -> tuple[str | None, str | None, str | None]:
    """unit, device class and state class of the helper, so Home Assistant's own checks of a template sensor hold: a
    temperature in °C with measurement; a currency (ILS, USD) as monetary, which takes no measurement."""
    from homeassistant.components.sensor.const import DEVICE_CLASS_STATE_CLASSES, DEVICE_CLASS_UNITS
    state = hass.states.get(spec["entity"])
    kind = reading_kind(state, spec.get("attribute"))
    unit = spec.get("unit")
    if spec["kind"] == "multiply" and unit and _CURRENCY.match(unit):
        return unit, "monetary", None
    if kind == "temperature":
        unit = unit or _temperature_unit(hass, state)
        device_class = "temperature"
    elif kind == "humidity":
        unit = unit or "%"
        device_class = "humidity"
    else:
        # A conversion (multiply) is a new unit, the one the user names; a fault fixed, an offset or a rounding keeps the
        # value's own unit and class.
        own = state.attributes.get("unit_of_measurement") if not spec.get("attribute") else None
        unit = unit or (own if spec["kind"] != "multiply" else None)
        device_class = (state.attributes.get("device_class") if not spec.get("attribute") and spec["kind"] != "multiply"
                        else None)
    units = DEVICE_CLASS_UNITS.get(device_class) if device_class else None
    if device_class and units is not None and unit not in units:
        device_class = None
    state_class = "measurement"
    if device_class and (allowed := DEVICE_CLASS_STATE_CLASSES.get(device_class)) is not None \
            and state_class not in allowed:
        state_class = None
    return unit or None, device_class, state_class


def fix_name(hass: HomeAssistant, spec: dict) -> str:
    state = hass.states.get(spec["entity"])
    base = str(state.name if state is not None else spec["entity"])
    if spec.get("attribute"):
        return f"{base} - {spec['attribute'].replace('_', ' ')}"[:MAX_TEXT]
    if spec.get("unit"):
        return f"{base} ({spec['unit']})"[:MAX_TEXT]
    return f"{base} - fixed"[:MAX_TEXT]


def existing_fix(hass: HomeAssistant, template: str, kind: str = "sensor") -> str | None:
    """A template helper of this kind that already holds this template: used again, never made twice."""
    from homeassistant.helpers import entity_registry as er
    registry = er.async_get(hass)
    for entry in hass.config_entries.async_entries("template"):
        if entry.options.get("state") == template and entry.options.get("template_type") in (None, kind):
            for ent in er.async_entries_for_config_entry(registry, entry.entry_id):
                if ent.domain == kind:
                    return ent.entity_id
    return None


def fix_plan(hass: HomeAssistant, spec: Any) -> dict:
    """[ADDED v3.97.0] What LIBI would make, shown before anything is made: the template, the helper's name, unit and
    classes, and the value it gives now, rendered by Home Assistant itself."""
    from homeassistant.helpers.template import Template
    checked, why = check_fix(hass, spec)
    if checked is None:
        return {"ok": False, "error": why}
    template = fix_template(checked)
    unit, device_class, state_class = _units(hass, checked)
    try:
        now = Template(template, hass).async_render(parse_result=False)
    except Exception as err:  # noqa: BLE001
        return {"ok": False, "error": f"Home Assistant cannot read this value: {str(err)[:160]}"}
    state = hass.states.get(checked["entity"])
    before = state.attributes.get(checked["attribute"]) if checked.get("attribute") else state.state
    return {"ok": True, "spec": checked, "state": template, "name": checked.get("name") or fix_name(hass, checked),
            "unit_of_measurement": unit, "device_class": device_class, "state_class": state_class,
            "now": str(now).strip(), "before": str(before), "existing": existing_fix(hass, template)}


async def async_create_helper(hass: HomeAssistant, kind: str, data: dict) -> dict:
    """[ADDED v3.97.0] A template helper made through Home Assistant's own config flow - the one Settings > Helpers >
    Template runs: a sensor or a binary sensor. It is Home Assistant's, and stays when LIBI is deleted. Returns the entry
    and the entity it made; a flow that does not finish is aborted and says why."""
    from homeassistant import config_entries
    from homeassistant.data_entry_flow import FlowResultType
    from homeassistant.helpers import entity_registry as er
    flow = hass.config_entries.flow
    result = await flow.async_init("template", context={"source": config_entries.SOURCE_USER})
    flow_id = result.get("flow_id")
    try:
        if result.get("type") != FlowResultType.MENU or kind not in (result.get("menu_options") or []):
            raise ValueError(f"Home Assistant's template helpers offer no {kind} here.")
        result = await flow.async_configure(flow_id, {"next_step_id": kind})
        if result.get("type") != FlowResultType.FORM:
            raise ValueError("Home Assistant did not show the form of a template helper.")
        result = await flow.async_configure(flow_id, {k: v for k, v in data.items() if v not in (None, "")})
        if result.get("type") != FlowResultType.CREATE_ENTRY:
            errors = result.get("errors") or {}
            raise ValueError("Home Assistant refused the helper: " + (", ".join(f"{k}: {v}" for k, v in errors.items())
                                                                       or str(result.get("type"))))
    except Exception as err:
        # A form Home Assistant's own checks refuse raises (its schema, the unit of a device class): the flow is
        # closed, and the refusal said in Home Assistant's words.
        if flow_id and any(p["flow_id"] == flow_id for p in flow.async_progress()):
            flow.async_abort(flow_id)
        if isinstance(err, ValueError) and str(err).startswith("Home Assistant"):
            raise
        raise ValueError(f"Home Assistant refused the helper: {str(err)[:200]}") from err
    entry = result["result"]
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    entity_id = next((e.entity_id for e in entities if e.domain == kind), None)
    return {"entry_id": entry.entry_id, "entity_id": entity_id}


# ---------------------------------------------------------------------------------------- a modern card (deterministic)

def clean_style(style: Any) -> dict:
    """The house style as LIBI uses it: Home Assistant's own colour names, and the ways it knows."""
    out = dict(DEFAULT_STYLE)
    if isinstance(style, dict):
        if style.get("color") in HA_COLORS:
            out["color"] = style["color"]
        if style.get("modes") in STYLE_MODES:
            out["modes"] = style["modes"]
        for key in ("heading", "gauge"):
            if isinstance(style.get(key), bool):
                out[key] = style[key]
        if style.get("history") in STYLE_HISTORY and not isinstance(style.get("history"), bool):
            out["history"] = style["history"]
    return out


def _supports(state, bit: int) -> bool:
    try:
        return bool(int(state.attributes.get("supported_features") or 0) & bit)
    except (TypeError, ValueError):
        return False


def _has_all(state, mask: int) -> bool:
    """[ADDED v3.99.1] Every feature of mask - as Home Assistant checks the features an action needs."""
    try:
        return (int(state.attributes.get("supported_features") or 0) & mask) == mask
    except (TypeError, ValueError):
        return False


def _platform(hass: HomeAssistant, entity_id: str) -> str:
    """[ADDED v3.99.1] The integration an entity is of ('' when it is in no registry): which keys its remote takes."""
    from homeassistant.helpers import entity_registry as er
    entry = er.async_get(hass).async_get(entity_id)
    return entry.platform if entry else ""


def _features(hass: HomeAssistant, entity_id: str, style: dict, keep: list | None = None) -> list[dict]:
    """The tile features of what a device really has: its modes, fan modes and swing modes as it lists them, its
    brightness, its position. keep: the features its card already had - each one stays."""
    state = hass.states.get(entity_id)
    domain = entity_id.split(".", 1)[0]
    attrs = state.attributes if state is not None else {}
    out: list[dict] = []
    if domain == "climate":
        out.append({"type": "target-temperature"})
        if attrs.get("hvac_modes"):
            out.append({"type": "climate-hvac-modes", "style": style["modes"], "hvac_modes": list(attrs["hvac_modes"])})
        for key, kind in (("fan_modes", "climate-fan-modes"), ("swing_modes", "climate-swing-modes"),
                          ("preset_modes", "climate-preset-modes")):
            if attrs.get(key):
                out.append({"type": kind, "style": "dropdown", key: list(attrs[key])})
    elif domain == "light":
        modes = set(attrs.get("supported_color_modes") or [])
        if modes - {"onoff"}:
            out.append({"type": "light-brightness"})
        if "color_temp" in modes:
            out.append({"type": "light-color-temp"})
    elif domain == "cover" and attrs.get("device_class") not in ("garage", "gate", "door"):
        # A blind or a shutter: open, close and its position on the card. A garage door, a gate or a door gets none from
        # LIBI - one tap would move it (CLAUDE.md RULE 9); its own dialog has them, behind a tap on the tile.
        out.append({"type": "cover-open-close"})
        if _supports(state, 4):
            out.append({"type": "cover-position"})
    elif domain == "fan":
        if _supports(state, 1):
            out.append({"type": "fan-speed"})
    elif domain in ("input_number", "number"):
        out.append({"type": "numeric-input"})
    elif domain in ("input_select", "select"):
        out.append({"type": "select-options"})
    elif domain == "media_player":
        if _supports(state, 4):
            out.append({"type": "media-player-volume-slider"})
    elif domain == "humidifier":
        out.append({"type": "target-humidity"})
    # What the card had and LIBI did not add: kept - a choice of the user's (the modes of the user's AC card).
    types = {f["type"] for f in out}
    for feature in keep or []:
        if isinstance(feature, dict) and feature.get("type") in FEATURES and feature["type"] not in types:
            out.append(copy.deepcopy(feature))
            types.add(feature["type"])
        elif isinstance(feature, dict) and feature.get("type") in types:
            for i, mine in enumerate(out):
                if mine["type"] == feature["type"]:
                    # The modes the user chose on the card win over the device's whole list.
                    for key in ("hvac_modes", "fan_modes", "swing_modes", "preset_modes"):
                        if isinstance(feature.get(key), list) and feature[key]:
                            out[i] = {**mine, key: list(feature[key])}
    return out


def faceplate(hass: HomeAssistant, entity_id: str, style: Any = None, readings: dict | None = None,
              keep: list | None = None) -> dict:
    """[ADDED v3.97.0] One device as a modern card of Home Assistant's own: a heading with its area, a gauge for a
    reading LIBI fixed (big, easy to see), and a tile in the house colour with every control the device has.
    readings: attribute -> the helper that holds it fixed (the AC's indoor temperature). The words are the entity's own
    and Home Assistant's: no word in here is LIBI's."""
    style = clean_style(style)
    readings = readings or {}
    state = hass.states.get(entity_id)
    domain = entity_id.split(".", 1)[0]
    tile: dict[str, Any] = {"type": "tile", "entity": entity_id, "color": style["color"], "vertical": False}
    features = _features(hass, entity_id, style, keep)
    if features:
        tile["features"] = features
    cards: list[dict] = []
    area = _area_name(hass, entity_id) if style["heading"] else ""
    if area and state is not None and area != state.name:
        cards.append({"type": "heading", "heading": area, "heading_style": "title",
                      "icon": state.attributes.get("icon") or _ICONS.get(domain, "mdi:home")})
    temperature = readings.get("current_temperature")
    if domain == "climate":
        if temperature and style["gauge"]:
            unit = _temperature_unit(hass, state) if state is not None else "°C"
            low, high = (10, 35) if unit == "°C" else (50, 95)
            # [CHANGED v3.97.1] One hue, light to full - the user (2026-11-19): "softer, not like a traffic light".
            light, soft, deep, full = shades(style["color"])
            cards.append({"type": "gauge", "entity": temperature, "min": low, "max": high, "needle": True,
                          "segments": [{"from": low, "color": light},
                                       {"from": 18 if unit == "°C" else 64, "color": soft},
                                       {"from": 26 if unit == "°C" else 79, "color": deep},
                                       {"from": 30 if unit == "°C" else 86, "color": full}]})
            tile["state_content"] = ["state"]
        elif temperature:
            cards.append({"type": "tile", "entity": temperature, "color": style["color"], "vertical": False})
            tile["state_content"] = ["state"]
        elif state is not None and scale_fault(hass, entity_id, "current_temperature") is None:
            tile["state_content"] = ["state", "current_temperature"]
        else:
            # The device's own reading is wrong and nothing fixes it yet: not shown, rather than shown wrong.
            tile["state_content"] = ["state"]
        # [CHANGED v3.97.3] The tile says its mode only: the room's temperature is above it, the set point is its own
        # control's - one number each (the user, 2026-11-19: "the preview shows the temperature wrong" - Off - 20 C
        # beside the room's 23.0).
    cards.append(tile)
    # [ADDED v3.97.1] The history of the reading LIBI fixed, under it all, when the house style asks for it.
    if temperature and style["history"]:
        cards.append({"type": "history-graph", "entities": [temperature], "hours_to_show": style["history"]})
    return cards[0] if len(cards) == 1 else {"type": "vertical-stack", "cards": cards}


def redesign(hass: HomeAssistant, card: Any, style: Any = None, readings: dict | None = None) -> tuple[dict | None, list]:
    """[ADDED v3.97.0] A card as LIBI's modern form of it, made of Home Assistant's own cards, and what it could not keep.
    readings: entity_id -> {attribute: helper}. A card of one device is that device's faceplate; an entities card is a
    heading and a grid of faceplates; a stack keeps its stack."""
    readings = readings or {}
    notes: list[str] = []
    if not isinstance(card, dict):
        return None, ["This is no card."]
    kind = card.get("type")
    if isinstance(kind, str) and kind.startswith("custom:libi-"):
        return None, [f"{kind} is LIBI's own: convert it to Home Assistant's parts first."]
    if kind in ("vertical-stack", "horizontal-stack", "grid"):
        children = []
        for child in card.get("cards") or []:
            out, more = redesign(hass, child, style, readings)
            notes += more
            if out is not None:
                children.append(out)
        if not children:
            return None, notes or ["Nothing in this stack has a modern form."]
        return {**{k: v for k, v in card.items() if k in ("type", "columns", "square", "title")}, "cards": children}, notes
    if kind in ("entities", "glance"):
        tiles = []
        for row in card.get("entities") or []:
            eid = row if isinstance(row, str) else (row.get("entity") if isinstance(row, dict) else None)
            if isinstance(row, dict) and str(row.get("type", "")).startswith("custom:libi-"):
                notes.append(f"{row['type']} (the days) stays out: convert it to Home Assistant's parts first.")
                continue
            if not (isinstance(eid, str) and hass.states.get(eid)):
                if isinstance(row, dict) and row.get("type") not in (None, "divider", "section"):
                    notes.append(f"A row of the kind {row.get('type')} has no tile: it is left out.")
                continue
            tiles.append(faceplate(hass, eid, {**clean_style(style), "heading": False}, readings.get(eid),
                                   keep=row.get("features") if isinstance(row, dict) else None))
        if not tiles:
            return None, notes or ["Nothing in this card has a modern form."]
        cards = []
        if isinstance(card.get("title"), str) and card["title"].strip():
            cards.append({"type": "heading", "heading": card["title"].strip()[:MAX_TEXT], "heading_style": "title"})
        cards.append({"type": "grid", "columns": 2 if len(tiles) > 1 else 1, "square": False, "cards": tiles})
        return (cards[0] if len(cards) == 1 else {"type": "vertical-stack", "cards": cards}), notes
    entity = card.get("entity")
    if isinstance(entity, str) and hass.states.get(entity):
        return faceplate(hass, entity, style, readings.get(entity), keep=card.get("features")), notes
    return None, [f"LIBI has no modern form for a {kind or 'card'} card yet."]


# ---------------------------------------------------------------------------------------- what a card may hold

def clean_card(hass: HomeAssistant, card: Any, allowed: set[str] | frozenset[str],
               apps: dict[str, list[str]] | None = None,
               leave_out: bool = False) -> tuple[dict | None, list[str], list[str]]:
    """[ADDED v3.97.0] A card as LIBI may hand it over: Home Assistant's built-in types only - never custom:, the user's
    condition - only the entities in allowed, no template, no address, no style, and a tap that moves a lock, an alarm,
    a cover, a valve or a siren asks first. Returns the card, what is wrong with it (nothing given back then) and notes.
    It checks, and changes only what is safe to change: the styles taken away, the confirmations added.
    [CHANGED v3.98.1] LIBI's thermostat card too (its file stays without LIBI), its background a colour LIBI checks; and
    never a card Home Assistant would refuse - one without what it needs (CARD_NEEDS), or of another kind of device.
    [CHANGED v3.99.2] apps: the apps each TV lists now (async_apps) - the only ones a tap may open.
    [CHANGED v3.99.4] leave_out: a card of a stack or a grid that LIBI cannot take is left out, and the notes say which
    and why (_leave_out); the card itself, or a stack with nothing left of it, is still refused."""
    errors: list[str] = []
    notes: list[str] = []
    if not isinstance(card, dict):
        return None, ["The answer holds no card."], notes
    try:
        size = len(json.dumps(card))
    except (TypeError, ValueError):
        return None, ["The card is not plain data."], notes
    if size > MAX_CARD_BYTES:
        return None, ["The card is far too big for one card."], notes
    out = _clean(hass, card, "card", "card", allowed, errors, notes, 0, apps=apps or {}, leave_out=leave_out)
    return (None if errors else out), errors, notes


def _clean(hass, node, ctx, where, allowed, errors, notes, depth, apps, leave_out=False):
    if depth > MAX_DEPTH:
        errors.append(f"{where}: nested too deeply.")
        return None
    if isinstance(node, list):
        # [ADDED v3.99.4] the cards of a stack or a grid, each on its own: one LIBI cannot take is left out, and said so
        if leave_out and ctx == "card":
            return _leave_out(hass, node, where, allowed, errors, notes, depth, apps)
        return [_clean(hass, item, ctx, f"{where}[{i}]", allowed, errors, notes, depth + 1, apps=apps,
                       leave_out=leave_out) for i, item in enumerate(node)]
    if isinstance(node, str):
        if "{{" in node or "{%" in node:
            errors.append(f"{where}: a template - LIBI writes no template the model chose.")
        return node[:MAX_CONTENT]
    if not isinstance(node, dict):
        return node
    kind = node.get("type")
    # [ADDED v3.98.1] LIBI's thermostat card: its file stays on the dashboards when LIBI is deleted, as a HACS card's does.
    own = ctx == "card" and kind == LIBI_CARD
    if isinstance(kind, str) and kind.startswith("custom:") and not own:
        errors.append(f"{where}: {kind} is a custom card, which does not work without its plugin; Home Assistant's "
                      "built-in cards only - or LIBI's thermostat card.")
        return None
    if ctx == "card" and kind not in CARD_TYPES and not own:
        # [CHANGED v3.97.1] Short - the list of the cards is the model's to know (AI_PROMPT), not the user's to read.
        errors.append(f"{where}: a card with no type" if kind is None
                      else f"{where}: {kind!r} is not one of Home Assistant's built-in cards LIBI uses")
        return None
    if ctx == "row" and kind is not None and kind not in ROW_TYPES:
        errors.append(f"{where}: a row of the kind {kind!r} is not one of Home Assistant's.")
        return None
    if ctx == "feature" and kind not in FEATURES:
        errors.append(f"{where}: {kind!r} is not one of the tile's features.")
        return None
    if ctx == "badge" and kind is not None and kind not in BADGE_TYPES:
        errors.append(f"{where}: a badge of the kind {kind!r} is not one of Home Assistant's.")
        return None
    out: dict[str, Any] = {}
    for key, value in node.items():
        key = str(key)
        at = f"{where}.{key}"
        if key == "style" and ctx == "feature":
            # A feature's own option - its modes as icons or as a list - not a style of a plugin.
            if value in STYLE_MODES:
                out[key] = value
            continue
        if key in _DROPPED_KEYS:
            notes.append(f"{at}: styles need a plugin; left out.")
            continue
        if key in _FORBIDDEN_KEYS:
            errors.append(f"{at}: an address or an image the model chose is not taken.")
            continue
        if ctx == "card" and key in LIBI_CARD_READINGS.values():
            # [ADDED v3.98.1] The sensor one reading of LIBI's thermostat card is read from: a sensor of this card.
            if own and isinstance(value, str) and value in allowed and value.startswith("sensor."):
                out[key] = value
            elif own:
                errors.append(f"{at}: {value!r} is not a sensor of this card.")
            else:
                notes.append(f"{at}: only LIBI's thermostat card reads a reading from a sensor; left out.")
            continue
        if ctx == "card" and key in LIBI_CARD_LOOK:
            # [ADDED v3.98.1] A background: LIBI's thermostat card's own, in a colour LIBI checks - never CSS of the model's.
            # [CHANGED v3.99.0] Its buttons' colour the same way.
            if own and is_colour(value):
                out[key] = value
            elif own:
                notes.append(f"{at}: {value!r} is not one of Home Assistant's colours or #rrggbb; left out.")
            elif key == "background":
                notes.append(f"{at}: Home Assistant's own cards have no background colour - their frame is the theme's; "
                             "LIBI's thermostat card has one. Left out.")
            else:
                notes.append(f"{at}: Home Assistant's own cards have no colour of their buttons - they follow the theme "
                             "and the device; LIBI's thermostat card has one. Left out.")
            continue
        if key in ("entity", "entity_id") and not isinstance(value, (dict, list)):
            if not (isinstance(value, str) and value in allowed):
                errors.append(f"{at}: {value!r} is not an entity of this card.")
                continue
            out[key] = value
        elif key == "entities" and isinstance(value, list):
            items = []
            for i, item in enumerate(value):
                if isinstance(item, str):
                    if item not in allowed:
                        errors.append(f"{at}[{i}]: {item!r} is not an entity of this card.")
                        continue
                    items.append(item)
                else:
                    items.append(_clean(hass, item, "row", f"{at}[{i}]", allowed, errors, notes, depth + 1, apps=apps,
                                        leave_out=leave_out))
            out[key] = items
        elif key in ("cards", "card"):
            out[key] = _clean(hass, value, "card", at, allowed, errors, notes, depth + 1, apps=apps,
                              leave_out=leave_out)
        elif key == "features":
            out[key] = _clean(hass, value if isinstance(value, list) else [], "feature", at, allowed, errors, notes,
                              depth + 1, apps=apps, leave_out=leave_out)
        elif key == "badges":
            out[key] = _clean(hass, value if isinstance(value, list) else [], "badge", at, allowed, errors, notes,
                              depth + 1, apps=apps, leave_out=leave_out)
        elif key in ACTION_KEYS:
            out[key] = _clean_action(hass, value, node, at, allowed, errors, apps=apps)
        elif key == "color":
            # [CHANGED v3.99.7] or #rrggbb: Home Assistant's own cards draw it as it is - a colour the user chose
            if is_colour(value) or value == "state":
                out[key] = value
            else:
                notes.append(f"{at}: {value!r} is not one of Home Assistant's colours or #rrggbb; left out.")
        elif key == "segments" and isinstance(value, list):
            segs = []
            for seg in value:
                if isinstance(seg, dict) and _number(seg.get("from")) is not None and (
                        seg.get("color") in SEGMENT_COLORS or _HEX.match(str(seg.get("color") or ""))):
                    segs.append({"from": _number(seg["from"]), "color": seg["color"]})
            out[key] = segs
        elif key in ("name", "title", "heading", "label") and isinstance(value, str):
            if "{{" in value or "{%" in value:
                errors.append(f"{at}: a template - LIBI writes no template the model chose.")
                continue
            out[key] = value[:MAX_TEXT]
        else:
            out[key] = _clean(hass, value, "value", at, allowed, errors, notes, depth + 1, apps=apps,
                              leave_out=leave_out)
    # A feature belongs to the tile's entity: the modes of an AC on a light are no feature of it.
    if ctx == "card" and isinstance(out.get("entity"), str) and isinstance(out.get("features"), list):
        domain = out["entity"].split(".", 1)[0]
        for i, feature in enumerate(out["features"]):
            if isinstance(feature, dict) and feature.get("type") in FEATURES and domain not in FEATURES[feature["type"]]:
                errors.append(f"{where}.features[{i}]: {feature['type']} is no feature of a {domain}.")
    if ctx == "card":
        # [ADDED v3.98.1] What Home Assistant refuses, refused here: a card without what it needs, or of a device of
        # another kind - it would draw "Configuration error" in its place (the user's AI card, 2026-11-22: a tile alone).
        missing = [key for key in CARD_NEEDS.get(kind, ()) if node.get(key) in (None, "", [], {})]
        if missing:
            errors.append(f"{where}: a {kind} card needs its {' and its '.join(missing)} - Home Assistant draws "
                          "\"Configuration error\" without it.")
        entity = out.get("entity")
        if isinstance(entity, str) and kind in CARD_DOMAINS and entity.split(".", 1)[0] not in CARD_DOMAINS[kind]:
            errors.append(f"{where}: a {kind} card is for a {' or a '.join(CARD_DOMAINS[kind])} - not {entity}.")
    return out


def _leave_out(hass, cards, where, allowed, errors, notes, depth, apps) -> list:
    """[ADDED v3.99.4] The cards of a stack or a grid, each checked on its own - the user (2026-11-27), of a TV remote
    refused for a button: "do only what can be done". A card LIBI cannot take is left out, and the notes say which and
    why; its own notes go with it. None left: the stack is refused - LIBI takes nothing of it."""
    kept = []
    for i, card in enumerate(cards):
        wrong: list[str] = []
        said: list[str] = []
        out = _clean(hass, card, "card", f"{where}[{i}]", allowed, wrong, said, depth + 1, apps=apps, leave_out=True)
        if wrong:
            notes.append(f"LIBI left out {_card_said(card)}: " + " ".join(e.split(": ", 1)[-1] for e in wrong[:2]))
        else:
            kept.append(out)
            notes.extend(said)
    if cards and not kept:
        errors.append(f"{where}: LIBI can take none of its cards.")
    return kept


def _card_said(card: Any) -> str:
    """[ADDED v3.99.4] A card as a note names it: its kind, and its name, title or entity when it has one."""
    if not isinstance(card, dict):
        return "a part of the card"
    kind = card["type"][:40] if isinstance(card.get("type"), str) else "card"
    name = next((card[k][:60] for k in ("name", "title", "entity") if isinstance(card.get(k), str) and card[k]), "")
    return f"the {kind} card {name!r}" if name else f"a {kind} card"


def is_colour(value: Any) -> bool:
    """[ADDED v3.98.1] One of Home Assistant's colour names, or #rrggbb - nothing else reaches a card's style."""
    return isinstance(value, str) and (value in HA_COLORS or re.fullmatch(r"#[0-9a-fA-F]{6}", value) is not None)


def _plain_data(data: Any, depth: int = 0) -> bool:
    """The data of a tap: plain values, a list of them, or one mapping of them (a script's variables) - and no template."""
    if isinstance(data, str):
        return "{{" not in data and "{%" not in data
    if isinstance(data, (int, float, bool)) or data is None:
        return True
    if isinstance(data, list):
        return depth < 2 and all(_plain_data(v, depth + 1) for v in data)
    if isinstance(data, dict):
        return depth < 2 and all(isinstance(k, str) and _plain_data(v, depth + 1) for k, v in data.items())
    return False


def _clean_action(hass, action, owner, where, allowed, errors, apps):
    """A tap: more information, toggle, nothing, a dashboard of the user's, or the entity's own action on an entity of
    this card. A lock, an alarm, a cover, a valve or a siren asks first. [CHANGED v3.99.2] apps: see clean_card."""
    if not isinstance(action, dict):
        errors.append(f"{where}: an action is a mapping.")
        return None
    kind = action.get("action")
    if kind not in ACTIONS:
        errors.append(f"{where}: the action {kind!r} is not one LIBI writes ({', '.join(ACTIONS)}).")
        return None
    out = {"action": kind}
    entity = owner.get("entity") if isinstance(owner.get("entity"), str) else None
    if kind == "navigate":
        path = str(action.get("navigation_path") or "")
        if not _NAV_PATH.match(path):
            errors.append(f"{where}: a dashboard of this Home Assistant is a path such as /lovelace/home.")
            return None
        out["navigation_path"] = path
        return out
    if kind in ("perform-action", "call-service"):
        service = str(action.get("perform_action") or action.get("service") or "")
        data = action.get("data") or action.get("service_data") or {}
        target = action.get("target") or {}
        if not isinstance(data, dict):
            # [ADDED v3.99.1] a list here was read as a mapping a line later - an error, never a crash
            errors.append(f"{where}: the data of an action is a mapping.")
            return None
        targets = []
        for source in (data, target):
            value = source.get("entity_id") if isinstance(source, dict) else None
            targets += value if isinstance(value, list) else ([value] if value else [])
        if not targets and entity:
            targets = [entity]
        if not re.fullmatch(r"[a-z0-9_]+\.[a-z0-9_]+", service) or not hass.services.has_service(*service.split(".", 1)):
            errors.append(f"{where}: {service!r} is no action of this Home Assistant.")
            return None
        if not targets or any(not isinstance(t, str) or t not in allowed for t in targets):
            errors.append(f"{where}: an action runs on an entity of this card only.")
            return None
        if any(t.split(".", 1)[0] != service.split(".", 1)[0] for t in targets):
            errors.append(f"{where}: {service} is not an action of {targets[0]} - a tap runs the entity's own action.")
            return None
        if not _plain_data(data):
            errors.append(f"{where}: the data of an action is plain values - no template, nothing nested deeper.")
            return None
        out = {"action": "perform-action", "perform_action": service, "target": {"entity_id": targets}}
        # [CHANGED v3.99.1] A media player's or a remote's: one of its actions, with only its own values.
        extra, why = _device_action(hass, service, targets, {k: v for k, v in data.items() if k != "entity_id"}, apps)
        if extra is None:
            errors.append(f"{where}: {why}")
            return None
        if extra:
            out["data"] = extra
        if any(t.split(".", 1)[0] in SENSITIVE_DOMAINS for t in targets):
            out["confirmation"] = True
        return out
    if kind == "toggle" and entity and entity.split(".", 1)[0] in SENSITIVE_DOMAINS:
        out["confirmation"] = True
    return out


def _device_action(hass: HomeAssistant, service: str, targets: list[str], data: dict,
                   apps: dict[str, list[str]]) -> tuple[dict | None, str]:
    """[ADDED v3.99.1] A media player's or a remote's action as a card may call it: one the device has, with only its own
    values - a key of its remote, a channel by its number, one of its apps, sources or sound modes. Returns the data to
    write, or None and why. Another domain's data stays as the checks before left it."""
    domain, name = service.split(".", 1)
    if domain == "media_player":
        return _media_action(hass, name, targets, data, apps)
    if domain == "remote":
        return _remote_action(hass, name, targets, data)
    return data, ""


def _takes(service: str, takes: set[str], data: dict) -> str:
    """[ADDED v3.99.1] Why data holds what an action does not take on a card ('' when it holds nothing else)."""
    more = sorted(set(data) - takes)
    return f"{service} takes {' and '.join(sorted(takes)) or 'no data'} on a card - not {', '.join(more)}." if more else ""


def _media_action(hass: HomeAssistant, name: str, targets: list[str], data: dict,
                  apps: dict[str, list[str]]) -> tuple[dict | None, str]:
    """[ADDED v3.99.1] A media player's: an action it has (MEDIA_ACTIONS, its features), a source or a sound mode of its
    own list, and a channel by its number on a TV that turns to one - never an app, a file or an address to play.
    [CHANGED v3.99.2] And one of the TV's own apps by its name, exactly as the TV lists it (apps), on a TV that opens
    an app so (APPS_BY_NAME) - never an app id or an address the model chose.
    [CHANGED v3.99.4] The name the model gives is the TV's own one that reads the same (_app_of), and the card writes
    the TV's own; what a mute button is, said when the model makes one of volume_mute."""
    if name not in MEDIA_ACTIONS:
        return None, f"media_player.{name} is not an action LIBI puts on a card - one of {', '.join(MEDIA_ACTIONS)}."
    needs, value = MEDIA_ACTIONS[name]
    why = _takes(f"media_player.{name}", {"media_content_type", "media_content_id"} if name == "play_media"
                 else ({value} if value else set()), data)
    if why:
        return None, why
    out = dict(data)
    if name == "volume_mute" and not isinstance(data.get(value), bool):
        # [CHANGED v3.99.4] and what a mute button is - the model made one of this with no value (2026-11-27)
        return None, ("media_player.volume_mute takes is_volume_muted: true or false - it turns the sound off, or on, "
                      "never back again: a mute button that does both is the key VOLUME_MUTE of the TV's remote, when "
                      "its remote has keys.")
    if name == "play_media":
        kind, content = data.get("media_content_type"), data.get("media_content_id")
        content = str(content) if isinstance(content, int) and not isinstance(content, bool) else content
        if not isinstance(content, str) or not ((kind == "channel" and _CHANNEL.fullmatch(content))
                                                or (kind == "app" and content)):
            return None, ("media_player.play_media on a card turns a TV to a channel by its number, or opens one of "
                          "the TV's own apps by its name - media_content_type: channel or app; never an address.")
        out = {"media_content_type": kind, "media_content_id": content}
    wanted, chosen = out.get("media_content_id"), None
    for eid in targets:
        state = hass.states.get(eid)
        if state is None:
            return None, f"{eid} is not in Home Assistant now."
        if not any(_has_all(state, mask) for mask in needs):
            return None, f"{eid} has no {name.replace('_', ' ')}: media_player.{name} is not one of its actions."
        if name == "play_media" and out["media_content_type"] == "channel" and _platform(hass, eid) not in CHANNEL_BY_NUMBER:
            return None, f"{eid} is not a TV LIBI turns to a channel by its number."
        if name == "play_media" and out["media_content_type"] == "app":
            listed = apps.get(eid) if _platform(hass, eid) in APPS_BY_NAME else None
            if not listed:
                return None, f"{eid} opens no app by its name that LIBI can read: a card opens none on it."
            # [CHANGED v3.99.4] the TV's own name of the app the model named - the user's YouTube was refused twice
            found = _app_of(listed, wanted)
            if len(found) > 1:
                return None, f"{wanted!r} reads as {len(found)} of {eid}'s apps: a card opens none of them by it."
            if not found:
                alike = _alike(listed, wanted)
                return None, (f"{wanted!r} is not one of {eid}'s apps: a card opens no other."
                              + (f" Its apps of a name like it: {', '.join(repr(a) for a in alike)}." if alike else ""))
            if chosen is not None and found[0] != chosen:
                return None, f"{eid} writes {wanted!r} otherwise than the tap's other TV: a tap opens it on one."
            chosen = found[0]
        if name in ("select_source", "select_sound_mode"):
            options = state.attributes.get(f"{value}_list")
            if data.get(value) not in (options if isinstance(options, list) else []):
                return None, f"{data.get(value)!r} is not one of {eid}'s {value.replace('_', ' ')}s."
    if chosen is not None:
        out["media_content_id"] = chosen
    return out, ""


def _key(command: str) -> str:
    """[ADDED v3.99.1] A key as its library reads it: in capitals, without "KEYCODE_"."""
    name = command.strip().upper()
    return name[len("KEYCODE_"):] if name.startswith("KEYCODE_") else name


def _remote_action(hass: HomeAssistant, name: str, targets: list[str], data: dict) -> tuple[dict | None, str]:
    """[ADDED v3.99.1] A remote's: on, off, or keys its integration takes (REMOTE_KEYS) - an app of its own list
    (activity_list). Never a command LIBI does not know, text, an address, nor teaching or deleting its commands."""
    if name not in REMOTE_ACTIONS:
        return None, (f"remote.{name} is not an action LIBI puts on a card - a card never teaches a remote, nor deletes "
                      "what it learned.")
    why = _takes(f"remote.{name}", {"send_command": {"command"}, "turn_on": {"activity"}}.get(name, set()), data)
    if why:
        return None, why
    out = dict(data)
    commands: list = []
    keys: list[str] = []
    if name == "send_command":
        given = data.get("command")
        commands = [given] if isinstance(given, str) else given
        if not (isinstance(commands, list) and 1 <= len(commands) <= MAX_KEYS and all(isinstance(c, str) for c in commands)):
            return None, f"remote.send_command takes command: one key, or a list of up to {MAX_KEYS}."
        keys = [_key(c) for c in commands]
        out = {"command": keys[0] if isinstance(given, str) else keys}
    for eid in targets:
        state = hass.states.get(eid)
        if state is None:
            return None, f"{eid} is not in Home Assistant now."
        if name == "send_command":
            platform = _platform(hass, eid)
            known = REMOTE_KEYS.get(platform)
            if not known:
                return None, f"LIBI knows no keys of {eid} ({platform or 'no integration'}): a card sends it none."
            wrong = [c for c, k in zip(commands, keys, strict=True) if k not in known]
            if wrong:
                return None, f"{wrong[0]!r} is not a key of {eid} - one of its keys only."
        if name == "turn_on" and "activity" in data:
            apps = state.attributes.get("activity_list")
            if data["activity"] not in (apps if isinstance(apps, list) else []):
                return None, f"{data['activity']!r} is not one of {eid}'s apps (its activity_list): a card opens no other."
    return out, ""


# ---------------------------------------------------------------------------------------- the AI's design

# [CHANGED v3.98.1] The card is YAML text. A model that fills a JSON schema (Gemini) writes only the keys the schema
# names: the card came back as {} (2026-11-19, no key named) and then as {"type": "tile"} alone (2026-11-22, only the
# type named) - "Configuration error" for the user's yellow background. Text it writes whole; model_card reads it.
AI_SCHEMA = {
    "type": "object",
    "properties": {
        "card": {"type": "string"},
        "notes": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["card"],
}

AI_PROMPT = """You design ONE dashboard card for Home Assistant: from Home Assistant's BUILT-IN cards, or LIBI's own
thermostat card (below).
Answer one JSON object: {"card": "<the card's YAML>", "notes": ["one short line per thing worth saying"]}.
"card" is ONE string: the card's whole YAML, as a user pastes it in Home Assistant's card editor - every key and value
of it. Every card in it has its own "type" - the outer one and every card inside it. For example:
{"card": "type: vertical-stack\\ncards:\\n  - type: gauge\\n    entity: sensor.room_temperature\\n    min: 10\\n    max: 35\\n    needle: true\\n    segments:\\n      - from: 10\\n        color: '#bbdefb'\\n      - from: 18\\n        color: '#90caf9'\\n  - type: tile\\n    entity: climate.room\\n    color: blue\\n    features:\\n      - type: target-temperature\\n  - type: history-graph\\n    entities:\\n      - sensor.room_temperature\\n    hours_to_show: 6\\n",
 "notes": ["..."]}

What Home Assistant's built-in cards can and cannot do - say it in notes when the user asks for what they cannot:
- Each card draws its own frame. A vertical-stack shows its cards one under the other, each in its frame: two cards
  never share one frame without a plugin, and a plugin is not allowed. When the user asks for ONE card, use as few
  cards as possible: a sensor's tile with the "trend-graph" feature (hours_to_show) shows the value and its history in
  one card; a climate tile carries the setpoint, the modes and the fan.
- A history of N hours: a "history-graph" card (hours_to_show: N), or "trend-graph" on a sensor's tile.
- Soft colours: a gauge's segments in light shades of one hue (#rrggbb); a tile's or a button's colour is one of Home
  Assistant's names or #rrggbb.
- A background colour, or buttons of a colour: Home Assistant's built-in cards have neither - their frame is the
  theme's, their buttons follow the theme and the device. LIBI's thermostat card has both.

LIBI's thermostat card - type: custom:libi-thermostat-card - IS Home Assistant's thermostat card, the dial, with every
option of a thermostat card, and these of its own:
- current_temperature_entity, current_humidity_entity: the helper that holds the device's reading right (the
  device's "fixed_by" below) - the dial shows the reading from it.
- background: the card's background - one of Home Assistant's colour names above, or #rrggbb. A name is Home
  Assistant's full colour (yellow is #ffeb3b, a strong yellow); a light, pale or soft shade is #rrggbb, never a name -
  light yellow #fff9c4, paler still #fffde7, light blue #e1f5fe, light green #e8f5e9, light pink #fce4ec, light grey
  #f5f5f5. Its words turn dark or light by themselves, to read on it.
- buttons: the colour of its buttons - the + and the -, the button of more information, and the chosen one of each
  row of modes and settings, which shows a white icon on it: a full colour, not a pale one. One of Home Assistant's
  colour names above, or #rrggbb. Without it they follow the device's mode, as the dial does; the dial keeps its own
  colours either way. Home Assistant's light blue is light-blue (#03a9f4); the blue of its own buttons is primary.
It is drawn by LIBI's card file, which stays among the dashboard resources if LIBI is removed, as a HACS card's does.
Use it for a thermostat whose reading LIBI fixed, or a thermostat with a background or buttons of a colour; when the
current card is one, keep it one.

A TV's remote is made of Home Assistant's own cards, no plugin: a grid of button cards (type: button - built in, not
the plugin button-card), one button for each key, under the TV's media control or tile.
- A key: an icon (mdi:chevron-up, mdi:chevron-down, mdi:chevron-left, mdi:chevron-right, mdi:circle-medium for OK,
  mdi:arrow-left for back, mdi:home, mdi:volume-plus, mdi:volume-minus, mdi:volume-off, mdi:power ...), show_name:
  false or a short name, and tap_action: perform-action remote.send_command on the TV's remote with data: {command:
  one of the remote's "keys" below}. The arrows and OK are DPAD_UP, DPAD_DOWN, DPAD_LEFT, DPAD_RIGHT and DPAD_CENTER;
  the next and the previous channel CHANNEL_UP and CHANNEL_DOWN; the volume VOLUME_UP and VOLUME_DOWN, and the mute
  VOLUME_MUTE - it turns the sound off and on again (media_player.volume_mute only sets one of the two, with
  is_volume_muted: true or false). A remote without "keys" is sent none.
- %(direction)s
- A saved channel: a button named as the user calls the channel, tap_action: perform-action media_player.play_media on
  the TV's media player whose "channels" is "by number", data: {media_content_type: channel, media_content_id: "its
  number"}. Only channels the user named with their numbers; when they did not, make none and ask in notes for each
  channel's name and number.
- An app (Netflix, YouTube ...): on a remote with an activity_list, remote.turn_on with data: {activity: one of its
  activity_list}; on a media player with "apps", media_player.play_media with data: {media_content_type: app,
  media_content_id: one of its apps, exactly as written there}. An app none of them lists: make no button for it, and
  say so in notes - what the TV's "apps" say, or that Android TV Remote's options in Home Assistant
  ("Configure applications list") add an app to its remote's activity_list.
- The same TV is often in Home Assistant through more than one integration - Android TV Remote, Sony Bravia TV,
  DLNA - each doing what the others cannot. A device below with "same_device_as" is the same device as that entity of
  the card, through another integration: use it for what the card's own cannot do - an app only it lists - and the
  card's own for everything else.
- A mouse or a pointer on the TV: none of Home Assistant's TV integrations moves one - the arrows and OK move the TV's
  selection. Say so in notes.
- One card on the whole screen: a view of the type "Panel (single card)", set in the dashboard's own editor - say so
  in notes; LIBI changes the card, not its view.

A conversation: the user may ask again, to change the card further. The current card below is then the one your last
answer made, as the user sees it now, and the user's requests before are told with what you answered. Change the
current card as asked now, and keep everything asked before unless the user now asks otherwise. "Lighter", "darker",
"more" and "less" are against the current card: a lighter yellow is lighter than the yellow it has now.

The user's condition: the card must keep working if LIBI is ever removed. So:
- No type that starts with "custom:" but custom:libi-thermostat-card (no mushroom, no button-card, no card-mod).
- Card types allowed: %(cards)s, and custom:libi-thermostat-card.
- Rows of an entities card: an entity id, or a row of the types %(rows)s.
- Tile features allowed, with the domain each belongs to: %(features)s.
- Colours: Home Assistant's names %(colors)s, or #rrggbb; a colour the card has is kept as it is unless the user asks
  for another. A gauge's segments use %(segments)s.
- Entities: ONLY these, exactly as written: %(entities)s.
- Every card of a device names it: a tile, a gauge, a thermostat each has its "entity".
- Actions: "more-info", "toggle", "none", "navigate" to a path of this Home Assistant, or "perform-action" with the
  entity's own action on that entity - a media player's or a remote's one of its "actions" below, with only its own
  keys, channels, apps, sources and sound modes. Nothing else.
- No templates ({{ }} or {%% %%}) anywhere, no URLs, no images, no styles (card_mod, style).
- Keep every control and every reading the current card has unless the user asks to remove it.
- A value with "fixed_by" must be shown from that helper, never from the device's own (wrong) attribute.
- What cannot be done: say so in notes, and answer the current card as it is.
- Write any name or title in the language of the user's request; prefer the entities' own names.
- The house style: %(style)s.

The devices (what each supports - use only what is listed):
%(devices)s

The current card%(current)s:
%(card)s
%(dashboard)s"""

# [ADDED v3.99.1] Home Assistant lays a grid's row in the reading direction of the viewer's language (CSS grid follows
# the dir it sets on its document): the left and right arrows of a remote are placed for the user's own (the panel's rtl).
READS = {
    False: ("This user's Home Assistant reads left to right: a grid fills each row from the left, its first card the "
            "leftmost - so in a row the left arrow comes first and the right arrow last. Say in notes that a viewer "
            "whose Home Assistant reads right to left sees the two swapped."),
    True: ("This user's Home Assistant reads right to left: a grid fills each row from the right, its first card the "
           "rightmost - so in a row the right arrow comes first and the left arrow last, each on its own side. Say in "
           "notes that a viewer whose Home Assistant reads left to right sees the two swapped."),
}

# [ADDED v3.99.0] How much of a design conversation the model is told: its last requests, each cut short.
MAX_TURNS = 10
MAX_TURN_REQUEST = 500
MAX_TURN_REPLY = 600


def device_context(hass: HomeAssistant, entities: list[str], readings: dict | None = None,
                   same: dict[str, str] | None = None, apps: dict[str, list[str]] | None = None) -> list[dict]:
    """What the model is told of each entity: what it is, its state now and what it supports - the modes, the fan
    modes, the range - so a card offers only what the device has. Readings LIBI fixed are named (fixed_by).
    [CHANGED v3.99.1] A media player's and a remote's actions, keys, channels, apps and sources (_tv_context).
    [CHANGED v3.99.2] The same device in another integration is named so (same_device_as: the card's entity it is);
    a TV's apps are the ones async_apps read."""
    readings = readings or {}
    same = same or {}
    out = []
    keep = ("hvac_modes", "fan_modes", "swing_modes", "preset_modes", "min_temp", "max_temp", "target_temp_step",
            "current_temperature", "temperature", "current_humidity", "unit_of_measurement", "device_class",
            "supported_color_modes", "options", "min", "max", "step")
    for eid in entities:
        state = hass.states.get(eid)
        if state is None:
            continue
        item = {"entity_id": eid, "name": state.name, "state": state.state,
                "attributes": {k: state.attributes[k] for k in keep if k in state.attributes}}
        if readings.get(eid):
            item["fixed_by"] = readings[eid]
        if same.get(eid):
            item["same_device_as"] = same[eid]
        item.update(_tv_context(hass, eid, state, apps or {}))
        out.append(item)
    return out


def _tv_context(hass: HomeAssistant, entity_id: str, state, apps: dict[str, list[str]]) -> dict:
    """[ADDED v3.99.1] What the model is told of a media player or a remote to make a remote of it - exactly what
    _device_action takes: the actions it has, a channel by its number, its sources and sound modes; a remote's keys and
    apps. Nothing for another domain.
    [CHANGED v3.99.2] A TV that opens an app by its name: its apps (apps), or why it lists none now."""
    domain = entity_id.split(".", 1)[0]
    if domain not in ("media_player", "remote"):
        return {}
    platform = _platform(hass, entity_id)
    attrs = state.attributes
    out: dict[str, Any] = {"integration": platform} if platform else {}
    if domain == "media_player":
        listed = apps.get(entity_id) if platform in APPS_BY_NAME else None
        actions = [name for name, (needs, _value) in MEDIA_ACTIONS.items() if any(_has_all(state, m) for m in needs)
                   and (name != "play_media" or platform in CHANNEL_BY_NUMBER or bool(listed))]
        out["actions"] = [f"media_player.{name}" for name in actions]
        if "play_media" in actions and platform in CHANNEL_BY_NUMBER:
            out["channels"] = "by number"
        if platform in APPS_BY_NAME:
            # [CHANGED v3.99.4] each name as it is seen: the marks a TV adds to one show nothing, and the model could
            # not write them back - LIBI writes the TV's own (_app_of)
            out["apps"] = list(dict.fromkeys(_app_shown(n) for n in listed)) if listed and "play_media" in actions \
                else NO_APPS[hass.services.has_service("media_player", "browse_media")]
        for name, key in (("select_source", "source_list"), ("select_sound_mode", "sound_mode_list")):
            if name in actions and isinstance(attrs.get(key), list):
                out[key] = _names(attrs[key])
        return out
    keys = REMOTE_KEYS.get(platform)
    out["actions"] = [f"remote.{name}" for name in REMOTE_ACTIONS if name != "send_command" or keys]
    out["keys"] = list(keys) if keys else "none LIBI knows - a card sends it no key"
    if isinstance(attrs.get("activity_list"), list) and attrs["activity_list"]:
        out["activity_list"] = _names(attrs["activity_list"])
    return out


def _names(values: list) -> list[str]:
    """[ADDED v3.99.1] A device's own list as the model is told it - each name whole, as the check compares it; a name
    too long to be one is left out."""
    return [v for v in values[:30] if isinstance(v, str) and len(v) <= MAX_TEXT // 2]


def same_device(hass: HomeAssistant, entities: list[str]) -> dict[str, str]:
    """[ADDED v3.99.2] The media players and remotes that are the same device as a media player or a remote of the card,
    in another of Home Assistant's integrations: entity_id -> the card's entity it is the same device as. The same is
    what Home Assistant itself holds so - one device, or devices sharing an identifier or a connection (_same_devices) -
    or what was set up with the same network address (_host): the user's Android TV Remote holds the TV's Wi-Fi MAC
    address, Bravia its wired one (H:, 2026-11-26). Never a name: two TVs may be called alike. Only an enabled entity
    that is in Home Assistant now; nothing of another kind - a button that restarts the TV is no part of a card. Each
    is named the same device as the card's entity of its own kind when the card has one: a player as the card's player."""
    from homeassistant.helpers import device_registry as dr
    from homeassistant.helpers import entity_registry as er
    ents, devs = er.async_get(hass), dr.async_get(hass)
    hosts: dict[str, list[str]] = {}
    for config in hass.config_entries.async_entries():
        if host := _host(config):
            hosts.setdefault(host, []).append(config.entry_id)
    ties: dict[str, list[str]] = {}
    for eid in entities:
        entry = ents.async_get(eid) if eid.split(".", 1)[0] in SAME_DEVICE_DOMAINS else None
        if entry is None:
            continue
        found = [e for device_id in _same_devices(devs, entry.device_id) for e in er.async_entries_for_device(ents, device_id)]
        config = hass.config_entries.async_get_entry(entry.config_entry_id) if entry.config_entry_id else None
        found += [e for config_id in hosts.get(_host(config), []) for e in er.async_entries_for_config_entry(ents, config_id)]
        for other in found:
            if (other.domain in SAME_DEVICE_DOMAINS and other.entity_id not in entities and other.disabled_by is None
                    and hass.states.get(other.entity_id) is not None):
                ties.setdefault(other.entity_id, []).append(eid)
    return {other: next((eid for eid in of if eid.split(".", 1)[0] == other.split(".", 1)[0]), of[0])
            for other, of in ties.items()}


def _same_devices(devs: Any, device_id: str | None) -> list[str]:
    """[ADDED v3.99.2] A device, and the devices of the same one sharing an identifier or a connection with it (a MAC
    address, a UPnP id): Home Assistant 2026.10 keeps a device per integration (async_get_devices). Before it, those
    are one device already - there is no async_get_devices - and the device is its own only."""
    device = devs.async_get(device_id) if device_id else None
    if device is None:
        return []
    ids = [device.id]
    find = getattr(devs, "async_get_devices", None)
    marks = {"identifiers": set(getattr(device, "identifiers", None) or ()),
             "connections": set(getattr(device, "connections", None) or ())}
    if callable(find) and (marks["identifiers"] or marks["connections"]):
        ids += [other.id for other in find(**marks)]
    return list(dict.fromkeys(ids))


def _host(config: Any) -> str:
    """[ADDED v3.99.2] The network address an integration was set up with - its host, or the host of its device's
    address (DLNA's url) - to tell one TV in two integrations. Only that key of the set-up is read, and it goes no
    further than this comparison: never kept, logged or told to the model. A loopback address is no device of its own."""
    data = getattr(config, "data", None)
    if not isinstance(data, Mapping):
        return ""
    host = data.get("host")
    if not isinstance(host, str):
        url = data.get("url")
        try:
            host = urlparse(url).hostname if isinstance(url, str) else None
        except ValueError:
            host = None
    host = (host or "").strip().lower().rstrip(".")
    return "" if host in ("", "localhost", "::1", "0.0.0.0") or host.startswith("127.") else host


async def async_apps(hass: HomeAssistant, entities: list[str]) -> dict[str, list[str]]:
    """[ADDED v3.99.2] The apps each TV of APPS_BY_NAME lists now, by their names - read through Home Assistant's own
    media_player.browse_media action (2025.3+), as its media browser shows them; braviatv answers from what the TV told
    it, nothing is sent to the TV. A TV whose apps cannot be read lists none: a card opens no app on it (fail closed)."""
    out: dict[str, list[str]] = {}
    if not hass.services.has_service("media_player", "browse_media"):
        return out
    for eid in entities:
        state = hass.states.get(eid)
        if (not eid.startswith("media_player.") or state is None or state.state == "unavailable"
                or _platform(hass, eid) not in APPS_BY_NAME):
            continue
        try:
            async with asyncio.timeout(10):
                answer = await hass.services.async_call(
                    "media_player", "browse_media", {"media_content_type": "apps", "media_content_id": "apps"},
                    blocking=True, target={"entity_id": eid}, return_response=True)
        except Exception as err:  # noqa: BLE001 - apps that cannot be read are apps a card does not open
            _LOGGER.debug("The apps of %s could not be read: %s", eid, err)
            continue
        out[eid] = _app_names(answer.get(eid) if isinstance(answer, dict) else None)
    return out


def _app_names(found: Any) -> list[str]:
    """[ADDED v3.99.2] The names of the apps in a media browser's answer - a BrowseMedia, or the dict of one - each
    whole, as a card writes it. A name braviatv would read as an address of its own, a template, or one too long to be
    a name is left out.
    [CHANGED v3.99.4] Each as the TV wrote it - with the marks around it that show nothing too (a name with a space
    around it was left out: the user's YouTube, 2026-11-27); one that shows nothing is left out."""
    if hasattr(found, "as_dict"):
        found = found.as_dict()
    children = found.get("children") if isinstance(found, dict) else None
    names = [child.get("title") for child in (children if isinstance(children, list) else [])
             if isinstance(child, dict) and child.get("media_content_type") == "app"]
    return list(dict.fromkeys(
        n for n in names if isinstance(n, str) and _app_shown(n) and len(n) <= MAX_TEXT // 2
        and not n.startswith(_APP_ADDRESS) and not _app_shown(n).startswith(_APP_ADDRESS)
        and "{{" not in n and "{%" not in n))[:MAX_APPS]


def _app_shown(name: str) -> str:
    """[ADDED v3.99.4] A TV's app name as it is seen: without the marks that show nothing - a direction mark, a
    zero-width space (Unicode's format characters) - its spaces each one space, none around it. What the model is told
    and what a name it gives is compared by; the card writes the TV's own name."""
    text = unicodedata.normalize("NFKC", name)
    return " ".join("".join(ch for ch in text if unicodedata.category(ch) != "Cf").split())


def _app_of(listed: list[str], given: Any) -> list[str]:
    """[ADDED v3.99.4] The TV's own names of the app a name given for one is: the name itself, when the TV writes it
    so; else every one that reads the same - as seen (_app_shown), in any case, as braviatv itself compares a name
    (async_source_find). None, or more than one, opens nothing."""
    if not isinstance(given, str):
        return []
    if given in listed:
        return [given]
    key = _app_shown(given).casefold()
    return [name for name in listed if key and _app_shown(name).casefold() == key]


def _alike(listed: list[str], given: Any) -> list[str]:
    """[ADDED v3.99.4] The TV's apps whose name holds the first word of a name it does not list - said when a name is
    refused, for the model to answer again with one of the TV's own (YouTube Kids for YouTube)."""
    words = _app_shown(given).casefold().split() if isinstance(given, str) else []
    if not words or len(words[0]) < 3:
        return []
    return list(dict.fromkeys(_app_shown(n) for n in listed if words[0] in _app_shown(n).casefold()))[:3]


async def async_design_card(hass: HomeAssistant, settings: dict, card: dict, request: str, style: Any,
                            allowed: set[str], readings: dict | None = None, draft: Any = None,
                            history: Any = None, rtl: bool = False, same_as: dict[str, str] | None = None) -> dict:
    """[ADDED v3.97.0] The model's design of a card for the user's words - checked by clean_card; refused once, it is
    told why and asked again; refused twice, no card is given back, only what the model said. The model's card never
    reaches a dashboard unchecked, and never by itself: the user sees it, and applies it.
    [CHANGED v3.99.0] A conversation: draft is the card the user sees as the AI's now - the one the model changes - and
    history the requests before it with what the AI answered (clean_history). card stays the card on the dashboard:
    what is the same as it has nothing to apply. The model's words come back on their own too (said).
    [CHANGED v3.99.1] rtl: the user's Home Assistant reads right to left - a remote's arrows are placed for it (READS).
    [CHANGED v3.99.2] same_as: the entities of allowed that are the same device as one of the card's in another
    integration (same_device) - named so to the model, and in the notes when the card uses one; a TV's apps are read
    once (async_apps): what the model is told, and all a tap may open.
    [CHANGED v3.99.4] Refused twice, the model's card gives what LIBI can take of it - a card of a stack or a grid LIBI
    cannot take left out, and said so in the notes (clean_card's leave_out); with nothing of it left, no card."""
    from . import ai
    entities = sorted(allowed)
    same_as = {eid: of for eid, of in (same_as or {}).items() if eid in allowed}
    apps = await async_apps(hass, entities)
    draft = draft if isinstance(draft, dict) and draft and len(json.dumps(draft, default=str)) <= MAX_CARD_BYTES else None
    system = AI_PROMPT % {
        "cards": ", ".join(sorted(CARD_TYPES)), "rows": ", ".join(sorted(ROW_TYPES)),
        "features": ", ".join(f"{k} ({'/'.join(v)})" for k, v in sorted(FEATURES.items())),
        "colors": ", ".join(HA_COLORS), "segments": ", ".join(SEGMENT_COLORS),
        "entities": ", ".join(entities), "style": json.dumps(clean_style(style)), "direction": READS[rtl is True],
        "devices": json.dumps(device_context(hass, entities, readings, same_as, apps), ensure_ascii=False,
                              default=str)[:6000],
        "card": json.dumps(draft if draft is not None else card, ensure_ascii=False, default=str)[:6000],
        "current": " - the one this conversation made, as the user sees it now" if draft is not None else "",
        "dashboard": ("\nThe card on the dashboard - as it stays until the user applies a design; the way back, when the "
                      f"user asks for it:\n{json.dumps(card, ensure_ascii=False, default=str)[:6000]}\n"
                      if draft is not None and not _same_card(draft, card) else ""),
    }
    messages = [{"role": "user", "content": _conversation(request, clean_history(history))}]
    said: list[str] = []
    for attempt in (1, 2):
        answer = await ai.async_llm_json(hass, settings, system, messages, AI_SCHEMA)
        out, errors, notes = clean_card(hass, model_card(answer), allowed, apps)
        said = [str(n)[:300] for n in (answer.get("notes") or []) if isinstance(n, str)][:6]
        if out is None and attempt == 2:
            # [ADDED v3.99.4] the user (2026-11-27): "do only what can be done" - what LIBI can take, the rest said
            out, _wrong, notes = clean_card(hass, model_card(answer), allowed, apps, leave_out=True)
        if out is not None:
            # [ADDED v3.99.2] What the card uses of the same device in another integration - LIBI says it, not the model.
            for eid in dict.fromkeys(e for e in card_entities(out) + card_targets(out) if e in same_as):
                notes.append(f"{eid} is the same device as {same_as[eid]}, in Home Assistant through "
                             f"{_platform(hass, eid) or 'another integration'}: the card uses it too.")
            # [ADDED v3.98.1] A reading LIBI fixed is read from its helper - LIBI names it, never the model.
            out, read = _reads_right(out, readings)
            if read:
                notes.append(f"{', '.join(read)}: LIBI's thermostat card, its reading from the helper LIBI made - never "
                             "the device's own.")
            if any(node.get("type") == LIBI_CARD for _path, node in walk(out)):
                notes.append(f"LIBI's thermostat card: Home Assistant's own thermostat card. {CARD_FILE_NOTE}")
            # [ADDED v3.98.1] What the model could not do, it answers as the card is: nothing to apply.
            same = _same_card(out, card)
            if same:
                notes.append("The AI's card is this card as it is now: nothing to apply.")
            elif draft is not None and _same_card(out, draft):
                # [ADDED v3.99.0] the card it made before, as it was: said - it can still be applied
                notes.append("The AI's card is the one it made before: it changed nothing in it.")
            return {"ok": True, "card": out, "notes": said + notes, "said": said, "attempts": attempt, "unchanged": same}
        messages += [{"role": "assistant", "content": json.dumps(answer, ensure_ascii=False, default=str)[:6000]},
                     {"role": "user", "content": "LIBI did not take that card: " + " ".join(errors[:8]) +
                      ' Answer again with the same JSON - {"card": "<the whole card as YAML text>", "notes": [...]} - '
                      'every card in it with its own "type" and everything it needs, keeping to the rules.'}]
    # [CHANGED v3.98.1] And what the model said - why it could not - with what LIBI refused.
    return {"ok": False, "errors": errors[:8], "notes": said, "said": said}


def _same_card(one: Any, other: Any) -> bool:
    """Two cards with the same keys and values, in whatever order their keys are."""
    return json.dumps(one, sort_keys=True, default=str) == json.dumps(other, sort_keys=True, default=str)


def clean_history(history: Any) -> list[dict]:
    """[ADDED v3.99.0] The design conversation as the panel sends it - each request of the user's and what the AI said,
    the newest last: text only, each cut short, the last MAX_TURNS. What the model is told, never what LIBI does."""
    out = []
    for turn in history if isinstance(history, list) else []:
        if not isinstance(turn, dict) or not isinstance(turn.get("request"), str) or not turn["request"].strip():
            continue
        reply = turn.get("reply")
        out.append({"request": turn["request"].strip()[:MAX_TURN_REQUEST],
                    "reply": reply.strip()[:MAX_TURN_REPLY] if isinstance(reply, str) else ""})
    return out[-MAX_TURNS:]


def _conversation(request: Any, history: list[dict]) -> str:
    """[ADDED v3.99.0] The user's words to the model: the request - and, the design going on, the requests before it
    and what the AI answered to each."""
    words = str(request or "")[:2000]
    if not history:
        return words
    lines = ["The conversation so far, the oldest first:"]
    for i, turn in enumerate(history, 1):
        lines.append(f"{i}. The user asked: {turn['request']}")
        if turn["reply"]:
            lines.append(f"   You answered: {turn['reply']}")
    lines.append(f"Now the user asks: {words}")
    return "\n".join(lines)


def _reads_right(card: Any, readings: dict | None) -> tuple[Any, list[str]]:
    """[ADDED v3.98.1] Each thermostat in a card - Home Assistant's or LIBI's - of a device whose reading LIBI fixed:
    LIBI's thermostat card, its reading from the helper LIBI made, whatever the model wrote there. Returns the card and
    the devices it changed."""
    readings = _card_readings(readings)
    changed: list[str] = []

    def mend(node: Any) -> Any:
        if isinstance(node, list):
            return [mend(item) for item in node]
        if not isinstance(node, dict):
            return node
        if node.get("type") in ("thermostat", LIBI_CARD) and node.get("entity") in readings:
            out = _as_libi_card(node, readings[node["entity"]])
            if out != node:
                changed.append(node["entity"])
            return out
        return {key: mend(value) for key, value in node.items()}

    return mend(card), changed


def model_card(answer: Any) -> Any:
    """[ADDED v3.97.1] The card in the model's answer, in the shapes models give it: {"card": {...}}, the card itself at the
    top, the card as YAML text, a card wrapped in its type ({"vertical-stack": {...}}), or a card with no type that is
    plainly a stack (it has cards) or a tile (it has an entity). Only the shape is mended: clean_card checks what is in
    it, and the user sees it before it is applied."""
    if not isinstance(answer, dict):
        return None
    card = answer.get("card")
    if card is None and isinstance(answer.get("type"), str):
        card = {k: v for k, v in answer.items() if k != "notes"}
    if isinstance(card, str):
        card = read_card_yaml(card)  # [CHANGED v3.98.1] the way the card comes now (AI_SCHEMA)
        if card is None:
            return None
    return _typed(card, 0)


class _CardLoader(yaml.SafeLoader):
    """[ADDED v3.98.1] A card's YAML read as Home Assistant's own card editor reads it (YAML 1.2): off, on, yes and no
    are words - an AC's modes, a state - and 07:30 a time, 2026-11-22 a date: all text; true and false, numbers and null
    are what they say. PyYAML's own rules (YAML 1.1) would make the mode off false, and 07:30 the number 450."""


_CardLoader.yaml_implicit_resolvers = {}
for _kind, _pattern, _first in (
        ("bool", r"^(?:true|True|TRUE|false|False|FALSE)$", "tTfF"),
        ("int", r"^(?:[-+]?(?:0|[1-9][0-9]*)|0x[0-9a-fA-F]+)$", "-+0123456789"),
        ("float", r"^(?:[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)(?:[eE][-+]?[0-9]+)?|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))$",
         "-+0123456789."),
        ("null", r"^(?:~|null|Null|NULL|)$", ("~", "n", "N", ""))):
    _CardLoader.add_implicit_resolver(f"tag:yaml.org,2002:{_kind}", re.compile(_pattern), list(_first))
del _kind, _pattern, _first


def read_card_yaml(text: Any) -> Any:
    """[ADDED v3.98.1] A card's YAML text as data (_CardLoader, a SafeLoader: never an object of the parser's). None when
    it is no YAML, is bigger than a card may be, or holds an alias - one alias can stand for a list of aliases, and
    that card is far bigger than its text."""
    if not isinstance(text, str) or len(text) > MAX_CARD_BYTES:
        return None
    try:
        if any(isinstance(event, yaml.AliasEvent) for event in yaml.parse(text, Loader=_CardLoader)):
            return None
        return yaml.load(text, Loader=_CardLoader)
    except yaml.YAMLError:
        return None


def _typed(card: Any, depth: int) -> Any:
    if not isinstance(card, dict) or depth > MAX_DEPTH:
        return card
    if "type" not in card:
        if len(card) == 1 and next(iter(card)) in CARD_TYPES and isinstance(next(iter(card.values())), dict):
            kind, body = next(iter(card.items()))
            card = {"type": kind, **body}
        elif isinstance(card.get("cards"), list):
            card = {"type": "vertical-stack", **card}
        elif isinstance(card.get("entity"), str):
            card = {"type": "tile", **card}
    if isinstance(card.get("cards"), list):
        card = {**card, "cards": [_typed(c, depth + 1) for c in card["cards"]]}
    if isinstance(card.get("card"), dict):
        card = {**card, "card": _typed(card["card"], depth + 1)}
    return card


# ---------------------------------------------------------------------------------------- a card in the chat

_YAML_LINE = re.compile(r"^\s*(?:[A-Za-z0-9_\-]+\s*:|-\s|- *$|#)")


# [ADDED v3.99.9] Every card type Home Assistant draws by itself - hass_frontend 20260930.5, create-card-element: the
# types it loads at once and those it loads when needed - and the ones LIBI designs with. With a plugin's (custom:),
# what a pasted card may be: a device trigger, condition or action (type: motion, type: turn_on) is none of them.
HA_CARD_TYPES = CARD_TYPES | frozenset({
    "alarm-panel", "alert", "area", "button", "calendar", "clock", "conditional", "discovered-devices", "distribution",
    "empty-state", "energy-carbon-consumed-gauge", "energy-compare", "energy-date-selection",
    "energy-devices-detail-graph", "energy-devices-graph", "energy-distribution", "energy-gas-graph",
    "energy-grid-balance", "energy-grid-neutrality-gauge", "energy-sankey", "energy-self-sufficiency-gauge",
    "energy-solar-consumed-gauge", "energy-solar-graph", "energy-sources-table", "energy-usage-graph",
    "energy-water-graph", "entities", "entity", "entity-button", "entity-filter", "error", "gauge", "glance", "grid",
    "heading", "history-graph", "home-summary", "horizontal-stack", "humidifier", "iframe", "light", "logbook", "map",
    "markdown", "media-control", "picture", "picture-elements", "picture-entity", "picture-glance", "plant-status",
    "power-sankey", "power-sources-graph", "recovery-mode", "repairs", "section", "sensor", "shopping-list", "shortcut",
    "starting", "statistic", "statistics-graph", "thermostat", "tile", "todo-list", "toggle-group", "updates",
    "vertical-stack", "water-flow-sankey", "water-sankey", "weather-forecast",
})


def card_from_text(text: str) -> tuple[dict | None, str]:
    """[ADDED v3.97.0] A dashboard card's YAML in a message of the chat - the user pasted their AC card with their words
    around it (2026-11-18) - and the words without it: (card, request), or (None, text) when it holds no card. Read as
    Home Assistant reads a card ([CHANGED v3.98.1] read_card_yaml: off is a word there): data only, never an object of
    the parser's. [CHANGED v3.99.9] Only a type a card has (HA_CARD_TYPES, custom:): the first `type:` of a pasted
    automation is its device trigger's, and that request is a NET's."""
    text = str(text or "")[:20000]
    lines = text.splitlines()
    start = next((i for i, line in enumerate(lines) if re.match(r"^\s*type:\s*\S", line)), None)
    if start is None:
        return None, text
    base = len(lines[start]) - len(lines[start].lstrip())
    end = start
    while end < len(lines):
        line = lines[end]
        indent = len(line) - len(line.lstrip())
        if line.strip() and (indent < base or (indent == base and not _YAML_LINE.match(line))):
            break
        end += 1
    block = "\n".join(line[base:] if len(line) >= base else line.lstrip() for line in lines[start:end])
    card = read_card_yaml(block)
    if not isinstance(card, dict) or not isinstance(card.get("type"), str):
        return None, text
    if card["type"] not in HA_CARD_TYPES and not card["type"].startswith("custom:"):
        return None, text
    return card, "\n".join(lines[:start] + lines[end:]).strip()


# ---------------------------------------------------------------------------------------- the days, without LIBI

DAY_BITS = (1, 2, 4, 8, 16, 32, 64)  # Sunday to Saturday, as LIBI's days helper holds them (yaml_to_libi.DAY_BITS_TEMPLATE)
DAYS_SCRIPT_KEY = "libi_days_toggle"


def day_template(entity: str, bit: int) -> str:
    """[ADDED v3.97.0] One day of LIBI's 8-bit days helper as a template binary sensor: on while its bit is set."""
    return "{{ (states('" + entity + "') | int(0)) | bitwise_and(" + str(int(bit)) + ") > 0 }}"


def days_script() -> dict:
    """[ADDED v3.97.0] The one script that flips a day's bit of a days helper - Home Assistant's own, so the days are set
    on the dashboard without LIBI. Its action is the helper's own set_value; the value its bit flipped (bitwise_xor)."""
    return {
        "alias": "Days - switch a day",
        "description": "Switches one day of an 8-bit days helper on or off: bit 1 Sunday ... bit 64 Saturday. Made by "
                       "LIBI, Home Assistant's own script - it does not need LIBI.",
        "mode": "queued",
        "fields": {
            "entity": {"name": "Days helper", "required": True,
                       "selector": {"entity": {"domain": ["input_number", "number"]}}},
            "bit": {"name": "Day bit", "required": True, "selector": {"number": {"min": 1, "max": 64, "mode": "box"}}},
        },
        "sequence": [{
            "action": "{{ entity.split('.')[0] }}.set_value",
            "target": {"entity_id": "{{ entity }}"},
            "data": {"value": "{{ (states(entity) | int(0)) | bitwise_xor(bit | int(0)) }}"},
        }],
    }


def days_row(entity: str, days: list[dict], script_entity: str) -> dict:
    """[ADDED v3.97.0] The row of seven buttons that takes the place of LIBI's days row: each shows its day's binary sensor
    (lit while the day is on) and a tap runs the script for its bit. days: [{entity_id, bit}] in week order."""
    return {"type": "buttons", "entities": [{
        "entity": d["entity_id"], "show_name": True, "show_icon": True,
        "tap_action": {"action": "perform-action", "perform_action": "script.turn_on",
                       "target": {"entity_id": script_entity},
                       "data": {"variables": {"entity": entity, "bit": d["bit"]}}},
    } for d in days]}


def set_at(config: Any, path: list, value: Any) -> Any:
    """A copy of config with the node at path replaced; None when the path is not there."""
    out = copy.deepcopy(config)
    if not path:
        return copy.deepcopy(value)
    node = get_at(out, path[:-1])
    key = path[-1]
    if isinstance(node, dict) and isinstance(key, str) and key in node:
        node[key] = copy.deepcopy(value)
        return out
    if isinstance(node, list) and isinstance(key, int) and 0 <= key < len(node):
        node[key] = copy.deepcopy(value)
        return out
    return None
