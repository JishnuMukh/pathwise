"""End-to-end checks for every page: right input, wrong input and layout."""
import re
import pytest

PAGES = ["index.html", "check.html", "costs.html", "care.html"]


# ---------- every page ----------
@pytest.mark.parametrize("path", PAGES)
def test_page_loads_without_errors(make_page, path):
    pg = make_page(path)
    pg.wait_for_timeout(300)
    assert pg.errors == []
    assert pg.locator("h1").count() == 1
    assert pg.locator("main#main").count() == 1


@pytest.mark.parametrize("path", PAGES)
def test_skip_link_is_first_and_works(make_page, path):
    pg = make_page(path)
    pg.keyboard.press("Tab")
    assert pg.evaluate("document.activeElement.className") == "skip"
    pg.keyboard.press("Enter")
    assert pg.evaluate("location.hash") == "#main"


@pytest.mark.parametrize("path", PAGES)
def test_every_image_has_alt_and_size(make_page, path):
    pg = make_page(path)
    for img in pg.locator("img").all():
        decorative = img.evaluate("i => !!i.closest('a.way')")  # the card link already names it
        assert decorative or (img.get_attribute("alt") or "").strip(), "missing alt text"
        assert img.get_attribute("alt") is not None
        assert img.get_attribute("width") and img.get_attribute("height")


def test_no_photo_is_used_twice(make_page):
    seen = {}
    for path in PAGES:
        pg = make_page(path)
        for src in pg.eval_on_selector_all("img", "els => els.map(e => e.getAttribute('src'))"):
            pid = re.search(r"photo-([\w-]+)\?", src).group(1)
            assert pid not in seen, f"{pid} used on {seen.get(pid)} and {path}"
            seen[pid] = path


@pytest.mark.parametrize("path", PAGES)
def test_main_menu_has_customer_links_only(make_page, path):
    pg = make_page(path)
    links = pg.eval_on_selector_all(".nav .nl a", "els => els.map(e => e.textContent.trim())")
    assert links == ["Symptom check", "Costs", "Find care"]
    assert pg.locator(".nav a[href*='github']").count() == 0
    assert pg.locator("footer a[href*='github.com/JishnuMukh/pathwise']").count() >= 1
    current = pg.eval_on_selector_all(".nav .nl a[aria-current=page]", "els => els.length")
    assert current == (0 if path == "index.html" else 1)


@pytest.mark.parametrize("path", PAGES)
def test_no_placeholder_words(make_page, path):
    text = make_page(path).inner_text("body").lower()
    for w in ("demo", "concept", "lorem", "coming soon", "todo"):
        assert w not in text


@pytest.mark.parametrize("path", PAGES)
@pytest.mark.parametrize("width", [390, 768, 1366])
def test_no_sideways_scroll(make_page, path, width):
    pg = make_page(path, width=width)
    pg.wait_for_timeout(200)
    assert pg.evaluate("document.documentElement.scrollWidth") <= width


# ---------- home ----------
def test_home_headline_types_once_and_is_read_in_full(make_page):
    pg = make_page("index.html")
    h1 = pg.locator("h1")
    assert h1.locator(".vh").inner_text() == "Not feeling right? Find out what might be going on."
    assert h1.locator("[aria-hidden=true]").count() == 1
    pg.wait_for_selector("#type.done", timeout=6000)
    assert "what might be going on." in h1.locator("#type").inner_text()
    pg.reload()
    assert "done" in pg.locator("#type").get_attribute("class"), "typing should not replay in the same visit"


def test_home_reduced_motion_shows_full_headline(make_page):
    pg = make_page("index.html", reduced_motion="reduce")
    assert "done" in pg.locator("#type").get_attribute("class")
    assert "what might be going on." in pg.locator("#type").inner_text()


def test_home_main_buttons_visible_without_scrolling(make_page):
    pg = make_page("index.html", width=1366, height=768)
    box = pg.locator(".hero .btn.pri").bounding_box()
    assert box["y"] + box["height"] <= 768


def test_home_has_no_stats_box(make_page):
    assert make_page("index.html").locator(".stats").count() == 0


# ---------- symptom check ----------
def test_check_starts_empty(make_page):
    pg = make_page("check.html")
    assert "Nothing yet" in pg.inner_text("#rank")
    assert "dim" in pg.locator("#seebtn").get_attribute("class")


