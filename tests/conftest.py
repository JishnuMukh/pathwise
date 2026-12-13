import json, socket, threading, functools, http.server, os
from pathlib import Path
import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FIX = Path(__file__).resolve().parent / "fixtures"
CHROME = os.environ.get("CHROME_PATH")  # optional system Chrome; Playwright's own Chromium otherwise


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


@pytest.fixture(scope="session")
def base_url():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{port}"
    httpd.shutdown()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        kw = {"args": ["--no-sandbox"]}
        if CHROME:
            kw["executable_path"] = CHROME
        b = p.chromium.launch(**kw)
        yield b
        b.close()


def _route(page):
    """Keep tests offline and repeatable: stub fonts, photos, tiles and the map-data services."""
    def handle(route):
        u = route.request.url
        if "nominatim.openstreetmap.org/search" in u:
            if "amenity=" in u:
                kind = u.split("amenity=")[1].split("&")[0]
                body = (FIX / f"nominatim_{kind}.json").read_text()
            elif "q=zzzzqqq" in u:
                body = "[]"
            else:
                body = (FIX / "geocode.json").read_text()
            return route.fulfill(status=200, content_type="application/json", body=body)
        if "interpreter" in u:
            return route.fulfill(status=200, content_type="application/json", body=(FIX / "overpass.json").read_text())
        if "127.0.0.1" in u:
            return route.continue_()
        if "cdnjs.cloudflare.com" in u and os.environ.get("ALLOW_CDN"):
            return route.continue_()
        if u.endswith(".png") or "images.unsplash.com" in u or "tile.openstreetmap" in u:
            return route.fulfill(status=200, content_type="image/gif", body=bytes.fromhex("47494638396101000100800000ffffff00000021f90401000000002c00000000010001000002024401003b"))
        return route.abort()
    page.route("**/*", handle)


@pytest.fixture
def make_page(browser, base_url):
    ctxs = []

    def make(path="index.html", width=1366, height=800, **kw):
        ctx = browser.new_context(viewport={"width": width, "height": height}, **kw)
        ctxs.append(ctx)
        pg = ctx.new_page()
        pg.errors = []
        pg.on("pageerror", lambda e: pg.errors.append(str(e)))
        _route(pg)
        pg.goto(f"{base_url}/{path}")
        return pg

    yield make
    for c in ctxs:
        c.close()
