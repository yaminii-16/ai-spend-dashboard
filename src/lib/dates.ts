export const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const pad2 = (n: number) => String(n).padStart(2, '0');

export const iso = (y: number, m: number, d: number) => `${y}-${pad2(m)}-${pad2(d)}`;
export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function addDays(s: string, n: number): string {
  const d = new Date(`${s}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const diffDays = (a: string, b: string) =>
  Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / 86400000);

/** Day of week with Monday = 0. */
export const dow = (s: string) => (new Date(`${s}T00:00:00Z`).getUTCDay() + 6) % 7;

export function todayISO(): string {
  const d = new Date();
  return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

/** "05/06/2024" (dd/mm/yyyy, as written in the sheet) to "2024-06-05". Returns null if not a date. */
export function parseSheetDate(s: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  return iso(Number(m[3]), Number(m[2]), Number(m[1]));
}

export function dayLabel(d: string): string {
  const [y, m, day] = d.split('-');
  return `${day} ${MN[Number(m) - 1]} ${y}`;
}

export function dayShort(d: string): string {
  const [, m, day] = d.split('-');
  return `${day} ${MN[Number(m) - 1]}`;
}

export function monthLong(k: string): string {
  const [y, m] = k.split('-');
  return `${MN[Number(m) - 1]} ${y}`;
}

export function monthShort(k: string): string {
  const [y, m] = k.split('-');
  return `${MN[Number(m) - 1]} ${y.slice(2)}`;
}

export function monthKeys(from: string, to: string): string[] {
  const out: string[] = [];
  let y = Number(from.slice(0, 4));
  let m = Number(from.slice(5, 7));
  const ey = Number(to.slice(0, 4));
  const em = Number(to.slice(5, 7));
  while (y < ey || (y === ey && m <= em)) {
    out.push(`${y}-${pad2(m)}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

export function shiftMonth(key: string, n: number): string {
  let y = Number(key.slice(0, 4));
  let m = Number(key.slice(5, 7)) + n;
  while (m < 1) {
    m += 12;
    y--;
  }
  while (m > 12) {
    m -= 12;
    y++;
  }
  return `${y}-${pad2(m)}`;
}

export const ordinal = (n: number) =>
  n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0] ?? 'th');

export const PRESETS: [string, string][] = [
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['today_yesterday', 'Today and yesterday'],
  ['l7', 'Last 7 days'],
  ['l14', 'Last 14 days'],
  ['l28', 'Last 28 days'],
  ['l30', 'Last 30 days'],
  ['week', 'This week'],
  ['lweek', 'Last week'],
  ['month', 'This month'],
  ['lmonth', 'Last month'],
  ['max', 'Maximum']
];

/** Date range for a preset. 'max' returns empty strings, meaning no filter. */
export function presetRange(key: string, today: string): [string, string] {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7));
  switch (key) {
    case 'today':
      return [today, today];
    case 'yesterday': {
      const d = addDays(today, -1);
      return [d, d];
    }
    case 'today_yesterday':
      return [addDays(today, -1), today];
    case 'l7':
      return [addDays(today, -6), today];
    case 'l14':
      return [addDays(today, -13), today];
    case 'l28':
      return [addDays(today, -27), today];
    case 'l30':
      return [addDays(today, -29), today];
    case 'week':
      return [addDays(today, -dow(today)), today];
    case 'lweek': {
      const mo = addDays(today, -dow(today) - 7);
      return [mo, addDays(mo, 6)];
    }
    case 'month':
      return [iso(y, m, 1), today];
    case 'lmonth': {
      const py = m === 1 ? y - 1 : y;
      const pm = m === 1 ? 12 : m - 1;
      return [iso(py, pm, 1), iso(py, pm, daysInMonth(py, pm))];
    }
    default:
      return ['', ''];
  }
}
