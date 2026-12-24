// BUILD=live makes the public site. Anything else makes the test site, which search engines must ignore.
import { readFileSync } from 'node:fs';

const site = JSON.parse(readFileSync(new URL('./site.json', import.meta.url), 'utf8'));
const live = process.env.BUILD === 'live';
export default { live, origin: live ? site.origin : site.testOrigin, year: new Date().getFullYear() };
