import { useId, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, FileJson, RotateCcw, Upload } from 'lucide-react';
import { importExpenses } from '../../redux/expenseSlice';
import { exportCsv, parseCsv } from '../../utils/csv';
import { today } from '../../utils/constants';
import './ExportImport.css';

function downloadFile(contents, type, name) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ExportImport({ notify, onReset }) {
  const id = useId();
  const picker = useRef(null);
  const dispatch = useDispatch();
  const ledger = useSelector(state => state.expense);

  async function importFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const { rows, skipped } = parseCsv(await file.text());
      if (rows.length) dispatch(importExpenses(rows));
      notify(rows.length + ' imported, ' + skipped + ' skipped.', { tone: skipped ? 'warning' : 'success' });
    } catch (error) {
      notify(error.message || 'Could not read the CSV file.', { tone: 'error' });
    }
  }

  return (
    <section className="panel transfer-panel" aria-labelledby={id + '-heading'}>
      <h2 id={id + '-heading'}>Data tools</h2>
      <div className="transfer-actions">
        <button className="btn" type="button" onClick={() => picker.current?.click()}><Upload size={15} /> Import CSV</button>
        <input ref={picker} type="file" hidden accept=".csv,text/csv" aria-label="Import expenses from CSV" onChange={importFile} />
        <button className="btn" type="button" onClick={() => downloadFile(exportCsv(ledger.expenses), 'text/csv;charset=utf-8', 'expenses-' + today() + '.csv')}><Download size={15} /> Export CSV</button>
        <button className="btn" type="button" onClick={() => downloadFile(JSON.stringify(ledger, null, 2), 'application/json', 'expense-backup-' + today() + '.json')}><FileJson size={15} /> Export JSON</button>
        <button className="btn transfer-reset" type="button" onClick={onReset}><RotateCcw size={15} /> Reset all</button>
      </div>
    </section>
  );
}
