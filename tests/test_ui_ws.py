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
# [CHANGED v3.99.7 | 2026-11-30] Purpose: a card's name and category in LIBI's list (the user: "TV remote, under Media")
#   kept in ui.json by an admin only, named so by the next scan, going with the card LIBI saves, taken back - and
#   nothing written when it is refused or ui.json cannot be read.
# [CHANGED v3.99.9 | 2026-11-30] Purpose: the release review (CLAUDE.md RULE 38): the days script never takes a key a
#   script of Home Assistant holds outside scripts.yaml, and with all 49 held nothing is made.
"""LIBI UI over the websocket (CLAUDE.md RULES 12, 31, 32): admin only, fixes recorded, versions kept, the days without
LIBI, the design chat."""
import json
from unittest.mock import AsyncMock, patch

import yaml
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.libi import ui

from .save_helpers import home_assistant_files
from .test_ui import BRAVIA, BRAVIA_PIN, TV, TV_CARD, TV_HOST, _house_tvs, _remote, _words
from .test_websocket import libi, writes  # noqa: F401 - the fixtures

AC = "climate.pynt_vkl"
CARD = {"type": "thermostat", "entity": AC}


def _house(hass: HomeAssistant) -> None:
    hass.states.async_set(AC, "cool", {"friendly_name": "Dining corner", "hvac_modes": ["off", "cool", "heat"],
                                       "current_temperature": 212, "temperature": 24})


async def _ask(client, **msg):
    await client.send_json_auto_id(msg)
    return await client.receive_json()


async def test_only_an_admin_uses_libi_ui(hass, libi, hass_ws_client, hass_read_only_access_token):  # noqa: F811
    client = await hass_ws_client(hass, hass_read_only_access_token)
    for msg in ({"type": "libi/ui_scan", "dashboards": []},
                {"type": "libi/ui_fix_plan", "spec": {}},
                {"type": "libi/ui_fix_create", "spec": {}},
                {"type": "libi/ui_redesign", "card": CARD},
                {"type": "libi/ui_design_ai", "card": CARD, "request": "green"},
                {"type": "libi/ui_style"},
                {"type": "libi/ui_record", "before": {}, "after": {}},
                {"type": "libi/ui_versions"},
                {"type": "libi/ui_days", "entity": "input_number.d", "names": ["x"] * 7},
                {"type": "libi/ui_card_from_text", "text": "type: tile"},
                {"type": "libi/ui_name", "card": CARD, "name": "x"}):  # [ADDED v3.99.7]
        res = await _ask(client, **msg)
        assert not res["success"] and res["error"]["code"] == "unauthorized", (msg["type"], res)


async def test_a_fix_is_made_once_recorded_and_used_by_the_modern_card(hass, libi, hass_ws_client, writes):  # noqa: F811
    _house(hass)
    assert await async_setup_component(hass, "template", {})
    client = await hass_ws_client(hass)
    spec = {"kind": "scale", "entity": AC, "attribute": "current_temperature", "factor": 10, "above": 60,
            "decimals": 1, "name": "Dining corner indoor"}
    report = await _ask(client, type="libi/ui_scan", dashboards=[{"url_path": None, "mode": "storage",
                                                                  "config": {"views": [{"cards": [CARD]}]}}])
    assert report["success"] and report["result"]["cards"][0]["findings"][0]["fix"]["factor"] == 10
    assert report["result"]["made"] == [] and report["result"]["ha_version"]
    made = await _ask(client, type="libi/ui_fix_create", spec=spec)
    assert made["success"] and made["result"]["created"] and made["result"]["now"] == "21.2", made
    await hass.async_block_till_done()
    eid = made["result"]["entity_id"]
    assert hass.states.get(eid).state == "21.2"
    record = json.loads((libi / "libi" / "ui.json").read_text(encoding="utf-8"))
    assert [(m["kind"], m["entity_id"], m["source"], m["attribute"]) for m in record["made"]] == [
        ("fix", eid, AC, "current_temperature")]
    again = await _ask(client, type="libi/ui_fix_create", spec=spec)
    assert again["success"] and again["result"] == {"entity_id": eid, "created": False, "now": "21.2"}
    assert len(hass.config_entries.async_entries("template")) == 1
    assert writes == ["ui.json"]  # one write: the record of the one helper made
    card = await _ask(client, type="libi/ui_redesign", card=CARD, style={"color": "green"})
    assert card["success"] and card["result"]["ok"], card
    assert card["result"]["card"]["cards"][0] == {**card["result"]["card"]["cards"][0], "type": "gauge", "entity": eid}
    assert "type: gauge" in card["result"]["yaml"]
    scan = await _ask(client, type="libi/ui_scan", dashboards=[{"url_path": None, "mode": "storage",
                                                                "config": {"views": [{"cards": [CARD]}]}}])
    assert scan["result"]["cards"][0]["findings"][0]["fixed_by"] == eid


