"""Automated accessibility scan with axe-core (runs where axe-playwright-python is installed, as in CI)."""
import pytest

axe_mod = pytest.importorskip("axe_playwright_python.sync_playwright")


@pytest.mark.parametrize("path", ["index.html", "check.html", "costs.html", "care.html"])
def test_no_serious_accessibility_violations(make_page, path):
    pg = make_page(path)
    pg.wait_for_timeout(1500)
    if path == "check.html":
        pg.click("#ex [data-x='0']")
    res = axe_mod.Axe().run(pg)
    v = [x for x in res.response["violations"] if x["impact"] in ("serious", "critical")]
    assert v == [], "\n".join(f"{x['id']}: {x['help']} ({len(x['nodes'])})" for x in v)
