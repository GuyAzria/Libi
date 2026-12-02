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
# [CHANGED v3.99.7 | 2026-11-30] Purpose: the user (2026-11-30) - "the TV remote shows vertical-stack: I want it 'TV
#   remote', under Media", and "a colour palette": a card's name in LIBI found again as it is, edited, moved - never given
#   to another card - the dashboard's card untouched; a #rrggbb colour kept, as Home Assistant's cards draw it.
# [CHANGED v3.99.9 | 2026-11-30] Purpose: the release review (CLAUDE.md RULE 41) - a pasted automation is a NET's
#   request, never a card (its device trigger's type: motion); any card Home Assistant or a plugin draws is a card; a
#   NET's card, on no dashboard, is never given a record of the Overview's.
"""LIBI UI (ui.py): the scan, the fixes as template helpers, the modern cards, the checks of a card, the days row."""
import copy
import json
from unittest.mock import AsyncMock, patch

import pytest
import yaml
from homeassistant.components.script.config import async_validate_config_item
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.libi import ui

AC = "climate.pynt_vkl"
AC_ATTRS = {"friendly_name": "Dining corner", "hvac_modes": ["off", "heat_cool", "cool", "heat", "dry", "fan_only"],
            "fan_modes": ["auto", "low", "middle", "high"], "min_temp": 16, "max_temp": 30, "target_temp_step": 1,
            "current_temperature": 212, "temperature": 24, "supported_features": 393}
USER_CARD = {"type": "thermostat", "entity": AC, "features": [
    {"type": "climate-hvac-modes", "hvac_modes": ["off", "heat_cool", "cool", "heat", "dry", "fan_only"]}]}


def _house(hass: HomeAssistant) -> None:
    hass.states.async_set(AC, "cool", AC_ATTRS)
    hass.states.async_set("climate.c629e14a", "off", {"friendly_name": "c629e14a", "hvac_modes": ["off", "cool"],
                                                      "current_temperature": 23})
    hass.states.async_set("sensor.power", "123.456789", {"friendly_name": "Power", "unit_of_measurement": "W"})
    hass.states.async_set("sensor.price_usd", "10", {"friendly_name": "Price", "unit_of_measurement": "USD"})
    hass.states.async_set("input_number.usd_to_ils", "3.7", {"friendly_name": "USD to ILS"})
    hass.states.async_set("input_number.watering_days", "10", {"friendly_name": "Watering days"})
    hass.states.async_set("light.desk", "unavailable", {"friendly_name": "Desk"})
    hass.states.async_set("cover.garage", "closed", {"friendly_name": "Garage", "device_class": "garage",
                                                     "supported_features": 15})
    hass.states.async_set("cover.blind", "open", {"friendly_name": "Blind", "supported_features": 15})


def _dashboard() -> dict:
    return {"views": [
        {"title": "Home", "cards": [
            copy.deepcopy(USER_CARD),
            {"type": "entities", "title": "Garden", "entities": [
                "input_number.watering_days",
                {"type": "custom:libi-days-row", "entity": "input_number.watering_days"}]},
            {"type": "custom:mushroom-light-card", "entity": "light.desk"},
            {"type": "entities", "entities": ["sensor.power", "sensor.gone", "climate.c629e14a"]},
        ]},
        {"title": "Sections", "type": "sections", "sections": [{"type": "grid", "cards": [
            {"type": "tile", "entity": "sensor.price_usd"}]}]},
    ]}


async def test_the_scan_finds_what_breaks_without_libi_and_what_reads_wrong(hass: HomeAssistant):
    _house(hass)
    resources = [{"id": "a", "url": "/local/community/clock-weather-card/clock-weather-card.js?v=5", "type": "module"},
                 {"id": "b", "url": "URL: /hacsfiles/clock-weather-card/clock-weather-card.js", "type": "module"}]
    report = ui.scan(hass, [{"url_path": None, "title": "Overview", "mode": "storage", "config": _dashboard()}],
                     resources, made=[], precision={})
    cards = report["cards"]
    assert [c["path"] for c in cards] == [["views", 0, "cards", i] for i in range(4)] + [
        ["views", 1, "sections", 0, "cards", 0]]
    codes = {i: [f["code"] for f in c["findings"]] for i, c in enumerate(cards)}
    assert codes[0] == ["implausible_value", "old_card"], codes[0]
    fault = cards[0]["findings"][0]
    assert fault["fix"]["factor"] == 10 and fault["fix"]["above"] == 60.0 and fault["attribute"] == "current_temperature"
    assert "212" in fault["text"] and "21.2" in fault["text"], fault["text"]
    assert codes[1] == ["libi_dependency"] and cards[1]["findings"][0]["fix"] == {
        "kind": "days_row", "entity": "input_number.watering_days", "at": ["entities", 1]}
    assert codes[2] == ["unavailable", "custom_card"]  # a warning before an information
    assert codes[3] == ["missing_entity", "too_many_decimals", "raw_name"], codes[3]
    assert codes[4] == []
    assert report["views"][0]["findings"][0]["code"] == "masonry_view" and len(report["views"]) == 1
    assert [r["id"] for r in report["resources"]] == ["b"]
    assert "already loaded from /local/community/clock-weather-card" in report["resources"][0]["findings"][0]["text"]
    assert report["summary"] == {"dashboards": 1, "cards": 5, "error": 1, "warning": 4, "info": 3, "idea": 2, "libi": 1}


async def test_a_card_that_still_shows_the_wrong_reading_says_so_after_the_fix(hass: HomeAssistant):
    """[CHANGED v3.97.3] The user (2026-11-19): "it says 201 is fixed to 20.1, and the dashboard still shows 201". Once
    LIBI made the helper, a thermostat card still shows the device's own reading: a warning that says so - never
    "fixed" - with the modern card, which shows the helper. LIBI's modern card shows no wrong reading: nothing to say."""
    _house(hass)
    hass.states.async_set("sensor.ac_temperature", "21.2", {"unit_of_measurement": "°C"})
    made = [{"source": AC, "attribute": "current_temperature", "entity_id": "sensor.ac_temperature"}]
    modern, _ = ui.redesign(hass, copy.deepcopy(USER_CARD), {"color": "green"}, {AC: {"current_temperature": "sensor.ac_temperature"}})
    report = ui.scan(hass, [{"url_path": "x", "mode": "storage", "config": {"views": [{"cards": [USER_CARD, modern]}]}}],
                     made=made)
    finding = report["cards"][0]["findings"][0]
    # [CHANGED v3.98.0] a thermostat card keeps its look: Fix it in this card (the user: "the circle was nicer")
    assert finding["level"] == "warning" and finding["fix"] == {"kind": "libi_card"}
    assert finding["fixed_by"] == "sensor.ac_temperature" and "Fix it in this card" in finding["text"]
    assert "still shows its current temperature as the device sends it, 212" in finding["text"]
    rows = ui.scan(hass, [{"url_path": "x", "mode": "storage", "config": {"views": [{"cards": [
        {"type": "entities", "entities": [AC]}]}]}}], made=made)["cards"][0]["findings"][0]
    assert rows["fix"] == {"kind": "faceplate"}  # a card that is no thermostat: the modern card shows it
    assert "sensor.ac_temperature holds it right (21.2" in finding["text"] and "fixed" not in finding["text"].lower()
    assert not [f for f in report["cards"][1]["findings"] if f["code"] == "implausible_value"], report["cards"][1]


@pytest.mark.parametrize(("card", "shown"), [
    ({"type": "thermostat", "entity": AC}, True),
    ({"type": "tile", "entity": AC}, True),  # Home Assistant's own default for a climate tile: its current temperature
    ({"type": "tile", "entity": AC, "state_content": ["state", "temperature"]}, False),
    ({"type": "tile", "entity": AC, "state_content": "current_temperature"}, True),
    ({"type": "entities", "entities": [AC]}, True),
    ({"type": "entities", "entities": [{"entity": AC, "name": "AC"}]}, True),
    ({"type": "glance", "entities": [AC]}, False),
    ({"type": "entity", "entity": AC, "attribute": "current_temperature"}, True),
    ({"type": "entity", "entity": AC}, False),
    ({"type": "gauge", "entity": "sensor.ac_temperature"}, False),
    ({"type": "vertical-stack", "cards": [{"type": "gauge", "entity": "sensor.ac_temperature"},
                                          {"type": "tile", "entity": AC, "state_content": ["state"]}]}, False),
    ({"type": "vertical-stack", "cards": [{"type": "gauge", "entity": "sensor.ac_temperature"},
                                          {"type": "thermostat", "entity": AC}]}, True),
    ({"type": "history-graph", "entities": [AC]}, True),
    ({"type": "custom:mushroom-climate-card", "entity": AC}, True),  # a plugin's card: taken to show it
    ({"type": "picture-elements", "elements": [{"type": "state-label", "entity": AC, "attribute": "current_temperature"}]}, True),
    ({"type": "markdown", "content": "climate.pynt_vkl"}, False),
])
def test_a_reading_is_shown_by_the_cards_that_show_it(card, shown):
    """[ADDED v3.97.3] By Home Assistant's own rules: a reading a card does not show cannot read wrong on it."""
    assert ui.reading_shown(card, AC, "current_temperature") is shown
    assert ui.reading_shown(card, "sensor.ac_temperature", None) is ("sensor.ac_temperature" in ui.card_entities(card))


# ---------------------------------------------------------------------------------------- the fixes

@pytest.mark.parametrize(("spec", "now", "unit", "device_class", "state_class"), [
    ({"kind": "scale", "entity": AC, "attribute": "current_temperature", "factor": 10, "above": 60, "decimals": 1},
     "21.2", "°C", "temperature", "measurement"),
    ({"kind": "multiply", "entity": "sensor.price_usd", "rate": "input_number.usd_to_ils", "decimals": 2,
      "unit": "ILS"}, "37.0", "ILS", "monetary", None),
    ({"kind": "multiply", "entity": "sensor.price_usd", "rate": 3.5, "decimals": 2, "unit": "ILS"}, "35.0", "ILS",
     "monetary", None),
    ({"kind": "offset", "entity": "sensor.power", "offset": -3.5, "decimals": 1}, "120.0", "W", None, "measurement"),
    ({"kind": "round", "entity": AC, "attribute": "temperature", "decimals": 0}, "24", "°C", "temperature",
     "measurement"),
], ids=["212 is 21.2", "dollars to shekels by a helper", "by a fixed rate", "an offset", "an attribute as a sensor"])
async def test_a_fix_is_rendered_by_home_assistant_before_it_is_made(hass, spec, now, unit, device_class, state_class):
    _house(hass)
    plan = ui.fix_plan(hass, spec)
    assert plan["ok"], plan
    assert (plan["now"], plan["unit_of_measurement"], plan["device_class"], plan["state_class"]) == (
        now, unit, device_class, state_class), plan


async def test_the_212_fix_stays_right_when_the_device_is_corrected_and_says_unknown_when_it_is_gone(hass):
    _house(hass)
    spec = {"kind": "scale", "entity": AC, "attribute": "current_temperature", "factor": 10, "above": 60, "decimals": 1}
    template = ui.fix_plan(hass, spec)["state"]
    assert template == ("{% set v = state_attr('climate.pynt_vkl', 'current_temperature') %}{{ (((v | float) / 10 if "
                        "(v | float) > 60 else (v | float)) | round(1)) if is_number(v) else none }}")
    hass.states.async_set(AC, "cool", {**AC_ATTRS, "current_temperature": 21.2})
    assert ui.fix_plan(hass, spec)["now"] == "21.2"
    hass.states.async_set(AC, "unavailable", {"friendly_name": "Dining corner"})
    assert ui.check_fix(hass, spec)[0] is None  # no current_temperature: nothing to fix now
    hass.states.async_set(AC, "unavailable", {**AC_ATTRS, "current_temperature": None})
    assert ui.fix_plan(hass, spec)["now"] == "None"  # a template sensor shows that as unknown, never as 0


@pytest.mark.parametrize(("spec", "says"), [
    ({"kind": "scale", "entity": "climate.gone", "factor": 10}, "does not exist"),
    ({"kind": "scale", "entity": AC, "attribute": "nope", "factor": 10}, "has no nope"),
    ({"kind": "scale", "entity": AC, "attribute": "current_temperature", "factor": 1}, "other than 1"),
    ({"kind": "scale", "entity": AC, "attribute": "current_temperature", "factor": 10, "decimals": 9}, "0 to 4"),
    ({"kind": "multiply", "entity": "sensor.price_usd", "rate": "input_number.gone"}, "does not exist"),
    ({"kind": "multiply", "entity": "sensor.price_usd", "rate": -2}, "above 0"),
    ({"kind": "run", "entity": AC}, "divides, multiplies, adds or rounds"),
    ({"kind": "scale", "entity": "sensor.x') }}{{ states('lock.door", "factor": 10}, "no entity"),
    ({"kind": "scale", "entity": AC, "attribute": "current_temperature') }}{{ 1", "factor": 10}, "has no"),
])
async def test_a_fix_that_cannot_be_is_refused(hass, spec, says):
    _house(hass)
    plan = ui.fix_plan(hass, spec)
    assert not plan["ok"] and says in plan["error"], plan


