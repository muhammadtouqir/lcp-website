import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import Image, { eleventyImageTransformPlugin } from '@11ty/eleventy-img';
import { feedPlugin } from '@11ty/eleventy-plugin-rss';

const site = JSON.parse(readFileSync('src/_data/site.json', 'utf8'));

export default function (config) {
  const output = process.argv.find((a) => a.startsWith('--output='))?.slice(9) ?? '_site/test';

  config.addPassthroughCopy({ 'src/assets': 'assets' });
  // The signature app that stays on the server uses this logo at its old address.
  config.addPassthroughCopy({ 'src/images/logo.png': 'wp-content/uploads/2019/07/logo.png' });
  // The header animation, at its old address. It stays an animated GIF, so it is not converted to WebP.
  config.addPassthroughCopy({ 'src/images/logo2.gif': 'wp-content/uploads/2019/07/logo2.gif' });

  // Every <img> becomes a resized WebP with width, height and srcset.
  config.addPlugin(eleventyImageTransformPlugin, {
    formats: ['webp'],
    widths: [400, 800, 'auto'],
    outputDir: `${output}/img/`,
    urlPath: '/img/',
    htmlOptions: { imgAttributes: { loading: 'lazy', decoding: 'async', sizes: '(max-width: 700px) 100vw, 560px' } },
  });

  config.addPlugin(feedPlugin, {
    type: 'rss',
    outputPath: '/feed.xml',
    collection: { name: 'articles', limit: 20 },
    metadata: { language: 'en-AU', title: `${site.name}: News & Reviews`, subtitle: site.description, base: `${site.origin}/`, author: { name: site.name } },
  });

  config.addShortcode('icon', (name) => `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#${name}"></use></svg>`);

  config.addCollection('articles', (api) => api.getFilteredByTag('article').sort((a, b) => a.date - b.date));
  config.addCollection('listed', (api) => api.getAll().filter((p) => p.url?.endsWith('/') && !p.data.noindex).sort((a, b) => a.url.localeCompare(b.url)));

  config.addFilter('longDate', (d) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
  config.addFilter('isoDate', (d) => d.toISOString().slice(0, 10));
  config.addFilter('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));
  config.addFilter('withContext', (thing) => ({ '@context': 'https://schema.org', ...thing }));
  config.addFilter('version', (path) => `${path}?v=${createHash('sha256').update(readFileSync(`src${path}`)).digest('hex').slice(0, 8)}`);

  // A JPEG for link previews, because not every app that shows them reads WebP.
  config.addAsyncFilter('shareImage', async (file) => {
    const { jpeg } = await Image(`src/images/${file}`, { formats: ['jpeg'], widths: [1200], outputDir: `${output}/img/`, urlPath: '/img/', sharpOptions: {}, transform: (s) => s.flatten({ background: '#fff' }) });
    return site.origin + jpeg.at(-1).url;
  });

  return { dir: { input: 'src', includes: '_includes', data: '_data' }, markdownTemplateEngine: 'njk', htmlTemplateEngine: 'njk' };
}
