// Redirects come from coverage.csv, so the report and the server rules cannot disagree.
import { readCoverage } from '../../scripts/coverage.mjs';

// Apache compares the decoded address, so %C2%B7 is written as the character itself.
const literal = (path) => path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default () => {
  const rows = readCoverage().filter((r) => r.action === 'redirect');
  const byQuery = [];
  const byPath = [];
  for (const { old_url: from, new_url: to } of rows) {
    const short = from.match(/^\/\?(p|attachment_id)=(\d+)$/);
    if (short) byQuery.push({ id: short[2], to });
    else byPath.push({ pattern: literal(decodeURI(from).slice(1)).replace(/\/$/, '/?'), to });
  }
  return { byQuery, byPath };
};
