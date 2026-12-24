# Coverage report

Every published item in the WordPress export, and every page address in the old sitemaps, is in [coverage.csv](coverage.csv). There are 716 old addresses: 170 keep their exact address and 546 go to a new one with a single 301. None are left over.

| Old addresses | Kept | Redirected | Where the redirects go |
| --- | ---: | ---: | --- |
| Pages | 30 | 2 | `/the-hawkesbury-old/` to The Hawkesbury, `/design-websites-and-development-2/` to Design and Development |
| News & Reviews | 49 | | |
| Hawkesbury suburbs | 50 | | |
| Hills District suburbs | 28 | | |
| Business | 7 | | |
| Posts | 4 | | |
| PC Repair | 2 | 1 | The same article in News & Reviews |
| Accordion | | 6 | The matching section of Services & Rates |
| Media pages | | 325 | The page each belonged to, or the home page if it had none |
| Short links (`?p=`) | | 179 | The item each belongs to |
| Menu, category, author, date, feed and sitemap addresses | | 33 | The nearest page, the RSS feed or the sitemap |

Every build checks these against a real Apache: a kept address must answer 200, and a redirect must take one hop to a page that answers 200.

## Good to know

- 54 suburb pages stay hidden from search engines, as they were on the old site. Change `noindex` in `src/_data/suburbs.json` to show one.
- The five WordPress draft pages are left out.
- The old pages link to no PDF, Word or similar files, so there were none to carry over.
- Old picture files under `/wp-content/uploads/` are not part of the new site, because pictures were renamed, resized and converted. Only `logo.png` and `logo2.gif` keep their address. The old sitemaps listed 204 picture files, which will drop out of Google Images until the new ones are found.
