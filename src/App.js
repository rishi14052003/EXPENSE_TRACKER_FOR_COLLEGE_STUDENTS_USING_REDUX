import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { AnimatePresence, MotionConfig, motion, useDragControls, useReducedMotion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import Header, { MonthNavigator } from './components/Header/Header';
import SummaryCards from './components/SummaryCards/SummaryCards';
import ExpenseForm from './components/ExpenseForm/ExpenseForm';
import ExpenseList from './components/ExpenseList/ExpenseList';
import IncomeCard from './components/IncomeCard/IncomeCard';
import BudgetPanel from './components/BudgetPanel/BudgetPanel';
import CategoryPieChart from './components/Charts/CategoryPieChart';
import MonthlyBarChart from './components/Charts/MonthlyBarChart';
import ConfirmModal, { useDialogFocus } from './components/ConfirmModal/ConfirmModal';
import ToastContainer from './components/Toast/ToastContainer';
import ExportImport from './components/ExportImport/ExportImport';
import { addExpense, deleteExpense, reset, setEditId } from './redux/expenseSlice';
import './App.css';

const sections = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const section = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.36 } },
};

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function budgetPercentages(state) {
  const result = new Map();
  for (const entry of state.expenses) {
    const month = entry.date.slice(0, 7);
    const limit = state.budgets[month]?.[entry.category];
    if (!limit) continue;
    const key = month + '/' + entry.category;
    const previous = result.get(key)?.amount || 0;
    const amount = previous + Math.round(entry.amount * 100);
    result.set(key, { month, category: entry.category, amount, ratio: amount / Math.round(limit * 100) });
  }
  return result;
}

function useBudgetWarnings(notify) {
  const store = useStore();
  useEffect(() => {
    let previous = store.getState().expense;
    let previousRatios = budgetPercentages(previous);
    return store.subscribe(() => {
      const next = store.getState().expense;
      if (next.expenses === previous.expenses && next.budgets === previous.budgets) return;
      const currentRatios = budgetPercentages(next);
      for (const [key, { month, category, ratio }] of currentRatios) {
        const before = previousRatios.get(key)?.ratio || 0;
        const threshold = [1, 0.8].find(value => before < value && ratio >= value);
        if (threshold) {
          const period = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' })
            .format(new Date(month + '-15T12:00:00'));
          notify(category + ' has reached ' + threshold * 100 + '% of its ' + period + ' budget.', { tone: 'warning' });
        }
      }
      previous = next;
      previousRatios = currentRatios;
    });
  }, [store, notify]);
}

function MobileForm({ onClose }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const dragControls = useDragControls();
  useDialogFocus(ref, onClose);
  return (
    <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div ref={ref} className="mobile-sheet" role="dialog" aria-modal="true" aria-label="Expense form" tabIndex={-1}
        initial={{ y: reduce ? 0 : '100%' }} animate={{ y: 0 }} exit={{ y: reduce ? 0 : '100%' }}
        transition={reduce ? { duration: 0 } : { type: 'spring', damping: 32, stiffness: 280 }}
        drag="y" dragControls={dragControls} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.65 }} dragSnapToOrigin
        onDragEnd={(_, info) => { if (info.offset.y > 60 || info.velocity.y > 450) onClose(); }}>
        <div className="sheet-grip" aria-hidden="true" onPointerDown={event => dragControls.start(event)}>
          <span />
        </div>
        <button className="icon-button sheet-close" aria-label="Close expense form" onClick={onClose}><X size={18} /></button>
        <ExpenseForm onClose={onClose} />
      </motion.div>
    </motion.div>
  );
}