async def test_a_fix_that_cannot_be_recorded_is_not_made(hass, libi, hass_ws_client):  # noqa: F811
    _house(hass)
    assert await async_setup_component(hass, "template", {})
    (libi / "libi").mkdir(exist_ok=True)
    (libi / "libi" / "ui.json").write_text("{ not json", encoding="utf-8")
    client = await hass_ws_client(hass)
    res = await _ask(client, type="libi/ui_fix_create", spec={"kind": "scale", "entity": AC,
                                                              "attribute": "current_temperature", "factor": 10})
    assert not res["success"] and res["error"]["code"] == "read_failed", res
    assert hass.config_entries.async_entries("template") == []
    assert (libi / "libi" / "ui.json").read_text(encoding="utf-8") == "{ not json"
    bad = await _ask(client, type="libi/ui_fix_create", spec={"kind": "scale", "entity": "sensor.gone", "factor": 10})
    assert not bad["success"] and bad["error"]["code"] == "invalid_fix"


async def test_the_house_style_is_kept_in_home_assistants_colours(hass, libi, hass_ws_client):  # noqa: F811
    client = await hass_ws_client(hass)
    assert (await _ask(client, type="libi/ui_style"))["result"]["style"] == ui.DEFAULT_STYLE
    saved = await _ask(client, type="libi/ui_style", style={"color": "teal", "modes": "dropdown", "heading": False,
                                                            "gauge": "yes", "css": "x"})
    assert saved["result"]["style"] == {"color": "teal", "modes": "dropdown", "heading": False, "gauge": True,
                                       "history": 0}
    odd = await _ask(client, type="libi/ui_style", style={"color": "#00ff00"})
    assert odd["result"]["style"]["color"] == "green"  # no colour of Home Assistant's: its default


async def test_a_dashboards_version_is_kept_before_a_save_and_only_ten(hass, libi, hass_ws_client):  # noqa: F811
    client = await hass_ws_client(hass)
    stamps = []
    for i in range(12):
        res = await _ask(client, type="libi/ui_record", url_path=None, before={"views": [{"title": str(i)}]},
                         after={"views": [{"title": str(i + 1)}]}, label=f"Change {i}", cards=[["views", 0]])
        assert res["success"], res
        stamps.append(res["result"]["stamp"])
    listed = (await _ask(client, type="libi/ui_versions"))["result"]["versions"]
    assert len(listed) == 10 and listed[0]["label"] == "Change 11" and listed[-1]["label"] == "Change 2"
    one = await _ask(client, type="libi/ui_versions", stamp=listed[0]["stamp"])
    assert one["result"]["version"]["before"] == {"views": [{"title": "11"}]}
    other = await _ask(client, type="libi/ui_versions", url_path="garden")
    assert other["result"]["versions"] == []
    (libi / "libi" / "ui.versions.json").write_text("[broken", encoding="utf-8")
    refused = await _ask(client, type="libi/ui_record", before={}, after={})
    assert not refused["success"] and refused["error"]["code"] == "read_failed"


