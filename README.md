# Pathwise

**Live site:** https://jishnumukh.github.io/pathwise/

Pathwise helps people work out what might be going on, what care could cost, and where to go.

- **Symptom check**: an anatomical front and back figure (male or female). Tap an area, or search any symptom, body part or condition. Likely causes are ranked by how well your symptoms fit, with plain-English explanations. Emergency warning signs trigger a clear alert and move the matching causes to the top. A comparison table shows when to choose primary care, urgent care or the ER.
- **Costs**: itemized self-pay ranges for primary care, urgent care and the ER, or your share with insurance from your copay, deductible and coinsurance. Every range links to its published source.
- **Find care**: hospitals, urgent care, primary care and specialists near a city, ZIP code or your location, best fit first, with a map and directions.

Your symptoms carry across the pages for the rest of the visit. Insurance numbers and the last place you searched are kept in your browser.

## Project layout

| File | What it holds |
| --- | --- |
| `build.py` | Shared menu, footer and page content; writes the four HTML pages |
| `index.html`, `check.html`, `costs.html`, `care.html` | The pages (generated, but committed so Pages can serve them) |
| `assets/styles.css` | Design system and layout, light and dark |
| `assets/app.js` | Body figure, symptom logic, costs, care finder |
| `assets/data.js` | Symptoms, conditions, cost items and price sources |
| `assets/body.js` | Anatomical figure artwork (see notices) |
| `tests/` | Automated tests and the live-site check |

After changing `build.py`, run `python3 build.py`. The site is static and is deployed with GitHub Pages.

## Checks

Every push runs, through GitHub Actions:

- HTML validation (html-validate, standard and accessibility rules), CSS linting (stylelint) and JavaScript linting (ESLint)
- Feature tests in a real browser with Playwright, with right and wrong input for every feature, offline data fixtures for the map services, and layout checks at phone, tablet and desktop widths
- Formatting checks and an axe-core accessibility scan of every page

After each deploy, a second workflow opens the live site, checks every page, and saves desktop, tablet and phone screenshots as a downloadable artifact.

Run the tests locally with `pip install pytest playwright && python -m playwright install chromium && python -m pytest tests`.

## Data

- Nearby listings come from OpenStreetMap through Nominatim and the Overpass API. Listings can be incomplete.
- Price ranges come from the sources listed on the Costs page under "How these estimates work and sources".

## Credits

Photos by Vitaly Gariev on Unsplash. Body illustration from [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT). See `THIRD_PARTY_NOTICES.md` for every credit and license.

## Disclaimer

Pathwise gives general health information. It isn't medical advice, a diagnosis or a price quote. In an emergency, call 911.
