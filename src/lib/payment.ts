import type { Txn, TxnType } from './types';

export interface PaymentForm {
  tool: string;
  account: string;
  type: TxnType;
  plan: 'Monthly' | 'Yearly';
  currency: 'USD' | 'INR';
  amount: string;
  date: string;
  note: string;
}

/** What the Apps Script receives. The words match the sheet's own dropdowns exactly. */
export interface PaymentPayload {
  tool: string;
  account: string;
  type: 'Subscription' | 'Top-up';
  plan: 'Monthly' | 'Yearly' | '';
  currency: 'USD' | 'INR';
  amount: number;
  date: string;
  note: string;
}

/** Empty text when the form is fine, otherwise what to fix. */
export function checkForm(f: PaymentForm): string {
  if (!f.tool.trim()) return 'Pick a tool.';
  if (!f.account.trim()) return 'Pick an account.';
  const amount = Number(f.amount);
  if (!f.amount.trim() || !Number.isFinite(amount) || amount <= 0) return 'Enter an amount above 0.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) return 'Pick the payment date.';
  if (f.note.length > 300) return 'Notes are too long (300 characters at most).';
  return '';
}

export function toPayload(f: PaymentForm): PaymentPayload {
  return {
    tool: f.tool.trim(),
    account: f.account.trim(),
    type: f.type === 'sub' ? 'Subscription' : 'Top-up',
    plan: f.type === 'sub' ? f.plan : '',
    currency: f.currency,
    amount: Number(f.amount),
    date: f.date,
    note: f.note.trim()
  };
}

/** A payment already in the sheet with the same tool, account, date and amount. */
export function findDuplicate(txns: Txn[], f: PaymentForm): Txn | undefined {
  const amount = Number(f.amount);
  return txns.find(t => t.tool === f.tool.trim() && t.account === f.account.trim() && t.date === f.date && t.amount === amount && t.currency === f.currency);
}