def test_check_see_causes_needs_a_symptom(make_page):
    pg = make_page("check.html")
    pg.click("#seebtn")
    assert "Add at least one symptom" in pg.inner_text("#acttxt")
    assert pg.evaluate("document.activeElement.id") == "q"


def test_check_action_bar_visible_on_laptop(make_page):
    pg = make_page("check.html", width=1366, height=768)
    box = pg.locator("#seebtn").bounding_box()
    assert box["y"] + box["height"] <= 768


@pytest.mark.parametrize("sex", ["male", "female"])
@pytest.mark.parametrize("view,region", [("front", "chest"), ("front", "abdomen"), ("front", "head"), ("back", "back"), ("back", "legs")])
def test_clicking_the_body_selects_each_area(make_page, sex, view, region):
    pg = make_page("check.html")
    pg.click(f"[data-sex={sex}]")
    pg.click(f"[data-view={view}]")
    g = pg.locator(f"#body g[data-r={region}]")
    g.scroll_into_view_if_needed()
    b = g.bounding_box()
    # click a point that is actually part of that area, the way a person would
    pt = pg.evaluate("""r => { const g = document.querySelector(`#body g[data-r=${r}]`); const p = g;
        const bb = p.getBoundingClientRect(); for (let i = 0; i < 400; i++) { const x = bb.left + bb.width * ((i % 20) + .5) / 20, y = bb.top + bb.height * (Math.floor(i / 20) + .5) / 20;
        const el = document.elementFromPoint(x, y); if (el && el.closest('g') === g) return [x, y]; } return null; }""", region)
    assert pt, f"no clickable point found for {region}"
    pg.mouse.click(*pt)
    assert pg.locator(f"#body g[data-r={region}]").get_attribute("aria-pressed") == "true"
    assert pg.locator("#reg h3").inner_text()
    assert b["width"] > 0


def test_check_example_ranks_strep(make_page):
    pg = make_page("check.html")
    pg.click("#ex [data-x='0']")
    assert pg.locator("#rank button").count() >= 1
    assert "Strep" in pg.inner_text("#rank button >> nth=0")
    assert "Primary care" in pg.inner_text("#det .goto") or "Urgent care" in pg.inner_text("#det .goto")


def test_check_search_add_and_no_match(make_page):
    pg = make_page("check.html")
    pg.fill("#q", "cough")
    pg.keyboard.press("Enter")
    assert pg.locator("#mine .chip").count() == 1
    pg.fill("#q", "zzzz")
    assert "No match" in pg.inner_text("#sug")
    pg.keyboard.press("Escape")
    assert pg.locator("#sug").is_hidden()


def test_check_red_flag_goes_to_er(make_page):
    pg = make_page("check.html")
    pg.fill("#q", "worst-ever")
    pg.keyboard.press("Enter")
    assert "Call 911" in pg.inner_text("#flags")
    assert "Bleeding around the brain" in pg.inner_text("#rank")
    assert "Emergency room" in pg.inner_text("#det .goto")
    assert "rec" in pg.locator("#guide th[data-c=er]").get_attribute("class")


def test_check_state_survives_refresh_and_reaches_costs(make_page, base_url):
    pg = make_page("check.html")
    pg.click("#ex [data-x='2']")
    pg.reload()
    assert pg.locator("#mine .chip").count() == 3
    pg.goto(f"{base_url}/costs.html")
    assert pg.locator("#issue").input_value() != ""


def test_check_remove_and_clear(make_page):
    pg = make_page("check.html")
    pg.click("#ex [data-x='1']")
    pg.click("#mine .chip >> nth=0")
    assert pg.locator("#mine .chip").count() == 1
    pg.click("#clr")
    assert pg.locator("#minew").is_hidden()


# ---------- costs ----------
def _money(s):
    return [int(x.replace(",", "")) for x in re.findall(r"\$([\d,]+)", s)]


def test_costs_cash_visit_matches_sources(make_page):
    pg = make_page("costs.html")
    pg.click("#set [data-v=uc]")
    assert _money(pg.inner_text("#tot .big")) == [125, 300]


def test_costs_strep_urgent_care(make_page):
    pg = make_page("costs.html")
    pg.select_option("#issue", "strep")
    pg.click("#set [data-v=uc]")
    cash = _money(pg.inner_text("#tot .big"))
    assert cash[0] >= 125 and cash[1] > cash[0]
    pg.click("#cov [data-v=ins]")
    ins = _money(pg.inner_text("#tot .big"))
    assert ins[0] >= 50 and ins[1] < cash[1]


