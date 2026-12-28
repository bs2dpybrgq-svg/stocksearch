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

## Accounts and hosting

- `wrangler.jsonc` deploys `alphalens/` to Cloudflare Workers as static files (Workers Builds, on every push to `main`).
- `alphalens/js/account.js` adds sign-in and saved work, using Supabase. Public settings are in `alphalens/config.js`; empty values turn accounts off.
- `supabase/migrations/` holds the database tables and access rules.
- Accounts stay off on the GitHub Pages address.
