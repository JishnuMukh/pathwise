"""Builds the four HTML pages from one shared layout so the menu, footer and wording match everywhere.
Run: python3 build.py
"""
from pathlib import Path
import hashlib

ROOT = Path(__file__).parent
REPO = "https://github.com/JishnuMukh/pathwise"

def img(pid, alt, w, h, cls="", sizes="100vw", eager=False, pos=""):
    base = f"https://images.unsplash.com/photo-{pid}?auto=format&fit=crop&q=75"
    srcset = ", ".join(f"{base}&w={x} {x}w" for x in (640, 960, 1400, 1920))
    style = f' style="object-position:{pos}"' if pos else ""
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return (f'<img{c} src="{base}&w=1400" srcset="{srcset}" sizes="{sizes}" width="{w}" height="{h}" '
            f'alt="{alt}" {load} decoding="async"{style}>')

P = {
    "hero": "1753685724402-e0fe9a7908ec",
    "unwell": "1758524945747-0048fb8e1e81",
    "couple": "1758691031749-607d43c14f63",
    "consult": "1758691462863-9e1b8a863140",
    "family": "1758691463331-2ac00e6f676f",
    "phone": "1758876023053-3aa541a0935b",
    "letter": "1758523418784-efd368723c42",
    "doctor": "1758691461935-202e2ef6b69f",
}

LOGO = ('<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--ink)"/>'
        '<path d="M9 23c0-6 14-4 14-11" fill="none" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/>'
        '<circle cx="23" cy="10" r="3.2" fill="var(--acc)"/></svg><span>Pathwise</span>')

NAV = [("check.html", "Symptom check"), ("costs.html", "Costs"), ("care.html", "Find care")]

def v(path):
    """Asset URL with a content hash, so browsers fetch the new file after each change."""
    return f"{path}?v={hashlib.sha1((ROOT / path).read_bytes()).hexdigest()[:8]}"


def layout(page, title, desc, main, preload=""):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == page else ""}>{t}</a>' for h, t in NAV)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23141413'/%3E%3Cpath d='M9 23c0-6 14-4 14-11' fill='none' stroke='%23f5f2ed' stroke-width='3' stroke-linecap='round'/%3E%3Ccircle cx='23' cy='10' r='3.2' fill='%238fa1ff'/%3E%3C/svg%3E">
<meta name="theme-color" content="#f5f2ed" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f0f0e" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://images.unsplash.com/photo-{P['hero']}?auto=format&amp;fit=crop&amp;w=1200&amp;h=630&amp;q=75">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wdth,wght@0,75..100,400..700;1,75..100,400..700&amp;family=Instrument+Serif:ital@0;1&amp;display=swap">
<link rel="stylesheet" href="{v('assets/styles.css')}">{preload}
</head>
<body data-page="{page.split('.')[0]}">
<a class="skip" href="#main">Skip to content</a>
<header class="navw">
<nav class="nav" aria-label="Main">
<a class="logo" href="index.html" aria-label="Pathwise home">{LOGO}</a>
<div class="nl">{links}</div>
<a class="sos" href="tel:911"><span class="wide">Emergency? </span>Call 911</a>
</nav>
</header>
<nav class="tabs" aria-label="Sections">{links}</nav>
<main id="main">
{main}
</main>
<footer>
<div class="wrap">
<div class="fgrid">
<div><a class="logo" href="index.html" aria-label="Pathwise home">{LOGO}</a><p style="margin-top:12px;max-width:34ch">Plain-English symptom guidance, real price ranges and nearby care in one place.</p></div>
<div><h2>Use Pathwise</h2><ul><li><a href="check.html">Symptom check</a></li><li><a href="costs.html">Costs</a></li><li><a href="care.html">Find care</a></li></ul></div>
<div><h2>How it works</h2><ul><li><a href="check.html#where">Where to go guide</a></li><li><a href="costs.html#sources">Price sources and method</a></li><li><a href="#credits">Photo and data credits</a></li></ul></div>
<div><h2>Project</h2><ul><li><a href="{REPO}">Source code on GitHub</a></li><li><a href="{REPO}/blob/main/CHANGELOG.md">Change log</a></li><li><a href="{REPO}/blob/main/THIRD_PARTY_NOTICES.md">Third-party notices</a></li></ul></div>
</div>
<div class="fine">
<p>Pathwise gives general health information. It isn't medical advice, a diagnosis or a price quote. In an emergency, call 911. Poison Control: 1-800-222-1222. Mental health crisis: call or text 988.</p>
<p id="credits">Photos by <a href="https://unsplash.com/@silverkblack">Vitaly Gariev</a> on <a href="https://unsplash.com/">Unsplash</a>. Map data © OpenStreetMap contributors. Body illustration from react-native-body-highlighter (MIT).</p>
</div>
</div>
</footer>
<script src="{v('assets/data.js')}"></script>
{f'<script src="{v("assets/body.js")}"></script>' if page == 'check.html' else ''}
<script src="{v('assets/app.js')}"></script>
</body>
</html>
"""

SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'

HOME = f"""
<section class="wrap hero">
<div>
<h1><span class="vh">Not feeling right? Find out what might be going on.</span><span aria-hidden="true">Not feeling right?<br><span class="type" id="type" data-a="Find out " data-b="what might be going on."><span class="ta"></span><em class="tb"></em><span class="caret"></span></span></span></h1>
<p class="lead">Tap where it hurts and see likely causes in plain English, what each kind of care costs, and the closest place to go.</p>
<div class="cta"><a class="btn pri" href="check.html">Start a symptom check</a><a class="btn" href="care.html">Find care near me</a></div>
</div>
<figure>{img(P['hero'], 'A young woman smiles at her phone while lying on her bed next to her dog', 1600, 1067, sizes='(max-width: 900px) 100vw, 58vw', eager=True, pos='60% 30%')}</figure>
</section>

