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
# [ADDED v3.98.0 | 2026-11-19] Purpose: The user (2026-11-19): "the original card with the circle was nicer - do it all in
#   one card, as the card is; code that stays in the background as mushroom's is fine, so the design stays if LIBI is
#   deleted; ask whether to delete the designs when LIBI is deleted". LIBI's thermostat card: the conversion, what the
#   scan says of it, its card file in /config/www/libi (written and deleted only by the user's action, only LIBI's own),
#   and the note left when LIBI is deleted.
# [CHANGED v3.98.1 | 2026-11-22] Purpose: the card file's version is this LIBI's own (1.1.0: the background the user
#   asked for), and the file an older LIBI wrote - on the user's Home Assistant, 1.0.0 - is brought up to it.
"""LIBI's thermostat card: one card, its reading from LIBI's helper, its card file, and LIBI deleted."""
import copy
import json
import re
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.libi import ui
from custom_components.libi.const import DOMAIN

from .test_websocket import libi, writes  # noqa: F401 - the fixtures

AC = "climate.slvn"
HELPER = "sensor.slvn_current_temperature"
FEATURES = [{"type": "climate-hvac-modes", "style": "icons", "hvac_modes": ["off", "cool", "heat"]}]
THERMOSTAT = {"type": "thermostat", "entity": AC, "name": "Salon", "features": FEATURES}
READINGS = {AC: {"current_temperature": HELPER}}
SOURCE = Path(__file__).parent.parent / "custom_components" / "libi" / "frontend" / "libi-cards.js"
# [ADDED v3.98.1] The card file's own version, as the dashboards load it (?v=): read from the file, not written here.
VERSION = re.search(r"const VERSION = '([0-9.]+)';", SOURCE.read_text(encoding="utf-8")).group(1)


def _house(hass: HomeAssistant) -> None:
    hass.states.async_set(AC, "off", {"friendly_name": "Salon", "current_temperature": 230, "temperature": 20,
                                      "hvac_modes": ["off", "cool", "heat"]})
    hass.states.async_set(HELPER, "23.0", {"unit_of_measurement": "°C"})


async def _ask(client, **msg):
    await client.send_json_auto_id(msg)
    return await client.receive_json()


# ---------------------------------------------------------------------------------------- one card, as it is
async def test_a_thermostat_card_stays_itself_and_reads_the_helper(hass: HomeAssistant):
    card, notes = ui.libi_card(hass, copy.deepcopy(THERMOSTAT), READINGS)
    assert card == {**THERMOSTAT, "type": ui.LIBI_CARD, "current_temperature_entity": HELPER}
    assert "One card" in notes[0] and "/config/www/libi" in notes[0]
    nested = {"type": "vertical-stack", "cards": [{"type": "markdown", "content": "mine"}, copy.deepcopy(THERMOSTAT)]}
    out, _ = ui.libi_card(hass, nested, READINGS)
    assert out["cards"][0] == {"type": "markdown", "content": "mine"} and out["cards"][1]["type"] == ui.LIBI_CARD
    assert ui.libi_card(hass, copy.deepcopy(THERMOSTAT), {})[0] is None  # nothing LIBI fixed: it stays as it is
    assert ui.libi_card(hass, {"type": "thermostat", "entity": "climate.other"}, READINGS)[0] is None


async def test_libis_modern_card_becomes_one_thermostat_card_again(hass: HomeAssistant):
    """The user's Salon card: LIBI's gauge above a tile, pasted by hand - one thermostat card again, its controls kept."""
    _house(hass)
    modern, _ = ui.redesign(hass, copy.deepcopy(THERMOSTAT), {"color": "green", "history": 6}, READINGS)
    assert modern["type"] == "vertical-stack"
    card, _ = ui.libi_card(hass, modern, READINGS)
    assert card["type"] == ui.LIBI_CARD and card["entity"] == AC and card["current_temperature_entity"] == HELPER
    assert [f["type"] for f in card["features"]] == ["climate-hvac-modes"]  # the dial is the set point
    # a stack that holds anything of the user's is not LIBI's modern card: only what is fixed in it changes
    mine = copy.deepcopy(modern)
    mine["cards"].append({"type": "markdown", "content": "mine"})
    assert ui.libi_card(hass, mine, READINGS)[0] is None
    # and the scan offers it: the Salon card, a gauge above a tile, pasted by hand, had no way to one card
    made = [{"source": AC, "attribute": "current_temperature", "entity_id": HELPER}]
    board = [{"url_path": "lovelace", "mode": "storage", "config": {"views": [{"cards": [modern, mine]}]}}]
    found = {i: [f for f in c["findings"] if f["code"] == "one_card"] for i, c in enumerate(ui.scan(hass, board, [], made=made)["cards"])}
    assert len(found[0]) == 1 and found[0][0]["fix"] == {"kind": "libi_card"} and HELPER in found[0][0]["text"]
    assert found[1] == []  # the user's own stack: not offered
    assert not [f for c in ui.scan(hass, board, [], made=[])["cards"] for f in c["findings"] if f["code"] == "one_card"]


