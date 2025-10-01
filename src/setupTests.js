import '@testing-library/jest-dom';

// jsdom has no viewport or layout engine. Supply the browser APIs used by
// the responsive dashboard, motion preferences and Recharts measurement.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: query => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }),
});

global.ResizeObserver = class ResizeObserver {
  constructor(callback) { this.callback = callback; }
  observe(target) { this.callback([{ target, contentRect: { width: 400, height: 240 } }]); }
  unobserve() {}
  disconnect() {}
};
