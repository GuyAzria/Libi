#!/usr/bin/env python3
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
"""Run the panel's behavioural tests in a real headless browser.

[CHANGED v1.3.0 | 2026-11-30] Purpose: Each page can state the virtual time it needs, as it states
its window size: LIBI UI's pages ran out of the 10 s every page had and were dumped half run - all
214 checks pass in 30 s (2 s of real time). A page dumped before its end says so.
[CHANGED v1.4.0 | 2026-12-02] Purpose: CI failed on 2026-12-02 and nobody could see which check:
the step's log needs a sign-in, and the run's own annotation says only "exit code 1". On GitHub
Actions each failure is now an annotation of the run (annotate) - on its page, in its email, and in
its API without a sign-in - and the browser's version is printed first. A page Chrome does not
finish in time is a failure of that page, not a crash that hid every page after it.

What it is for: frontend behaviour a syntax check cannot reach (CLAUDE.md RULE 3a). Each
tests/frontend/test_*.html loads the real module, runs it against canned websocket answers, and
writes {"passed": n, "failed": [...]} into <pre id="out">. Chrome or Edge runs it with --dump-dom;
no Node is needed.

Usage: python tools/run_frontend_tests.py   (exit 0 when every page passes, 1 otherwise, 2 when no
browser or no test page was found - never a silent pass)
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CANDIDATES = [
    "chrome", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "msedge",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]


def browser():
    for c in CANDIDATES:
        found = shutil.which(c) or (c if os.path.isfile(c) else None)
        if found:
            return found
    return None


def window_size(page):
    """A page states the window it needs: <meta name="window-size" content="1280,900">. Without one
    it gets a desktop window, because headless Chrome's small default trips the phone layout."""
    m = re.search(r'<meta name="window-size" content="(\d+),(\d+)"', page.read_text(encoding="utf-8"))
    return f"{m.group(1)},{m.group(2)}" if m else "1280,900"


def time_budget(page):
    """[ADDED v1.3.0] A page states the virtual time it needs, in ms: <meta name="virtual-time-budget"
    content="30000">. Without one it gets 10 s. The page's timers run in it; a page still running when
    it is spent is dumped as it is - and reported so."""
    m = re.search(r'<meta name="virtual-time-budget" content="(\d+)"', page.read_text(encoding="utf-8"))
    return int(m.group(1)) if m else 10000


def annotate(page, text):
    """[ADDED v1.4.0] On GitHub Actions, a failure as an error annotation of the run, titled by its page
    (GitHub's workflow command, its % and line breaks escaped - and : and , in the title)."""
    if os.environ.get("GITHUB_ACTIONS") != "true":
        return

    def esc(value, prop=False):
        value = str(value).replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
        return value.replace(":", "%3A").replace(",", "%2C") if prop else value

    print(f"::error title={esc(page, True)}::{esc(str(text)[:900])}")


def browser_version(exe):
    """[ADDED v1.4.0] The browser's own version, where it prints one (Chrome on Windows prints none)."""
    if os.name == "nt":
        return ""
    try:
        return subprocess.run([exe, "--version"], capture_output=True, text=True, timeout=30).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return ""


def run(exe, page):
    budget = time_budget(page)
    with tempfile.TemporaryDirectory() as profile:
        try:
            proc = subprocess.run(
                [exe, "--headless=new", "--disable-gpu", "--no-first-run", "--no-sandbox",
                 "--allow-file-access-from-files", f"--user-data-dir={profile}",
                 f"--window-size={window_size(page)}",
                 f"--virtual-time-budget={budget}", "--dump-dom", page.as_uri()],
                capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
        except subprocess.TimeoutExpired:  # [ADDED v1.4.0]
            return None, "the browser did not finish the page in 120 s"
    m = re.search(r'<pre id="out">(.*?)</pre>', proc.stdout, re.S)
    if not m:
        return None, (proc.stderr or proc.stdout)[-800:]
    try:
        return json.loads(html.unescape(m.group(1))), ""
    except ValueError:
        text = html.unescape(m.group(1))[:800]
        # [ADDED v1.3.0] still running when its virtual time was spent: not a hang the page said
        return None, f"its {budget} ms of virtual time spent - {text}" if text.startswith("RUNNING") else text


def main():
    # [ADDED v1.2.0] every failure printed, whatever the console can show
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")
    exe = browser()
    pages = sorted((ROOT / "tests" / "frontend").glob("test_*.html"))
    if not exe or not pages:
        print("  FAIL no browser found" if not exe else "  FAIL no test pages found")
        return 2
    print(f"  browser: {exe} {browser_version(exe)}".rstrip())  # [ADDED v1.4.0]
    bad = 0
    for page in pages:
        result, err = run(exe, page)
        if result is None:
            bad += 1
            print(f"  FAIL {page.name}: no result ({err.strip()})")
            annotate(page.name, f"no result ({err.strip()})")
            continue
        for f in result["failed"]:
            print(f"  FAIL {page.name}: {f['name']} {f.get('detail', '')}")
            annotate(page.name, f"{f['name']} {f.get('detail', '')}")
        bad += bool(result["failed"])
        print(f"  {'ok  ' if not result['failed'] else 'FAIL'} {page.name}: {result['passed']} passed, "
              f"{len(result['failed'])} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