<section class="wrap band" style="padding-top:0">
<h2>Everything you need <em>before</em> you go</h2>
<div class="ways">
<a class="way big card" href="check.html">{img(P['unwell'], '', 1600, 1067, sizes='(max-width: 860px) 100vw, 58vw')}<div class="txt"><h3>Symptom <em>check</em></h3><p>Tap the body or search, add what you're feeling, and see the most likely causes with clear warning signs and where to go.</p><span class="go">Start a symptom check</span></div></a>
<a class="way sm card" href="costs.html">{img(P['couple'], '', 1600, 1067, sizes='(max-width: 860px) 100vw, 40vw')}<div class="txt"><h3>What it <em>costs</em></h3><p>Itemized self-pay ranges from published sources, or your share with insurance.</p><span class="go">See costs</span></div></a>
<a class="way sm card" href="care.html">{img(P['consult'], '', 1600, 1067, sizes='(max-width: 860px) 100vw, 40vw')}<div class="txt"><h3>Care <em>nearby</em></h3><p>Hospitals, urgent care and doctors near you, best fit first, with directions.</p><span class="go">Find care</span></div></a>
</div>
</section>

<section class="wrap" style="padding-bottom:clamp(24px,4vw,48px)">
<div class="split">
{img(P['family'], 'A doctor explains something to a young boy and his mother during an appointment', 1600, 1067, sizes='(max-width: 860px) 100vw, 50vw')}
<div>
<h2>Know <em>where</em> to go</h2>
<p class="lead" style="margin-top:14px">The right place depends on how urgent it is. Going to the right one can save you hours and hundreds of dollars.</p>
<ul>
<li><b>Primary care</b><span>Ongoing or mild issues and follow-ups. Visit fee about <span data-fee="pcp">$130 – $300</span> self-pay.</span></li>
<li><b>Urgent care</b><span>Same-day infections, sprains and fevers, no appointment. About <span data-fee="uc">$125 – $300</span>.</span></li>
<li><b>Emergency room</b><span>Warning signs, severe pain and serious injuries, open 24/7. About <span data-fee="er">$1,064 – $4,253</span> before tests.</span></li>
</ul>
<div class="cta"><a class="btn pri" href="check.html#where">Compare all three</a></div>
</div>
</div>
</section>
"""

CHECK = f"""
<section class="wrap ph tool-ph">
<div><h1>Symptom <em>check</em></h1><p class="lead">Tap where it hurts or search, add what you're feeling, and get likely causes with where to go.</p></div>
{img(P['phone'], 'A woman on a sofa looks down at her phone', 1600, 1067, sizes='(max-width: 860px) 100vw, 40vw', eager=True, pos='50% 30%')}
</section>