async def test_a_fix_is_made_by_home_assistants_own_template_flow_and_never_twice(hass: HomeAssistant):
    _house(hass)
    assert await async_setup_component(hass, "template", {})
    plan = ui.fix_plan(hass, {"kind": "scale", "entity": AC, "attribute": "current_temperature", "factor": 10,
                              "above": 60, "decimals": 1, "name": "Dining corner indoor"})
    assert plan["existing"] is None
    made = await ui.async_create_helper(hass, "sensor", {
        "name": plan["name"], "state": plan["state"], "unit_of_measurement": plan["unit_of_measurement"],
        "device_class": plan["device_class"], "state_class": plan["state_class"]})
    await hass.async_block_till_done()
    assert made["entity_id"] == "sensor.dining_corner_indoor" and made["entry_id"]
    state = hass.states.get(made["entity_id"])
    assert (state.state, state.attributes["unit_of_measurement"], state.attributes["device_class"]) == (
        "21.2", "°C", "temperature")
    assert ui.fix_plan(hass, plan["spec"])["existing"] == made["entity_id"]  # the same template: used again


async def test_a_refused_helper_leaves_no_flow_open(hass: HomeAssistant):
    _house(hass)
    assert await async_setup_component(hass, "template", {})
    with pytest.raises(ValueError, match="refused"):
        await ui.async_create_helper(hass, "sensor", {"name": "Bad", "state": "{{ 1 }}", "device_class": "temperature",
                                                      "unit_of_measurement": "kg"})
    assert not [f for f in hass.config_entries.flow.async_progress() if f["handler"] == "template"]


# ---------------------------------------------------------------------------------------- the modern cards

async def test_the_ac_faceplate_keeps_the_users_modes_and_reads_the_fixed_temperature(hass: HomeAssistant):
    _house(hass)
    card, notes = ui.redesign(hass, copy.deepcopy(USER_CARD), {"color": "green"},
                              {AC: {"current_temperature": "sensor.ac_indoor"}})
    assert notes == []
    gauge, tile = card["cards"]
    assert gauge["type"] == "gauge" and gauge["entity"] == "sensor.ac_indoor" and gauge["min"] == 10
    assert tile["color"] == "green" and tile["state_content"] == ["state"]  # [CHANGED v3.97.3] the room's is the gauge's
    assert [f["type"] for f in tile["features"]] == ["target-temperature", "climate-hvac-modes", "climate-fan-modes"]
    assert tile["features"][1]["hvac_modes"] == USER_CARD["features"][0]["hvac_modes"]
    out, errors, _ = ui.clean_card(hass, card, {AC, "sensor.ac_indoor"})
    assert out == card and errors == []


async def test_a_reading_that_is_wrong_and_not_fixed_is_not_shown(hass: HomeAssistant):
    _house(hass)
    card, _ = ui.redesign(hass, copy.deepcopy(USER_CARD))
    assert card["type"] == "tile" and card["state_content"] == ["state"]  # never 212 [CHANGED v3.97.3] its mode only
    hass.states.async_set(AC, "cool", {**AC_ATTRS, "current_temperature": 22.5})
    card, _ = ui.redesign(hass, copy.deepcopy(USER_CARD))
    assert card["state_content"] == ["state", "current_temperature"]


async def test_an_entities_card_is_a_heading_and_a_grid_and_libis_row_is_left_for_its_conversion(hass: HomeAssistant):
    _house(hass)
    card, notes = ui.redesign(hass, _dashboard()["views"][0]["cards"][1], {"color": "teal"})
    heading, grid = card["cards"]
    assert heading == {"type": "heading", "heading": "Garden", "heading_style": "title"}
    assert [c["entity"] for c in grid["cards"]] == ["input_number.watering_days"]
    assert grid["cards"][0]["features"] == [{"type": "numeric-input"}] and grid["cards"][0]["color"] == "teal"
    assert any("custom:libi-days-row" in n for n in notes)


async def test_a_garage_door_gets_no_one_tap_button_from_libi(hass: HomeAssistant):
    _house(hass)
    assert "features" not in ui.faceplate(hass, "cover.garage")
    assert [f["type"] for f in ui.faceplate(hass, "cover.blind")["features"]] == ["cover-open-close", "cover-position"]


# ---------------------------------------------------------------------------------------- what a card may hold

@pytest.mark.parametrize(("card", "says"), [
    ({"type": "custom:button-card", "entity": AC}, "custom card"),
    ({"type": "vertical-stack", "cards": [{"type": "custom:mushroom-climate-card", "entity": AC}]}, "custom card"),
    ({"type": "iframe", "url": "http://x"}, "built-in cards LIBI uses"),
    ({"type": "tile", "entity": "lock.front_door"}, "not an entity of this card"),
    ({"type": "tile", "entity": AC, "name": "{{ states('lock.front') }}"}, "template"),
    ({"type": "markdown", "content": "Now {{ states('sensor.x') }}"}, "template"),
    ({"type": "tile", "entity": AC, "tap_action": {"action": "url", "url_path": "http://evil"}}, "not one LIBI writes"),
    ({"type": "tile", "entity": AC, "tap_action": {"action": "perform-action", "perform_action": "lock.unlock",
                                                   "target": {"entity_id": AC}}}, "no action of this Home Assistant"),
    ({"type": "tile", "entity": AC, "tap_action": {"action": "navigate", "navigation_path": "javascript:alert(1)"}},
     "a path"),
    ({"type": "tile", "entity": AC, "features": [{"type": "light-brightness"}]}, "no feature of a climate"),
    ({"type": "picture-entity", "entity": AC, "image": "http://x/y.png"}, "built-in cards LIBI uses"),
])
async def test_a_card_the_model_may_not_hand_over_is_refused(hass, card, says):
    _house(hass)
    hass.services.async_register("climate", "set_hvac_mode", lambda call: None)
    out, errors, _ = ui.clean_card(hass, card, {AC})
    assert out is None and any(says in e for e in errors), errors


async def test_what_is_safe_to_change_is_changed(hass: HomeAssistant):
    """Styles left out, a colour that is no colour of Home Assistant left out, and a cover asks before a tap moves it.
    [CHANGED v3.99.7] The colour left out is no colour at all: a #rrggbb is one now, as Home Assistant draws it."""
    _house(hass)
    hass.services.async_register("cover", "open_cover", lambda call: None)
    card = {"type": "vertical-stack", "card_mod": {"style": "x"}, "cards": [
        {"type": "tile", "entity": "cover.blind", "color": "sunny", "tap_action": {"action": "toggle"}},
        {"type": "tile", "entity": "cover.blind", "hold_action": {
            "action": "perform-action", "perform_action": "cover.open_cover", "data": {"entity_id": "cover.blind"}}}]}
    out, errors, notes = ui.clean_card(hass, card, {"cover.blind"})
    assert errors == [] and "card_mod" not in out and "color" not in out["cards"][0]
    assert out["cards"][0]["tap_action"] == {"action": "toggle", "confirmation": True}
    assert out["cards"][1]["hold_action"] == {"action": "perform-action", "perform_action": "cover.open_cover",
                                              "target": {"entity_id": ["cover.blind"]}, "confirmation": True}
    assert len(notes) == 2


async def test_the_ai_is_told_why_and_asked_once_more(hass: HomeAssistant):
    _house(hass)
    bad = {"card": {"type": "custom:mushroom-climate-card", "entity": AC}}
    good = {"card": {"type": "tile", "entity": AC, "color": "green", "features": [{"type": "target-temperature"}]},
            "notes": ["Green, with the temperature."]}
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[bad, good])) as model:
        res = await ui.async_design_card(hass, {}, USER_CARD, "modern and green", {"color": "green"}, {AC})
    assert res["ok"] and res["attempts"] == 2 and res["card"]["color"] == "green", res
    told = model.call_args_list[1].args[3][-1]["content"]
    assert "custom card" in told and "built-in" in told
    system = model.call_args_list[0].args[2]
    assert "climate.pynt_vkl" in system and "custom:" in system and "212" in system
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[bad, bad])):
        res = await ui.async_design_card(hass, {}, USER_CARD, "modern", None, {AC})
    assert not res["ok"] and any("custom card" in e for e in res["errors"])


# ---------------------------------------------------------------------------------------- v3.97.1: the user's first try

@pytest.mark.parametrize(("answer", "card"), [
    # what the user's first try came back as (2026-11-19): a stack with no type, cards inside with none either
    ({"card": {"cards": [{"entity": "sensor.x"}, {"type": "history-graph", "entities": ["sensor.x"]}]}},
     {"type": "vertical-stack", "cards": [{"type": "tile", "entity": "sensor.x"},
                                          {"type": "history-graph", "entities": ["sensor.x"]}]}),
    ({"type": "tile", "entity": "sensor.x", "notes": ["n"]}, {"type": "tile", "entity": "sensor.x"}),
    ({"card": "type: tile\nentity: sensor.x\n"}, {"type": "tile", "entity": "sensor.x"}),
    ({"card": {"vertical-stack": {"cards": [{"type": "tile", "entity": "sensor.x"}]}}},
     {"type": "vertical-stack", "cards": [{"type": "tile", "entity": "sensor.x"}]}),
    ({"card": "type: [broken"}, None),
], ids=["no type anywhere", "the card at the top", "YAML text", "wrapped in its type", "broken YAML"])
def test_the_card_is_found_in_the_shapes_models_answer(answer, card):
    assert ui.model_card(answer) == card


async def test_the_users_first_request_now_comes_back_as_one_card_with_its_history(hass: HomeAssistant):
    """The user's words (2026-11-19): softer colours on blue, the room's last 6 hours at the bottom, all as one card. The
    model left the types out; LIBI mends the shape, checks the card, and keeps the model's notes."""
    _house(hass)
    hass.states.async_set("sensor.ac_indoor", "23.0", {"friendly_name": "Indoor", "unit_of_measurement": "°C",
                                                       "device_class": "temperature"})
    answer = {"card": {"cards": [
        {"entity": "sensor.ac_indoor", "color": "light-blue", "features": [{"type": "trend-graph", "hours_to_show": 6}]},
        {"type": "tile", "entity": AC, "color": "light-blue", "features": [{"type": "target-temperature"}]}]},
        "notes": ["Two tiles: Home Assistant's cards each draw their own frame."]}
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[answer])) as model:
        res = await ui.async_design_card(hass, {}, USER_CARD, "softer, blue, 6 hours at the bottom, one card",
                                         {"color": "blue"}, {AC, "sensor.ac_indoor"})
    assert res["ok"] and res["attempts"] == 1, res
    assert res["card"]["type"] == "vertical-stack" and res["card"]["cards"][0]["features"][0] == {
        "type": "trend-graph", "hours_to_show": 6}
    assert res["notes"][0].startswith("Two tiles")
    system = model.call_args_list[0].args[2]
    # [CHANGED v3.98.1] The card is the YAML text the example shows - not an object whose schema names its type only:
    # the user's model wrote what the schema named and nothing else ({"type": "tile"}, 2026-11-22).
    assert "never share one frame" in system and "trend-graph" in system and "type: vertical-stack\\ncards:" in system
    assert model.call_args_list[0].args[4]["properties"]["card"] == {"type": "string"}


# ---------------------------------------------------------------------------------------- v3.98.1: the yellow background

DINING = "sensor.pynt_vkl_current_temperature"
LIBI_DINING = {"type": "custom:libi-thermostat-card", "entity": AC, "features": copy.deepcopy(USER_CARD["features"]),
               "current_temperature_entity": DINING}


def _dining(hass: HomeAssistant) -> None:
    _house(hass)
    hass.states.async_set(DINING, "20.5", {"friendly_name": "Dining corner - current temperature",
                                           "unit_of_measurement": "°C", "device_class": "temperature"})


async def test_the_users_yellow_background_never_comes_back_as_a_card_home_assistant_refuses(hass: HomeAssistant):
    """The user (2026-11-22): "I asked the design for a yellow background and got an error" - the AI's card was a tile
    alone, and Home Assistant drew "Configuration error" in its place. Such a card is never handed over: the model is
    told why, and when it cannot do better, what it said comes back - no card to apply."""
    _dining(hass)
    said = ["Built-in cards do not support setting a custom background color."]
    for alone in ({"type": "tile"}, "type: tile\n"):
        answer = {"card": alone, "notes": said}
        with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[answer, answer])) as model:
            res = await ui.async_design_card(hass, {}, LIBI_DINING, "a yellow background", None, {AC, DINING},
                                             {AC: {"current_temperature": DINING}})
        assert not res["ok"] and "card" not in res, res
        assert any("tile card needs its entity" in e and "Configuration error" in e for e in res["errors"]), res
        assert res["notes"] == said
        assert "needs its entity" in model.call_args_list[1].args[3][-1]["content"]


async def test_the_users_yellow_background_is_libis_thermostat_card_with_its_reading_kept(hass: HomeAssistant):
    """The answer the user asked for: the same card - LIBI's thermostat card - on yellow. The model wrote the card as
    text and left its reading out: LIBI names the helper it made, never the model."""
    _dining(hass)
    text = ("type: custom:libi-thermostat-card\nentity: climate.pynt_vkl\nbackground: yellow\nfeatures:\n"
            "  - type: climate-hvac-modes\n    hvac_modes: ['off', heat_cool, cool, heat, dry, fan_only]\n")
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[{"card": text, "notes": ["Yellow."]}])) as model:
        res = await ui.async_design_card(hass, {}, LIBI_DINING, "a yellow background", None, {AC, DINING},
                                         {AC: {"current_temperature": DINING}})
    assert res["ok"] and res["attempts"] == 1 and not res["unchanged"], res
    assert res["card"] == {**LIBI_DINING, "background": "yellow"}, res["card"]
    assert res["notes"][0] == "Yellow." and any("LIBI's card file" in n for n in res["notes"])
    system = model.call_args_list[0].args[2]
    assert "custom:libi-thermostat-card" in system and "background" in system and "fixed_by" in system