async def test_a_card_pasted_in_the_chat_comes_back_as_a_card_and_a_request(hass, libi, hass_ws_client):  # noqa: F811
    _house(hass)
    client = await hass_ws_client(hass)
    res = await _ask(client, type="libi/ui_card_from_text",
                     text=f"My AC card:\ntype: thermostat\nentity: {AC}\nMake it modern and green")
    assert res["success"] and res["result"] == {"card": {"type": "thermostat", "entity": AC}, "label": "Dining corner",
                                                "request": "My AC card:\nMake it modern and green"}, res
    none = await _ask(client, type="libi/ui_card_from_text", text="Water the garden at six")
    assert none["result"] == {"card": None}


# ---------------------------------------------------------------------------------------- v3.97.2: the originals
TILE = {"type": "tile", "entity": AC}
OLD = {"type": "thermostat", "entity": AC}


def _board(card) -> dict:
    return {"views": [{"title": "Salon", "cards": [card, {"type": "markdown", "content": "keep"}]}]}


async def test_the_original_is_kept_for_good_and_found_again_after_a_restart(hass, libi, hass_ws_client):  # noqa: F811
    """The user (2026-11-19): "the original design kept, so that if something breaks I go back with one click - even
    after a restart". Twelve changes later the dashboard's original is still there; the card LIBI changed is found by its
    content by a new scan - as after a restart - and its original is offered; a card changed since in Home Assistant's
    editor is not offered."""
    _house(hass)
    client = await hass_ws_client(hass)
    first = await _ask(client, type="libi/ui_record", url_path=None, before=_board(OLD), after=_board(TILE),
                       label="Salon: modern card", cards=[["views", 0, "cards", 0]])
    assert first["success"], first
    for i in range(12):  # more changes than the ten versions kept
        changed = {**TILE, "color": f"c{i}"}
        before = TILE if i == 0 else {**TILE, "color": f"c{i - 1}"}
        assert (await _ask(client, type="libi/ui_record", before=_board(before), after=_board(changed), label=f"c{i}",
                           cards=[["views", 0, "cards", 0]]))["success"]
    kept = json.loads((libi / "libi" / "ui.versions.json").read_text(encoding="utf-8"))
    assert kept["originals"]["lovelace"]["config"] == _board(OLD) and len(kept["dashboards"]["lovelace"]) == 10
    record = kept["cards"]["lovelace"]
    assert len(record) == 1 and record[0]["original"] == OLD and record[0]["libi"] == {**TILE, "color": "c11"}
    original = await _ask(client, type="libi/ui_versions", original=True)
    assert original["result"]["original"]["config"] == _board(OLD) and "type: thermostat" in original["result"]["original"]["yaml"]
    listed = await _ask(client, type="libi/ui_versions")
    assert listed["result"]["original"]["stamp"] == first["result"]["stamp"]
    # a new scan - as after a restart - finds the card LIBI put there, wherever it is now
    moved = {"views": [{"title": "Salon", "cards": [{"type": "markdown", "content": "keep"}, {**TILE, "color": "c11"}]}]}
    scan = await _ask(client, type="libi/ui_scan", dashboards=[{"url_path": None, "mode": "storage", "config": moved}])
    found = [f for f in scan["result"]["cards"][1]["findings"] if f["code"] == "libi_changed"]
    assert found and found[0]["original"] == OLD and "type: thermostat" in found[0]["original_yaml"], scan["result"]["cards"]
    assert scan["result"]["originals"] == ["lovelace"]
    # changed since in Home Assistant's editor: no longer LIBI's to put back
    edited = {"views": [{"cards": [{**TILE, "color": "c11", "name": "Mine now"}]}]}
    scan = await _ask(client, type="libi/ui_scan", dashboards=[{"url_path": None, "mode": "storage", "config": edited}])
    assert not [f for f in scan["result"]["cards"][0]["findings"] if f["code"] == "libi_changed"]


