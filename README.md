# StockSearch

A stock research site in English, with Hebrew and machine translation to other languages, built on company filings from SEC EDGAR.
General information only, not investment advice. Not affiliated with or endorsed by the SEC.

- `alphalens/` is the site: static files, no build step.
- `worker/index.mjs` gives every company its own address (`/stocks/AAPL`) with its figures written into the page, so search engines and link previews can read it. It also writes `/stocks`, `/sitemap.xml` and `/robots.txt`. It runs on Cloudflare only; other hosts keep `#AAPL`.
- `tools/pages.py` writes `alphalens/companies.json`, the list the worker reads. Run it after `tools/update.py`.
- `tools/update.py` reads new filings and rebuilds `alphalens/data.js` and `alphalens/feed.json` (filings of the last two weeks and expected report dates).
- `tools/detail.py` writes `alphalens/d/TICKER.json`: the full history of a company, its revenue breakdown and what it says about its business.
- `tools/investors.py` reads Form 13F portfolios into `alphalens/investors.json`. Shares of the investor's own firm, funds it manages and companies it controls (`OWN`) are left out, options are listed apart because a report values them by the shares behind them, and share classes of one company are one row. Names in the reports that no rule matches are in `tools/held.json`; `tools/news.py` reads US government news and release dates into `alphalens/news.json`.
- `tools/filers.py` reads every other investor that files Form 13F, from the file the SEC publishes four times a year, into `alphalens/iv/`: `all.json` for the search on the investors page, and 200 small files with the portfolios (the 100 largest holdings of each). Values written in the wrong unit are put right by the price other investors reported; a report whose numbers still do not agree is left out. It runs in its own workflow, `investors.yml`, twice a week, and ends at once when there is no new file.
- `tools/filings.py` reads the current reports (8-K) and the reports of large holders (13D, 13G) that `alphalens/d/` lists and writes `alphalens/f/TICKER.json`: the first sentences of each item in the company's own words, or the holder and its part. It works on the newest unread ones for up to `FILINGS_SECONDS` in each hourly run, so a new list fills up over some hours. `python3 tools/filings.py --show AAPL` prints what it takes from each.
- `tools/articles.py` finds articles about the companies in the open index of the [GDELT Project](https://www.gdeltproject.org/) and writes headline, site and link into `alphalens/articles.json`. It keeps two weeks, and only sites that can be read without a subscription (the list is at the top of the file).
- `tools/more.py` writes `alphalens/more.js`: held companies that report once a year, by foreign rules, or without comparable quarters. `tools/logos.py` saves the icon of every company to `alphalens/logos/`. The web address comes from the company's own report (`tools/sites.json`) or from `tools/held.json`, which wins; to replace a wrong logo, write a better address there and delete the file.
- `tools/flows.py` reads what every company spent on acquisitions and research, and its goodwill, from the SEC's public frames into `tools/flows.json`. `tools/finder.py` turns that and `alphalens/d/` into ten-year measures for the stock finder, `alphalens/finder.json`.
- `tools/spy.py` works out the price of the SPY fund at the end of each quarter from Form 13F reports, `alphalens/spy.json`.
- `tools/prices.py` and `tools/prices.c` read the last price of each company on the IEX exchange, once a trading day, into `alphalens/px.json` (its own run, `.github/workflows/prices.yml`, commit "Update share prices"). The run is tried twice an hour from 06:11 UTC, because GitHub skips most scheduled runs. It fills in the price on Valuation and Ratios. The [terms of IEX](https://www.iex.io/legal/hist-data-terms) ask for their credit wherever these prices are shown: `iexBy()` in `app.js`.
- `tools/industries.py` is run by hand once a year, in January, after Professor Damodaran of NYU updates his [industry averages](https://pages.stern.nyu.edu/~adamodar/): analysts' growth forecasts, cost of capital and P/E for 94 industries, into `alphalens/ind.json`. It needs `xlrd` and a folder for the downloaded files. The site names him as the source wherever these figures are used.
- `tools/exchanges.py` reads the US exchange of each company from Nasdaq's public symbol directory into `alphalens/ex.js`, so TradingView shows the right company.
- `.github/workflows/update.yml` runs them every hour and deploys the site to GitHub Pages. It uses the repository secret `SEC_USER_AGENT` ("name contact"), which the SEC asks automated clients to send. It goes to the SEC only.

## Pages

| File in `alphalens/js` | What it holds |
|---|---|
| `find.js` | finds a company while a visitor types, for every search box: tickers, names, other names in English and Hebrew (the list `AKA`), typing mistakes, and English typed with a Hebrew keyboard. Loaded before `app.js` |
| `app.js` | layout, search, screener, company sections, charts, theme |
| `company.js`, `about.js` | business model, history charts, cash flow, balance, ratios, updates, two valuation methods, our short company summaries. Analyst estimates (`P.estimates`) have a page too, hidden until `ESTIMATES[ticker]` holds data from a source that allows showing it |
| `since.js` | "Since your last visit" at the top of the home page, for someone with saved companies: new results, filings and what the investors bought or sold. Also counts visits (`ss-vis`, in the browser only) |
| `nudge.js` | the small reminders of a free account: after the first saved company, beside finder results, and on a later visit with saved companies. The limits are `PROMPTS` in `config.js` |
| `merge.js` | what a guest saved on the device and what the account holds become one at sign-in, and neither replaces the other. Checked by `node tools/merge_test.mjs` |
| `stage.js` | the dark stage at the head of eight pages (cash flow, metrics, balance, ratios, growth, insiders, latest reports, alerts): one answer and a drawing of the same figure |
| `moat.js` | our own view of 53 large companies: four risks, the competitive advantage out of 10 and a few lines about the chief executive (Business model section). Other companies show nothing there. Update it when a chief executive changes |
| `thesis.js` | the guide to writing an investment thesis, and the check of a written thesis against the figures of the site (fixed rules, not AI). The answer opens in the site helper |
| `help.js` | explanations of terms and sections |
| `portfolio.js` | the portfolio on My stocks: purchases, sales, dividends, average price, returns, and the same money in the S&P 500 (`spy.json`) |
| `finder.js` | the stock finder: eight questions and a match score, from `finder.json`. A drawing explains each answer, and the disc beside them shows which companies are still in. Its styles are in `css/finder.css` |
| `value.js` | the Valuation section (`S.fut`): one answer, the share price, two methods to choose from, two figures for each with a slider, and the rest under "More numbers" (`SETS`, `FIELD`; `LIMIT` holds the ranges). The P/E method has three cases (`CASES`), each with its own multiple, price and yearly return. The discount rate of the DCF comes from the industry and is stated under the page, not asked for. Moving to it opens the price window first (`askD` in `app.js`), with the last closing price filled in, and then the page opens with an answer: `AN` starts from the industry averages in `ind.json`, and `OWN`, from the company's own reports only, is used when that file is missing. Neither uses the share price. Its styles are in `css/value.css`, with class names that begin with `vx-` |
| `worth.js` | the drawing of Valuation: a glass box as tall as the share price with a stack inside it as tall as the value, one layer for each year. It can be turned by hand |
| `taste.js` | what the visitor seems to look for, from their answers, lists and recent companies. It orders the companies under the search on the home page, and search results that fit what was typed equally well. It stays in the browser |
| `maps.js` | the Maps page: a map of each index, sized by market value and colored by the change of the last trading day |
| `personal.js` | first-visit questions, portfolio, watchlists, alerts, theses, brief, news with its search, and the calendar |
| `screener.js` | the screener, the comparison of up to five companies (`#compare`), and the box that suggests companies while typing (`S.ext.pickH`, `pickOn`), used across the site |
| `learn.js` | the first page of Learn, ten interactive lessons, today's question, rules of thumb and the glossary |
| `portrait.js` | the top of a company page: the skyline of every year (revenue, with the profit inside it), the plain questions, and the money flow of the Business model section. The styles of the whole company page are in `css/company.css` |
| `home.js` | the home page: the globe of companies that can be turned (drag, touch or arrow keys) and its four buttons, each with its own way of moving the circles (`WAYS`), the $100 receipt (printed again each time the page is scrolled down to it) and the investor portfolios. Its styles are in `css/home.css`. The colours of the light mode are the paper, tan and brick of the book reader: variables in `css/site.css`, the rest in `css/light.css`. Styles of the newer pages are in `css/pages.css` |
| `shelf.js` | the bookshelf of the home page, the bookcase of the Books page (covers that face out, with their names on the edge of the shelf), and the way into a book: the cover opens and the page moves through layers of paper up to the reader. Styles in `css/shelf.css` |
| `reader.js` | the reader: an open book whose pages bend as they turn and can be pulled by hand, a drawing that is inked a fifth with each chapter, the quiz, and the result as a library card. Styles in `css/reader.css` |
| `pace.js` | home page: jars that fill with coins at the real pace of each company, from its last twelve months. Styles in `css/pace.css` |
| `filings.js` | Updates on a company page: a summary of every filing with "More" beside it. Results are written from the figures of the matching period by fixed rules, other filings from `f/TICKER.json`. Styles at the end of `css/company.css` |
| `show.js` | the balance of price against calculated value. It was taken off the home page and is kept here. The file also starts the home shelf (`shelf.js`). Styles in `css/show.css` |
| `content.js` | the site helper (fixed rules, not AI) |
| `who.js` | who each investor is and how they invest, shown when their name is clicked |
| `invest.js` | the investor portfolios with a search by investor or company, company logos, and short pages for held companies that the main data cannot hold (`more.js`) |
| `library.js`, `books.js`, `quiz.js` | the library: covers of our own design, the reader, the text of the short books and their quizzes (loaded when opened) |
| `video.js` | the videos: covers of our own design and a player page. YouTube is loaded only when a video is opened |
| `plans.js` | the plans page: two weeks of real filings, four real examples of what Premium sends as a pile of sheets on one screen (a press, a drag or an arrow key brings the next one to the top), the price, the list to join, and below them a table of free and Premium. Each time the page is entered, all the filings are in the air, and those that fall stay as the background (`scene()`). Styles in `css/plans.css` |
| `premium.js` | the ways to the plans page: the sheet in the top bar, the band on the home page, a button on company pages and one line where filings are the subject |
| `motion.js` | small movements: bars that grow once, sheets that land, a page that settles in, the change between light and dark, the line under a tab that slides, and rows that slide sideways (`class="rail"`, `S.rails`). Off for people who asked for less motion |
| `look.js` | loaded first: light (the default) or dark, the colour of the background, movement, and the engraved lines behind every page (WebGL, one canvas for the whole site), which rise a little under the mouse. The visitor's choices: `LOOK.mouse` for that, and `LOOK.menu` for the side menu on a wide screen |
| `menu.js` | the side menu: on phones and tablets (up to 900px), and on wider screens for people who chose it in the settings (class `mm` on `html`). There the top bar is gone: only the arrow and the search stay. Sections with parts (`S.parts`, and the list of a company page) open inside it, and their rows are hidden on phones. Wide screens keep the row of links in `app.js`; a new page goes into both lists. Its styles are in `css/menu.css` |
| `settings.js` | the gear in the top bar and its menu (`S.ext.gear`: Settings, Account, Take the tour), the page `#settings`, and the parts it shares with `#account`: the certificate, whose pattern is drawn from the account id, and the rows for email, password and download. Its styles are in `css/account.css` |
| `tour.js` | the guided tour, always in English. Between two stops it walks through the site: a pencil presses the real link (`knob()` finds it, `walk()` goes there), the page opens and moves, and then the lights go down. Back and a second press of Next open the page at once, still in the light; reduced motion changes it in the dark. Every effect of the site plays in the tour too: a page that opens with a film (Premium, a book) leaves a promise in `S.ext.film`, and the lights go down when it ends. `STOPS()` lists 38 stops in six chapters (Find, Understand, Value, Keep up, Learn, Premium): `c` chapter, `h` address, `q` what is lit (`+` means together, `\|` means the first one found), `m` what the pencil marks (`~` in front draws a line under it), `t` title, `p` text, `e:1` when the stop is also in the short tour, `at` the side of the words on a wide screen, `go` what the tour does there by itself. It is the first thing a new visitor is offered, on whatever page they came to, and it starts again from the menu or the footer. The browser keeps the number of the last tour it was offered (`ss-tour`). After a large change to the tour, raise `EDITION` by one, and everyone is offered it once more. When it ends or is turned down it sends `ss-toured`, and the sign-in window follows. On a phone a part that is taller than the screen can be swiped inside the frame. While it runs `S.ext.touring` is on: nothing counts towards the sign-in window, and nothing is saved for the visitor. When a page changes, check its stop with `SS.tour.at(n)` in the console. Its styles are in `css/tour.css` |
| `account.js`, `admin.js` | sign-in and saved work; visit statistics after consent, a nameless count of all visits, and the admin page (`dash.js`) |

Run it locally:

```bash
python3 -m http.server 4173 --directory alphalens
```

With the company addresses, as on Cloudflare (Node 20 or newer), then open <http://stocksearch.localhost:4180>:

```bash
node tools/serve.mjs
```

The fonts are included under the SIL Open Font License (`alphalens/fonts/LICENSES.txt`).

## Accounts and hosting

- `wrangler.jsonc` deploys `alphalens/` and `worker/index.mjs` to Cloudflare Workers (Workers Builds, on every push to `main`).
- The public address of the site is written in `alphalens/index.html` (canonical, `og:url`, `og:image`). The worker reads it from there. Change it there when the site gets its own domain.
- `PARTNERS` in `alphalens/config.js` holds affiliate links. An empty value shows nothing.
- `alphalens/js/account.js` adds sign-in and saved work, using Supabase. Public settings are in `alphalens/config.js`; empty values turn accounts off.
- `supabase/migrations/` holds the database tables and access rules.
- `alphalens/_headers` lists the only outside addresses the browser may load scripts, frames, pictures and data from (`Content-Security-Policy`). A new outside service has to be added there and in `worker/index.mjs`, or the browser blocks it. Code inside HTML attributes, such as `onclick="…"`, is blocked too.
- New database tables and functions start closed. A migration has to grant access to each one.
- Accounts stay off on the GitHub Pages address.
- The Premium list (`premium_waitlist`) counts accounts that asked to hear when Premium opens. The admin page shows the totals.
- The admin page (`#admin`, `js/dash.js`) opens only for the confirmed email addresses in the `admin_emails` table (`supabase/migrations/20261230200000_admin_dashboard.sql`). The first ones are added in the Supabase SQL editor: `insert into public.admin_emails (email) values ('...');`. After that, admins add and remove people on the page itself. Never write the addresses in this repository, which is public.
- The admin page has two sources. `visits` holds the pages of visitors who agreed to statistics, with a random number instead of a name. `opens` (`supabase/migrations/20261230220000_everyone_and_return.sql`) is a counter of everyone: a day, a source, a country, a type of device, bot or not, and how many. It never gets a visitor number, a page or an address, and the privacy page says so. Bots are recognised by what the browser says about itself, and "real people" are those who moved, touched, scrolled or typed.
- `actions` (`supabase/migrations/20261231200000_actions.sql`) holds the steps to an account from visitors who agreed: first useful action, saved company, offer shown or turned down, sign-up started or finished. It keeps the day only, and a finished sign-up has no visitor number. Until it is applied nothing is sent after one failed request, and the admin page names the file.
- Until both migrations are applied, the page says that its database part is not installed, and the counter stops after one failed request.

### Sign-in first

`SIGN_IN_FIRST` in `alphalens/config.js` decides who needs an account. `'places'` (now): the home page, the search and every stock page are open without an account. A press on a link to any other page opens the sign-in window where the visitor is, and says which page needs an account (`NAMES` in `account.js`); a page opened by its address does the same over that page. The X, Escape or a press beside the window goes back. A page that is added later is closed unless it is a stock page. If the sign-in service does not answer, everything is open. `'ask'`: nobody does. A visitor without an account is offered the tour at every entry to the site (`invite()` in `tour.js`; a reload or a link of the site in a new tab is not a new entry), and the sign-in window opens once the tour has ended, was left or was turned down. It closes with "Not now", Escape or a press beside it, and nothing is ever shut. The other values: `'site'` for every page except the home page and its search, after a short look; `'tour'` opens the sign-in window right after the guided tour ends, is left or is turned down, on every page except the account, settings and legal pages; `'company'` for company pages only, `false` for nobody. `FREE_LOOK` says how much a visitor sees first: 3 minutes or 5 pages, whichever ends first. Then the page blurs and the sign-in window opens over it. The count is kept in the visitor's browser only (`ss-look`). The home page, the account page and the legal pages are always open, and if the sign-in service does not answer, the site stays open. It is a screen, not a lock: the figures are public files, and `/stocks/TICKER` still carries them for search engines.

Email signs in with a link (`signInWithOtp`), or with a password for those who have one. Both, and sign-up, need an outside SMTP service in Supabase: the built-in one writes only to members of the Supabase team. Facebook appears by itself once it is switched on in Supabase.
