# Change log

## 3.1.0 (2026-12-14)

Changes from two independent reviews of the live site.

- Safer routing: "call 911" and "go to the ER today" signs always lead to the ER; same-day signs lead to at least urgent care; "severe" no longer sends minor issues to the ER.
- New or unexplained chest pain now says to go to an ER; with breathlessness, a racing heart, dizziness or nausea it says to call 911, and heart attack ranks first.
- Combined warning signs move their matching causes to the top; one common symptom alone no longer suggests an emergency condition.
- Picking a condition no longer adds its symptoms to your list.
- Searching for suicide, overdose, poisoning or a seizure shows 988, Poison Control or 911 right away; words like "uti", "cant breathe" and "broken arm" now find the right symptom.
- An active 911 or ER warning stays visible on the Costs and Find care pages.
- Find care keeps your results when you leave and come back; hospitals without an ER are labeled and kept out of the ER best fit.
- Search is announced as a list to screen readers; keyboard focus stays in place after each change.
- Insurance: prescription copays never exceed the cash price; each source number opens its own source.
- Layout: insurance fields hide for cash, totals show first on phones, toggles wrap cleanly, the home button fits on laptop screens.

## 3.0.0 (2026-12-13)

- Split into four connected pages: Home, Symptom check, Costs and Find care, with one menu and footer.
- New look: condensed Instrument Sans headings with Instrument Serif italic accents, a new logo, and real photography.
- Home page with a headline that types once, a large featured card and two smaller ones, and a where-to-go section.
- Symptom check: sticky "See likely causes" bar, and a table comparing primary care, urgent care and the ER.
- Costs: choose any health issue directly; sources and method open in a side panel.
- Your symptoms carry across pages and survive a refresh; insurance numbers and your last search are remembered.
- Clear messages for an empty or invalid ZIP code and for invalid insurance numbers.
- Fixed: map tiles that showed "API key required" (now OpenStreetMap tiles); Chest and Abdomen not clickable on the body; separator dots left stranded when addresses wrapped; confirmed ERs now rank above hospitals without a confirmed ER and above children's or maternity hospitals.
- Removed the numbers box from the top of the page and repeated notes.
- Added automated tests, HTML/CSS/JavaScript linting, an accessibility scan, and a live-site check with screenshots after each deploy.

## 2.0.0 (2026-12-13)

- Anatomical male and female body figures, front and back.
- Redesign and split into separate style, script and data files.
- Fixed the back view of the body.

## 1.1.0 (2026-12-13)

- Faster, more reliable nearby listings from two OpenStreetMap services.
- Hospitals without a confirmed ER are labeled as such.

## 1.0.0 (2026-12-13)

- First release: symptom guide, cost estimator and care finder.
