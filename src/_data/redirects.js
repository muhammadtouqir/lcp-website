// Redirects come from coverage.csv, so the report and the server rules cannot disagree.
import { readCoverage } from '../../scripts/coverage.mjs';

const literal = (path) => path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default () => {
  const rows = readCoverage().filter((r) => r.action === 'redirect' && r.status === 'done');
  const byQuery = [];
  const byPath = [];
  for (const { old_url: from, new_url: to } of rows) {
    const short = from.match(/^\/\?(p|attachment_id)=(\d+)$/);
    if (short) byQuery.push({ id: short[2], to });
    else byPath.push({ pattern: literal(from.slice(1)).replace(/\/$/, '/?'), to });
  }
  return { byQuery, byPath };
};