async def test_the_model_never_names_the_sensor_a_reading_is_read_from(hass: HomeAssistant):
    """A thermostat of a device whose reading LIBI fixed reads it from LIBI's helper, whatever the model wrote: another
    sensor of the card is replaced, and Home Assistant's own thermostat card becomes LIBI's."""
    _dining(hass)
    readings = {AC: {"current_temperature": DINING}}
    other = {**LIBI_DINING, "current_temperature_entity": "sensor.power"}
    plain = {"type": "vertical-stack", "cards": [{"type": "thermostat", "entity": AC},
                                                 {"type": "history-graph", "entities": [DINING]}]}
    for answer, want in ((other, LIBI_DINING), (plain, {"type": "vertical-stack", "cards": [
            {"type": "custom:libi-thermostat-card", "entity": AC, "current_temperature_entity": DINING},
            {"type": "history-graph", "entities": [DINING]}]})):
        with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[{"card": answer}])):
            res = await ui.async_design_card(hass, {}, USER_CARD, "nicer", None, {AC, DINING, "sensor.power"}, readings)
        assert res["ok"] and res["card"] == want, res
        assert any(n.startswith(f"{AC}: LIBI's thermostat card") for n in res["notes"]), res["notes"]


async def test_an_answer_that_changes_nothing_has_nothing_to_apply(hass: HomeAssistant):
    _dining(hass)
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[
            {"card": copy.deepcopy(LIBI_DINING), "notes": ["A gradient is not possible."]}])):
        res = await ui.async_design_card(hass, {}, LIBI_DINING, "a gradient", None, {AC, DINING},
                                         {AC: {"current_temperature": DINING}})
    assert res["ok"] and res["unchanged"] is True and res["notes"][0] == "A gradient is not possible."
    assert any("nothing to apply" in n for n in res["notes"])


@pytest.mark.parametrize(("card", "said"), [
    ({"type": "tile"}, "tile card needs its entity"),
    ({"type": "gauge", "min": 0}, "gauge card needs its entity"),
    ({"type": "thermostat"}, "thermostat card needs its entity"),
    ({"type": "custom:libi-thermostat-card"}, "custom:libi-thermostat-card card needs its entity"),
    ({"type": "entities", "entities": []}, "entities card needs its entities"),
    ({"type": "history-graph"}, "history-graph card needs its entities"),
    ({"type": "vertical-stack", "cards": []}, "vertical-stack card needs its cards"),
    ({"type": "markdown"}, "markdown card needs its content"),
    ({"type": "statistic", "entity": "sensor.power"}, "statistic card needs its stat_type and its period"),
    ({"type": "conditional", "card": {"type": "tile", "entity": "sensor.power"}}, "conditional card needs its conditions"),
    ({"type": "vertical-stack", "cards": [{"type": "tile"}]}, "card.cards[0]: a tile card needs its entity"),
    ({"type": "thermostat", "entity": "sensor.power"}, "thermostat card is for a climate or a water_heater - not sensor.power"),
    ({"type": "custom:libi-thermostat-card", "entity": "sensor.power"}, "is for a climate or a water_heater"),
    ({"type": "light", "entity": AC}, "light card is for a light - not climate.pynt_vkl"),
], ids=["tile", "gauge", "thermostat", "libi thermostat", "entities empty", "history", "empty stack", "markdown",
        "statistic", "conditional", "nested tile", "thermostat of a sensor", "libi card of a sensor", "light of an AC"])
async def test_a_card_home_assistant_would_refuse_is_refused(hass: HomeAssistant, card, said):
    """Each card's own check in Home Assistant's frontend (its setConfig): without it, "Configuration error"."""
    _dining(hass)
    out, errors, _ = ui.clean_card(hass, card, {AC, DINING, "sensor.power"})
    assert out is None and any(said in e for e in errors), errors


@pytest.mark.parametrize("card", [
    {"type": "heading", "heading": "Salon"},
    {"type": "tile", "entity": "sensor.power"},
    {"type": "thermostat", "entity": AC},
    {"type": "statistic", "entity": "sensor.power", "stat_type": "mean", "period": {"calendar": {"period": "day"}}},
    {"type": "conditional", "conditions": [{"condition": "state", "entity": AC, "state": "cool"}],
     "card": {"type": "tile", "entity": AC}},
    {"type": "markdown", "content": "Hello"},
    {"type": "button", "name": "Nothing else needed"},
], ids=["heading", "tile", "thermostat", "statistic", "conditional", "markdown", "button"])
async def test_a_card_with_what_it_needs_passes(hass: HomeAssistant, card):
    _dining(hass)
    out, errors, _ = ui.clean_card(hass, card, {AC, DINING, "sensor.power"})
    assert errors == [] and out == card, errors


async def test_a_background_is_libis_thermostat_cards_own_and_a_colour_libi_checks(hass: HomeAssistant):
    _dining(hass)
    allowed = {AC, DINING, "sensor.power"}
    for colour in ("yellow", "light-blue", "#FFEB3B", "#202020"):
        out, errors, notes = ui.clean_card(hass, {**LIBI_DINING, "background": colour}, allowed)
        assert errors == [] and out["background"] == colour and notes == [], (colour, errors, notes)
    for colour in ("sunny", "#ffeb3b; } * { display: none", "#ffeb3b\n", "var(--x)", "url(https://x/y.png)", 5):
        out, errors, notes = ui.clean_card(hass, {**LIBI_DINING, "background": colour}, allowed)
        assert errors == [] and "background" not in out and "not one of Home Assistant's colours" in notes[0], (colour, notes)
    out, errors, notes = ui.clean_card(hass, {"type": "tile", "entity": AC, "background": "yellow"}, allowed)
    assert errors == [] and "background" not in out and "have no background colour" in notes[0]
    out, errors, notes = ui.clean_card(hass, {"type": "tile", "entity": AC, "current_temperature_entity": DINING}, allowed)
    assert errors == [] and "current_temperature_entity" not in out and "only LIBI's thermostat card" in notes[0]
    for sensor in ("sensor.elsewhere", AC):
        out, errors, _ = ui.clean_card(hass, {**LIBI_DINING, "current_temperature_entity": sensor}, allowed)
        assert out is None and "is not a sensor of this card" in errors[0], (sensor, errors)
    assert ui.is_colour("yellow") and ui.is_colour("#a1B2c3") and not ui.is_colour("#abc") and not ui.is_colour(None)


@pytest.mark.parametrize("text", [
    "a: &x [1, 2]\nb: [*x, *x]\n",
    "type: tile\nentity: " + "x" * ui.MAX_CARD_BYTES + "\n",
], ids=["an alias", "bigger than a card"])
def test_card_text_a_model_writes_is_data_and_no_bigger_than_a_card(text):
    assert ui.model_card({"card": text}) is None


def test_card_text_is_read_as_home_assistant_reads_it():
    """Home Assistant's card editor reads YAML 1.2: the mode off is a word, 07:30 a time. Read as PyYAML reads YAML 1.1,
    an AC's modes would be [false, ...] - its off button broken - and a time the number 450."""
    text = ("type: thermostat\nentity: climate.x\nfeatures:\n  - type: climate-hvac-modes\n    hvac_modes: [off, cool, heat]\n"
            "words: [on, yes, no, 'off']\nat: 07:30\nday: 2026-11-22\nflag: true\nnot: False\nn: 12\nhex: 0x1F\nf: 1.5\n"
            "e: 1e3\nz: null\nempty:\n")
    assert ui.read_card_yaml(text) == {
        "type": "thermostat", "entity": "climate.x", "features": [{"type": "climate-hvac-modes",
                                                                  "hvac_modes": ["off", "cool", "heat"]}],
        "words": ["on", "yes", "no", "off"], "at": "07:30", "day": "2026-11-22", "flag": True, "not": False, "n": 12,
        "hex": 31, "f": 1.5, "e": 1000.0, "z": None, "empty": None}
    card, _ = ui.card_from_text("my AC\ntype: thermostat\nentity: climate.x\nfeatures:\n  - type: climate-hvac-modes\n"
                                "    hvac_modes:\n      - off\n      - cool\nmake it green")
    assert card["features"][0]["hvac_modes"] == ["off", "cool"]
    assert ui.read_card_yaml("!!python/object/apply:os.system ['echo x']") is None


# ---------------------------------------------------------------------------------------- v3.99.0: the design goes on

def _words(key: str) -> str:
    """The user's own words, as they wrote them (tests/fixtures/user_text_he.json): data, never code (RULE 17)."""
    import json
    import os
    with open(os.path.join(os.path.dirname(__file__), "fixtures", "user_text_he.json"), encoding="utf-8") as f:
        return json.load(f)[key]


async def test_the_users_lighter_yellow_goes_on_from_the_card_the_ai_made(hass: HomeAssistant):
    """The user (2026-11-25): light yellow came out as Home Assistant's yellow - "not light enough; make the yellow
    lighter, and the buttons in Home Assistant's light blue". The model changes the card it made, knows what was asked
    before, and the card on the dashboard stays what has nothing to apply."""
    _dining(hass)
    first, now = _words("design_light_yellow"), _words("design_lighter_and_light_blue_buttons")
    made = {**LIBI_DINING, "background": "yellow"}
    text = ("type: custom:libi-thermostat-card\nentity: climate.pynt_vkl\nbackground: '#fff9c4'\nbuttons: light-blue\n"
            "features:\n  - type: climate-hvac-modes\n    hvac_modes: ['off', heat_cool, cool, heat, dry, fan_only]\n")
    answer = {"card": text, "notes": ["A lighter yellow, and the buttons in light blue."]}
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[answer])) as model:
        res = await ui.async_design_card(hass, {}, LIBI_DINING, now, None, {AC, DINING},
                                         {AC: {"current_temperature": DINING}}, draft=made,
                                         history=[{"request": first, "reply": "Yellow."}])
    assert res["ok"] and not res["unchanged"], res
    assert res["card"] == {**LIBI_DINING, "background": "#fff9c4", "buttons": "light-blue"}, res["card"]
    assert res["said"] == ["A lighter yellow, and the buttons in light blue."] and res["notes"][0] == res["said"][0]
    system = model.call_args_list[0].args[2]
    current, dashboard = system.split("The current card - the one this conversation made", 1)[1].split(
        "The card on the dashboard", 1)
    assert '"background": "yellow"' in current and "background" not in dashboard and AC in dashboard, system[-900:]
    assert "#fff9c4" in system and "buttons:" in system and "A conversation:" in system
    said = model.call_args_list[0].args[3][-1]["content"]
    assert said == (f"The conversation so far, the oldest first:\n1. The user asked: {first}\n   You answered: Yellow.\n"
                    f"Now the user asks: {now}"), said


async def test_a_design_begun_has_no_conversation_and_the_card_as_it_is(hass: HomeAssistant):
    """The first request is the user's words alone, and the card on the dashboard the one the model changes."""
    _dining(hass)
    for draft in (None, "type: tile", [], {}, {"type": "tile", "entity": "x" * ui.MAX_CARD_BYTES}):
        with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[{"card": copy.deepcopy(LIBI_DINING)}])) as model:
            res = await ui.async_design_card(hass, {}, LIBI_DINING, "yellow", None, {AC, DINING},
                                             {AC: {"current_temperature": DINING}}, draft=draft, history="not a list")
        system = model.call_args_list[0].args[2]
        assert model.call_args_list[0].args[3] == [{"role": "user", "content": "yellow"}], draft
        assert "The current card:\n" in system and "this conversation made" not in system and "The card on the dashboard" not in system
        assert res["ok"] and res["unchanged"] is True, (draft, res)


async def test_the_card_made_before_comes_back_said_and_still_to_apply(hass: HomeAssistant):
    """The model answered the card it made before: said, and Apply stays - it is not the card on the dashboard. Asked
    back to the card on the dashboard: nothing to apply."""
    _dining(hass)
    made = {**LIBI_DINING, "background": "#fff9c4"}
    for answer, unchanged, note in ((made, False, "the one it made before"), (LIBI_DINING, True, "nothing to apply")):
        with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[{"card": copy.deepcopy(answer)}])):
            res = await ui.async_design_card(hass, {}, LIBI_DINING, "as it was", None, {AC, DINING},
                                             {AC: {"current_temperature": DINING}}, draft=made)
        assert res["ok"] and res["unchanged"] is unchanged and any(note in n for n in res["notes"]), res


def test_the_conversation_is_text_and_its_last_turns_only():
    turns = [{"request": f"ask {i}", "reply": f"said {i}"} for i in range(14)]
    junk = ["text", None, {"request": 5}, {"request": "   "}, {"reply": "no request"}, {"request": "keep", "reply": 7}]
    out = ui.clean_history(junk + turns)
    assert len(out) == ui.MAX_TURNS and out[0] == {"request": "ask 4", "reply": "said 4"} and out[-1]["request"] == "ask 13"
    assert ui.clean_history(junk) == [{"request": "keep", "reply": ""}]
    long = ui.clean_history([{"request": "x" * 9000, "reply": "y" * 9000}])[0]
    assert len(long["request"]) == ui.MAX_TURN_REQUEST and len(long["reply"]) == ui.MAX_TURN_REPLY
    assert ui.clean_history({"request": "a dict"}) == [] and ui.clean_history(None) == []


