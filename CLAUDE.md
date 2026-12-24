# Little Computer People website

Static site for https://littlecomputerpeople.com.au, built with Eleventy from this repository and hosted on SiteGround (Nginx in front of Apache, `.htaccess` and PHP 8.2). It replaces a WordPress site. See `README.md` for building, testing and going live.

## How to work

- Always work through pull requests; never merge. The owner merges.
- The migration goes in batches, one pull request each. Wait for the owner's approval before starting the next batch:
  1. pilot: `/`, `/services-rates/`, `/computer-repair-in-penrith/`, the newest article, `/contact/`
  2. other core and location pages
  3. service pages
  4. brand repair pages
  5. `/business/` pages, service posts, `/repair/` articles, Hills District items
  6. all News & Reviews articles
  7. redirects and the final coverage report
- Before opening a pull request, run `npm run build` and `npm run check`.
- No passwords, keys or customer data in the repository. WordPress files and exports can hold all three, so never commit them.

## Addresses

- Every old address keeps its exact address or gets one 301. `coverage.csv` lists them all; update it in every batch by setting `status` to `done` and filling in `new_url`. The redirects in `.htaccess` are generated from it, so never write them by hand.
- Documents that pages link to (PDF, Word and so on) stay at the same address.
- Published items only. Skip WordPress drafts.
- These stay on the server and are not part of this site. Never create a page or redirect that clashes with them: `.well-known`, `cgi-bin`, `downloads/`, `hawkesbury/`, `hawkesbury-/`, `melbourne/`, the three `google*.html` files, `lcp-signature-app.html`, `novak.html`, `Default.html`.
- `/sw.js` must stay. It removes the old site's saved copy from returning visitors' browsers and keeps the signature app working offline.
- Canonical addresses are always on https://littlecomputerpeople.com.au, in the test build too.
- Leave the Job Entry portal and remote support links as they are.

## Pages

- Semantic HTML and hand-written CSS (`src/assets/style.css`). JavaScript only for the mobile menu. No page builder code, jQuery or frameworks, and no analytics.
- Prices, phone, branch addresses and hours live only in `src/_data/site.json`. Use `{{ site.prices.inStoreHour }}` and so on in pages.
- Keep the old page's Yoast title and description (`metaTitle` and `description` in the front matter).
- Services & Rates sections are `<details>`, and the anchors `#acc1` to `#acc6` must keep working.
- WCAG 2.2 AA, and Lighthouse 95 or more in every category.
- Images: only those in use, in `src/images/`, with a clear file name and alt text. The build resizes them and converts them to WebP. The header animation, `src/images/logo2.gif`, is the exception: keep it an animated GIF at `/wp-content/uploads/2019/07/logo2.gif`.
- Brand repair pages are in `src/brands/`. They share one layout and problem list, `src/_includes/brand.njk`.
- Suburb pages all come from `src/suburbs.njk` and `src/_data/suburbs.json`. `noindex` there keeps a page out of Google, the sitemap and llms.txt; the owner chose to keep the 54 pages hidden that were hidden on the old site. Seven suburbs have their own text in `src/_includes/suburbs/` (`ownPage`).
- Both forms post to `src/server/contact-form.njk`, which becomes `/contact-form.php`. The two forms and the handler must agree on field names and on the 11 Issue options.

## Adding a News & Reviews article

Add `src/news-reviews/<address>.md`. The file name becomes the address. Copy the front matter from an existing article: `metaTitle`, `description`, `title`, `date`, `excerpt`, `image` (a file in `src/images/`) and `imageAlt`. The article then appears in the latest article panel, the RSS feed and the sitemap. `author` is optional, and so is `cardTitle`, for a listing title that differs from the heading on the page. The picture in `image` is shown at the top of the article, so do not repeat it in the text. Start headings inside the article at `##`.
