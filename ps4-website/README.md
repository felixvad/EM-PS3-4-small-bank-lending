# PS4 website: Small Bank Lending Replication Lab

Interactive website for Problem Set 4 (Empirical Methods, UZH HS 2026), based on our PS3 replication of Begley & Srinivasan (2022).

It is a static site (HTML, CSS and JavaScript with D3). There is no build step and no server. All libraries and fonts are stored in `vendor/`, so the site does not depend on any external CDN.

## Files

| File | Content |
|---|---|
| `index.html` | page structure and all text |
| `styles.css` | design (UZH blue `#0028A5` as the accent colour) |
| `data.js` | coefficients from `output/tables/*.csv`, plus the exam questions and solutions |
| `counties.js` | county-level growth rates for the 2,983-county estimation sample (from `data/processed/county_2008_2015.csv`), used for the binned-scatter chart |
| `app.js` | charts, controls, the quiz and the solution unlock |
| `vendor/` | D3 7.9, KaTeX 0.16 and the Inter font |

## Run locally

```bash
cd ps4-website
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repo `EM-PS3-4-small-bank-lending`.
2. Set **Root Directory** to `ps4-website` and **Framework Preset** to `Other`. Leave the build command empty.
3. Click **Deploy**. Every push to `main` redeploys the site automatically.

## Notes

- Quiz answers are saved only in the visitor's browser (localStorage). Nothing is sent anywhere.
- The solution lock is a teaching feature, not security: the solutions can be read in `data.js`.
