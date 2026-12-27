# StockSearch

A stock research site in English, with Hebrew and machine translation to other languages, built on company filings from SEC EDGAR.
General information only, not investment advice. Not affiliated with or endorsed by the SEC.

- `alphalens/` is the site: static files, no build step.
- `tools/update.py` reads new filings and rebuilds `alphalens/data.js`.
- `.github/workflows/update.yml` runs it every hour and deploys the site to GitHub Pages.

Run it locally:

```bash
python3 -m http.server 4173 --directory alphalens
```

The fonts are included under the SIL Open Font License (`alphalens/fonts/LICENSES.txt`).