function Skeleton() {
  return <div className="skeleton-page" role="status" aria-label="Loading dashboard">
    <div className="skeleton-heading" /><div className="skeleton-metrics"><i /><i /><i /></div><div className="skeleton-panels"><i /><i /></div>
  </div>;
}

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector(state => state.expense.theme);
  const month = useSelector(state => state.expense.month);
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const mobile = useMedia('(max-width: 720px)');
  const reduced = useReducedMotion();
  const formRef = useRef(null);
  const toastId = useRef(0);
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const [confirmation, setConfirmation] = useState(null);
  const [toasts, setToasts] = useState([]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  }, [theme, systemDark]);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const notify = useCallback((message, options = {}) => {
    const id = ++toastId.current;
    setToasts(current => [...current, { id, duration: 5000, ...options, message }]);
  }, []);
  const dismiss = useCallback(id => setToasts(current => current.filter(toast => toast.id !== id)), []);
  useBudgetWarnings(notify);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    dispatch(setEditId(null));
  }, [dispatch]);
  const closeConfirmation = useCallback(() => setConfirmation(null), []);

  const openForm = row => {
    dispatch(setEditId(row?.id ?? null));
    if (mobile) {
      setSheetOpen(true);
    } else {
      formRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
      const first = formRef.current?.querySelector('input:not([type="hidden"]), select');
      first?.focus({ preventScroll: true });
    }
  };

  const confirm = () => {
    if (confirmation.type === 'reset') {
      dispatch(reset());
      setResetCount(value => value + 1);
      setToasts([]);
      notify('Tracker reset.');
    } else {
      const { row } = confirmation;
      dispatch(deleteExpense(row.id));
      notify('Expense deleted.', {
        actionLabel: 'Undo', duration: 5000, onAction: () => dispatch(addExpense(row)),
      });
    }
    closeConfirmation();
  };

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">Skip to dashboard</a>
      <Header />
      <main id="main" className="dashboard" tabIndex={-1}>
        {ready ? <motion.div key={resetCount} className="dashboard-sections" variants={sections} initial={reduced ? false : 'hidden'} animate="visible">
          <motion.div className="overview-heading" variants={section}>
            <h1>Monthly overview</h1><MonthNavigator />
          </motion.div>
          <motion.div variants={section}><SummaryCards /></motion.div>
          <div className="activity-grid">
            <motion.div variants={section} id="transactions"><ExpenseList onEdit={openForm}
              onDelete={row => setConfirmation({ type: 'delete', row })} onAdd={() => openForm(null)} /></motion.div>
            {!mobile && <motion.div variants={section} ref={formRef} id="expense-form"><ExpenseForm key={month} /></motion.div>}
          </div>
          <motion.section variants={section} aria-labelledby="insights-title" className="dashboard-group">
            <h2 id="insights-title">Spending insights</h2>
            <div className="chart-grid"><CategoryPieChart /><MonthlyBarChart /></div>
          </motion.section>
          <motion.section variants={section} aria-labelledby="planning-title" className="dashboard-group">
            <h2 id="planning-title">Monthly plan</h2>
            <div className="planning-grid"><BudgetPanel /><IncomeCard /></div>
          </motion.section>
          <motion.div variants={section}><ExportImport notify={notify} onReset={() => setConfirmation({ type: 'reset' })} /></motion.div>
        </motion.div> : <Skeleton />}
      </main>
      {mobile && ready && <motion.button type="button" className="btn btn-primary mobile-add"
        whileTap={{ scale: 0.95 }} onClick={() => openForm(null)}><Plus size={19} /> Add expense</motion.button>}
      <AnimatePresence>{mobile && sheetOpen && <MobileForm key={month} onClose={closeSheet} />}</AnimatePresence>
      <AnimatePresence>{confirmation && <ConfirmModal key={confirmation.type}
        title={confirmation.type === 'reset' ? 'Reset all data?' : 'Delete this expense?'}
        description={confirmation.type === 'reset' ? 'This clears expenses, income, budgets, goals and settings for every month on this device.' : 'Remove this ' + confirmation.row.category + ' expense? You can undo this for five seconds.'}
        confirmLabel={confirmation.type === 'reset' ? 'Reset all data' : 'Delete expense'} onConfirm={confirm} onClose={closeConfirmation} />}</AnimatePresence>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </MotionConfig>
  );
}