def test_costs_insurance_input_errors(make_page):
    pg = make_page("costs.html")
    pg.click("#cov [data-v=ins]")
    before = pg.inner_text("#tot .big")
    pg.fill("#coi", "150")
    assert "between 0 and 100" in pg.inner_text("#e_coi")
    assert pg.get_attribute("#coi", "aria-invalid") == "true"
    assert pg.inner_text("#tot .big") == before
    pg.fill("#ded", "")
    assert "Enter a number" in pg.inner_text("#e_ded")
    pg.fill("#coi", "30")
    assert pg.inner_text("#e_coi") == ""


def test_costs_insurance_values_persist(make_page, base_url):
    pg = make_page("costs.html")
    pg.click("#cov [data-v=ins]")
    pg.fill("#ded", "500")
    pg.reload()
    assert pg.input_value("#ded") == "500"
    assert pg.locator("#insf").is_visible()


def test_costs_er_warning_for_minor_issue(make_page):
    pg = make_page("costs.html")
    pg.select_option("#issue", "strep")
    pg.click("#set [data-v=er]")
    assert "costs far more" in pg.inner_text("#tot")


@pytest.mark.parametrize("close", ["escape", "button", "outside"])
def test_costs_sources_panel_opens_and_closes(make_page, close):
    pg = make_page("costs.html")
    pg.click(".srcbtn")
    pg.wait_for_selector("#sources.open")
    assert pg.locator("#srcl li").count() >= 30
    if close == "escape":
        pg.keyboard.press("Escape")
    elif close == "button":
        pg.click("#sources [data-close]")
    else:
        pg.mouse.click(20, 400)
    pg.wait_for_selector("#sources", state="hidden")
    assert pg.evaluate("document.activeElement.classList.contains('srcbtn')")


def test_costs_source_link_opens_that_source(make_page):
    pg = make_page("costs.html")
    pg.click("#items .sr >> nth=0")
    pg.wait_for_selector("#sources.open")
    assert pg.locator("#srcl li.hit").count() == 1


# ---------- find care ----------
def test_care_empty_and_bad_zip(make_page):
    pg = make_page("care.html")
    pg.click("#ff button[type=submit]")
    assert "Enter a city or ZIP" in pg.inner_text("#ziperr")
    pg.fill("#zip", "123")
    pg.click("#ff button[type=submit]")
    assert "5 digits" in pg.inner_text("#ziperr")
    assert pg.get_attribute("#zip", "aria-invalid") == "true"


def test_care_unknown_place(make_page):
    pg = make_page("care.html")
    pg.fill("#zip", "zzzzqqq")
    pg.click("#ff button[type=submit]")
    pg.wait_for_function("document.querySelector('#ziperr').textContent.length > 0")
    assert "couldn’t find" in pg.inner_text("#ziperr")


def _search(pg):
    pg.fill("#zip", "07102")
    pg.click("#ff button[type=submit]")
    pg.wait_for_selector(".pl", timeout=15000)
    pg.wait_for_timeout(2600)  # let both data sources finish


def test_care_ranks_confirmed_general_er_first(make_page, base_url):
    pg = make_page("check.html")
    pg.fill("#q", "worst-ever")
    pg.keyboard.press("Enter")
    pg.goto(f"{base_url}/care.html")
    _search(pg)
    names = pg.eval_on_selector_all(".pl .nm", "els => els.map(e => e.textContent)")
    assert names[0] == "Regional Medical Center", names
    assert names.index("Nearby Community Hospital") < names.index("St. Testa Children's Hospital")
    assert "Confirmed ERs first" in pg.inner_text(".grp >> nth=0")


def test_care_cards_stack_address_and_phone(make_page):
    pg = make_page("care.html", width=390)
    _search(pg)
    card = pg.locator(".pl", has_text="Regional Medical Center")
    assert card.locator("address span").count() == 1
    assert card.locator("address a[href^='tel:']").count() == 1
    assert pg.locator(".sep").count() == 0
    assert pg.evaluate("document.documentElement.scrollWidth") <= 390


