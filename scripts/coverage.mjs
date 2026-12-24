import { readFileSync } from 'node:fs';

/** Reads coverage.csv into objects, one per old address. */
export function readCoverage() {
  const text = readFileSync(new URL('../coverage.csv', import.meta.url), 'utf8');
  const rows = [];
  let row = [];
  for (const [, quoted, plain, end] of text.matchAll(/(?:"((?:[^"]|"")*)"|([^",\n]*))(,|\n|$)/g)) {
    row.push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    if (end === ',') continue;
    if (row.length > 1) rows.push(row);
    row = [];
  }
  const [header, ...body] = rows;
  return body.map((cells, i) => {
    if (cells.length !== header.length) throw new Error(`coverage.csv row ${i + 2}: expected ${header.length} columns, found ${cells.length}`);
    return Object.fromEntries(header.map((name, j) => [name, cells[j]]));
  });
}