<section class="wrap" aria-label="Symptom checker">
<div class="tool card">
<ol class="steps" id="steps"><li data-s="1"><i>1</i>Choose where it hurts</li><li data-s="2"><i>2</i>Add your symptoms</li><li data-s="3"><i>3</i>See causes, costs and care</li></ol>
<div class="fig"><div class="figin">
<div class="figc">
<div class="seg" role="group" aria-label="Body"><button type="button" data-sex="male" aria-pressed="true">Male</button><button type="button" data-sex="female" aria-pressed="false">Female</button></div>
<div class="seg" role="group" aria-label="View"><button type="button" data-view="front" aria-pressed="true">Front</button><button type="button" data-view="back" aria-pressed="false">Back</button></div>
</div>
<div class="bodyw"><svg id="body" role="group" aria-label="Human body. Choose an area."></svg><div class="tip" id="tip"></div></div>
<div class="regs" id="regs" role="group" aria-label="Body areas"></div>
</div></div>
<div class="pan">
<div>
<div class="field icon">{SEARCH_ICON}<input id="q" type="search" autocomplete="off" placeholder="Search a symptom, body part or condition" aria-label="Search symptoms, body parts or conditions" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sug"><div id="sug" role="listbox" aria-label="Suggestions" hidden></div></div>
<div class="ex" id="ex"><span>Try an example:</span></div>
</div>
<div id="minew" hidden><div class="rh"><span class="lbl">Your symptoms</span><button type="button" class="lnk" id="clr">Clear all</button></div><div class="chips mine" id="mine"></div></div>
<div id="reg"></div>
<div class="qs">
<div><span class="lbl" id="sevl">How bad is it?</span><div class="seg" role="group" aria-labelledby="sevl" id="sev"><button type="button" data-v="mild">Mild</button><button type="button" data-v="moderate">Moderate</button><button type="button" data-v="severe">Severe</button></div></div>
<div><span class="lbl" id="durl">How long?</span><div class="seg" role="group" aria-labelledby="durl" id="dur"><button type="button" data-v="hours">Hours</button><button type="button" data-v="days">1–3 days</button><button type="button" data-v="week">4–14 days</button><button type="button" data-v="long">Weeks+</button></div></div>
</div>
</div>
<div class="actbar"><p id="acttxt" aria-live="polite">Choose an area or try an example to begin.</p><a class="btn pri dim" id="seebtn" href="#causes">See likely causes</a></div>
</div>
</section>

<section id="causes" class="wrap band">
<div class="hd"><h2>Likely <em>causes</em></h2><p id="csub">Ranked by how well your symptoms fit.</p></div>
<div id="flags"></div>
<div class="cg"><div class="rank" id="rank"></div><div class="det card" id="det"></div></div>
</section>

