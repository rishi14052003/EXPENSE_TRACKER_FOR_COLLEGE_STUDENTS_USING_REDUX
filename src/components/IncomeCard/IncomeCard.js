import { useEffect, useId, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowDownToLine, Check, Pencil, Target } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { setIncome, setGoal, markCelebrated } from '../../redux/expenseSlice';
import { income, savings } from '../../redux/selectors';
import { MAX_AMOUNT, validAmount } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';
import './IncomeCard.css';

function amountError(raw, currency) {
  const amount = Number(raw);
  if (raw.trim() && (!Number.isFinite(amount) || amount < 0 || amount > MAX_AMOUNT)) {
    return 'Enter an amount from ' + formatCurrency(0, currency) + ' to ' + formatCurrency(MAX_AMOUNT, currency) + '.';
  }
  if (raw && !validAmount(raw, true)) return 'Enter a number with up to two decimal places.';
  return '';
}

function IncomeInput({ amount, currency }) {
  const dispatch = useDispatch();
  const id = useId();
  const [draft, setDraft] = useState(amount ? String(amount) : '');
  const error = amountError(draft, currency);
  const lastInput = useRef(amount);
  useEffect(() => {
    if (lastInput.current !== amount) {
      lastInput.current = amount;
      setDraft(amount ? String(amount) : '');
    }
  }, [amount]);

  function change(raw) {
    setDraft(raw);
    if (!amountError(raw, currency)) {
      lastInput.current = Number(raw);
      dispatch(setIncome(Number(raw)));
    }
  }

  return (
    <div className="plan-income">
      <label htmlFor={id}>Monthly income</label>
      <div className="plan-amount"><span aria-hidden="true">{currency}</span>
        <input id={id} type="text" inputMode="decimal" maxLength={18} placeholder="0.00"
          value={draft} aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : undefined}
          onChange={event => change(event.target.value)} />
      </div>
      {error && <p id={id + '-error'} className="plan-error" role="alert">{error}</p>}
    </div>
  );
}

function SavingsGoal({ goal, saved, currency, month }) {
  const dispatch = useDispatch();
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goal ? String(goal) : '');
  const [error, setError] = useState('');
  const celebrated = useSelector(state => state.expense.celebrated[month]);
  const reducedMotion = useReducedMotion();
  const progress = goal ? Math.min(1, Math.max(0, saved) / goal) : 0;
  const announced = useRef(null);
  const editButton = useRef(null);
  useEffect(() => {
    if (!goal || progress < 1 || celebrated === goal || announced.current === goal) return;
    announced.current = goal;
    dispatch(markCelebrated());
    if (!reducedMotion) {
      confetti({ particleCount: 75, spread: 62, startVelocity: 31, origin: { y: .66 }, disableForReducedMotion: true,
        colors: ['#246c54', '#a5bde8', '#eeb66b', '#9bcda4'] });
    }
  }, [goal, progress, celebrated, reducedMotion, dispatch]);
  useEffect(() => {
    if (goal !== announced.current) announced.current = null;
  }, [goal]);

  function finish() {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }
  const save = event => {
    event.preventDefault();
    const message = amountError(draft, currency);
    if (message || Number(draft) <= 0) {
      setError(message || 'Enter a target greater than zero.');
      return;
    }
    dispatch(setGoal(Number(draft)));
    finish();
  };
  const percent = Math.floor(progress * 100);
  const circumference = 2 * Math.PI * 26;
  return (
    <div className="plan-goal">
      <div className="plan-goal__top">
        <h3><Target size={17} aria-hidden="true" /> Savings goal</h3>
        {!editing && <button type="button" ref={editButton} className="plan-link" onClick={() => {
          setDraft(goal ? String(goal) : ''); setError(''); setEditing(true);
        }}><Pencil size={13} aria-hidden="true" />{goal ? 'Edit goal' : 'Set goal'}</button>}
      </div>
      {editing ? (
        <form className="plan-goal__form" onSubmit={save} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); finish(); } }}>
          <label htmlFor={id}>Target amount ({currency})</label>
          <input autoFocus id={id} inputMode="decimal" maxLength={18} value={draft} aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : undefined}
            onChange={event => { setDraft(event.target.value); setError(''); }} />
          {error && <p id={id + '-error'} className="plan-error" role="alert">{error}</p>}
          <div className="plan-goal__actions"><button className="btn btn-primary" type="submit"><Check size={14} />Save goal</button>
            <button type="button" className="btn" onClick={finish}>Cancel</button>
            {goal > 0 && <button type="button" className="plan-link plan-link--danger" onClick={() => { dispatch(setGoal(0)); finish(); }}>Remove</button>}
          </div>
        </form>
      ) : (
        <div className="plan-goal__progress">
          <div className="goal-ring" role="progressbar" aria-label="Savings goal progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <svg viewBox="0 0 64 64" aria-hidden="true"><circle className="goal-track" cx="32" cy="32" r="26" />
              <circle className="goal-arc" cx="32" cy="32" r="26" strokeDasharray={circumference} strokeDashoffset={circumference * (1-progress)} />
            </svg>
            <span aria-hidden="true">{percent}%</span>
          </div>
          <div>{goal ? <><strong>{formatCurrency(Math.max(0,saved), currency)}</strong><small>of {formatCurrency(goal, currency)} saved</small></>
            : <><strong>No target yet</strong><small>Set a savings target for this month.</small></>}</div>
        </div>
      )}
    </div>
  );
}

export default function IncomeCard() {
  const month = useSelector(state => state.expense.month);
  const currency = useSelector(state => state.expense.currency);
  const earned = useSelector(income);
  const saved = useSelector(savings);
  const goal = useSelector(state => state.expense.goals[month]) || 0;
  return (
    <section className="panel plan-panel">
      <h2><span className="plan-heading-icon"><ArrowDownToLine size={19} aria-hidden="true" /></span>Income &amp; goals</h2>
      <IncomeInput key={month} amount={earned} currency={currency} />
      <SavingsGoal key={month + '-goal'} goal={goal} saved={saved} currency={currency} month={month} />
    </section>
  );
}
