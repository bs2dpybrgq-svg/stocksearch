// Gives every company its own address, /stocks/AAPL, that search engines and link previews can read.
// The answer is the normal site with the company's figures already written into it; the site's own code then takes over.
// Also writes /stocks (all companies), /sitemap.xml, /robots.txt and /version. Every other address is a static file and does not reach this code.
const SECTORS = { tech: 'Technology and software', semi: 'Semiconductors', comm: 'Media and telecom', health: 'Healthcare', finance: 'Finance', consumer: 'Consumer and retail', industry: 'Industrials', energy: 'Energy and utilities', materials: 'Materials', real: 'Real estate' };
const TEXT = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY',
  /* the same three lines as in alphalens/_headers, which does not reach the pages made here */
  'strict-transport-security': 'max-age=31536000', 'permissions-policy': 'camera=(), microphone=(), geolocation=(), usb=()',
  'content-security-policy': "default-src 'self'; script-src 'self' https://s3.tradingview.com https://www.youtube.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://thumb.wikimedia.org; font-src 'self'; connect-src 'self' https://wsbpbmfxcisquweithyn.supabase.co https://api.twelvedata.com; frame-src https://www.tradingview-widget.com https://s.tradingview.com https://www.youtube-nocookie.com https://www.youtube.com https://open.spotify.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const usd = m => m == null ? '–' : (m < 0 ? '-' : '') + '$' + (a => a >= 1e6 ? (a / 1e6).toFixed(2) + 'T' : a >= 1e3 ? (a / 1e3).toFixed(1) + 'B' : a.toFixed(a && a < 10 ? 1 : 0) + 'M')(Math.abs(m));
const words = m => usd(m).replace(/T$/, ' trillion').replace(/B$/, ' billion').replace(/M$/, ' million');
const month = e => new Date(e + '-15T00:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const day = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const path = t => '/stocks/' + encodeURIComponent(t);
const link = (t, c) => `<a href="${path(t)}">${esc(c[0])} (${esc(t)})</a>`;

let companies, shell;
const read = async (env, url, name) => { const r = await env.ASSETS.fetch(new URL(name, url)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r; };
const list = async (env, url) => companies ??= await (await read(env, url, '/companies.json')).json();
const page = async (env, url) => shell ??= await (await read(env, url, '/')).text();
/* the site's public address is written once, in index.html */
const siteOf = html => html.match(/rel="canonical" href="(https:\/\/[^/"]+)/)[1];

const fill = (html, { title, about, address, body, code = true }) => {
  let h = html.replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(about))
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + esc(address))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(title))
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + esc(about))
    .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + esc(address))
    .replace(/((?:src|href)=")(?=(?:css|js|vendor|fonts)\/|[a-z]+\.js")/g, '$1/')
    .replace('<div id="app"></div>', () => `<div id="app">${body}</div>`);
  return code ? h : h.replace(/<script src=.*?<\/script>\n?/g, '');
};
const top = '<header class="top"><div class="wrap"><a class="logo" href="/">StockSearch</a><nav aria-label="Main"><a href="/stocks">All companies</a></nav></div></header>';
const foot = '<footer><div class="wrap"><p>General information only, not investment advice. Figures from SEC filings.</p></div></footer>';
const wrap = inner => `${top}<main id="main"><div class="wrap page pre">${inner}</div></main>${foot}`;