async def test_buttons_are_libis_thermostat_cards_own_and_a_colour_libi_checks(hass: HomeAssistant):
    _dining(hass)
    allowed = {AC, DINING}
    for colour in ("light-blue", "primary", "#03A9F4"):
        out, errors, notes = ui.clean_card(hass, {**LIBI_DINING, "buttons": colour}, allowed)
        assert errors == [] and out["buttons"] == colour and notes == [], (colour, errors, notes)
    for colour in ("sky", "#03a9f4; } * { display: none", "var(--x)", "#03a", 7, ["blue"]):
        out, errors, notes = ui.clean_card(hass, {**LIBI_DINING, "buttons": colour}, allowed)
        assert errors == [] and "buttons" not in out and "not one of Home Assistant's colours" in notes[0], (colour, notes)
    out, errors, notes = ui.clean_card(hass, {"type": "thermostat", "entity": AC, "buttons": "light-blue"}, allowed)
    assert errors == [] and "buttons" not in out and "no colour of their buttons" in notes[0], notes


async def test_a_trend_graph_belongs_to_a_sensors_tile_only(hass: HomeAssistant):
    _house(hass)
    out, errors, _ = ui.clean_card(hass, {"type": "tile", "entity": "sensor.power", "features": [
        {"type": "trend-graph", "hours_to_show": 6}]}, {"sensor.power"})
    assert errors == [] and out["features"] == [{"type": "trend-graph", "hours_to_show": 6}]
    out, errors, _ = ui.clean_card(hass, {"type": "tile", "entity": AC, "features": [{"type": "trend-graph"}]}, {AC})
    assert out is None and "no feature of a climate" in errors[0]


async def test_the_gauge_is_one_soft_hue_and_the_history_comes_under_it(hass: HomeAssistant):
    """The user: "softer colours, not a traffic light, on a blue tone" - and the last 6 hours at the bottom."""
    _house(hass)
    blues = ui.shades("blue")
    light = [sum(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in blues]
    assert len(blues) == 4 and blues[-1] == "#2196f3" and light == sorted(light, reverse=True), blues  # light to full
    card, _ = ui.redesign(hass, copy.deepcopy(USER_CARD), {"color": "blue", "history": 6},
                          {AC: {"current_temperature": "sensor.ac_indoor"}})
    gauge, tile, history = card["cards"]
    assert [s["color"] for s in gauge["segments"]] == ui.shades("blue")
    assert not any("var(--" in s["color"] for s in gauge["segments"])
    assert tile["color"] == "blue"
    assert history == {"type": "history-graph", "entities": ["sensor.ac_indoor"], "hours_to_show": 6}
    assert ui.clean_style({"history": 5})["history"] == 0 and ui.clean_style({"history": True})["history"] == 0


async def test_each_card_has_its_category_and_its_room(hass: HomeAssistant):
    """The user: "sort them by climate, lighting, locations"."""
    from homeassistant.helpers import area_registry as ar
    from homeassistant.helpers import entity_registry as er
    _house(hass)
    hass.states.async_set("binary_sensor.front_door", "off", {"device_class": "door"})
    hass.states.async_set("binary_sensor.hall_motion", "off", {"device_class": "motion"})
    hass.states.async_set("sensor.kitchen_power", "120", {"device_class": "power"})
    hass.states.async_set("person.guy", "home", {})
    salon = ar.async_get(hass).async_create("Salon")
    registry = er.async_get(hass)
    entry = registry.async_get_or_create("climate", "test", "ac1", suggested_object_id="salon_ac")
    registry.async_update_entity(entry.entity_id, area_id=salon.id)
    hass.states.async_set(entry.entity_id, "cool", {})  # registered first: a state already there takes the id
    cases = [
        ({"type": "thermostat", "entity": entry.entity_id}, "Climate", "Salon"),
        ({"type": "entities", "entities": ["binary_sensor.front_door", "binary_sensor.hall_motion", "light.desk"]},
         "Security", ""),
        ({"type": "custom:mushroom-light-card", "entity": "light.gone"}, "Lighting", ""),
        ({"type": "custom:clock-weather-card"}, "Weather & calendar", ""),
        ({"type": "tile", "entity": "sensor.kitchen_power"}, "Energy", ""),
        ({"type": "map", "entities": ["person.guy"]}, "People & places", ""),
        ({"type": "markdown", "content": "Hello"}, "Other", ""),
    ]
    for card, category, room in cases:
        assert (ui.card_category(hass, card), ui.card_area(hass, card)) == (category, room), card
    report = ui.scan(hass, [{"url_path": None, "mode": "storage", "config": {"views": [{"cards": [c for c, _, _ in cases]}]}}])
    assert [c["category"] for c in report["cards"]] == [cat for _, cat, _ in cases]


# ---------------------------------------------------------------------------------------- a card pasted in the chat

def test_the_users_ac_card_pasted_in_the_chat_is_read_with_their_words():
    """The user's own message (2026-11-18, tests/fixtures/user_text_he.json): their words, the card's YAML, more words."""
    import json
    import os
    with open(os.path.join(os.path.dirname(__file__), "fixtures", "user_text_he.json"), encoding="utf-8") as f:
        text = json.load(f)["ac_card_request"]
    card, request = ui.card_from_text(text)
    assert card == {"type": "thermostat", "entity": "climate.pynt_vkl", "features": [{
        "type": "climate-hvac-modes", "hvac_modes": ["off", "heat_cool", "cool", "heat", "dry", "fan_only"]}]}
    lines = text.splitlines()
    assert request == "\n".join(lines[:2] + lines[13:]).strip()
    assert "type:" not in request and "212" in request


@pytest.mark.parametrize("text", ["Water the garden at six", "type: [not, a: card", "- type: tile\n- type: tile",
                                  "type:\n  - 1"])
def test_words_with_no_card_stay_a_request_for_a_net(text):
    assert ui.card_from_text(text) == (None, text)


@pytest.mark.parametrize("text", [
    # a device trigger as Home Assistant's editor writes it: the first type: is the trigger's
    "Turn the hall light on\ntriggers:\n  - device_id: abc\n    domain: binary_sensor\n    entity_id: binary_sensor.hall\n"
    "    type: motion\n    trigger: device\nactions:\n  - action: light.turn_on\n    target:\n      entity_id: light.hall",
    # a device condition with its type last, and a device action
    "conditions:\n  - condition: device\n    device_id: abc\n    domain: light\n    entity_id: light.hall\n    type: is_on",
    "actions:\n  - device_id: abc\n    domain: light\n    entity_id: light.hall\n    type: turn_on",
])
def test_a_pasted_automation_is_a_request_for_a_net_not_a_card(text):
    """[ADDED v3.99.9] The release review: the chat took the first `type:` of a pasted automation - its device trigger's,
    condition's or action's - for a card, opened LIBI UI on it, and never planned the request."""
    assert ui.card_from_text(text) == (None, text)


@pytest.mark.parametrize("kind", ["tile", "picture-elements", "map", "energy-sankey", "custom:mushroom-template-card"])
def test_any_card_home_assistant_or_a_plugin_draws_is_a_card(kind):
    """[ADDED v3.99.9] Every card type Home Assistant draws (hass_frontend 20260930.5), and a plugin's, stays a card."""
    card, request = ui.card_from_text(f"Make it modern\ntype: {kind}\nentity: light.hall")
    assert card == {"type": kind, "entity": "light.hall"} and request == "Make it modern"


async def test_a_card_on_no_dashboard_is_never_given_a_record_of_the_overviews(hass: HomeAssistant):
    """[ADDED v3.99.9] The release review (CLAUDE.md RULE 39): a NET's card is read on no dashboard - url_path none,
    mode none - and the Overview's records are read under that same key. They are not its own: no Back to the original,
    which would have put a card back on the Overview from the NET's screen."""
    card = {"type": "entities", "entities": ["input_boolean.watering_enabled"]}
    changed = {"lovelace": [{"path": ["views", 0, "cards", 0], "original": {"type": "markdown", "content": "before"},
                             "libi": card, "stamp": "2026-11-30T08:00:00+00:00", "label": "a change"}]}

    def codes(mode: str) -> list[str]:
        report = ui.scan(hass, [{"url_path": None, "mode": mode, "config": {"views": [{"cards": [card]}]}}], changed=changed)
        return [f["code"] for f in report["cards"][0]["findings"]]

    assert "libi_changed" in codes("storage")   # the Overview's own card: its original is offered
    assert "libi_changed" not in codes("none")  # a NET's card, the same content: never


# ---------------------------------------------------------------------------------------- the days without LIBI

async def test_the_days_run_on_home_assistants_own_parts(hass: HomeAssistant):
    """Seven template binary sensors read the bits of LIBI's days helper, and one script flips a bit: the days are set
    from the dashboard with LIBI gone, and the automation reads the same helper as before."""
    assert await async_setup_component(hass, "input_number", {"input_number": {
        "watering_days": {"min": 0, "max": 255, "step": 1, "initial": 10, "mode": "box"}}})
    assert await async_setup_component(hass, "template", {"template": [{"binary_sensor": [
        {"name": f"Day {bit}", "state": ui.day_template("input_number.watering_days", bit)} for bit in ui.DAY_BITS]}]})
    assert await async_validate_config_item(hass, ui.DAYS_SCRIPT_KEY, ui.days_script()) is not None
    assert await async_setup_component(hass, "script", {"script": {ui.DAYS_SCRIPT_KEY: ui.days_script()}})
    await hass.async_block_till_done()

    def days():
        return [hass.states.get(f"binary_sensor.day_{bit}").state for bit in ui.DAY_BITS]

    assert days() == ["off", "on", "off", "on", "off", "off", "off"]  # 10 = Monday (2) + Wednesday (8)
    for bit in (1, 8):  # Sunday on, Wednesday off
        await hass.services.async_call("script", "turn_on", {"entity_id": f"script.{ui.DAYS_SCRIPT_KEY}", "variables": {
            "entity": "input_number.watering_days", "bit": bit}}, blocking=True)
        await hass.async_block_till_done()
    assert hass.states.get("input_number.watering_days").state == "3.0"
    assert days() == ["on", "on", "off", "off", "off", "off", "off"]
    row = ui.days_row("input_number.watering_days", [{"entity_id": f"binary_sensor.day_{b}", "bit": b}
                                                     for b in ui.DAY_BITS], f"script.{ui.DAYS_SCRIPT_KEY}")
    allowed = {f"binary_sensor.day_{b}" for b in ui.DAY_BITS} | {f"script.{ui.DAYS_SCRIPT_KEY}"}
    out, errors, _ = ui.clean_card(hass, {"type": "entities", "entities": [row]}, allowed)
    assert errors == [] and out["entities"][0]["entities"][1]["tap_action"]["data"] == {
        "variables": {"entity": "input_number.watering_days", "bit": 2}}


# ---------------------------------------------------------------------------------------- v3.99.1: the user's TV remote

TV = "media_player.sony_xr_85x95l"
TV_REMOTE = "remote.sony_xr_85x95l"
# Home Assistant's androidtv_remote media player: PAUSE, VOLUME_STEP, VOLUME_MUTE, PREVIOUS_TRACK, NEXT_TRACK, TURN_ON,
# TURN_OFF, PLAY, STOP, PLAY_MEDIA, BROWSE_MEDIA (media_player.py, 2026.10) - no SELECT_SOURCE, no VOLUME_SET.
ANDROID_TV_FEATURES = 1 | 1024 | 8 | 16 | 32 | 128 | 256 | 16384 | 4096 | 512 | 131072


def _tv(hass: HomeAssistant) -> None:
    """The user's Sony on Android TV Remote (its remote and its media player, H: 2026-11-25), a Broadlink remote that
    could open a gate, and a Cast player with inputs of its own - each in the registry of its integration."""
    from homeassistant.helpers import entity_registry as er
    registry = er.async_get(hass)
    for domain, platform, uid, object_id in (("remote", "androidtv_remote", "atv", "sony_xr_85x95l"),
                                             ("media_player", "androidtv_remote", "atv", "sony_xr_85x95l"),
                                             ("remote", "broadlink", "rm4", "rm4"),
                                             ("media_player", "cast", "cast", "cast_tv")):
        registry.async_get_or_create(domain, platform, uid, suggested_object_id=object_id)
    hass.states.async_set(TV, "on", {"friendly_name": "SONY XR-85X95L", "device_class": "tv",
                                     "supported_features": ANDROID_TV_FEATURES, "app_id": "com.internet.tvbrowser"})
    hass.states.async_set(TV_REMOTE, "on", {"friendly_name": "SONY XR-85X95L", "supported_features": 4,
                                            "activity_list": ["YouTube", "Netflix"], "current_activity": "YouTube"})
    hass.states.async_set("remote.rm4", "on", {"friendly_name": "RM4", "supported_features": 3})
    hass.states.async_set("media_player.cast_tv", "on", {"friendly_name": "Cast", "supported_features": 2048 | 512,
                                                         "source_list": ["HDMI 1", "TV"]})
    for service in ("remote.send_command", "remote.turn_on", "remote.turn_off", "remote.learn_command",
                    "remote.delete_command", "media_player.play_media", "media_player.volume_up",
                    "media_player.volume_mute", "media_player.select_source", "media_player.join"):
        hass.services.async_register(*service.split("."), lambda call: None)


TV_CARD = {"type": "grid", "columns": 1, "square": False, "cards": [
    {"type": "entities", "entities": [TV_REMOTE], "title": "SONY XR-85X95L"},
    {"type": "media-control", "entity": TV}]}
TV_ALLOWED = {TV, TV_REMOTE, "remote.rm4", "media_player.cast_tv"}

# What a model answers for the user's remote: keys as the library takes them - KEYCODE_ and small letters too -, the home
# key on a button that names the remote as its entity, a channel by its number, an app of the TV's own list.
REMOTE_ANSWER = """type: vertical-stack
cards:
  - type: media-control
    entity: media_player.sony_xr_85x95l
  - type: grid
    columns: 3
    cards:
      - type: button
        icon: mdi:arrow-left
        show_name: false
        tap_action:
          action: perform-action
          perform_action: remote.send_command
          target:
            entity_id: remote.sony_xr_85x95l
          data:
            command: BACK
      - type: button
        icon: mdi:chevron-up
        show_name: false
        tap_action:
          action: perform-action
          perform_action: remote.send_command
          target:
            entity_id: remote.sony_xr_85x95l
          data:
            command: KEYCODE_DPAD_UP
      - type: button
        entity: remote.sony_xr_85x95l
        icon: mdi:home
        show_name: false
        show_state: false
        tap_action:
          action: perform-action
          perform_action: remote.send_command
          data:
            command: [home]
  - type: grid
    columns: 2
    cards:
      - type: button
        name: Kan 11
        tap_action:
          action: perform-action
          perform_action: media_player.play_media
          target:
            entity_id: media_player.sony_xr_85x95l
          data:
            media_content_type: channel
            media_content_id: 11
      - type: button
        name: YouTube
        tap_action:
          action: perform-action
          perform_action: remote.turn_on
          target:
            entity_id: remote.sony_xr_85x95l
          data:
            activity: YouTube
"""


# [ADDED v3.99.2] What LIBI says of a play_media of another shape than a channel's number or an app's name.
SHAPE = "turns a TV to a channel by its number, or opens one of the TV's own apps by its name"


def _key_action(card: dict, *at: int) -> dict:
    node = card
    for i in at:
        node = node["cards"][i]
    return node["tap_action"]


async def test_the_users_tv_remote_is_made_of_home_assistants_own_buttons(hass: HomeAssistant):
    """The user (2026-11-25) asked for a card of the TV - keys to change the channel, saved channels, a mouse - and was
    told twice that Home Assistant's cards cannot. A grid of its own button cards can: the model is told how and what
    the TV takes, and every key, channel and app it writes is checked against the TV's own."""
    _tv(hass)
    first, now = _words("design_tv_remote"), _words("design_tv_remote_how_it_can")
    answer = {"card": REMOTE_ANSWER, "notes": ["No integration moves a pointer: the arrows and OK move the selection."]}
    with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[answer])) as model:
        res = await ui.async_design_card(hass, {}, TV_CARD, now, None, TV_ALLOWED, draft=copy.deepcopy(TV_CARD),
                                         history=[{"request": first, "reply": "Home Assistant's cards cannot."}], rtl=True)
    assert res["ok"] and res["attempts"] == 1, res
    card = res["card"]
    target = {"entity_id": [TV_REMOTE]}
    assert _key_action(card, 1, 0) == {"action": "perform-action", "perform_action": "remote.send_command",
                                       "target": target, "data": {"command": "BACK"}}
    assert _key_action(card, 1, 1)["data"] == {"command": "DPAD_UP"}  # the library's own name, as LIBI writes it
    assert _key_action(card, 1, 2) == {"action": "perform-action", "perform_action": "remote.send_command",
                                       "target": target, "data": {"command": ["HOME"]}}
    assert _key_action(card, 2, 0) == {"action": "perform-action", "perform_action": "media_player.play_media",
                                       "target": {"entity_id": [TV]},
                                       "data": {"media_content_type": "channel", "media_content_id": "11"}}
    assert _key_action(card, 2, 1)["data"] == {"activity": "YouTube"}
    assert res["said"] == answer["notes"]
    system = model.call_args_list[0].args[2]
    for words in ("A TV's remote is made of Home Assistant's own cards", "remote.send_command", "DPAD_CENTER",
                  "CHANNEL_UP", "media_content_type: channel", "a mouse or a pointer", "Panel (single card)"):
        assert words.lower() in system.lower(), words
    devices = system.split("The devices (what each supports - use only what is listed):\n", 1)[1]
    assert '"keys": ["DPAD_UP"' in devices and '"channels": "by number"' in devices and '"YouTube"' in devices
    assert '"integration": "androidtv_remote"' in devices
    assert model.call_args_list[0].args[3][-1]["content"].endswith(f"Now the user asks: {now}")
    # the user's Home Assistant is in Hebrew (H:, 2026-11-25): a grid's row is laid from the right
    assert ui.READS[True] in system and ui.READS[False] not in system


