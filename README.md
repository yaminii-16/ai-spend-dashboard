# Astrotalk AI Spend Dashboard

A dashboard for the "Dashboard DB" Google Sheet: spend per AI tool and account, subscriptions and top-ups,
a date-range picker, a live USD to INR rate chip and payment reminders.

## How it works

- The page reads the sheet's **All Transactions** tab every time it opens (Google's CSV export, no server needed).
  The sheet must be shared as **Anyone with the link: Viewer**.
- Amounts are the sheet's own **Amount (INR)** column (fixed rate on the sheet). The live rate is only shown in the top-right chip.
- **Reminders** come from a **Reminders** tab in the same sheet (columns: Tool, Account, Repeats, Day, Month, Notes).
  Until that tab exists, the app uses the starter list in `reminders-template.csv` and says so in the panel.
  To create the tab: in the sheet choose File → Import → Upload → `reminders-template.csv` → "Insert new sheet(s)", then rename it to `Reminders`.
- Routes use the URL hash: `#/` home, `#/all` All Transactions, `#/tool/<name>`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # data checks: 214 payments, ₹96,10,983, reminders
npm run build    # production build in dist/
```

## Layout

- `src/lib/` data logic (CSV, sheet parsing, totals, reminders, dates, live rate), covered by `src/lib/lib.test.ts`
- `src/components/` header, sidebar, date picker, cards, chart
- `src/views/` Home, tool page, All Transactions
- `fixtures/all-transactions.csv` a snapshot of the sheet used by the tests (spend data, no passwords)

## Not done yet

- Hosting and sign-in limited to Astrotalk Google accounts.
- Pushing to GitHub.