const company = (html, all, t, d) => {
  const [name, sector, filed] = all[t], a = d.t.a, n = a.e.length, at = (k, i) => a[k]?.[i] ?? null, site = siteOf(html);
  const free = i => at('cfo', i) == null || at('cx', i) == null ? null : at('cfo', i) - at('cx', i), last = n - 1;
  const rev = at('rev', last), before = at('rev', last - 1), ni = at('ni', last), change = rev != null && before > 0 ? (rev / before - 1) * 100 : null;
  const year = `the fiscal year that ended in ${month(a.e[last])}`;
  const facts = [
    rev != null && `${name} reported revenue of ${words(rev)} in ${year}${change != null && Math.abs(change) < 1000 ? `, ${Math.abs(change) < 0.05 ? 'the same as' : `${Math.abs(change).toFixed(1)}% ${change > 0 ? 'more' : 'less'} than`} the year before` : ''}.`,
    ni != null && (ni < 0 ? `It lost ${words(-ni)}.` : `Net income was ${words(ni)}.`),
    free(last) != null && `Free cash flow, the cash left after investment in equipment and buildings, was ${words(free(last))}.`
  ].filter(Boolean).join(' ');
  const rows = a.e.map((e, i) => i).slice(-10).reverse().map(i => `<tr><th scope="row">${month(a.e[i])}</th><td>${usd(at('rev', i))}</td><td>${usd(at('ni', i))}</td><td>${usd(free(i))}</td></tr>`).join('');
  const b = d.b || {}, doc = (acc, f) => `https://www.sec.gov/Archives/edgar/data/${encodeURIComponent(b.cik)}/${encodeURIComponent(acc)}/${encodeURIComponent(f)}`;
  const seg = (b.seg?.p || []).slice(0, 8), files = (d.f || []).filter(f => /^10-[KQ]/.test(f[0])).slice(0, 5);
  /* the companies next to this one by size, in the same sector */
  const same = Object.keys(all).filter(x => all[x][1] === sector), at0 = same.indexOf(t), from = Math.max(0, Math.min(at0 - 6, same.length - 13));
  const near = same.slice(from, from + 13).filter(x => x !== t);
  return fill(html, {
    title: `${name} (${t}) revenue, profit and cash flow · StockSearch`,
    about: `${rev != null ? `${name} (${t}) revenue was ${words(rev)} in ${year}. ` : ''}See up to 20 years of revenue, profit and cash flow from its SEC filings, and estimate its value. Free.`,
    address: site + path(t),
    body: wrap(`<h1>${esc(name)} (${esc(t)})</h1><p class="src">${SECTORS[sector] || ''} · Latest report filed ${day(filed)}</p>${facts ? `<p>${esc(facts)}</p>` : ''}
<section><h2>Revenue, profit and cash flow by year</h2><div class="scroll"><table><thead><tr><th scope="col">Fiscal year ended</th><th scope="col">Revenue</th><th scope="col">Net income</th><th scope="col">Free cash flow</th></tr></thead><tbody>${rows}</tbody></table></div></section>
${b.w ? `<section><h2>What ${esc(name)} does</h2><p>From its annual report: “${esc(b.w)}”</p></section>` : ''}
${seg.length ? `<section><h2>Where the revenue comes from</h2><ul>${seg.map(x => `<li>${esc(x[0])}: ${usd(x[1])}</li>`).join('')}</ul></section>` : ''}
${files.length && b.cik ? `<section><h2>Latest reports</h2><ul>${files.map(f => `<li><a href="${doc(f[2], f[3])}" rel="noopener">${esc(f[0])}, filed ${day(f[1])}</a></li>`).join('')}</ul></section>` : ''}
<section><h2>Other companies in ${esc((SECTORS[sector] || 'this sector').toLowerCase())}</h2><ul>${near.map(x => `<li>${link(x, all[x])}</li>`).join('')}</ul></section>`)
  });
};
const everyone = (html, all) => {
  const by = {}; for (const t in all) (by[all[t][1]] ??= []).push(t);
  return fill(html, {
    title: 'All companies · StockSearch', address: siteOf(html) + '/stocks', code: false,
    about: `Revenue, profit and cash flow of ${Object.keys(all).length.toLocaleString('en-US')} US-listed companies, from their SEC filings. Free.`,
    body: wrap(`<h1>All companies</h1><p>${Object.keys(all).length.toLocaleString('en-US')} companies by sector, largest revenue first.</p>${Object.keys(SECTORS).filter(s => by[s]).map(s => `<section><h2>${SECTORS[s]}</h2><ul class="all">${by[s].map(t => `<li>${link(t, all[t])}</li>`).join('')}</ul></section>`).join('')}`)
  });
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url), p = url.pathname, plain = { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' };
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { ...plain, allow: 'GET, HEAD' } });
    const send = (body, headers = TEXT, status = 200) => new Response(request.method === 'HEAD' ? null : body, { status, headers });
    const go = to => new Response(null, { status: 301, headers: { location: to + url.search } });
    try {
      /* a page that was left open asks for this, and loads again when the number has changed (the end of js/app.js) */
      if (p === '/version') return env.VERSION?.id ? send(env.VERSION.id, { ...plain, 'cache-control': 'no-store' }) : send('', plain, 404);
      if (p === '/robots.txt') return send(`User-agent: *\nAllow: /\n\nSitemap: ${siteOf(await page(env, url))}/sitemap.xml\n`, plain);
      if (p === '/sitemap.xml') {
        const site = siteOf(await page(env, url)), all = await list(env, url);
        return send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${site}/</loc></url>\n<url><loc>${site}/stocks</loc></url>\n${Object.keys(all).map(t => `<url><loc>${site}${esc(path(t))}</loc><lastmod>${all[t][2]}</lastmod></url>`).join('\n')}\n</urlset>\n`, { ...plain, 'content-type': 'application/xml; charset=utf-8' });
      }
      if (p === '/stocks') return send(everyone(await page(env, url), await list(env, url)));
      if (p === '/stocks/') return go('/stocks');
      const m = p.match(/^\/stocks\/([^/]+)(\/?)$/);
      if (m) {
        let t; try { t = decodeURIComponent(m[1]).toUpperCase().replace('.', '-'); } catch { t = ''; }
        const all = await list(env, url), html = await page(env, url);
        /* a company with only a short page (more.js) keeps the address /#TSM */
        if (!Object.hasOwn(all, t) && /^[A-Z0-9-]{1,8}$/.test(t) && (await (await read(env, url, '/more.js')).text()).includes(`\n"${t}":`)) return new Response(null, { status: 302, headers: { location: '/#' + t } });
        if (!Object.hasOwn(all, t)) return send(fill(html, { title: 'Company not found · StockSearch', about: 'This company is not on StockSearch.', address: siteOf(html) + '/stocks', code: false, body: wrap('<h1>Company not found</h1><p>We do not have a company with this ticker. <a href="/stocks">See all companies</a> or <a href="/">search</a>.</p>') }), TEXT, 404);
        if (p !== path(t)) return go(path(t));
        /* names Windows cannot store get a trailing _, as in tools/detail.py */
        const file = t.replace(/^(CON|PRN|AUX|NUL|COM\d|LPT\d)$/, '$1_');
        return send(company(html, all, t, await (await read(env, url, `/d/${encodeURIComponent(file)}.json`)).json()));
      }
    } catch (e) {
      console.error(e);
      /* the page still works without the prepared text: the site's own code draws it */
      if (p.startsWith('/stocks/') && shell) return send(fill(shell, { title: 'StockSearch', about: 'Figures from SEC filings.', address: siteOf(shell) + '/', body: '' }));
      return send('This page is unavailable right now. Try again in a minute.', plain, 503);
    }
    return env.ASSETS.fetch(request);
  }
};
