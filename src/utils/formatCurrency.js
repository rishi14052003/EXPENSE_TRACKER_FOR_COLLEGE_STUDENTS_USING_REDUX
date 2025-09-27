const formatters = new Map();
const locales = { INR: 'en-IN', USD: 'en-US', EUR: 'en-IE', GBP: 'en-GB' };

export function formatCurrency(amount, currency = 'INR', options) {
  const code = Object.hasOwn(locales, currency) ? currency : 'INR';
  const key = options ? code + JSON.stringify(options) : code;
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat(locales[code], {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
      ...options,
    }));
  }
  return formatters.get(key).format(amount);
}
