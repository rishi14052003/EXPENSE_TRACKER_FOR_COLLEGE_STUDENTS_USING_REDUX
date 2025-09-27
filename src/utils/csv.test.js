import { exportCsv, parseCsv } from './csv';

test('round trips quoted text, line breaks, commas and formula-like text', () => {
  const rows = [
    { date: '2024-02-29', category: 'Lab, fees', amount: 10.05, note: 'A "quoted"\nline' },
    { date: '2026-04-01', category: '=Recipe', amount: 2, note: "'Keep apostrophe" },
  ];
  const csv = exportCsv(rows);
  expect(csv).toContain("'=Recipe");
  expect(parseCsv(csv)).toEqual({ rows, skipped: 0 });
});

test('accepts a BOM and reordered headers, skipping invalid dates, amounts and malformed records', () => {
  const input = '\uFEFFcategory,amount,date\r\n Books ,2,2026-03-01\r\nRent,0,2026-02-01\r\nRent,8,2026-02-30\r\n"broken"extra,2,2026-03-01\r\n\r\n';
  expect(parseCsv(input)).toEqual({
    rows: [{ category: 'Books', date: '2026-03-01', amount: 2, note: '' }], skipped: 3,
  });
});

test('counts explicitly empty columns as a skipped record while ignoring blank lines', () => {
  expect(parseCsv('date,category,amount,note\n,,,\n\n')).toEqual({ rows: [], skipped: 1 });
});