async def test_a_remotes_arrows_are_placed_for_the_way_the_users_home_assistant_reads(hass: HomeAssistant):
    """Home Assistant lays a grid's row in its reading direction: in Hebrew the first card is the rightmost, and a left
    arrow written first would sit on the right, pointing inwards. The model is told which way - left to right unless
    the panel says otherwise, and nothing but true is right to left."""
    _tv(hass)
    for rtl, reads in ((None, False), (False, False), ("yes", False), (True, True)):
        with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=[{"card": copy.deepcopy(TV_CARD)}])) as model:
            kwargs = {} if rtl is None else {"rtl": rtl}
            await ui.async_design_card(hass, {}, TV_CARD, "a remote", None, TV_ALLOWED, **kwargs)
        system = model.call_args_list[0].args[2]
        assert ui.READS[reads] in system and ui.READS[not reads] not in system, rtl
    assert "the right arrow comes first" in ui.READS[True] and "the left arrow comes first" in ui.READS[False]


@pytest.mark.parametrize(("entity", "service", "data", "says"), [
    (TV_REMOTE, "remote.send_command", {"command": "text:hello"}, "is not a key of remote.sony_xr_85x95l"),
    (TV_REMOTE, "remote.send_command", {"command": "SHORT:DPAD_UP"}, "is not a key of"),
    (TV_REMOTE, "remote.send_command", {"command": "DPAD_UP", "num_repeats": 50}, "not num_repeats"),
    (TV_REMOTE, "remote.send_command", {"command": []}, "one key, or a list of up to 10"),
    (TV_REMOTE, "remote.send_command", {"command": ["DPAD_UP"] * 11}, "one key, or a list of up to 10"),
    (TV_REMOTE, "remote.send_command", {"command": 19}, "one key, or a list of up to 10"),
    ("remote.rm4", "remote.send_command", {"command": "open", "device": "gate"}, "not device"),
    ("remote.rm4", "remote.send_command", {"command": "POWER"}, "LIBI knows no keys of remote.rm4 (broadlink)"),
    (TV_REMOTE, "remote.learn_command", {"command": "x"}, "never teaches a remote"),
    (TV_REMOTE, "remote.delete_command", {"command": "x"}, "never teaches a remote"),
    (TV_REMOTE, "remote.turn_on", {"activity": "https://example.com"}, "is not one of remote.sony_xr_85x95l's apps"),
    # [CHANGED v3.99.2] a channel by its number, or an app by its name on a TV that lists it (APPS_BY_NAME) - else none
    (TV, "media_player.play_media", {"media_content_type": "url", "media_content_id": "https://example.com/x"},
     SHAPE),
    (TV, "media_player.play_media", {"media_content_type": "app", "media_content_id": "com.netflix.ninja"},
     "media_player.sony_xr_85x95l opens no app by its name that LIBI can read"),
    (TV, "media_player.play_media", {"media_content_type": "url", "media_content_id": "12"}, SHAPE),
    (TV, "media_player.play_media", {"media_content_type": "channel", "media_content_id": "12a"}, SHAPE),
    (TV, "media_player.play_media", {"media_content_type": "channel", "media_content_id": "12\n"}, SHAPE),
    (TV, "media_player.play_media", {"media_content_type": "channel", "media_content_id": True}, SHAPE),
    (TV, "media_player.play_media", {"media_content_type": "channel", "media_content_id": "12", "enqueue": "add"},
     "not enqueue"),
    ("media_player.cast_tv", "media_player.play_media", {"media_content_type": "channel", "media_content_id": "12"},
     "is not a TV LIBI turns to a channel by its number"),
    (TV, "media_player.select_source", {"source": "HDMI 1"}, "has no select source"),
    ("media_player.cast_tv", "media_player.select_source", {"source": "HDMI 9"}, "is not one of media_player.cast_tv's sources"),
    (TV, "media_player.volume_mute", {}, "is_volume_muted: true or false"),
    (TV, "media_player.join", {"group_members": ["media_player.cast_tv"]}, "not an action LIBI puts on a card"),
], ids=["text typed on the TV", "a long press", "a repeat", "no key", "too many keys", "a number", "an IR device",
        "a remote LIBI knows no keys of", "learn", "delete", "an address as an app", "an address to play",
        "an app to play", "a number that is no channel", "no number", "a number and a new line", "true", "more than a channel", "a player of no channels",
        "a source the TV has no way to choose", "a source not of its list", "mute with no value", "group players"])
async def test_a_tv_card_sends_only_what_the_tv_takes(hass: HomeAssistant, entity, service, data, says):
    """Keys, channels, apps and sources a model writes reach the TV only as the TV's own (CLAUDE.md RULES 7, 8, 11):
    no text typed on it, no address opened, no command taught or deleted, nothing of a remote LIBI knows no keys of."""
    _tv(hass)
    card = {"type": "button", "name": "Key", "tap_action": {"action": "perform-action", "perform_action": service,
                                                             "target": {"entity_id": entity}, "data": data}}
    out, errors, _ = ui.clean_card(hass, card, TV_ALLOWED)
    assert out is None and any(says in e for e in errors), errors


@pytest.mark.parametrize(("entity", "service", "data", "written"), [
    (TV_REMOTE, "remote.send_command", {"command": " dpad_center "}, {"command": "DPAD_CENTER"}),
    (TV_REMOTE, "remote.send_command", {"command": ["CHANNEL_UP", "keycode_0"]}, {"command": ["CHANNEL_UP", "0"]}),
    (TV_REMOTE, "remote.turn_off", {}, None),
    (TV, "media_player.volume_up", {}, None),  # the TV's volume step
    (TV, "media_player.volume_mute", {"is_volume_muted": True}, {"is_volume_muted": True}),
    ("media_player.cast_tv", "media_player.select_source", {"source": "HDMI 1"}, {"source": "HDMI 1"}),
])
async def test_what_the_tv_takes_passes_as_its_integration_names_it(hass: HomeAssistant, entity, service, data, written):
    _tv(hass)
    card = {"type": "button", "tap_action": {"action": "perform-action", "perform_action": service,
                                             "target": {"entity_id": entity}, **({"data": data} if data else {})}}
    out, errors, _ = ui.clean_card(hass, card, TV_ALLOWED)
    assert errors == [], errors
    assert out["tap_action"].get("data") == written and out["tap_action"]["target"] == {"entity_id": [entity]}


@pytest.mark.parametrize("action", [
    {"action": "perform-action", "perform_action": "remote.send_command", "data": ["DPAD_UP"]},
    {"action": "perform-action", "perform_action": "remote.send_command", "target": {"entity_id": [{"a": 1}]},
     "data": {"command": "DPAD_UP"}},
], ids=["data a list", "a target that is no entity"])
async def test_an_action_of_the_wrong_shape_is_refused_not_a_crash(hass: HomeAssistant, action):
    _tv(hass)
    out, errors, _ = ui.clean_card(hass, {"type": "button", "entity": TV_REMOTE, "tap_action": action}, TV_ALLOWED)
    assert out is None and errors, errors


async def test_the_model_is_told_what_each_tv_takes_and_nothing_more(hass: HomeAssistant):
    _tv(hass)
    _house(hass)
    told = {d["entity_id"]: d for d in ui.device_context(hass, [TV, TV_REMOTE, "remote.rm4", "media_player.cast_tv",
                                                                 "sensor.power"])}
    assert told[TV_REMOTE]["keys"] == list(ui.REMOTE_KEYS["androidtv_remote"])
    assert told[TV_REMOTE]["actions"] == ["remote.turn_on", "remote.turn_off", "remote.toggle", "remote.send_command"]
    assert told[TV_REMOTE]["activity_list"] == ["YouTube", "Netflix"]
    assert told[TV]["channels"] == "by number" and "source_list" not in told[TV]
    assert told[TV]["actions"] == [f"media_player.{a}" for a in (
        "turn_on", "turn_off", "toggle", "volume_up", "volume_down", "volume_mute", "media_play_pause", "media_play",
        "media_pause", "media_stop", "media_next_track", "media_previous_track", "play_media")]
    assert told["remote.rm4"]["keys"].startswith("none LIBI knows") and "remote.send_command" not in told["remote.rm4"]["actions"]
    assert told["media_player.cast_tv"]["actions"] == ["media_player.select_source"]  # no channel by number on Cast
    assert told["media_player.cast_tv"]["source_list"] == ["HDMI 1", "TV"] and "channels" not in told["media_player.cast_tv"]
    assert "actions" not in told["sensor.power"] and "integration" not in told["sensor.power"]


