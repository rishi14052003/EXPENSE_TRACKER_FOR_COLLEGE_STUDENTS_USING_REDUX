import { reset, setIncome } from './expenseSlice';

export const STORAGE_KEY = 'campus-expenses:v2';

export function getBrowserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createLocalStorageMiddleware(storage, removeLegacy = false) {
  return ({ getState }) => {
    let timer;
    function persist() {
      clearTimeout(timer);
      window.removeEventListener('pagehide', persist);
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(getState().expense));
        if (removeLegacy) {
          storage.removeItem('income');
          storage.removeItem('expenses');
          removeLegacy = false;
        }
      } catch {
        // Storage may be disabled or full. The in-memory tracker remains usable.
      }
    }

    return next => action => {
      const result = next(action);
      if (!storage) return result;
      if (reset.match(action)) removeLegacy = true;
      if (setIncome.match(action)) {
        clearTimeout(timer);
        timer = setTimeout(persist, 300);
        window.addEventListener('pagehide', persist);
      } else {
        persist();
      }
      return result;
    };
  };
}
