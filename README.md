# Little Computer People website

The static site for https://littlecomputerpeople.com.au. Rules for changing it are in [CLAUDE.md](CLAUDE.md).

## Run it

Needs Node 22 or newer.

```sh
npm ci
npm start        # preview at http://localhost:8080
npm run build    # writes _site/test and _site/live
npm run check    # checks both builds
```

The preview does not run PHP, so the forms only work on a server.

## Get a build

Every pull request, and every change to `main`, runs the Build workflow. Open the run on the Actions tab and download:

- `lcp-test`: hidden from search engines, for https://test.littlecomputerpeople.com.au
- `lcp-live`: for https://littlecomputerpeople.com.au

Each contains only the site's files, including the hidden `.htaccess`. If your computer hides files that start with a dot, upload the zip itself and extract it in SiteGround's File Manager.

## Test

1. Empty the test site's folder and extract `lcp-test` into it.
2. Send both forms. They email the real inbox, with `[TEST]` at the start of the subject.

## Go live

Do this after the last batch, when `coverage.csv` has no `pending` rows.

1. Take a SiteGround backup.
2. Move the WordPress files out of `public_html` into a folder outside it, such as `wordpress-old`. Leave these where they are: `.well-known`, `cgi-bin`, `downloads`, `hawkesbury`, `hawkesbury-`, `melbourne`, the three `google*.html` files, `lcp-signature-app.html`, `novak.html` and `Default.html`.
3. Extract `lcp-live` into `public_html`. It includes the new `.htaccess` and `sw.js`, which replace the old ones.
4. Purge the cache in SiteGround's Site Tools, under Speed, Caching.
5. Open the home page, an old redirected address and the signature app, then send each form once.

To go back, move the new files out and the WordPress files in, then purge the cache again.

## What is where

| Path | What it holds |
| --- | --- |
| `src/_data/site.json` | Prices, phone, branch addresses, hours, enquiries inbox |
| `src/_data/menus.json` | Header and footer menus |
| `src/news-reviews/` | Articles, one Markdown file each |
| `src/server/` | `.htaccess`, form handler, service worker, sitemap, robots.txt, llms.txt |
| `coverage.csv` | Every old address, and its page or redirect |