def test_a_cards_targets_are_what_its_taps_act_on():
    card = {"type": "vertical-stack", "cards": [
        {"type": "button", "tap_action": {"action": "perform-action", "perform_action": "remote.send_command",
                                          "target": {"entity_id": [TV_REMOTE, "not an id"]}}},
        {"type": "button", "hold_action": {"action": "perform-action", "perform_action": "media_player.toggle",
                                           "data": {"entity_id": TV}}},
        {"type": "tile", "entity": "light.desk", "tap_action": "toggle",
         "icon_tap_action": {"action": "perform-action", "perform_action": "script.turn_on",
                             "service_data": {"entity_id": ["script.a", 5]}}}]}
    assert ui.card_targets(card) == [TV_REMOTE, TV, "script.a"]
    assert ui.card_entities(card) == [TV, "light.desk"]  # as before: a target written as a list is none of them


# ---------------------------------------------------------------------------------------- v3.99.2: the same TV, its apps
# The user's Sony as Home Assistant 2026.11 holds it (H:, 2026-11-26): a device per integration. Android TV Remote holds
# the TV's Wi-Fi MAC address, Sony Bravia TV and DLNA its wired one; all three were set up with the TV's address. Cast
# holds neither. The Samsung is another TV; Kodi and MPD both run on the Home Assistant machine itself.

BRAVIA = "media_player.sony_xr_85x95l_4"
BRAVIA_REMOTE = "remote.sony_xr_85x95l_2"
DLNA = "media_player.sony_xr_85x95l_2"
TV_HOST = "192.168.1.50"
BRAVIA_PIN = "8642"  # a secret of Bravia's set-up: never told to the model
# The apps the TV told Bravia, as braviatv lists them: by title, each with the TV's own address of it - and a title that
# braviatv would read as an address of its own, and one that is a template.
BRAVIA_APPS = [("Netflix", "com.sony.dtv.com.netflix.ninja.com.netflix.ninja.MainActivity"),
               ("Prime Video", "com.sony.dtv.com.amazon.amazonvideo.livingroom.com.amazon.ignition.IgnitionActivity"),
               ("YouTube", "com.sony.dtv.com.google.android.youtube.tv.com.google.android.apps.youtube.tv.activity.ShellActivity"),
               ("tv:dvbt", "tv:dvbt?trip=1.2.3"), ("{{ states('x') }}", "com.sony.dtv.x")]


def _players():
    """Home Assistant's own entity classes, as the TV's integrations make their entities."""
    from homeassistant.components.button import ButtonEntity
    from homeassistant.components.media_player import (
        BrowseMedia, MediaClass, MediaPlayerEntity, MediaPlayerEntityFeature, MediaPlayerState, MediaType)
    from homeassistant.components.media_player.errors import BrowseError
    from homeassistant.components.remote import RemoteEntity, RemoteEntityFeature

    class Player(MediaPlayerEntity):
        """A media player; a TV of apps answers its media browser's "apps" as braviatv does (media_player.py,
        async_browse_media_apps - the same in Home Assistant 2025.3 and 2026.10): each app by its title."""
        _attr_should_poll = False

        def __init__(self, entity_id, name, features, device, apps=None, sources=None):
            self.entity_id, self._attr_unique_id, self._attr_name = entity_id, entity_id, name
            self._attr_supported_features = MediaPlayerEntityFeature(features)
            self._attr_device_info, self._attr_state, self._attr_source_list = device, MediaPlayerState.ON, sources
            self.apps = apps
            self.browsed = 0

        async def async_browse_media(self, media_content_type=None, media_content_id=None):
            self.browsed += 1
            if self.apps is None or media_content_id != "apps":
                raise BrowseError(f"Media not found: {media_content_type} / {media_content_id}")
            return BrowseMedia(title="Applications", media_class=MediaClass.DIRECTORY, media_content_id="apps",
                               media_content_type=MediaType.APPS, children_media_class=MediaClass.APP, can_play=False,
                               can_expand=True, children=[
                                   BrowseMedia(title=title, media_class=MediaClass.APP, media_content_id=uri,
                                               media_content_type=MediaType.APP, can_play=False, can_expand=False)
                                   for title, uri in self.apps])

    class Remote(RemoteEntity):
        _attr_should_poll = False

        def __init__(self, entity_id, name, device, activities=None):
            self.entity_id, self._attr_unique_id, self._attr_name = entity_id, entity_id, name
            self._attr_device_info, self._attr_is_on = device, True
            self._attr_supported_features = RemoteEntityFeature.ACTIVITY
            self._attr_activity_list = activities

    class Button(ButtonEntity):
        _attr_should_poll = False

        def __init__(self, entity_id, name, device):
            self.entity_id, self._attr_unique_id, self._attr_name = entity_id, entity_id, name
            self._attr_device_info = device

        async def async_press(self) -> None:
            """Restart the TV - nothing a card may do."""

    return Player, Remote, Button


async def _house_tvs(hass: HomeAssistant) -> dict:
    """The user's TVs, made by Home Assistant's own parts: its media_player component (its browse_media action), config
    entries, entity platforms, and the devices and registry entries the platforms make. Returns the players by id."""
    from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC, CONNECTION_UPNP, DeviceInfo
    from pytest_homeassistant_custom_component.common import MockConfigEntry, MockEntityPlatform

    assert await async_setup_component(hass, "media_player", {})
    player, remote, button = _players()
    wifi, wired = "74:97:79:43:00:01", "74:97:79:43:00:02"
    atv = DeviceInfo(identifiers={("androidtv_remote", wifi)}, connections={(CONNECTION_NETWORK_MAC, wifi)},
                     name="Living Room 2 TV", manufacturer="Sony", model="BRAVIA 4K VH22")
    sony = DeviceInfo(identifiers={("braviatv", "cid-1")}, connections={(CONNECTION_NETWORK_MAC, wired)},
                      name="Sony XR-85X95L", manufacturer="Sony", model="XR-85X95L")
    dlna = DeviceInfo(connections={(CONNECTION_NETWORK_MAC, wired), (CONNECTION_UPNP, "uuid:dmr-1")},
                      name="Living Room 2 TV", manufacturer="Sony Corporation", model="MediaRenderer")
    players = {
        TV: player(TV, "SONY XR-85X95L", ANDROID_TV_FEATURES, atv),
        BRAVIA: player(BRAVIA, "Sony XR-85X95L", 155581, sony, apps=BRAVIA_APPS,
                       sources=["HDMI 1", "HDMI 2", "HDMI 3 (eARC/ARC)", "HDMI 4", "AV"]),
        DLNA: player(DLNA, "Living Room 2 TV", 1 | 4 | 8 | 512 | 4096 | 16384 | 131072, dlna),
        "media_player.living_room_2_tv": player("media_player.living_room_2_tv", "Living Room 2 TV", 152461,
                                                DeviceInfo(identifiers={("cast", "8f5c814c")}, name="Living Room 2 TV")),
        "media_player.tv_samsung_led55_2": player("media_player.tv_samsung_led55_2", "[TV]Samsung LED55", 24381, DeviceInfo(
            identifiers={("samsungtv", "068e")}, connections={(CONNECTION_NETWORK_MAC, "54:88:0e:00:00:01")},
            name="[TV]Samsung LED55"), sources=["TV", "HDMI"]),
        "media_player.kodi": player("media_player.kodi", "Kodi", 512 | 16384, DeviceInfo(identifiers={("kodi", "k")})),
        "media_player.mpd": player("media_player.mpd", "MPD", 512 | 16384, DeviceInfo(identifiers={("mpd", "m")})),
    }
    entries = {
        "androidtv_remote": ({"host": TV_HOST, "name": "Living Room 2 TV", "mac": wifi},
                             [("media_player", [players[TV]]), ("remote", [remote(TV_REMOTE, "SONY XR-85X95L", atv, [])])]),
        "braviatv": ({"host": TV_HOST, "pin": BRAVIA_PIN, "use_psk": True, "mac": wired},
                     [("media_player", [players[BRAVIA]]), ("remote", [remote(BRAVIA_REMOTE, "Sony XR-85X95L", sony)]),
                      ("button", [button("button.sony_xr_85x95l_restart", "Restart", sony)])]),
        "dlna_dmr": ({"url": f"http://{TV_HOST}:52323/dmr.xml", "device_id": "uuid:dmr-1", "mac": wired},
                     [("media_player", [players[DLNA]])]),
        "cast": ({}, [("media_player", [players["media_player.living_room_2_tv"]])]),
        "samsungtv": ({"host": "192.168.1.60", "token": "secret"}, [("media_player", [players["media_player.tv_samsung_led55_2"]])]),
        "kodi": ({"host": "127.0.0.1", "port": 8080}, [("media_player", [players["media_player.kodi"]])]),
        "mpd": ({"host": "127.0.0.1", "port": 6600}, [("media_player", [players["media_player.mpd"]])]),
    }
    for domain, (data, platforms) in entries.items():
        entry = MockConfigEntry(domain=domain, data=data, title=domain)
        entry.add_to_hass(hass)
        for kind, entities in platforms:
            platform = MockEntityPlatform(hass, domain=kind, platform_name=domain)
            platform.config_entry = entry
            await platform.async_add_entities(entities)
    await hass.async_block_till_done()
    for service in ("remote.send_command", "remote.turn_on", "media_player.play_media"):
        if not hass.services.has_service(*service.split(".")):
            hass.services.async_register(*service.split("."), lambda call: None)
    return players


def _entry(hass: HomeAssistant, domain: str):
    return hass.config_entries.async_entries(domain)[0]


async def test_the_same_tv_in_another_integration_is_found_by_home_assistants_own_ties(hass: HomeAssistant):
    """The user (2026-11-26): the TV is in Home Assistant through Android TV Remote, DLNA and Sony Bravia TV. A card of
    its Android TV Remote finds the other two: Bravia by the address both were set up with (their MAC addresses
    differ, Wi-Fi and wired), DLNA too - and nothing of another kind (the button that restarts the TV), nothing of
    Cast (no tie), of the Samsung (another address), nor two players that only share the machine's own address."""
    await _house_tvs(hass)
    assert ui.same_device(hass, [TV_REMOTE, TV]) == {BRAVIA: TV, BRAVIA_REMOTE: TV_REMOTE, DLNA: TV}
    assert ui.same_device(hass, [TV_REMOTE]) == {TV: TV_REMOTE, BRAVIA: TV_REMOTE, BRAVIA_REMOTE: TV_REMOTE, DLNA: TV_REMOTE}
    # the wired MAC address both hold ties DLNA to Bravia by itself - Home Assistant 2026.10 keeps a device for each
    dlna = _entry(hass, "dlna_dmr")
    hass.config_entries.async_update_entry(dlna, data={**dlna.data, "url": "http://192.168.1.51:52323/dmr.xml"})
    assert DLNA in ui.same_device(hass, [BRAVIA]) and DLNA not in ui.same_device(hass, [TV])
    # the same name is no tie: Cast's player is called as the TV, and stays out
    assert "media_player.living_room_2_tv" not in ui.same_device(hass, [TV, BRAVIA, DLNA])
    assert ui.same_device(hass, ["media_player.kodi"]) == {} and ui.same_device(hass, ["media_player.tv_samsung_led55_2"]) == {}
    # a TV set up with another address, and no MAC address of the others: alone
    atv = _entry(hass, "androidtv_remote")
    hass.config_entries.async_update_entry(atv, data={**atv.data, "host": "192.168.1.77"})
    assert ui.same_device(hass, [TV, TV_REMOTE]) == {}
    # an entity of the TV disabled, or not in Home Assistant now, is never found; what is no TV's entity finds nothing
    from homeassistant.helpers import entity_registry as er
    hass.config_entries.async_update_entry(atv, data={**atv.data, "host": TV_HOST})
    registry = er.async_get(hass)
    for uid, disabled in (("off", er.RegistryEntryDisabler.USER), ("gone", None)):
        made = registry.async_get_or_create("media_player", "braviatv", uid, config_entry=_entry(hass, "braviatv"),
                                            device_id=registry.async_get(BRAVIA).device_id, disabled_by=disabled)
        if disabled:  # a state left behind does not make a disabled entity one to use
            hass.states.async_set(made.entity_id, "on", {"supported_features": 512})
    assert ui.same_device(hass, [TV, TV_REMOTE]) == {BRAVIA: TV, BRAVIA_REMOTE: TV_REMOTE}  # DLNA's address is another now
    assert ui.same_device(hass, ["sensor.power", "light.desk", "button.sony_xr_85x95l_restart"]) == {}


