# Pathwise

A one-page web app that helps people work out what might be going on, what care could cost, and where to go.

- **Body map and symptom search**: tap a region on the front or back of the body, or search any symptom, body part or condition.
- **Likely causes**: conditions ranked by how well your symptoms fit, with severity and duration, plain-English explanations, and emergency warning-sign alerts.
- **Cost estimate**: itemized self-pay ranges for primary care, urgent care and the ER, plus an insured estimate based on your copay, deductible and coinsurance.
- **Find care nearby**: hospitals, urgent care clinics, doctors and specialists near a city, ZIP code or your location, with distance, map and directions.

## Data

- Nearby listings and the map come from OpenStreetMap (Nominatim for place search, Overpass API for facilities, OSM map tiles). Listings can be incomplete.
- Every price range in the cost estimator is from a published source. The full list is in the app under "Sources for these prices" (checked December 2026).

## Run it

It's a single static file. Open `index.html` in a browser, or serve the folder with any static host (it's deployed with GitHub Pages).

## Disclaimer

Pathwise gives general health information. It isn't medical advice, a diagnosis or a price quote. In an emergency, call 911.