async def test_a_card_put_back_is_no_longer_changed_and_the_original_stays(hass, libi, hass_ws_client):  # noqa: F811
    client = await hass_ws_client(hass)
    await _ask(client, type="libi/ui_record", before=_board(OLD), after=_board(TILE), cards=[["views", 0, "cards", 0]])
    back = await _ask(client, type="libi/ui_record", before=_board(TILE), after=_board(OLD), cards=[["views", 0, "cards", 0]],
                      kind="restore_card")
    assert back["success"], back
    kept = json.loads((libi / "libi" / "ui.versions.json").read_text(encoding="utf-8"))
    assert kept["cards"]["lovelace"] == [] and kept["originals"]["lovelace"]["config"] == _board(OLD)
    await _ask(client, type="libi/ui_record", before=_board(OLD), after=_board(TILE), cards=[["views", 0, "cards", 0]])
    await _ask(client, type="libi/ui_record", before=_board(TILE), after=_board(OLD), kind="restore_dashboard")
    kept = json.loads((libi / "libi" / "ui.versions.json").read_text(encoding="utf-8"))
    assert kept["cards"]["lovelace"] == [] and kept["originals"]["lovelace"]["config"] == _board(OLD)
    added = await _ask(client, type="libi/ui_record", url_path="garden", before={"views": [{"cards": []}]},
                       after={"views": [{"cards": [TILE]}]}, cards=[["views", 0]], kind="add")
    assert added["success"]
    kept = json.loads((libi / "libi" / "ui.versions.json").read_text(encoding="utf-8"))
    assert kept["originals"]["garden"]["config"] == {"views": [{"cards": []}]} and kept["cards"]["garden"] == []
    none = await _ask(client, type="libi/ui_versions", url_path="wall", original=True)
    assert not none["success"] and none["error"]["code"] == "not_found"


async def test_versions_kept_by_an_older_libi_give_their_oldest_as_the_original(hass, libi, hass_ws_client):  # noqa: F811
    """RULE 6: ui.versions.json as LIBI 3.97.0 and 3.97.1 wrote it - versions, no original. The next change keeps the
    oldest version's dashboard as the original, not the dashboard as it is now (LIBI changed it already) - and again the
    same; the old versions stay."""
    old = {"libi_ui_versions": 1, "dashboards": {"lovelace": [
        {"stamp": "2026-11-19T05:40:00+00:00", "label": "Salon: modern card", "cards": [["views", 0, "cards", 0]],
         "before": _board(OLD), "after": _board(TILE)}]}}
    (libi / "libi").mkdir(parents=True, exist_ok=True)
    (libi / "libi" / "ui.versions.json").write_text(json.dumps(old), encoding="utf-8")
    client = await hass_ws_client(hass)
    for colour in ("green", "blue"):
        res = await _ask(client, type="libi/ui_record", before=_board(TILE), after=_board({**TILE, "color": colour}),
                         cards=[["views", 0, "cards", 0]])
        assert res["success"], res
        kept = json.loads((libi / "libi" / "ui.versions.json").read_text(encoding="utf-8"))
        assert kept["originals"]["lovelace"] == {"stamp": "2026-11-19T05:40:00+00:00", "config": _board(OLD)}
    assert [v["label"] for v in kept["dashboards"]["lovelace"]] == ["Salon: modern card", "", ""]
    original = await _ask(client, type="libi/ui_versions", original=True)
    assert original["result"]["original"]["config"] == _board(OLD)


async def test_the_ai_without_a_model_says_so(hass, libi, hass_ws_client):  # noqa: F811
    _house(hass)
    client = await hass_ws_client(hass)
    res = await _ask(client, type="libi/ui_design_ai", card=CARD, request="modern green")
    assert not res["success"] and res["error"]["code"] == "ai_not_configured"


def _model(answer):
    """The AI set up, and its model answering answer - no call leaves the test."""
    return (patch("custom_components.libi.ai.ai_status", return_value={"configured": True}),
            patch("custom_components.libi.ai.async_llm_json", AsyncMock(return_value=answer)))


