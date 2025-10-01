# Pocket Ledger

Pocket Ledger is a browser-based expense tracker for college students. Choose a month to see its income, spending, savings, category budgets and savings goal. Entries and settings are stored in the current browser on this device.

## Run locally

Use Node.js with npm from the repository root.

```sh
npm ci
npm start
```

The development server opens at `http://localhost:3000`.

| Command | What it does |
| --- | --- |
| `npm start` | Starts the CRA development server. |
| `npm test` | Runs Jest in watch mode. |
| `npm test -- --watchAll=false --runInBand` | Runs the test suite once. |
| `npm exec -- eslint src --max-warnings=0` | Checks the source and tests for lint warnings and errors. |
| `npm run build` | Creates the production site in `build/`. |

## Features

- Add expenses with a date, category, amount and optional note. Choose from nine categories or enter your own. Edit by ID and confirm deletion, with five seconds to undo.
- Browse months and filter the ledger by search text, category or amount range. Sort by date, amount or category in either direction.
- Enter monthly income and track savings, including deficits. Compare income and expenses over six months and see how much each category contributes to the current month.
- Set monthly category limits. Progress bars change color at 70% and above 100%, and notifications announce when spending reaches 80% or 100%.
- Set a monthly savings goal and follow its progress ring. Reaching the goal triggers a celebration when animations are enabled.
- Choose INR (default), USD, EUR or GBP. The setting changes formatting. Amounts retain their entered values.
- Use the system theme by default or toggle between light and dark. The dashboard respects the device’s reduced-motion setting.
- On mobile, open the expense editor from the floating button. Use Enter to submit and Escape to cancel an edit or dismiss a dialog.
- Export expenses from all months to CSV, import CSV entries, or download a JSON snapshot of the full tracker. Reset All asks for confirmation.

## Storage and CSV

The Redux middleware saves the expense slice after actions and debounces income changes. On the first visit with data from the original tracker, valid expenses acquire stable IDs. Undated entries use the local date of migration. The original income belongs to that month.

CSV uses `date`, `category`, `amount` and optional `note` columns. Dates use `YYYY-MM-DD`. Use positive decimal amounts with up to two decimal places, up to 100,000,000 per entry. The importer appends valid rows and reports how many rows it skipped. For example:

```csv
date,category,amount,note
2026-09-08,Books,450.00,Lab manual
2026-09-09,Food,85.50,"Lunch, campus cafe"
```

## Folder structure

```text
public/                 HTML shell, icons, web manifest and robots.txt
src/
  index.js, index.css   React entry point and global theme
  App.js, App.css       Dashboard layout and interactions
  App.test.js           Provider-backed dashboard tests
  setupTests.js         Jest environment setup
  reportWebVitals.js    CRA performance reporting helper
  components/
    Header/             Branding, currency, month selection and spending ticker
    SummaryCards/       Monthly income, spending and savings
    ExpenseForm/        Expense entry and editing
    ExpenseList/        Transaction history
    ExpenseItem/        Individual transaction and actions
    Filters/            Search, filters and sort controls
    IncomeCard/         Income and savings goal
    BudgetPanel/        Monthly limits and category progress
    Charts/             Category pie and monthly comparison
    ConfirmModal/       Confirmation and keyboard focus management
    Toast/              Timed notifications with undo
    ThemeToggle/        Theme switch
    ExportImport/       CSV transfer, JSON backup and reset
    EmptyState/         Empty ledger illustration
  hooks/                Animated number display
  redux/                Store, slice, selectors, persistence and tests
  utils/                Categories, validation, dates, currency and CSV
```

## Tech stack

React 19, Redux Toolkit, React Redux, Create React App (`react-scripts`), Recharts, Framer Motion, canvas-confetti, Lucide icons and plain CSS. DM Sans is bundled locally. Jest and React Testing Library cover the state and interface.

## Screenshots

_Screenshot placeholder — desktop monthly dashboard._

_Screenshot placeholder — mobile expense form._
