# StockSearch

A stock research site in English, with Hebrew and machine translation to other languages, built on company filings from SEC EDGAR.
General information only, not investment advice. Not affiliated with or endorsed by the SEC.

- `alphalens/` is the site: static files, no build step.
- `tools/update.py` reads new filings and rebuilds `alphalens/data.js` and `alphalens/feed.json` (filings of the last two weeks and expected report dates).
- `tools/detail.py` writes `alphalens/d/TICKER.json`: the full history of a company, its revenue breakdown and what it says about its business.
- `tools/investors.py` reads Form 13F portfolios into `alphalens/investors.json`; `tools/news.py` reads US government news and release dates into `alphalens/news.json`.
- `tools/exchanges.py` reads the US exchange of each company from Nasdaq's public symbol directory into `alphalens/ex.js`, so TradingView shows the right company.
- `.github/workflows/update.yml` runs them every hour and deploys the site to GitHub Pages. It uses the repository secret `SEC_USER_AGENT` ("name contact"), which the SEC asks automated clients to send. It goes to the SEC only.

## Pages

| File in `alphalens/js` | What it holds |
|---|---|
| `app.js` | layout, search, screener, company sections, charts, theme |
| `company.js`, `about.js` | business model, history charts, cash flow, updates, two valuation methods, our short company summaries |
| `help.js` | explanations of terms and sections |
| `personal.js` | first-visit questions, portfolio, watchlists, alerts, brief, news and calendar |
| `content.js` | investor portfolios, lessons, the site helper (fixed rules, not AI) |
| `account.js`, `admin.js` | sign-in and saved work; visit statistics after consent and the admin page |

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
- The admin page (`#admin`) is open to users listed in the `admins` table. Add one in the Supabase SQL editor: `insert into public.admins (user_id) select id from auth.users where email = '...';`
