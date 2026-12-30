// Runs the site on this computer the way Cloudflare does, including the company addresses: node tools/serve.mjs, then open http://stocksearch.localhost:4180
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../worker/index.mjs';
const root = fileURLToPath(new URL('../alphalens/', import.meta.url)), port = +process.argv[2] || 4180;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.txt': 'text/plain' };
const file = async path => { try { const f = normalize(join(root, decodeURIComponent(path === '/' ? '/index.html' : path))); return !f.startsWith(root) ? null : new Response(await readFile(f), { headers: { 'content-type': types[extname(f)] || 'application/octet-stream' } }); } catch { return null; } };
const always = Object.fromEntries((await readFile(join(root, '_headers'), 'utf8')).split(/\n(?=\/)/)[0].split('\n').slice(1).filter(Boolean).map(l => l.trim().split(/: (.*)/).slice(0, 2)));   // the headers of every address
const env = { ASSETS: { fetch: async r => await file(new URL(r.url ?? r).pathname) ?? new Response('Not found', { status: 404 }) } };
createServer(async (q, s) => {
  const url = `http://${q.headers.host}${q.url}`, r = await file(new URL(url).pathname) ?? await worker.fetch(new Request(url, { method: q.method }), env);
  s.writeHead(r.status, { ...always, ...Object.fromEntries(r.headers) }); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, '127.0.0.1', () => console.log(`http://stocksearch.localhost:${port}`));
