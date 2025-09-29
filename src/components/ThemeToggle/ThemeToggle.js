import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { setTheme } from '../../redux/expenseSlice';
import './ThemeToggle.css';

export default function ThemeToggle() {
  const theme = useSelector(state => state.expense.theme);
  const dispatch = useDispatch();
  const reducedMotion = useReducedMotion();
  const [systemDark, setSystemDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!query) return undefined;
    const update = () => setSystemDark(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  const toggle = event => {
    const change = () => dispatch(setTheme(dark ? 'light' : 'dark'));
    if (reducedMotion || !document.startViewTransition) {
      change();
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty('--theme-x', (bounds.left + bounds.width / 2) + 'px');
    document.documentElement.style.setProperty('--theme-y', (bounds.top + bounds.height / 2) + 'px');
    document.startViewTransition(() => flushSync(change));
  };
  const transition = { duration: reducedMotion ? 0 : .28 };

  return (
    <button type="button" className="icon-button theme-toggle" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} title={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggle}>
      <motion.svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
        animate={{ rotate: dark ? 0 : -16 }} transition={transition}>
        <motion.path initial={false}
          animate={{ d: dark
            ? 'M12 6 C15.3 6 18 8.7 18 12 C18 15.3 15.3 18 12 18 C8.7 18 6 15.3 6 12 C6 8.7 8.7 6 12 6 Z'
            : 'M14.5 3 C11.7 6.8 13.4 14.9 21 14.6 C19.8 19 16.2 21 12.5 21 C7.2 21 3 16.9 3 12 C3 6.7 8.2 2.1 14.5 3 Z' }}
          transition={transition} />
        <motion.path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
          initial={false} animate={{ opacity: dark ? 1 : 0, scale: dark ? 1 : .72 }} transition={transition} />
      </motion.svg>
    </button>
  );
}