async def test_the_scan_knows_libis_card_and_its_file(hass: HomeAssistant):
    _house(hass)
    card = {**THERMOSTAT, "type": ui.LIBI_CARD, "current_temperature_entity": HELPER}
    board = [{"url_path": None, "mode": "storage", "config": {"views": [{"cards": [
        card, copy.deepcopy(THERMOSTAT), {"type": "vertical-stack", "cards": [copy.deepcopy(card)]}]}]}}]
    made = [{"source": AC, "attribute": "current_temperature", "entity_id": HELPER}]
    report = ui.scan(hass, board, [], made=made)
    first, second, third = report["cards"]
    codes = [f["code"] for f in first["findings"]]
    assert codes[0] == "card_file_missing" and first["findings"][0]["fix"] == {"kind": "card_file"}
    assert "libi_card" in codes and "libi_dependency" not in codes and "implausible_value" not in codes
    assert HELPER in first["entities"]
    reading = [f for f in second["findings"] if f["code"] == "implausible_value"][0]
    assert reading["fix"] == {"kind": "libi_card"} and "Fix it in this card" in reading["text"]
    assert third["findings"][0]["code"] == "card_file_missing"  # nested, it needs its file too
    assert [c["path"] for c in report["libi_cards"]["cards"]] == [["views", 0, "cards", 0],
                                                                  ["views", 0, "cards", 2, "cards", 0]]
    assert report["summary"]["libi"] == 0  # nothing here breaks when LIBI is deleted
    loaded = ui.scan(hass, board, [{"id": "r1", "url": "/local/libi/libi-cards.js?v=1.0.0", "type": "module"}], made=made)
    assert loaded["libi_cards"]["resource"] == "r1"
    assert not [f for c in loaded["cards"] for f in c["findings"] if f["code"] == "card_file_missing"]
    assert ui.reading_shown({"type": ui.LIBI_CARD, "entity": AC}, AC, "current_temperature") is True


# ---------------------------------------------------------------------------------------- the card file
async def test_the_card_file_is_written_once_recorded_and_only_libis_is_deleted(hass, libi, hass_ws_client, writes):  # noqa: F811
    client = await hass_ws_client(hass)
    target = Path(libi) / "www" / "libi" / "libi-cards.js"
    status = await _ask(client, type="libi/ui_card_file", action="status")
    assert status["result"]["installed"] is False and status["result"]["current"] == VERSION
    made = await _ask(client, type="libi/ui_card_file", action="install")
    assert made["success"], made
    assert made["result"] == {"url": f"/local/libi/libi-cards.js?v={VERSION}", "version": VERSION, "written": True,
                              "www_existed": False}
    assert target.read_text(encoding="utf-8") == SOURCE.read_text(encoding="utf-8")
    record = json.loads((Path(libi) / "libi" / "ui.json").read_text(encoding="utf-8"))
    assert record["card_file"]["path"] == "www/libi/libi-cards.js" and record["card_file"]["version"] == VERSION
    writes.clear()
    again = await _ask(client, type="libi/ui_card_file", action="install")
    assert again["result"]["written"] is False and again["result"]["www_existed"] is True and writes == []
    status = await _ask(client, type="libi/ui_card_file", action="status")
    assert status["result"]["installed"] and status["result"]["ours"] and status["result"]["version"] == VERSION
    gone = await _ask(client, type="libi/ui_card_file", action="remove")
    assert gone["result"] == {"removed": True} and not target.exists() and not target.parent.exists()
    record = json.loads((Path(libi) / "libi" / "ui.json").read_text(encoding="utf-8"))
    assert "card_file" not in record


async def test_the_card_file_an_older_libi_wrote_is_brought_up_to_this_one(hass, libi, hass_ws_client):  # noqa: F811
    """[ADDED v3.98.1] The user's Home Assistant holds the 1.0.0 file (no background): the next card applied - or Update
    it… - writes this LIBI's, and the record says so; the dashboards then load it by its new ?v=."""
    client = await hass_ws_client(hass)
    target = Path(libi) / "www" / "libi" / "libi-cards.js"
    target.parent.mkdir(parents=True)
    old = SOURCE.read_text(encoding="utf-8").replace(f"const VERSION = '{VERSION}';", "const VERSION = '1.0.0';")
    assert VERSION != "1.0.0" and old != SOURCE.read_text(encoding="utf-8")
    target.write_text(old, encoding="utf-8")
    (Path(libi) / "libi").mkdir(parents=True, exist_ok=True)
    (Path(libi) / "libi" / "ui.json").write_text(json.dumps({"libi_ui": 1, "made": [], "card_file": {
        "path": "www/libi/libi-cards.js", "version": "1.0.0", "stamp": "2026-11-22T05:39:34+00:00"}}), encoding="utf-8")
    status = await _ask(client, type="libi/ui_card_file", action="status")
    assert status["result"]["version"] == "1.0.0" and status["result"]["current"] == VERSION and status["result"]["ours"]
    made = await _ask(client, type="libi/ui_card_file", action="install")
    assert made["success"] and made["result"]["written"] is True and made["result"]["url"] == f"/local/libi/libi-cards.js?v={VERSION}"
    assert target.read_text(encoding="utf-8") == SOURCE.read_text(encoding="utf-8")
    record = json.loads((Path(libi) / "libi" / "ui.json").read_text(encoding="utf-8"))
    assert record["card_file"]["version"] == VERSION and record["made"] == []