async def test_the_design_chat_goes_on_from_the_card_the_ai_made(hass, libi, hass_ws_client):  # noqa: F811
    """[ADDED v3.99.0] The panel sends the card the AI made last and the requests before it: the model changes that
    card, told what was asked before. A conversation that is no list, or a draft that is no card, is refused."""
    _house(hass)
    client = await hass_ws_client(hass)
    made = {**CARD, "type": "custom:libi-thermostat-card", "background": "yellow"}
    answer = {"card": "type: custom:libi-thermostat-card\nentity: climate.pynt_vkl\nbackground: '#fff9c4'\n"
                      "buttons: light-blue\n", "notes": ["Lighter."]}
    status, llm = _model(answer)
    with status, llm as model:
        res = await _ask(client, type="libi/ui_design_ai", card=CARD, request="lighter", draft=made,
                         history=[{"request": "light yellow", "reply": "Yellow."}, "junk"])
    assert res["success"], res
    out = res["result"]
    assert out["ok"] and out["card"] == {"type": "custom:libi-thermostat-card", "entity": AC, "background": "#fff9c4",
                                         "buttons": "light-blue"}, out
    assert out["said"] == ["Lighter."] and "buttons: light-blue" in out["yaml"] and out["unchanged"] is False
    system, messages = model.call_args_list[0].args[2], model.call_args_list[0].args[3]
    assert '"background": "yellow"' in system and "this conversation made" in system
    assert messages[-1]["content"].startswith("The conversation so far") and "1. The user asked: light yellow" in messages[-1]["content"]
    for bad in ({"draft": "type: tile"}, {"history": {"request": "lighter"}}):
        res = await _ask(client, type="libi/ui_design_ai", card=CARD, request="lighter", **bad)
        assert not res["success"] and res["error"]["code"] == "invalid_format", (bad, res)


async def test_a_draft_never_brings_an_entity_of_its_own(hass, libi, hass_ws_client):  # noqa: F811
    """[ADDED v3.99.0] The entities the AI may use are the dashboard card's own: a draft the panel sends adds none - a
    card of another device is refused, the model told why, and nothing comes back to apply (RULES 7, 8, 11)."""
    _house(hass)
    hass.states.async_set("lock.front_door", "locked", {"friendly_name": "Front door"})
    client = await hass_ws_client(hass)
    status, llm = _model({"card": "type: tile\nentity: lock.front_door\n", "notes": ["The door."]})
    with status, llm as model:
        res = await _ask(client, type="libi/ui_design_ai", card=CARD, request="the door",
                         draft={"type": "tile", "entity": "lock.front_door"})
    out = res["result"]
    assert not out["ok"] and "card" not in out, out
    assert any("lock.front_door" in e and "not an entity of this card" in e for e in out["errors"]), out
    assert model.call_count == 2