<section id="where" class="wrap" style="padding-bottom:clamp(24px,4vw,48px)">
<div class="hd"><h2>Where to <em>go</em></h2><p>How the three main kinds of care compare. Your best fit is highlighted.</p></div>
<div class="guide card" style="padding:8px 8px 16px"><table id="guide">
<caption>Visit fees are typical US self-pay ranges before tests; see the price sources on the Costs page. Insured averages are for employer plans (KFF 2026).</caption>
<thead><tr><th scope="col"><span class="vh">Feature</span></th><th scope="col" data-c="pcp">Primary care<span class="tag">Best fit for you</span></th><th scope="col" data-c="uc">Urgent care<span class="tag">Best fit for you</span></th><th scope="col" data-c="er">Emergency room<span class="tag">Best fit for you</span></th></tr></thead>
<tbody>
<tr><th scope="row">Go here for</th><td data-c="pcp">Ongoing or mild problems, check-ups, prescriptions and referrals</td><td data-c="uc">Same-day issues: infections, sprains, cuts, fevers, rashes</td><td data-c="er">Warning signs, chest pain, trouble breathing, severe pain or injury</td></tr>
<tr><th scope="row">Appointment</th><td data-c="pcp">Usually needed</td><td data-c="uc">Walk in</td><td data-c="er">Walk in or arrive by ambulance</td></tr>
<tr><th scope="row">Hours</th><td data-c="pcp">Weekday office hours</td><td data-c="uc">Evenings and weekends at most locations</td><td data-c="er">24 hours, every day</td></tr>
<tr><th scope="row">Visit fee, self-pay</th><td data-c="pcp" data-fee="pcp">$130 – $300</td><td data-c="uc" data-fee="uc">$125 – $300</td><td data-c="er" data-fee="er">$1,064 – $4,253</td></tr>
<tr><th scope="row">With insurance</th><td data-c="pcp">Average copay $27</td><td data-c="uc">Copays typically $20 – $75</td><td data-c="er">Often your deductible plus coinsurance</td></tr>
</tbody></table></div>
</section>
"""

COSTS = f"""
<section class="wrap ph tool-ph">
<div><h1>What care <em>costs</em></h1><p class="lead">Itemized self-pay ranges from published sources, or your share with insurance.</p></div>
{img(P['letter'], 'A man reads a letter at his kitchen table with a cup of coffee', 1600, 1067, sizes='(max-width: 860px) 100vw, 40vw', eager=True, pos='50% 40%')}
</section>

<section class="wrap" aria-label="Cost estimate">
<div class="ctl">
<div class="field"><label class="lbl" for="issue">Health issue</label><select id="issue"><option value="">Just a visit, no specific issue</option></select></div>
<div><span class="lbl" id="setl">Care setting</span><div class="seg" role="group" aria-labelledby="setl" id="set"><button type="button" data-v="pcp">Primary care</button><button type="button" data-v="uc">Urgent care</button><button type="button" data-v="er">Emergency room</button></div></div>
<div><span class="lbl" id="covl">Coverage</span><div class="seg" role="group" aria-labelledby="covl" id="cov"><button type="button" data-v="cash">Uninsured / cash</button><button type="button" data-v="ins">Insured</button></div></div>
</div>
<div class="ins" id="insf" hidden>
<div><label for="cp_pcp">Primary care copay ($)</label><input id="cp_pcp" type="number" min="0" step="1" inputmode="decimal" aria-describedby="e_cp_pcp"><span class="err" id="e_cp_pcp" aria-live="polite"></span></div>
<div><label for="cp_uc">Urgent care copay ($)</label><input id="cp_uc" type="number" min="0" step="1" inputmode="decimal" aria-describedby="e_cp_uc"><span class="err" id="e_cp_uc" aria-live="polite"></span></div>
<div><label for="cp_er">ER copay ($, 0 if none)</label><input id="cp_er" type="number" min="0" step="1" inputmode="decimal" aria-describedby="e_cp_er"><span class="err" id="e_cp_er" aria-live="polite"></span></div>
<div><label for="ded">Deductible left ($)</label><input id="ded" type="number" min="0" step="1" inputmode="decimal" aria-describedby="e_ded"><span class="err" id="e_ded" aria-live="polite"></span></div>
<div><label for="coi">Coinsurance (%)</label><input id="coi" type="number" min="0" max="100" step="1" inputmode="decimal" aria-describedby="e_coi"><span class="err" id="e_coi" aria-live="polite"></span></div>
<div><label for="oop">Out-of-pocket max left ($)</label><input id="oop" type="number" min="0" step="1" inputmode="decimal" aria-describedby="e_oop"><span class="err" id="e_oop" aria-live="polite"></span></div>
</div>
<div class="cw">
<div><div class="items card" id="items"></div><div class="cmp card" id="cmp"></div>
<button type="button" class="btn srcbtn" data-open="sources">How these estimates work and sources</button></div>
<div class="tot" id="tot"></div><p class="vh" id="totlive" aria-live="polite"></p>
</div>
</section>