async def test_a_file_that_is_not_libis_is_never_written_over_or_deleted(hass, libi, hass_ws_client):  # noqa: F811
    client = await hass_ws_client(hass)
    target = Path(libi) / "www" / "libi" / "libi-cards.js"
    target.parent.mkdir(parents=True)
    target.write_text("// someone's own card\n", encoding="utf-8")
    refused = await _ask(client, type="libi/ui_card_file", action="install")
    assert not refused["success"] and refused["error"]["code"] == "not_ours"
    assert target.read_text(encoding="utf-8") == "// someone's own card\n"
    refused = await _ask(client, type="libi/ui_card_file", action="remove")
    assert not refused["success"] and refused["error"]["code"] == "not_ours" and target.exists()
    # LIBI's own file, but not recorded by LIBI (ui.json lost): not deleted either
    target.write_text(SOURCE.read_text(encoding="utf-8"), encoding="utf-8")
    refused = await _ask(client, type="libi/ui_card_file", action="remove")
    assert not refused["success"] and refused["error"]["code"] == "not_ours" and target.exists()


async def test_no_card_file_when_libis_record_cannot_be_read(hass, libi, hass_ws_client):  # noqa: F811
    client = await hass_ws_client(hass)
    (Path(libi) / "libi").mkdir(parents=True, exist_ok=True)
    (Path(libi) / "libi" / "ui.json").write_text("[broken", encoding="utf-8")
    refused = await _ask(client, type="libi/ui_card_file", action="install")
    assert not refused["success"] and refused["error"]["code"] == "read_failed"
    assert not (Path(libi) / "www").exists()


async def test_only_an_admin_handles_the_card_file(hass, libi, hass_ws_client, hass_read_only_access_token):  # noqa: F811
    client = await hass_ws_client(hass, hass_read_only_access_token)
    for action in ("status", "install", "remove"):
        res = await _ask(client, type="libi/ui_card_file", action=action)
        assert not res["success"] and res["error"]["code"] == "unauthorized", (action, res)
    assert not (Path(libi) / "www").exists()


async def test_the_card_as_it_is_comes_back_in_one_card(hass, libi, hass_ws_client):  # noqa: F811
    _house(hass)
    (Path(libi) / "libi").mkdir(parents=True, exist_ok=True)
    (Path(libi) / "libi" / "ui.json").write_text(json.dumps({"libi_ui": 1, "made": [
        {"kind": "fix", "entity_id": HELPER, "source": AC, "attribute": "current_temperature"}]}), encoding="utf-8")
    client = await hass_ws_client(hass)
    res = await _ask(client, type="libi/ui_redesign", card=THERMOSTAT, same=True)
    assert res["success"] and res["result"]["ok"], res
    assert res["result"]["card"] == {**THERMOSTAT, "type": ui.LIBI_CARD, "current_temperature_entity": HELPER}
    assert res["result"]["card_file"] is True and "custom:libi-thermostat-card" in res["result"]["yaml"]
    other = await _ask(client, type="libi/ui_redesign", card={"type": "thermostat", "entity": "climate.other"}, same=True)
    assert other["success"] and other["result"]["ok"] is False


# ---------------------------------------------------------------------------------------- LIBI deleted
async def _notes(hass, hass_ws_client):
    client = await hass_ws_client(hass)
    res = await _ask(client, type="persistent_notification/get")
    return {n["notification_id"]: n for n in res["result"]}


async def test_deleting_libi_leaves_the_designs_and_says_how_to_remove_them(hass, libi, hass_ws_client):  # noqa: F811
    assert await async_setup_component(hass, "persistent_notification", {})
    client = await hass_ws_client(hass)
    assert (await _ask(client, type="libi/ui_card_file", action="install"))["success"]
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    note = (await _notes(hass, hass_ws_client)).get("libi_card_designs")
    assert note is not None and "keep their design and keep working" in note["message"]
    assert "Put the original cards back" in note["message"] and "custom:libi-thermostat-card" in note["message"]
    assert (Path(libi) / "www" / "libi" / "libi-cards.js").exists()  # the designs stay: nothing deleted


async def test_deleting_libi_without_its_card_file_says_nothing(hass, libi, hass_ws_client):  # noqa: F811
    assert await async_setup_component(hass, "persistent_notification", {})
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert "libi_card_designs" not in await _notes(hass, hass_ws_client)