async def test_a_remote_libi_made_is_designed_again_with_its_keys(hass, libi, hass_ws_client):  # noqa: F811
    """[ADDED v3.99.1] The user's TV remote (2026-11-25): LIBI writes each key's target as a list, so the remote is no
    entity of the card - only what its buttons act on. Designed again, the AI keeps the keys and adds one; a remote
    the card does not act on stays out. [CHANGED v3.99.4] Its key is left out, and said: what is left is the card as
    it is - nothing to apply."""
    from homeassistant.helpers import entity_registry as er
    registry = er.async_get(hass)
    for uid, object_id in (("atv", "tv"), ("atv2", "other_tv")):
        registry.async_get_or_create("remote", "androidtv_remote", uid, suggested_object_id=object_id)
    hass.states.async_set("remote.tv", "on", {"friendly_name": "TV"})
    hass.states.async_set("remote.other_tv", "on", {"friendly_name": "Other TV"})
    hass.services.async_register("remote", "send_command", lambda call: None)

    def key(remote, command):
        return {"type": "button", "show_name": False, "tap_action": {
            "action": "perform-action", "perform_action": "remote.send_command", "target": {"entity_id": [remote]},
            "data": {"command": command}}}

    card = {"type": "grid", "columns": 3, "cards": [key("remote.tv", "DPAD_UP")]}
    client = await hass_ws_client(hass)
    for remote, ok in (("remote.tv", True), ("remote.other_tv", False)):
        answer = {"card": yaml.safe_dump({**card, "cards": card["cards"] + [key(remote, "DPAD_DOWN")]}), "notes": ["Down."]}
        status, llm = _model(answer)
        with status, llm as model:
            res = await _ask(client, type="libi/ui_design_ai", card=card, request="a key down", rtl=True)
        out = res["result"]
        assert out["ok"], out
        if ok:
            assert [c["tap_action"]["data"]["command"] for c in out["card"]["cards"]] == ["DPAD_UP", "DPAD_DOWN"]
            system = model.call_args_list[0].args[2]
            assert '"keys": ["DPAD_UP"' in system and "remote.other_tv" not in system
            assert ui.READS[True] in system  # [ADDED v3.99.1] the panel's way of reading reaches the model
        else:
            # [CHANGED v3.99.4] refused twice: the other TV's key left out - never in the card - and said; what is
            # left is the card as it is, nothing to apply
            assert model.call_count == 2 and "remote.other_tv" not in json.dumps(out["card"]) and out["unchanged"], out
            assert [c["tap_action"]["data"]["command"] for c in out["card"]["cards"]] == ["DPAD_UP"], out
            assert any(n.startswith("LIBI left out a button card: ") and "an entity of this card only" in n
                       for n in out["notes"]), out
    res = await _ask(client, type="libi/ui_design_ai", card=card, request="a key down", rtl="yes")
    assert not res["success"] and res["error"]["code"] == "invalid_format", res


async def test_an_app_opens_through_another_integration_of_the_same_tv(hass, libi, hass_ws_client):  # noqa: F811
    """[ADDED v3.99.2] The user (2026-11-26): an app the card's own TV entity cannot open, through another integration of
    the same TV. Over the websocket the AI may use Bravia - LIBI found it, the card never named it - and the Samsung, a
    TV of another address, stays out; Bravia's address and PIN never reach the model. [CHANGED v3.99.4] The Samsung's
    button is left out of the card, and said."""
    await _house_tvs(hass)
    client = await hass_ws_client(hass)

    def app(player):
        return {"type": "button", "name": "Netflix", "tap_action": {
            "action": "perform-action", "perform_action": "media_player.play_media", "target": {"entity_id": [player]},
            "data": {"media_content_type": "app", "media_content_id": "Netflix"}}}

    for player, ok in ((BRAVIA, True), ("media_player.tv_samsung_led55_2", False)):
        card = {"type": "vertical-stack", "cards": [{"type": "media-control", "entity": TV}, app(player)]}
        status, llm = _model({"card": yaml.safe_dump(card), "notes": ["Netflix."]})
        with status, llm as model:
            res = await _ask(client, type="libi/ui_design_ai", card=TV_CARD, request="Netflix")
        out = res["result"]
        assert out["ok"], out
        system = model.call_args_list[0].args[2]
        assert '"same_device_as": "media_player.sony_xr_85x95l"' in system and '"Netflix"' in system
        assert TV_HOST not in system and BRAVIA_PIN not in system
        if ok:
            assert out["card"]["cards"][1]["tap_action"]["target"] == {"entity_id": [BRAVIA]}
            assert any("the same device as media_player.sony_xr_85x95l" in n for n in out["notes"]), out
        else:
            # [CHANGED v3.99.4] refused twice: the Samsung's button left out - never in the card - and said
            assert model.call_count == 2 and "tv_samsung" not in json.dumps(out["card"]), out
            assert out["card"]["cards"] == [{"type": "media-control", "entity": TV}], out
            assert "LIBI left out the button card 'Netflix': an action runs on an entity of this card only." in out[
                "notes"], out