<div class="scrim" id="scrim" hidden></div>
<aside class="drawer" id="sources" role="dialog" aria-modal="true" aria-labelledby="srch" hidden>
<header><h2 id="srch">How these <em>estimates</em> work</h2><button type="button" class="x" data-close>Close</button></header>
<div class="body">
<p>Ranges are typical US self-pay prices from the published sources below, not quotes, and your bill can land outside them. Insured estimates assume in-network care priced at about 90% of the cash price (insurer rates average slightly below hospital cash prices), your copay for the visit, your deductible and coinsurance for everything else, and a $12 generic or $36 preferred-brand copay per prescription.</p>
<p>Starting insurance values are averages for employer plans from KFF's 2026 survey. Urgent care copays typically run $20 to $75. $10,600 is the 2026 legal out-of-pocket maximum. Replace them with your plan's numbers.</p>
<p>If you're uninsured, ask for the self-pay price before you're seen, and ask nonprofit hospitals about financial assistance. For scheduled care you have a right to a Good Faith Estimate.</p>
<h3 style="margin-top:8px">Sources, checked December 2026</h3>
<ol id="srcl"></ol>
</div>
</aside>
"""

CARE = f"""
<section class="wrap ph tool-ph">
<div><h1>Find care <em>nearby</em></h1><p class="lead" id="fsub">Hospitals, urgent care and doctors near you, best fit first.</p>
<form class="fc" id="ff" novalidate style="margin-top:22px">
<div class="field icon"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg><input id="zip" type="text" placeholder="City or ZIP code" aria-label="City or ZIP code" autocomplete="postal-code" aria-describedby="ziperr"></div>
<button class="btn pri" type="submit">Search</button>
<button class="btn" type="button" id="geo">Use my location</button>
</form>
<p class="err" id="ziperr" role="alert"></p>
</div>
{img(P['doctor'], 'An older doctor in a white coat talks with a patient in his office', 1600, 1067, sizes='(max-width: 860px) 100vw, 40vw', eager=True, pos='70% 30%')}
</section>

<section class="wrap" aria-label="Places to get care">
<div class="seg" role="group" aria-label="Type of care" id="ft"><button type="button" data-v="all">All</button><button type="button" data-v="er">Emergency room</button><button type="button" data-v="uc">Urgent care</button><button type="button" data-v="pcp">Primary care</button><button type="button" data-v="sp" id="ftsp">Specialists</button></div>
<div id="cres"></div>
</section>
"""

PAGES = {
    "index.html": ("Pathwise: symptoms, costs and care near you", "Check what might be causing your symptoms, see what care costs, and find the nearest hospital, urgent care or doctor.", HOME),
    "check.html": ("Symptom check | Pathwise", "Tap where it hurts or search your symptoms to see likely causes in plain English, warning signs and where to go.", CHECK),
    "costs.html": ("What care costs | Pathwise", "Itemized US price ranges for primary care, urgent care and the ER, with or without insurance, from published sources.", COSTS),
    "care.html": ("Find care nearby | Pathwise", "Find hospitals, urgent care, primary care and specialists near you, best fit first, with a map and directions.", CARE),
}

if __name__ == "__main__":
    for name, (title, desc, main) in PAGES.items():
        (ROOT / name).write_text(layout(name, title, desc, main.strip()))
        print("wrote", name)