async def test_the_tvs_apps_are_read_through_home_assistants_media_browser(hass: HomeAssistant):
    """Bravia's apps, as Home Assistant's own media browser lists them (its browse_media action): the TV's names, none
    that Bravia would read as an address of its own, nor a template. Only a TV that opens an app by its name is asked;
    one that cannot answer, is unavailable, or a Home Assistant without the action, lists none (fail closed)."""
    players = await _house_tvs(hass)
    assert await ui.async_apps(hass, [TV, BRAVIA, DLNA, "sensor.power"]) == {BRAVIA: ["Netflix", "Prime Video", "YouTube"]}
    assert players[TV].browsed == 0 and players[DLNA].browsed == 0 and players[BRAVIA].browsed == 1
    # a Sony lists its own apps too, 50 to 80 of them, by title: YouTube, near the end, is one a card opens
    players[BRAVIA].apps = [(f"App {i:02}", f"com.sony.dtv.app{i}") for i in range(60)] + [BRAVIA_APPS[2]]
    assert (await ui.async_apps(hass, [BRAVIA]))[BRAVIA][-1] == "YouTube"
    players[BRAVIA].apps = None  # the media browser answers an error
    assert await ui.async_apps(hass, [BRAVIA]) == {}
    told = {d["entity_id"]: d for d in ui.device_context(hass, [BRAVIA], apps={})}
    assert told[BRAVIA]["apps"] == ui.NO_APPS[True] and "media_player.play_media" not in told[BRAVIA]["actions"]
    players[BRAVIA].apps = BRAVIA_APPS
    players[BRAVIA]._attr_available = False
    players[BRAVIA].async_write_ha_state()
    assert await ui.async_apps(hass, [BRAVIA]) == {} and players[BRAVIA].browsed == 3
    players[BRAVIA]._attr_available = True
    players[BRAVIA].async_write_ha_state()
    hass.services.async_remove("media_player", "browse_media")  # Home Assistant before 2025.3
    assert await ui.async_apps(hass, [BRAVIA]) == {}
    told = {d["entity_id"]: d for d in ui.device_context(hass, [BRAVIA], apps={})}
    assert told[BRAVIA]["apps"] == ui.NO_APPS[False]


async def test_an_app_the_card_cannot_open_opens_through_bravia(hass: HomeAssistant):
    """The user's card has Android TV Remote's entities only, whose remote lists no app. Bravia - the same TV - lists
    the TV's apps: the model is told so, and Netflix and YouTube open through it, by their names. An app the TV does
    not list is refused and the model asked again. Bravia's address and PIN are never told to the model."""
    await _house_tvs(hass)
    same = ui.same_device(hass, [TV, TV_REMOTE])
    allowed = {TV, TV_REMOTE} | set(same)

    def app(name):
        return {"type": "button", "name": name, "tap_action": {
            "action": "perform-action", "perform_action": "media_player.play_media", "target": {"entity_id": BRAVIA},
            "data": {"media_content_type": "app", "media_content_id": name}}}

    def answer(*names):
        return {"card": yaml.safe_dump({"type": "vertical-stack", "cards": [
            {"type": "media-control", "entity": TV}, {"type": "grid", "columns": 2, "cards": [app(n) for n in names]}]}),
            "notes": ["The apps open through Sony Bravia TV."]}

    with patch("custom_components.libi.ai.async_llm_json",
               AsyncMock(side_effect=[answer("Netflix", "Disney+"), answer("Netflix", "YouTube")])) as model:
        res = await ui.async_design_card(hass, {}, TV_CARD, _words("design_tv_apps"), None, allowed, same_as=same,
                                         rtl=True)
    assert res["ok"] and res["attempts"] == 2, res
    assert [c["tap_action"] for c in res["card"]["cards"][1]["cards"]] == [
        {"action": "perform-action", "perform_action": "media_player.play_media", "target": {"entity_id": [BRAVIA]},
         "data": {"media_content_type": "app", "media_content_id": name}} for name in ("Netflix", "YouTube")]
    assert f"{BRAVIA} is the same device as {TV}, in Home Assistant through braviatv: the card uses it too." in res["notes"]
    refused = model.call_args_list[1].args[3][-1]["content"]
    assert "'Disney+' is not one of media_player.sony_xr_85x95l_4's apps" in refused
    system = model.call_args_list[0].args[2]
    devices = {d["entity_id"]: d for d in json.loads(system.split(
        "The devices (what each supports - use only what is listed):\n", 1)[1].split("\n\nThe current card", 1)[0])}
    assert devices[BRAVIA]["same_device_as"] == TV and devices[BRAVIA]["apps"] == ["Netflix", "Prime Video", "YouTube"]
    assert devices[BRAVIA]["integration"] == "braviatv" and "media_player.play_media" in devices[BRAVIA]["actions"]
    assert devices[BRAVIA]["source_list"][0] == "HDMI 1" and "channels" not in devices[BRAVIA]
    assert devices[DLNA]["same_device_as"] == TV and "media_player.play_media" not in devices[DLNA]["actions"]
    assert "same_device_as" not in devices[TV] and "apps" not in devices[TV]
    assert TV_HOST not in system and BRAVIA_PIN not in system and "button.sony_xr_85x95l_restart" not in system
    for words in ("same_device_as", "media_content_type: app", "Configure applications list"):
        assert words in system, words


@pytest.mark.parametrize(("entity", "data", "apps", "says"), [
    (BRAVIA, {"media_content_type": "app", "media_content_id": "Disney+"}, None, "'Disney+' is not one of"),
    (BRAVIA, {"media_content_type": "app", "media_content_id": BRAVIA_APPS[0][1]}, None, "is not one of"),
    (BRAVIA, {"media_content_type": "app", "media_content_id": "tv:dvbt"}, None, "'tv:dvbt' is not one of"),
    (BRAVIA, {"media_content_type": "app", "media_content_id": ""}, None, SHAPE),
    (BRAVIA, {"media_content_type": "app", "media_content_id": ["Netflix"]}, None, SHAPE),
    (BRAVIA, {"media_content_type": "app", "media_content_id": "Netflix"}, {}, "opens no app by its name that LIBI can read"),
    (TV, {"media_content_type": "app", "media_content_id": "Netflix"}, None, "opens no app by its name"),
    (TV, {"media_content_type": "app", "media_content_id": "Netflix"}, {TV: ["Netflix"]},
     "opens no app by its name"),
    ("media_player.living_room_2_tv", {"media_content_type": "app", "media_content_id": "Netflix"}, None,
     "opens no app by its name"),
    (BRAVIA, {"media_content_type": "channel", "media_content_id": "11"}, None, "is not a TV LIBI turns to a channel"),
], ids=["an app the TV does not list", "the TV's address of an app", "a name read as an address",
        "no name", "a list", "apps that could not be read", "a TV that opens no app by its name",
        "a list given for a TV that opens no app by its name", "Cast",
        "a channel on a TV LIBI does not turn by its number"])
async def test_an_app_is_opened_only_by_its_name_on_a_tv_that_lists_it(hass: HomeAssistant, entity, data, apps, says):
    """An app a tap opens is a name of the TV's own list - never an address, an id or a name the model chose (CLAUDE.md
    RULES 7, 8, 11) - and only on a TV that opens an app by its name. [CHANGED v3.99.4] A name in other letters is the
    TV's own (test_an_app_is_the_tvs_own_name_however_the_model_writes_it)."""
    await _house_tvs(hass)
    listed = await ui.async_apps(hass, [BRAVIA]) if apps is None else apps
    card = {"type": "button", "tap_action": {"action": "perform-action", "perform_action": "media_player.play_media",
                                             "target": {"entity_id": entity}, "data": data}}
    out, errors, _ = ui.clean_card(hass, card, {entity}, listed)
    assert out is None and any(says in e for e in errors), errors
    good = {**card, "tap_action": {**card["tap_action"], "target": {"entity_id": BRAVIA},
                                   "data": {"media_content_type": "app", "media_content_id": "Prime Video"}}}
    out, errors, _ = ui.clean_card(hass, good, {BRAVIA}, await ui.async_apps(hass, [BRAVIA]))
    assert errors == [] and out["tap_action"]["data"] == {"media_content_type": "app", "media_content_id": "Prime Video"}


# ---------------------------------------------------------------------------------------- v3.99.4: what LIBI can take
# The user's remote (2026-11-27), refused twice: YouTube was "not one of the TV's apps" - the model wrote it plainly, then
# with an em quad before it - the mute button was media_player.volume_mute with no value, and "do only what can be
# done" changed nothing: the whole card was refused for a button or two.

# A TV writes some of its apps' names with marks that show nothing: direction marks around one, a space before another;
# a name of marks only, and an address behind a mark, are no app of a card's.
MARKED_APPS = [("Netflix", "com.sony.dtv.netflix"), ("\u2068YouTube\u2069", "com.sony.dtv.youtube"),
               ("\u2001Spotify", "com.sony.dtv.spotify"), ("YouTube Kids", "com.sony.dtv.youtube.kids"),
               ("\u200e\u200f", "com.sony.dtv.nothing"), ("\u200etv:dvbt", "tv:dvbt?trip=1")]


def _app_tap(given: str, name: str = "App") -> dict:
    return {"type": "button", "name": name, "tap_action": {
        "action": "perform-action", "perform_action": "media_player.play_media", "target": {"entity_id": BRAVIA},
        "data": {"media_content_type": "app", "media_content_id": given}}}


async def test_an_app_is_the_tvs_own_name_however_the_model_writes_it(hass: HomeAssistant):
    """The TV's names are kept as it writes them - one with a space or a direction mark around it too, which LIBI left
    out - and told to the model as they are seen. A name the model gives - in other letters, with a mark of its own - is
    the TV's own one that reads the same, as braviatv itself compares, and the card writes the TV's own: braviatv finds
    it by that name exactly. None that reads the same, or two: nothing opens (CLAUDE.md RULES 7, 8)."""
    players = await _house_tvs(hass)
    players[BRAVIA].apps = MARKED_APPS
    apps = await ui.async_apps(hass, [BRAVIA])
    assert apps == {BRAVIA: ["Netflix", "\u2068YouTube\u2069", "\u2001Spotify", "YouTube Kids"]}, apps
    told = {d["entity_id"]: d for d in ui.device_context(hass, [BRAVIA], apps=apps)}
    assert told[BRAVIA]["apps"] == ["Netflix", "YouTube", "Spotify", "YouTube Kids"]
    for given, written in (("YouTube", "\u2068YouTube\u2069"), ("\u2001YouTube", "\u2068YouTube\u2069"),
                           ("youtube", "\u2068YouTube\u2069"), (" Spotify\u200b", "\u2001Spotify"),
                           ("netflix", "Netflix"), ("YOUTUBE  KIDS", "YouTube Kids")):
        out, errors, _ = ui.clean_card(hass, _app_tap(given), {BRAVIA}, apps)
        assert errors == [] and out["tap_action"]["data"] == {"media_content_type": "app", "media_content_id": written}, (
            given, errors)
    out, errors, _ = ui.clean_card(hass, _app_tap("YouTube TV"), {BRAVIA}, apps)
    assert out is None and errors == [
        "card.tap_action: 'YouTube TV' is not one of media_player.sony_xr_85x95l_4's apps: a card opens no other. "
        "Its apps of a name like it: 'YouTube', 'YouTube Kids'."], errors
    for given in ("tv:dvbt", "\u200etv:dvbt", "\u200e", "Disney+"):
        out, errors, _ = ui.clean_card(hass, _app_tap(given), {BRAVIA}, apps)
        assert out is None and "is not one of media_player.sony_xr_85x95l_4's apps" in errors[0], (given, errors)
    # two of the TV's apps that read the same: the one written so exactly, else neither
    two = {BRAVIA: ["YouTube", "\u200eYouTube"]}
    out, errors, _ = ui.clean_card(hass, _app_tap("YouTube"), {BRAVIA}, two)
    assert errors == [] and out["tap_action"]["data"]["media_content_id"] == "YouTube"
    out, errors, _ = ui.clean_card(hass, _app_tap("youtube"), {BRAVIA}, two)
    assert out is None and "'youtube' reads as 2 of media_player.sony_xr_85x95l_4's apps" in errors[0], errors
    # one tap on two of the house's Bravia TVs: one name written on the card, so both must write it alike
    from homeassistant.helpers import entity_registry as er
    er.async_get(hass).async_get_or_create("media_player", "braviatv", "bedroom", suggested_object_id="bedroom_tv")
    hass.states.async_set("media_player.bedroom_tv", "on", {"supported_features": 512})
    both = {**_app_tap("YouTube"), "tap_action": {**_app_tap("YouTube")["tap_action"],
                                                  "target": {"entity_id": [BRAVIA, "media_player.bedroom_tv"]}}}
    allowed = {BRAVIA, "media_player.bedroom_tv"}
    out, errors, _ = ui.clean_card(hass, both, allowed, {**apps, "media_player.bedroom_tv": ["\u2068YouTube\u2069"]})
    assert errors == [] and out["tap_action"]["data"]["media_content_id"] == "\u2068YouTube\u2069", errors
    out, errors, _ = ui.clean_card(hass, both, allowed, {**apps, "media_player.bedroom_tv": ["YouTube"]})
    assert out is None and "media_player.bedroom_tv writes 'YouTube' otherwise than the tap's other TV" in errors[0], errors


async def test_a_mute_button_is_the_remotes_key(hass: HomeAssistant):
    """The model made the user's mute button of media_player.volume_mute with no value - which only sets the sound off
    or on. LIBI refuses it with what a mute button is - the remote's VOLUME_MUTE - and tells the model the remote's
    volume and mute keys before it designs."""
    _tv(hass)
    mute = {"type": "button", "name": "Mute", "tap_action": {
        "action": "perform-action", "perform_action": "media_player.volume_mute", "target": {"entity_id": TV}}}
    out, errors, _ = ui.clean_card(hass, mute, TV_ALLOWED)
    assert out is None and "is_volume_muted: true or false" in errors[0] and "VOLUME_MUTE" in errors[0], errors
    key = {**mute, "tap_action": {**mute["tap_action"], "perform_action": "remote.send_command",
                                  "target": {"entity_id": TV_REMOTE}, "data": {"command": "VOLUME_MUTE"}}}
    out, errors, _ = ui.clean_card(hass, key, TV_ALLOWED)
    assert errors == [] and out["tap_action"]["data"] == {"command": "VOLUME_MUTE"}
    assert "the volume VOLUME_UP and VOLUME_DOWN, and the mute" in ui.AI_PROMPT
    assert "VOLUME_MUTE - it turns the sound off and on again" in ui.AI_PROMPT


