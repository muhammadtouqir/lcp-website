// Asks a server running the live build for every finished address in coverage.csv.
// Usage: node scripts/check-urls.mjs http://localhost:8080
// A page must answer 200. A redirect must be one 301 that lands on a 200.
import { request } from 'node:http';
import { readFileSync } from 'node:fs';
import { readCoverage } from './coverage.mjs';

const server = new URL(process.argv[2] ?? 'http://localhost:8080');
const { origin } = JSON.parse(readFileSync(new URL('../src/_data/site.json', import.meta.url), 'utf8'));
const { host } = new URL(origin);

/** Requests a path the way SiteGround's Nginx passes it to Apache. */
function get(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ hostname: server.hostname, port: server.port, path, headers: { Host: host, 'X-Forwarded-Proto': 'https', ...headers } }, (res) => {
      res.resume();
      res.on('end', () => resolve({ status: res.statusCode, location: res.headers.location, headers: res.headers }));
    });
    req.on('error', reject);
    req.end();
  });
}
const pathOf = (location) => location.slice(origin.length).split('#')[0];

const problems = [];
let pages = 0;
let redirects = 0;
async function expectRedirect(label, from, to, headers) {
  const first = await get(from, headers);
  if (first.status !== 301 || first.location !== to) return problems.push(`${label}: expected 301 to ${to}, got ${first.status} ${first.location ?? ''}`);
  const second = await get(pathOf(to));
  if (second.status !== 200) problems.push(`${label}: ${to} answers ${second.status}`);
  redirects += 1;
}

const rows = readCoverage();
for (const row of rows.filter((r) => r.status === 'done')) {
  if (row.action === 'page') {
    const res = await get(row.old_url);
    if (res.status !== 200) problems.push(`${row.old_url}: expected 200, got ${res.status} ${res.location ?? ''}`);
    pages += 1;
    if (row.old_url !== '/') await expectRedirect(`${row.old_url} without its last slash`, row.old_url.slice(0, -1), origin + row.old_url);
  } else await expectRedirect(row.old_url, row.old_url, origin + row.new_url);
}

await expectRedirect('http', '/contact/', `${origin}/contact/`, { 'X-Forwarded-Proto': 'http' });
await expectRedirect('www', '/contact/', `${origin}/contact/`, { Host: `www.${host}` });
await expectRedirect('http, www and an old address', '/penrith/', `${origin}/computer-repair-in-penrith/`, { Host: `www.${host}`, 'X-Forwarded-Proto': 'http' });
for (const [image, type] of [['logo.png', 'image/png'], ['logo2.gif', 'image/gif']]) {
  const res = await get(`/wp-content/uploads/2019/07/${image}`);
  if (res.status !== 200 || res.headers['content-type'] !== type) problems.push(`${image}: expected 200 and ${type}, got ${res.status} ${res.headers['content-type'] ?? ''}`);
}
const missing = await get('/no-such-page/');
if (missing.status !== 404) problems.push(`/no-such-page/: expected 404, got ${missing.status}`);
if ((await get('/')).headers['x-robots-tag']) problems.push('the live build must not send X-Robots-Tag');
if ((await get('/sw.js')).headers['cache-control'] !== 'no-cache') problems.push('/sw.js must not be cached');

console.log(`${pages} pages and ${redirects} redirects checked; ${rows.filter((r) => r.status === 'pending').length} addresses wait for later batches.`);
if (problems.length) {
  console.error(problems.map((p) => `  ${p}`).join('\n'));
  process.exit(1);
}
