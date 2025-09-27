import { normalizeExpense } from './constants';

const columns = ['date', 'category', 'amount', 'note'];

// Prefix spreadsheet formulas with an apostrophe. Escape literal leading
// apostrophes too, so our own exports round-trip through the importer.
function quoteCell(value) {
  let text = String(value ?? '');
  if (/^(?:\s*[=+@-]|[\t\r\n'])/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function exportCsv(expenses) {
  const records = expenses.map(expense => columns.map(column => quoteCell(expense[column])).join(','));
  return [columns.join(','), ...records].join('\r\n');
}

function readRecords(text) {
  const records = [];
  let fields = [];
  let field = '';
  let quoted = false;
  let closed = false;
  let invalid = false;

  function finishField() {
    fields.push(field);
    field = '';
    closed = false;
  }

  function finishRecord() {
    const hasColumns = fields.length > 0 || closed;
    finishField();
    if (hasColumns || invalid || fields.some(value => value.trim())) records.push({ fields, invalid });
    fields = [];
    invalid = false;
  }

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (char === ',') {
      finishField();
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      finishRecord();
    } else if (char === '"' && !field && !closed) {
      quoted = true;
    } else {
      if (closed || char === '"') invalid = true;
      field += char;
    }
  }

  invalid = invalid || quoted;
  finishRecord();
  return records;
}

export function parseCsv(text) {
  const [header, ...records] = readRecords(text.replace(/^\uFEFF/, ''));
  const rows = [];
  let skipped = 0;
  if (!header) return { rows, skipped };
  const names = header.fields.map(field => field.trim().toLowerCase());
  if (header.invalid || !['date', 'amount', 'category'].every(name => names.includes(name)) ||
      new Set(names).size !== names.length) {
    return { rows, skipped: records.length || 1 };
  }

  for (const { fields, invalid } of records) {
    let expense = null;
    if (!invalid && fields.length === names.length) {
      const row = {};
      for (const key of columns) {
        const value = fields[names.indexOf(key)] ?? '';
        row[key] = value.replace(/^'(?=\s*[=+@-]|[\t\r\n'])/, '');
      }
      expense = normalizeExpense(row);
    }
    if (expense) rows.push(expense);
    else skipped += 1;
  }
  return { rows, skipped };
}
