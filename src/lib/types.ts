export type TxnType = 'sub' | 'topup';

/** One payment: one row of the All Transactions tab. Dates are ISO strings (YYYY-MM-DD). */
export interface Txn {
  id: number;
  tool: string;
  type: TxnType;
  plan: 'Monthly' | 'Yearly' | '';
  currency: 'INR' | 'USD';
  amount: number;
  date: string;
  /** Amount in rupees, as written in the sheet's "Amount (INR)" column. */
  inr: number;
  account: string;
  note: string;
}

/** One row of the Reminders tab. month is 0 for monthly reminders, 1 to 12 for yearly ones. */
export interface ReminderRule {
  tool: string;
  account: string;
  day: number;
  month: number;
  note: string;
}

export interface ReminderItem {
  rule: ReminderRule;
  next: string;
  prev: string;
  daysTo: number;
  daysAgo: number;
  logged: boolean;
  lastPaid: string;
}

export interface ReminderResult {
  dueToday: ReminderItem[];
  recent: ReminderItem[];
  upcoming: ReminderItem[];
  /** Due today plus recently due and not yet logged. Shown on the red badge. */
  badge: number;
  /** Rows of the Reminders tab that could not be used, with the reason. */
  skipped: string[];
}

export interface DateRange {
  from: string;
  to: string;
}