async def test_the_days_are_made_of_home_assistants_parts_beside_the_users_own_script(hass, libi, hass_ws_client):  # noqa: F811
    assert await async_setup_component(hass, "input_number", {"input_number": {
        "watering_days": {"name": "Watering days", "min": 0, "max": 255, "step": 1, "initial": 10, "mode": "box"}}})
    assert await async_setup_component(hass, "template", {})
    mine = {"alias": "Mine", "sequence": [{"delay": 1}]}
    await home_assistant_files(hass, libi, scripts={ui.DAYS_SCRIPT_KEY: mine})
    client = await hass_ws_client(hass)
    names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    plan = await _ask(client, type="libi/ui_days", entity="input_number.watering_days", names=names)
    assert plan["success"], plan
    script = plan["result"]["script"]
    assert script["key"] == f"{ui.DAYS_SCRIPT_KEY}_2" and script["exists"] is False  # the user's own is not taken
    assert [d["entity_id"] for d in plan["result"]["days"]] == [None] * 7 and "row" not in plan["result"]
    made = await _ask(client, type="libi/ui_days", entity="input_number.watering_days", names=names, create=True)
    assert made["success"], made
    await hass.async_block_till_done()
    days = made["result"]["days"]
    assert [hass.states.get(d["entity_id"]).state for d in days] == ["off", "on", "off", "on", "off", "off", "off"]
    assert days[1]["entity_id"] == "binary_sensor.watering_days_mon"
    row = made["result"]["row"]
    assert row["type"] == "buttons" and row["entities"][3]["tap_action"]["target"]["entity_id"] == \
        f"script.{ui.DAYS_SCRIPT_KEY}_2"
    again = await _ask(client, type="libi/ui_days", entity="input_number.watering_days", names=names, create=True)
    assert [d["entity_id"] for d in again["result"]["days"]] == [d["entity_id"] for d in days]
    assert len(hass.config_entries.async_entries("template")) == 7  # none made twice
    record = json.loads((libi / "libi" / "ui.json").read_text(encoding="utf-8"))
    assert sorted(m["bit"] for m in record["made"]) == list(ui.DAY_BITS)
    assert (yaml.safe_load((libi / "scripts.yaml").read_text(encoding="utf-8")) == {ui.DAYS_SCRIPT_KEY: mine})


async def test_the_days_script_never_takes_a_key_a_script_of_home_assistant_holds(hass, libi, hass_ws_client):  # noqa: F811
    """[ADDED v3.99.9] The release review (CLAUDE.md RULE 38): a script Home Assistant holds outside scripts.yaml - a
    package's, an include's: its state - is never given to the days script, which Home Assistant's config API would then
    write; and with all 49 keys held nothing is made - it went on to the 49th, and that script was written over."""
    assert await async_setup_component(hass, "input_number", {"input_number": {
        "watering_days": {"name": "Watering days", "min": 0, "max": 255, "step": 1, "initial": 10, "mode": "box"}}})
    assert await async_setup_component(hass, "template", {})
    await home_assistant_files(hass, libi, scripts={})
    hass.states.async_set(f"script.{ui.DAYS_SCRIPT_KEY}", "off", {"friendly_name": "A package's script"})
    client = await hass_ws_client(hass)
    names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    plan = await _ask(client, type="libi/ui_days", entity="input_number.watering_days", names=names)
    assert plan["success"], plan
    assert plan["result"]["script"] == {"key": f"{ui.DAYS_SCRIPT_KEY}_2", "exists": False, "config": ui.days_script()}
    # the other 48 held in scripts.yaml, each by a script of the user's own
    held = {f"{ui.DAYS_SCRIPT_KEY}_{n}": {"alias": f"Other {n}", "sequence": [{"delay": 1}]} for n in range(2, 50)}
    (libi / "scripts.yaml").write_text(yaml.safe_dump(held), encoding="utf-8")
    before = (libi / "scripts.yaml").read_bytes()
    for create in (False, True):
        full = await _ask(client, type="libi/ui_days", entity="input_number.watering_days", names=names, create=create)
        assert not full["success"] and full["error"]["code"] == "no_free_key", full
    assert (libi / "scripts.yaml").read_bytes() == before
    assert not hass.config_entries.async_entries("template")  # not one day made


