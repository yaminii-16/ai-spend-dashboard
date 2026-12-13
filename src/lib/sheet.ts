import { REMINDERS_TAB, SHEET_ID, TRANSACTIONS_TAB } from '../config';
import { parseCsv } from './csv';
import { MF, parseSheetDate } from './dates';
import type { ReminderRule, Txn } from './types';

const num = (s: string) => Number(String(s).replace(/[₹$,\s]/g, ''));

/** Turn the All Transactions tab (as CSV text) into payments. Rows without a tool and a valid date are ignored. */
export function parseTransactions(csv: string): Txn[] {
  const out: Txn[] = [];
  for (const r of parseCsv(csv)) {
    const date = r[5] ? parseSheetDate(r[5]) : null;
    if (!r[0]?.trim() || !date) continue;
    const amount = num(r[4]);
    const inr = num(r[6]);
    if (!Number.isFinite(amount) || !Number.isFinite(inr) || !r[7]?.trim()) continue;
    out.push({
      id: out.length,
      tool: r[0].trim(),
      type: /top/i.test(r[1]) ? 'topup' : 'sub',
      plan: /month/i.test(r[2]) ? 'Monthly' : /year/i.test(r[2]) ? 'Yearly' : '',
      currency: /usd/i.test(r[3]) ? 'USD' : 'INR',
      amount,
      date,
      inr,
      account: r[7].trim(),
      note: (r[9] ?? '').trim()
    });
  }
  return out;
}

const monthNumber = (s: string): number => {
  const t = s.trim().toLowerCase();
  if (!t) return 0;
  const i = MF.findIndex(m => m.toLowerCase() === t || m.slice(0, 3).toLowerCase() === t.slice(0, 3));
  return i + 1;
};

export interface ParsedReminders {
  rules: ReminderRule[];
  skipped: string[];
}

/**
 * Turn the Reminders tab into rules. Columns: Tool, Account, Repeats, Day, Month, Notes.
 * Rows whose tool or account is not in the transactions are skipped and reported, never silently dropped.
 */
export function parseReminders(csv: string, tools: string[], accounts: string[]): ParsedReminders {
  const rules: ReminderRule[] = [];
  const skipped: string[] = [];
  const rows = parseCsv(csv);
  rows.forEach((r, idx) => {
    const tool = r[0]?.trim() ?? '';
    const account = r[1]?.trim() ?? '';
    if (!tool || /^tool$/i.test(tool)) return; // empty line or header
    const label = `${tool} on ${account || 'no account'} (row ${idx + 1})`;
    const repeats = (r[2] ?? '').trim().toLowerCase();
    const day = Number(r[3]);
    const month = repeats === 'yearly' ? monthNumber(r[4] ?? '') : 0;
    if (!tools.includes(tool)) return void skipped.push(`${label}: "${tool}" is not a tool in All Transactions`);
    if (!accounts.includes(account)) return void skipped.push(`${label}: "${account}" is not an account in All Transactions`);
    if (repeats !== 'monthly' && repeats !== 'yearly') return void skipped.push(`${label}: Repeats must be Monthly or Yearly`);
    if (!Number.isInteger(day) || day < 1 || day > 31) return void skipped.push(`${label}: Day must be 1 to 31`);
    if (repeats === 'yearly' && !month) return void skipped.push(`${label}: a yearly reminder needs a Month`);
    rules.push({ tool, account, day, month, note: (r[5] ?? '').trim() });
  });
  return { rules, skipped };
}

/** The sheet's CSV export for one tab. Works from a browser because the sheet is shared as "Anyone with the link". */
export async function fetchTab(tab: string): Promise<string> {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not read the "${tab}" tab (HTTP ${res.status}). Check that the sheet is shared as "Anyone with the link".`);
  const text = await res.text();
  if (text.trimStart().startsWith('<')) throw new Error(`Could not read the "${tab}" tab. Check that the sheet is shared as "Anyone with the link".`);
  return text;
}

export const fetchTransactions = async () => parseTransactions(await fetchTab(TRANSACTIONS_TAB));

/** Returns null when there is no Reminders tab yet (Google then returns the first tab or an error). */
export async function fetchReminders(tools: string[], accounts: string[]): Promise<ParsedReminders | null> {
  try {
    const csv = await fetchTab(REMINDERS_TAB);
    const head = parseCsv(csv)[0] ?? [];
    // If the tab does not exist, Google falls back to the first tab. Detect that by its header row.
    if (!/^tool$/i.test((head[0] ?? '').trim()) || !/^account$/i.test((head[1] ?? '').trim())) return null;
    return parseReminders(csv, tools, accounts);
  } catch {
    return null;
  }
}