def test_care_filter_and_legend(make_page):
    pg = make_page("care.html")
    _search(pg)
    assert pg.locator(".legend span").count() == 6
    pg.click("#ft [data-v=uc]")
    tys = pg.eval_on_selector_all(".pl .pill", "els => els.map(e => e.textContent)")
    assert tys and all(t == "Urgent care" for t in tys)
    pg.click("#reset")
    assert pg.locator(".tc").count() >= 1


def test_care_zip_persists(make_page):
    pg = make_page("care.html")
    _search(pg)
    pg.reload()
    assert pg.input_value("#zip") == "07102"


def test_care_hospital_without_er_is_not_primary_care_or_best_er(make_page, base_url):
    pg = make_page("check.html")
    pg.fill("#q", "worst-ever")
    pg.keyboard.press("Enter")
    pg.goto(f"{base_url}/care.html")
    _search(pg)
    card = pg.locator(".pl", has_text="Old Town Hospital")
    assert card.locator(".pill").inner_text() == "Hospital, no ER"
    best = pg.locator(".grp >> nth=0").evaluate("h => { const out = []; let n = h.nextElementSibling; while (n && !n.matches('.grp')) { out.push(n.querySelector('.nm').textContent); n = n.nextElementSibling; } return out; }")
    assert "Old Town Hospital" not in best


def test_tap_in_the_gap_between_muscles_picks_nearest_area(make_page):
    pg = make_page("check.html")
    g = pg.locator("#body g[data-r=chest]")
    g.scroll_into_view_if_needed()
    pt = pg.evaluate("""() => { const b = document.querySelector('#body g[data-r=chest]').getBoundingClientRect();
        for (let i = 0; i < 60; i++) { const x = b.left + b.width * (i + .5) / 60, y = b.top + b.height / 2; const el = document.elementFromPoint(x, y);
        if (el && el.tagName === 'svg') return [x, y]; } return null; }""")
    if pt is None:
        pytest.skip("no gap at this size")
    pg.mouse.click(*pt)
    assert pg.locator("#body g[data-r=chest]").get_attribute("aria-pressed") == "true"


def test_insurance_fields_hidden_for_cash(make_page):
    pg = make_page("costs.html", width=390)
    pg.click("#cov [data-v=cash]")
    assert not pg.locator("#insf").is_visible()
    pg.click("#cov [data-v=ins]")
    assert pg.locator("#insf").is_visible()


@pytest.mark.parametrize("path", PAGES)
def test_hidden_elements_stay_hidden(make_page, path):
    pg = make_page(path, width=390)
    shown = pg.eval_on_selector_all("[hidden]", "els => els.filter(e => getComputedStyle(e).display !== 'none').map(e => e.id || e.className)")
    assert shown == []


def _add(pg, *terms):
    for t in terms:
        pg.fill("#q", t)
        pg.keyboard.press("Enter")


def test_same_day_sign_means_urgent_care_not_er(make_page):
    pg = make_page("check.html")
    _add(pg, "side pain", "fever")
    assert "Get medical care today" in pg.inner_text("#flags")
    assert "Urgent care" in pg.inner_text("#det .goto")


def test_fever_and_stiff_neck_go_to_the_er(make_page):
    pg = make_page("check.html")
    _add(pg, "stiff neck", "fever")
    assert "Go to an emergency room" in pg.inner_text("#flags")
    assert "Emergency room" in pg.inner_text("#det .goto")


def test_picking_a_condition_does_not_add_symptoms(make_page):
    pg = make_page("check.html")
    pg.click("#ex [data-x='0']")
    pg.click("#regs [data-r=head]")
    pg.click("#reg [data-c=stroke]")
    assert pg.locator("#mine .chip").count() == 3
    assert pg.inner_text("#flags") == ""
    assert "Stroke" in pg.inner_text("#det h3")


def test_picking_a_condition_alone_shows_it(make_page):
    pg = make_page("check.html")
    pg.fill("#q", "migraine")
    pg.click("#sug button:has(small:text-is('Condition'))")
    assert pg.locator("#mine .chip").count() == 0
    assert "Migraine" in pg.inner_text("#rank")
    assert "dim" not in pg.locator("#seebtn").get_attribute("class")


def test_severe_minor_issue_is_not_sent_to_the_er(make_page):
    pg = make_page("check.html")
    pg.click("#ex [data-x='0']")
    pg.click("#sev [data-v=severe]")
    assert "Emergency" not in pg.inner_text("#det .goto")