# ---------------------------------------------------------------------------------------- v3.99.7: a card's name in LIBI

async def test_a_cards_name_in_libi_is_kept_by_libi_and_the_dashboard_is_not_changed(hass, libi, hass_ws_client):  # noqa: F811
    """The user (2026-11-30): "the TV remote shows vertical-stack - I want it 'TV remote', under Media". Kept in ui.json,
    named so by the next scan - as after a restart - given again with the card LIBI saves there, taken back; and what is
    refused, or a ui.json that cannot be read, writes nothing (CLAUDE.md RULES 31, 32)."""
    client = await hass_ws_client(hass)
    name = _words("ui_card_name")
    remote, path = _remote(), ["views", 0, "cards", 0]
    board = lambda card: [{"url_path": None, "title": "Overview", "mode": "storage",  # noqa: E731
                           "config": {"views": [{"title": "Living room", "cards": [card]}]}}]
    scan = lambda card: _ask(client, type="libi/ui_scan", dashboards=board(card))  # noqa: E731
    assert (await scan(remote))["result"]["cards"][0]["label"] == "vertical-stack"
    res = await _ask(client, type="libi/ui_name", url_path=None, path=path, card=remote, name=f" {name}\n", category="Media")
    assert res["success"], res
    named = res["result"]["named"]
    assert named["name"] == name and named["category"] == "Media" and ui.NAME_ID.match(named["name_id"]), named
    kept = json.loads((libi / "libi" / "ui.json").read_text(encoding="utf-8"))["names"]["lovelace"]
    assert len(kept) == 1 and kept[0]["cards"] == [remote] and kept[0]["path"] == path
    card = (await scan(remote))["result"]["cards"][0]
    assert (card["label"], card["category"], card["named"], card["card"]) == (name, "Media", named, remote), card
    # LIBI saved another card there - of another kind: the name goes with it, the same name
    other = {**remote, "type": "grid", "columns": 1}
    again = await _ask(client, type="libi/ui_name", url_path=None, path=path, card=other, name_id=named["name_id"],
                       name=name, category="Media")
    assert again["result"]["named"] == named
    assert (await scan(other))["result"]["cards"][0]["label"] == name
    # what is refused writes nothing
    text = (libi / "libi" / "ui.json").read_text(encoding="utf-8")
    for bad in ({"category": "Kitchen stuff"}, {"name_id": "../../etc"}, {"card": {"type": "markdown", "content": "x" * 30000}},
                {"path": list(range(9))}):
        res = await _ask(client, **{"type": "libi/ui_name", "url_path": None, "path": path, "card": other, "name": "x", **bad})
        assert not res["success"] and res["error"]["code"] == "invalid_format", (bad, res)
    assert (libi / "libi" / "ui.json").read_text(encoding="utf-8") == text
    # neither a name nor a category: named as LIBI names it again
    gone = await _ask(client, type="libi/ui_name", url_path=None, path=path, card=other, name_id=named["name_id"])
    assert gone["success"] and gone["result"]["named"] is None
    card = (await scan(other))["result"]["cards"][0]
    assert (card["label"], card["named"]) == ("grid", None), card
    # ui.json that cannot be read: nothing written, and the scan names no card
    (libi / "libi" / "ui.json").write_text("{ not json", encoding="utf-8")
    res = await _ask(client, type="libi/ui_name", url_path=None, path=path, card=remote, name="TV remote")
    assert not res["success"] and res["error"]["code"] == "read_failed", res
    assert (libi / "libi" / "ui.json").read_text(encoding="utf-8") == "{ not json"
    assert (await scan(remote))["result"]["cards"][0]["named"] is None
