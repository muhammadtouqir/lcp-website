// Checks both builds: robots rules, links, headings, alt text, leftovers. Run after `npm run build`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCoverage } from './coverage.mjs';

// Things that stay on the server and are not part of this build.
const KEPT_ON_SERVER = ['.well-known', 'cgi-bin', 'downloads', 'hawkesbury', 'hawkesbury-', 'melbourne', 'lcp-signature-app.html', 'novak.html', 'Default.html',
  'google7fad6df7d8a4a414.html', 'google9a4d4863ad371f0c.html', 'googled2cb023b8f9c0e39.html'];
const LEFTOVERS = /jquery|elementor|googletagmanager|google-analytics|gtag\(|\{\{|\{%/i;

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

// Returns the first tag that is not opened and closed in matching order.
function tagMismatch(html) {
  const open = [];
  for (const [tag, slash, name] of html.replace(/<!--.*?-->|(<(script|style)\b[^>]*>).*?(?=<\/\2>)/gs, '$1').matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    if (VOID_TAGS.has(name) || tag.endsWith('/>')) continue;
    if (!slash) open.push(name);
    else if (open.pop() !== name) return `${tag} closes the wrong tag, near "${html.slice(0, html.indexOf(tag)).slice(-60)}"`;
  }
  return open.length ? `<${open.pop()}> is never closed` : '';
}

// Pages that search engines must not list, on the live site too. The suburbs were already hidden on the old site.
const suburbs = JSON.parse(readFileSync('src/_data/suburbs.json', 'utf8'));
const hidden = new Set(['404.html', 'thank-you/index.html', ...suburbs.filter((s) => s.noindex).map((s) => `${s.slug}/index.html`)]);

const coverage = readCoverage();
const pending = new Set(coverage.filter((r) => r.status === 'pending').map((r) => r.old_url));
const problems = [];
const waiting = new Set();

const urls = coverage.map((r) => r.old_url);
for (const url of urls.filter((u, i) => urls.indexOf(u) !== i)) problems.push(`coverage.csv: ${url} is listed twice`);

for (const target of ['test', 'live']) {
  const dir = join('_site', target);
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(dir.length + 1));
  const report = (file, text) => problems.push(`${target}/${file}: ${text}`);

  const rules = readFileSync(join(dir, '.htaccess'), 'utf8');
  if (rules.includes('X-Robots-Tag "noindex, nofollow"') !== (target === 'test')) report('.htaccess', 'wrong X-Robots-Tag');
  for (const kept of KEPT_ON_SERVER) {
    if (existsSync(join(dir, kept))) report(kept, 'clashes with a file or folder that stays on the server');
    if (coverage.some((r) => r.old_url.replace(/^\/|\/$/g, '') === kept)) problems.push(`coverage.csv: /${kept} stays on the server, so it needs no rule`);
  }

  const pages = new Map(files.filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
  for (const [file, html] of pages) {
    const noindex = /<meta name="robots" content="noindex, nofollow">/.test(html);
    const alwaysHidden = hidden.has(file);
    if (noindex !== (target === 'test' || alwaysHidden)) report(file, 'wrong robots meta tag');
    if (LEFTOVERS.test(html)) report(file, `leftover: ${html.match(LEFTOVERS)[0]}`);
    if (!/<title>[^<]+<\/title>/.test(html) || !/<meta name="description" content="[^"]+">/.test(html)) report(file, 'missing title or description');

    const mismatch = tagMismatch(html);
    if (mismatch) report(file, mismatch);

    const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    if (levels.filter((l) => l === 1).length !== 1) report(file, 'needs exactly one h1');
    levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) report(file, `heading jumps from h${levels[i - 1]} to h${l}`); });
    for (const [tag] of html.matchAll(/<img [^>]*>/g)) if (!/ alt=/.test(tag) || !/ width=/.test(tag)) report(file, `image without alt or width: ${tag}`);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    for (const id of ids.filter((x, i) => ids.indexOf(x) !== i)) report(file, `id "${id}" is used twice`);

    for (const [, raw] of html.matchAll(/ (?:href|src|action)="([^"]+)"/g)) {
      const link = raw.replaceAll('&amp;', '&');
      if (link.startsWith('#') ? link !== '#top' && !ids.includes(link.slice(1)) : false) report(file, `no such place on the page: ${link}`);
      if (!link.startsWith('/')) continue;
      const [path, hash] = link.split('?')[0].split('#');
      const wanted = decodeURI(path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1));
      if (files.includes(wanted)) {
        if (hash && pages.has(wanted) && !pages.get(wanted).includes(` id="${hash}"`)) report(file, `no such place: ${link}`);
      } else if (pending.has(path)) waiting.add(path);
      else report(file, `broken link: ${link}`);
    }
  }
}

console.log(`Links to pages that later batches will add: ${waiting.size}`);
for (const path of [...waiting].sort()) console.log(`  ${path}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('Both builds pass.');