def test_chest_pain_alone_goes_to_the_er(make_page):
    pg = make_page("check.html")
    _add(pg, "chest pain")
    assert "Go to an emergency room" in pg.inner_text("#flags")
    assert "Emergency room" in pg.inner_text("#det .goto")


def test_chest_pain_and_breathlessness_rank_heart_attack_first(make_page):
    pg = make_page("check.html")
    _add(pg, "chest pain", "shortness")
    assert "Call 911" in pg.inner_text("#flags")
    assert "Heart attack" in pg.inner_text("#rank button >> nth=0")


def test_one_common_symptom_does_not_suggest_an_emergency(make_page):
    pg = make_page("check.html")
    _add(pg, "fever")
    assert "Meningitis" not in pg.inner_text("#rank")


@pytest.mark.parametrize("term,expect", [("suicidal", "988"), ("overdose", "Poison Control"), ("seizure", "Call 911")])
def test_crisis_searches_show_help(make_page, term, expect):
    pg = make_page("check.html")
    pg.fill("#q", term)
    assert expect in pg.inner_text("#sug .crisis")
    assert pg.locator("#sug .nomatch").count() == 0


@pytest.mark.parametrize("term,label", [("uti", "Burning when peeing"), ("cant breathe", "Struggling to breathe"), ("broken arm", "Limb looks bent")])
def test_common_words_find_symptoms(make_page, term, label):
    pg = make_page("check.html")
    pg.fill("#q", term)
    assert label in pg.inner_text("#sug")


def test_warning_follows_to_costs_and_care(make_page, base_url):
    pg = make_page("check.html")
    _add(pg, "worst-ever")
    for p in ("costs.html", "care.html"):
        pg.goto(f"{base_url}/{p}")
        assert "Call 911" in pg.inner_text(".flagw")


def test_prescription_copay_never_above_cash_price(make_page):
    pg = make_page("costs.html")
    pg.select_option("#issue", "strep")
    pg.click("#cov [data-v=ins]")
    row = pg.locator(".it.rx").first.inner_text()
    assert "$12" in row or "$9" in row
    assert pg.locator(".it .sr").count() >= 2


def test_911_sign_always_means_er(make_page, base_url):
    pg = make_page("check.html")
    pg.fill("#q", "worst-ever")
    pg.keyboard.press("Enter")
    pg.goto(f"{base_url}/costs.html")
    assert pg.locator("#set [data-v=er]").get_attribute("aria-pressed") == "true"


def test_focus_stays_on_symptom_chip_after_toggle(make_page):
    pg = make_page("check.html")
    pg.click("#regs [data-r=head]")
    chip = pg.locator("#reg [data-s=headache]")
    chip.focus()
    pg.keyboard.press("Enter")
    assert pg.evaluate("document.activeElement.dataset.s") == "headache"
    assert pg.locator("#reg [data-s=headache]").get_attribute("aria-pressed") == "true"


def test_search_is_a_combobox(make_page):
    pg = make_page("check.html")
    q = pg.locator("#q")
    assert q.get_attribute("role") == "combobox"
    pg.fill("#q", "cou")
    assert q.get_attribute("aria-expanded") == "true"
    pg.keyboard.press("ArrowDown")
    assert q.get_attribute("aria-activedescendant") == "opt0"
    pg.keyboard.press("Tab")
    assert q.get_attribute("aria-expanded") == "false"


def test_sources_link_on_same_page_opens_panel_and_closing_clears_hash(make_page):
    pg = make_page("costs.html")
    pg.click("footer a[href='costs.html#sources']")
    pg.wait_for_selector("#sources.open")
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#sources", state="hidden")
    assert pg.evaluate("location.hash") == ""


def test_invalid_insurance_shows_fix_message(make_page):
    pg = make_page("costs.html")
    pg.click("#cov [data-v=ins]")
    pg.fill("#coi", "500")
    assert "Fix the highlighted field" in pg.inner_text("#tot")
    assert "Coinsurance" not in pg.locator("label[for=coi]").inner_text().replace("Coinsurance (%)", "")


def test_care_results_survive_leaving_the_page(make_page, base_url):
    pg = make_page("care.html")
    _search(pg)
    pg.goto(f"{base_url}/index.html")
    pg.goto(f"{base_url}/care.html")
    assert pg.locator(".pl").count() > 0


def test_care_no_best_fit_badge_before_any_symptom(make_page):
    pg = make_page("care.html")
    assert pg.locator(".pill.best").count() == 0
