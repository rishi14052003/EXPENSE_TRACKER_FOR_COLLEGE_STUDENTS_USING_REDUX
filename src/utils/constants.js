const categoryStyles = {
  Food: { icon: '🍊', color: '#e18a4a' },
  Transport: { icon: '🚲', color: '#5aa69c' },
  Books: { icon: '📚', color: '#A5BDE8' },
  Rent: { icon: '🏠', color: '#9f87c9' },
  Entertainment: { icon: '🎟️', color: '#df9bac' },
  Health: { icon: '🩺', color: '#75ac7e' },
  Shopping: { icon: '🛍️', color: '#e4b55e' },
  Subscriptions: { icon: '🎧', color: '#6e91b9' },
  Other: { icon: '📦', color: '#9b9d93' },
};

export const CATEGORIES = Object.keys(categoryStyles);
export const MAX_AMOUNT = 100000000;
export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

export function categoryInfo(category) {
  return Object.hasOwn(categoryStyles, category) ? categoryStyles[category] : categoryStyles.Other;
}

export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function validMonth(month) {
  return typeof month === 'string' && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

export function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !validMonth(date.slice(0, 7))) return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function shiftMonth(month, offset) {
  const [year, number] = month.split('-').map(Number);
  const index = year * 12 + number - 1 + offset;
  const nextYear = Math.floor(index / 12);
  if (nextYear < 1) return '0001-01';
  if (nextYear > 9999) return '9999-12';
  return `${String(nextYear).padStart(4, '0')}-${String(index % 12 + 1).padStart(2, '0')}`;
}

export function validCategory(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  return !Object.hasOwn(Object.prototype, value.trim());
}

export function validAmount(value, allowZero = false) {
  if (typeof value !== 'number' && typeof value !== 'string') return false;
  const decimal = String(value).trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(decimal)) return false;
  const amount = Number(decimal);
  return (allowZero ? amount >= 0 : amount > 0) && amount <= MAX_AMOUNT;
}

export function normalizeExpense(row) {
  if (!row || !validCategory(row.category) || !validAmount(row.amount) || !validDate(row.date)) return null;
  return {
    category: row.category.trim(),
    amount: Number(row.amount),
    date: row.date,
    note: typeof row.note === 'string' ? row.note.trim() : '',
  };
}

export function createExpenseId() {
  return window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
