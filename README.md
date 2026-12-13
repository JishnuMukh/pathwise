# Pathwise

**Live site:** https://jishnumukh.github.io/pathwise/

A web app that helps people work out what might be going on, what care could cost, and where to go.

- **Interactive body**: an anatomical front and back figure (male or female). Tap an area, or search any symptom, body part or condition.
- **Likely causes**: conditions ranked by how well your symptoms fit, adjusted for severity and duration, with plain-English explanations. Emergency warning signs trigger a clear alert and move the matching causes to the top.
- **Cost estimate**: itemized self-pay ranges for primary care, urgent care and the ER, plus an insured estimate from your copay, deductible and coinsurance. Every range links to its published source.
- **Find care nearby**: hospitals, urgent care, primary care and specialists near a city, ZIP code or your location, grouped by best fit for your issue, with a map and directions.

## Project layout

| File | What it holds |
| --- | --- |
| `index.html` | Page structure |
| `assets/styles.css` | Design system and layout, light and dark |
| `assets/app.js` | Body figure, symptom logic, costs, care finder |
| `assets/data.js` | Symptoms, conditions, cost items and price sources |
| `assets/body.js` | Anatomical figure artwork (see notices) |

It's a static site with no build step. Serve the folder with any static host; it's deployed with GitHub Pages.

## Data

- Nearby listings come from OpenStreetMap through Nominatim and the Overpass API. Listings can be incomplete.
- Map tiles are from CARTO. The map uses Leaflet.
- Price ranges come from the sources listed in the app under "Sources for these prices".

## Credits

Body illustration from [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT). See `THIRD_PARTY_NOTICES.md`.

## Disclaimer

Pathwise gives general health information. It isn't medical advice, a diagnosis or a price quote. In an emergency, call 911.
