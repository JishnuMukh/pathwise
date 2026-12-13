"""Checks the deployed site in a real browser and saves screenshots at desktop, tablet and phone widths.

Usage: python tests/live_check.py https://jishnumukh.github.io/pathwise/ [out_dir]
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/") + "/"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "screenshots")
OUT.mkdir(parents=True, exist_ok=True)
PAGES = {"index.html": "Not feeling right", "check.html": "Symptom", "costs.html": "costs", "care.html": "Find care"}
SIZES = {"desktop": (1366, 800), "tablet": (768, 1024), "phone": (390, 844)}

problems = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for size, (w, h) in SIZES.items():
        ctx = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
        for page, words in PAGES.items():
            pg = ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            resp = pg.goto(BASE + page, wait_until="networkidle")
            if not resp or resp.status != 200:
                problems.append(f"{page}: HTTP {resp and resp.status}")
                continue
            if words.lower() not in pg.inner_text("h1").lower():
                problems.append(f"{page}: unexpected headline {pg.inner_text('h1')!r}")
            pg.evaluate("Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }))")
            broken = pg.evaluate("[...document.images].filter(i => !i.naturalWidth).map(i => i.alt)")
            if broken:
                problems.append(f"{page} ({size}): images not loading: {broken}")
            if not pg.evaluate("document.fonts.check('600 40px \"Instrument Sans\"')"):
                problems.append(f"{page}: heading font not loaded")
            if pg.evaluate("document.documentElement.scrollWidth") > w:
                problems.append(f"{page} ({size}): page scrolls sideways")
            problems += [f"{page}: script error {e}" for e in errs]
            pg.screenshot(path=str(OUT / f"{page.removesuffix('.html')}-{size}.png"), full_page=True)
            pg.close()
        ctx.close()
    b.close()

print("\n".join(problems) or "Live site OK")
sys.exit(1 if problems else 0)