def _remote_card(keys: list, apps: list) -> dict:
    """The user's remote as the model made it (2026-11-27): the TV's player, a grid of keys, a grid of apps."""
    return {"type": "vertical-stack", "cards": [{"type": "media-control", "entity": TV},
                                                {"type": "grid", "columns": 3, "cards": keys},
                                                {"type": "grid", "columns": 3, "cards": apps}]}


def _key_tap(command: str, name: str) -> dict:
    return {"type": "button", "name": name, "tap_action": {
        "action": "perform-action", "perform_action": "remote.send_command", "target": {"entity_id": TV_REMOTE},
        "data": {"command": command}}}


async def test_a_design_refused_twice_gives_what_libi_can_take(hass: HomeAssistant):
    """The user (2026-11-27), of the remote refused for its mute button and an app: "do only what can be done". A card
    the model answers wrong twice is taken without the cards LIBI cannot take, each said in the notes - and the YouTube
    it wrote with a mark of its own is the TV's. Refused once, the model is asked again first: a card it answers right
    then is taken whole. A stack with nothing left, or a card wrong itself, is still refused: LIBI takes nothing."""
    players = await _house_tvs(hass)
    players[BRAVIA].apps = MARKED_APPS
    same = ui.same_device(hass, [TV, TV_REMOTE])
    allowed = {TV, TV_REMOTE} | set(same)
    bad_mute = {"type": "button", "name": "Mute", "tap_action": {
        "action": "perform-action", "perform_action": "media_player.volume_mute", "target": {"entity_id": TV}}}
    spotify = {"type": "button", "name": "Spotify", "tap_action": {"action": "Spotify"}}
    wrong = {"card": yaml.safe_dump(_remote_card(
        [_key_tap("DPAD_UP", "Up"), bad_mute], [_app_tap("Netflix", "Netflix"), _app_tap("\u2001YouTube", "YouTube"),
                                                 spotify]), allow_unicode=True),
             "notes": ["Spotify is not listed among the TV's apps."]}
    right = {"card": yaml.safe_dump(_remote_card(
        [_key_tap("DPAD_UP", "Up"), _key_tap("VOLUME_MUTE", "Mute")], [_app_tap("Netflix", "Netflix")])), "notes": []}

    async def design(*answers):
        with patch("custom_components.libi.ai.async_llm_json", AsyncMock(side_effect=list(answers))) as model:
            res = await ui.async_design_card(hass, {}, TV_CARD, _words("design_tv_apps"), None, allowed, same_as=same,
                                             rtl=True)
        return res, model

    res, model = await design(wrong, wrong)
    assert res["ok"] and res["attempts"] == 2 and model.call_count == 2, res
    stack = res["card"]["cards"]
    assert [card["type"] for card in stack] == ["media-control", "grid", "grid"]
    assert [b["tap_action"]["data"] for b in stack[1]["cards"]] == [{"command": "DPAD_UP"}]
    assert [b["tap_action"]["data"]["media_content_id"] for b in stack[2]["cards"]] == ["Netflix", "\u2068YouTube\u2069"]
    left = [n for n in res["notes"] if n.startswith("LIBI left out")]
    assert len(left) == 2 and left[0].startswith(
        "LIBI left out the button card 'Mute': media_player.volume_mute takes is_volume_muted: true or false") and left[
        1].startswith("LIBI left out the button card 'Spotify': the action 'Spotify' is not one LIBI writes"), left
    assert res["said"] == ["Spotify is not listed among the TV's apps."] and not res["unchanged"]
    # the second time right: taken whole, nothing left out
    res, model = await design(wrong, right)
    assert res["ok"] and res["attempts"] == 2 and not any(n.startswith("LIBI left out") for n in res["notes"]), res
    assert [b["tap_action"]["data"] for b in res["card"]["cards"][1]["cards"]] == [{"command": "DPAD_UP"},
                                                                                 {"command": "VOLUME_MUTE"}]
    # a grid of wrong buttons only - the card itself: nothing of it is taken
    only = {"card": yaml.safe_dump({"type": "grid", "columns": 2, "cards": [bad_mute, spotify]}), "notes": []}
    res, _model = await design(only, only)
    assert not res["ok"] and "card" not in res and any("volume_mute" in e for e in res["errors"]), res
    # a card that is wrong itself - a plugin's - is refused as before
    plugin = {"card": yaml.safe_dump({"type": "custom:button-card", "entity": TV}), "notes": []}
    res, _model = await design(plugin, plugin)
    assert not res["ok"] and "card" not in res and "custom card" in res["errors"][0], res


# ---------------------------------------------------------------------------------------- v3.99.7: a name, any colour
NAME_ID = "a1b2c3d4e5f6"
STAMP = "2026-11-30T08:00:00+00:00"


def _remote(icon: str = "mdi:power", target: str = "remote.tv") -> dict:
    """The user's TV remote as LIBI wrote it: a stack of grids of buttons, each naming the remote as its target only."""
    key = {"type": "button", "name": "Power", "icon": icon, "tap_action": {
        "action": "perform-action", "perform_action": "remote.send_command", "target": {"entity_id": [target]},
        "data": {"command": "POWER"}}}
    return {"type": "vertical-stack", "cards": [{"type": "grid", "columns": 3, "square": False, "cards": [key]}]}


def _names(card: dict, path: list, name: str, category: str = "Media") -> dict:
    data, _rec = ui.set_name({}, "lovelace", name_id="", name=name, category=category, card=card, path=path, stamp=STAMP,
                             new_id=NAME_ID)
    return data["names"]


def _board(*cards) -> list[dict]:
    return [{"url_path": None, "title": "Overview", "mode": "storage",
             "config": {"views": [{"title": "Living room", "cards": [copy.deepcopy(c) for c in cards]}]}}]


async def test_the_card_the_user_named_is_named_so_and_stays_as_it_is(hass: HomeAssistant):
    """The user (2026-11-30): "the TV remote shows vertical-stack; I want it 'TV remote', under Media" - in their words.
    LIBI's own name and category: the card the dashboard holds is the card as it was; LIBI's own beside them."""
    _house(hass)
    name = _words("ui_card_name")
    remote, note = _remote(), {"type": "markdown", "content": "Hello"}
    plain = ui.scan(hass, _board(remote, note))["cards"][0]
    assert (plain["label"], plain["category"], plain["named"]) == ("vertical-stack", "Other", None), plain
    names = _names(remote, ["views", 0, "cards", 0], name)
    first, other = ui.scan(hass, _board(remote, note), names=names)["cards"]
    assert (first["label"], first["category"]) == (name, "Media"), first
    assert first["named"] == {"name_id": NAME_ID, "name": name, "category": "Media"}
    assert (first["auto_label"], first["auto_category"]) == ("vertical-stack", "Other") and first["card"] == remote
    assert other["named"] is None and other["label"] == "markdown"
    # a NET's card, on no dashboard: never named by a dashboard's names
    net = ui.scan(hass, [{**_board(remote)[0], "mode": "none"}], names=names)["cards"][0]
    assert net["named"] is None and net["label"] == "vertical-stack"


async def test_a_name_is_found_again_after_an_edit_or_a_move_and_never_given_to_another_card(hass: HomeAssistant):
    """Edited in Home Assistant's editor - another icon - or moved: still its name. Taken away: no other card gets it,
    not the card that comes to its place. Two cards alike: the one at its place; neither there - neither."""
    _house(hass)
    remote, note = _remote(), {"type": "markdown", "content": "Hello"}
    names = _names(remote, ["views", 0, "cards", 0], "TV remote")
    named = lambda *cards: [c["label"] for c in ui.scan(hass, _board(*cards), names=names)["cards"]]  # noqa: E731
    edited = _remote(icon="mdi:power-standby")
    assert named(edited, note) == ["TV remote", "markdown"]                    # edited in Home Assistant's editor
    assert named(note, remote) == ["markdown", "TV remote"]                    # moved
    assert named(note, edited) == ["markdown", "TV remote"]                    # edited and moved: the one card so
    other = _remote(target="remote.bedroom_tv")
    assert named(other, note) == ["vertical-stack", "markdown"]                # taken away: not the stack at its place
    assert named(edited, _remote(icon="mdi:television")) == ["TV remote", "vertical-stack"]  # two alike: at its place
    assert named(note, edited, _remote(icon="mdi:television")) == ["markdown", "vertical-stack", "vertical-stack"]
    # a copy of the card as it was named: the one at its place
    assert named(note, remote, remote) == ["markdown", "TV remote", "vertical-stack"]
    # a card of no device is found only as it is
    words = _names(note, ["views", 0, "cards", 0], "Hello card", category="")
    assert [c["label"] for c in ui.scan(hass, _board(note), names=words)["cards"]] == ["Hello card"]
    assert [c["label"] for c in ui.scan(hass, _board({**note, "content": "Hi"}), names=words)["cards"]] == ["markdown"]
    # a category alone: the card keeps LIBI's name, under the user's category
    sorted_only = _names(remote, ["views", 0, "cards", 0], "", category="Media")
    card = ui.scan(hass, _board(remote), names=sorted_only)["cards"][0]
    assert (card["label"], card["category"], card["named"]["name"]) == ("vertical-stack", "Media", "")


def test_a_name_goes_with_the_card_libi_saves_and_goes_when_it_is_taken_back():
    """set_name: made, given again with each card LIBI saves (the last three kept), taken back - and no more than
    MAX_NAMES on a dashboard, the oldest first to go. Everything else in ui.json stays."""
    card, path = _remote(), ["views", 0, "cards", 0]
    data, rec = ui.set_name({"style": {"color": "green"}, "made": [{"kind": "fix"}]}, "lovelace", name_id="", name="TV remote",
                            category="Media", card=card, path=path, stamp=STAMP, new_id=NAME_ID)
    assert rec == {"name_id": NAME_ID, "name": "TV remote", "category": "Media", "type": "vertical-stack",
                   "entities": ["remote.tv"], "cards": [card], "path": path, "stamp": STAMP}
    assert data["style"] == {"color": "green"} and data["made"] == [{"kind": "fix"}] and data["libi_ui"] == 1
    for i, icon in enumerate(("mdi:a", "mdi:b", "mdi:c")):
        data, rec = ui.set_name(data, "lovelace", name_id=NAME_ID, name="TV remote", category="Media",
                                card=_remote(icon=icon), path=path, stamp=STAMP, new_id=f"{i:012d}")
    assert rec["name_id"] == NAME_ID and [c["cards"][0]["cards"][0]["icon"] for c in rec["cards"]] == ["mdi:c", "mdi:b", "mdi:a"]
    assert len(data["names"]["lovelace"]) == 1
    data, rec = ui.set_name(data, "lovelace", name_id=NAME_ID, name="", category="", card=card, path=path, stamp=STAMP,
                            new_id="0" * 12)
    assert rec is None and data["names"]["lovelace"] == []
    for i in range(ui.MAX_NAMES + 1):
        data, _rec = ui.set_name(data, "garden", name_id="", name=f"Card {i}", category="", card={"type": "markdown", "content": str(i)},
                                 path=["views", 0, "cards", i], stamp=STAMP, new_id=f"{i:012x}")
    kept = data["names"]["garden"]
    assert len(kept) == ui.MAX_NAMES and kept[0]["name"] == "Card 1" and kept[-1]["name"] == f"Card {ui.MAX_NAMES}"


def test_a_name_is_kept_as_the_user_typed_it():
    he = _words("ui_card_name")
    assert ui.clean_name(f"  {he} ") == he and ui.clean_name("TV\nremote\t 2") == "TV remote 2"
    assert ui.clean_name("x" * 200) == "x" * ui.MAX_TEXT and ui.clean_name(None) == ""


async def test_a_colour_the_user_chose_stays_when_the_ai_designs_the_card_on(hass: HomeAssistant):
    """The user (2026-11-30): "a colour palette, not a few colours" - a #rrggbb, as Home Assistant's button and tile cards
    draw it; a name of Home Assistant's stays too; what is no colour is left out, said."""
    _house(hass)
    card = {"type": "vertical-stack", "cards": [
        {"type": "grid", "columns": 3, "cards": [
            {"type": "button", "name": "Power", "icon": "mdi:power", "color": "#ff8800", "tap_action": {"action": "none"}}]},
        {"type": "tile", "entity": "cover.blind", "color": "#00FF00"},
        {"type": "tile", "entity": "cover.blind", "color": "red"}]}
    out, errors, notes = ui.clean_card(hass, card, {"cover.blind"})
    assert errors == [] and out["cards"][0]["cards"][0]["color"] == "#ff8800", (errors, notes)
    assert [c["color"] for c in out["cards"][1:]] == ["#00FF00", "red"]
    for odd in ("#ff880", "#ff8800; } * { display: none", "var(--x)", "orange-ish", 5):
        card["cards"][1]["color"] = odd
        out, errors, notes = ui.clean_card(hass, card, {"cover.blind"})
        assert errors == [] and "color" not in out["cards"][1] and any("or #rrggbb; left out" in n for n in notes), (odd, notes)
