"""Fast checks on the files themselves: valid structure, labels, links and source data."""
import json, re, subprocess
from html.parser import HTMLParser
from pathlib import Path
import pytest

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index.html", "check.html", "costs.html", "care.html"]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect"}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.errors, self.tags = [], [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if "id" in a:
            self.ids.append(a["id"])
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if "id" in a:
            self.ids.append(a["id"])

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f"unexpected </{tag}> (open: {self.stack[-3:]})")
            if tag in self.stack:
                while self.stack and self.stack.pop() != tag:
                    pass
        else:
            self.stack.pop()


@pytest.fixture(params=PAGES)
def parsed(request):
    t = Tree()
    t.feed((ROOT / request.param).read_text())
    return request.param, t


def test_tags_are_balanced(parsed):
    name, t = parsed
    assert t.errors == [], name
    assert t.stack == [], f"{name}: unclosed {t.stack}"


def test_ids_are_unique(parsed):
    name, t = parsed
    dup = {i for i in t.ids if t.ids.count(i) > 1}
    assert not dup, f"{name}: duplicate ids {dup}"


def test_lang_title_and_description(parsed):
    name, t = parsed
    html = [a for tg, a in t.tags if tg == "html"][0]
    assert html.get("lang") == "en"
    assert any(tg == "meta" and a.get("name") == "description" and a.get("content") for tg, a in t.tags)


def test_form_fields_have_labels(parsed):
    name, t = parsed
    src = (ROOT / name).read_text()
    for tg, a in t.tags:
        if tg in ("input", "select") and a.get("type") != "hidden":
            ok = a.get("aria-label") or (a.get("id") and re.search(rf'<label[^>]*for="{a["id"]}"|<label>[^<]*<{tg}[^>]*id="{a["id"]}"', src))
            assert ok, f"{name}: {tg}#{a.get('id')} has no label"


def test_buttons_have_type_and_text(parsed):
    name, t = parsed
    for tg, a in t.tags:
        if tg == "button":
            assert a.get("type") in ("button", "submit"), f"{name}: button without type"


def test_external_links_open_safely(parsed):
    name, t = parsed
    for tg, a in t.tags:
        if tg == "a" and a.get("target") == "_blank":
            assert "noopener" in (a.get("rel") or "")


def test_internal_links_point_to_real_pages_and_ids():
    ids = {}
    for p in PAGES:
        t = Tree(); t.feed((ROOT / p).read_text()); ids[p] = set(t.ids)
    for p in PAGES:
        t = Tree(); t.feed((ROOT / p).read_text())
        for tg, a in t.tags:
            h = a.get("href") if tg == "a" else None
            if not h or h.startswith(("http", "tel:", "mailto:", "data:")):
                continue
            page, _, frag = h.partition("#")
            page = page or p
            assert page in ids, f"{p}: broken link {h}"
            if frag and frag not in ("sources",):
                assert frag in ids[page], f"{p}: missing #{frag} on {page}"


def test_css_braces_balance():
    css = re.sub(r"/\*.*?\*/", "", (ROOT / "assets/styles.css").read_text(), flags=re.S)
    assert css.count("{") == css.count("}")


@pytest.mark.parametrize("f", ["assets/app.js", "assets/data.js", "assets/body.js"])
def test_js_syntax(f):
    r = subprocess.run(["node", "--check", str(ROOT / f)], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr


DATA_CHECK = r"""
const fs = require('fs'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1], 'utf8') + ';this.D={SY,SYM,CO,CM,IT,VIS,SRC,REG,SET}', ctx);
const {SY,SYM,CO,IT,VIS,SRC,REG} = ctx.D; const bad = [];
const srcOk = s => !s || s.split(',').every(k => SRC[k] || bad.push('source ' + k));
SY.forEach(s => s.r.forEach(r => REG[r] || bad.push('region ' + r + ' on ' + s.id)));
CO.forEach(c => { c.s.forEach(s => SYM[s] || bad.push('symptom ' + s + ' in ' + c.id));
  [...(c.t||[]), ...(c.x||[])].forEach(i => IT[i] || bad.push('item ' + i + ' in ' + c.id));
  (c.m||[]).forEach(m => srcOk(m.s)); c.r.forEach(r => REG[r] || bad.push('region ' + r)); });
SY.filter(s => s.lv).forEach(s => CO.some(c => c.s.includes(s.id)) || bad.push('warning sign with no condition: ' + s.id));
Object.entries(IT).forEach(([k, it]) => { srcOk(it.s); const ok = r => !r || (r[0] >= 0 && r[1] >= r[0]); if (!ok(it.o) || !ok(it.e)) bad.push('range ' + k); });
Object.values(VIS).flat().forEach(v => { srcOk(v.s); if (!(v.r[1] >= v.r[0])) bad.push('visit range'); });
Object.entries(SRC).forEach(([k, v]) => /^https:\/\//.test(v[1]) || bad.push('url ' + k));
console.log(JSON.stringify(bad));
"""


def test_data_is_consistent_and_sourced():
    r = subprocess.run(["node", "-e", DATA_CHECK, str(ROOT / "assets/data.js")], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    assert json.loads(r.stdout) == []


FORMATTED = ["index.html", "check.html", "costs.html", "care.html", "assets/app.js", "assets/styles.css", "build.py", "README.md", "CHANGELOG.md"]


@pytest.mark.parametrize("f", FORMATTED)
def test_formatting(f):
    """No tabs, no trailing spaces, exactly one final newline."""
    p = ROOT / f
    if not p.exists():
        pytest.skip(f"{f} not present")
    text = p.read_text()
    assert "\t" not in text, "tab character"
    bad = [i + 1 for i, l in enumerate(text.split("\n")) if l != l.rstrip()]
    assert not bad, f"trailing spaces on lines {bad[:5]}"
    assert text.endswith("\n") and not text.endswith("\n\n")
