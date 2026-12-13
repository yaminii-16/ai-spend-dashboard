import { addDays, diffDays, monthKeys } from './dates';
import type { DateRange, Txn } from './types';

export const sumBy = (list: Txn[], type: Txn['type']) => list.reduce((x, t) => (t.type === type ? x + t.inr : x), 0);
export const countBy = (list: Txn[], type: Txn['type']) => list.filter(t => t.type === type).length;
export const total = (list: Txn[]) => list.reduce((x, t) => x + t.inr, 0);

export function inRange(list: Txn[], range: DateRange): Txn[] {
  const from = range.from || '0000-00-00';
  const to = range.to || '9999-12-31';
  return list.filter(t => t.date >= from && t.date <= to);
}

/** Newest first (or oldest first); ties keep sheet order. */
export function sortByDate(list: Txn[], asc: boolean): Txn[] {
  return list.slice().sort((a, b) => {
    const c = a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    return asc ? c || a.id - b.id : -c || b.id - a.id;
  });
}

export interface ToolSummary {
  tool: string;
  sub: number;
  topup: number;
  n: number;
  accounts: number;
}

/** One row per tool, biggest spender first. Tools with no payments in the list are kept, with zeros. */
export function perTool(list: Txn[], tools: string[]): ToolSummary[] {
  return tools
    .map(tool => {
      const l = list.filter(t => t.tool === tool);
      return { tool, sub: sumBy(l, 'sub'), topup: sumBy(l, 'topup'), n: l.length, accounts: new Set(l.map(t => t.account)).size };
    })
    .sort((a, b) => b.sub + b.topup - (a.sub + a.topup));
}

export interface Bucket {
  key: string;
  sub: number;
  topup: number;
  n: number;
}

export const isDailyRange = (range: DateRange) => !!(range.from && range.to && diffDays(range.from, range.to) <= 45);

/**
 * Spend per month, or per day for a range of 45 days or less. Empty months in the range are included
 * so the chart has no gaps.
 */
export function buckets(list: Txn[], range: DateRange, all: Txn[], today: string): Bucket[] {
  const first = all.reduce((m, t) => (t.date < m ? t.date : m), '9999');
  const last = all.reduce((m, t) => (t.date > m ? t.date : m), '0');
  const add = (map: Map<string, Bucket>, key: string, t: Txn) => {
    const b = map.get(key);
    if (!b) return;
    if (t.type === 'sub') b.sub += t.inr;
    else b.topup += t.inr;
    b.n++;
  };
  if (isDailyRange(range)) {
    const map = new Map<string, Bucket>();
    for (let i = 0; i <= diffDays(range.from, range.to); i++) map.set(addDays(range.from, i), { key: addDays(range.from, i), sub: 0, topup: 0, n: 0 });
    list.forEach(t => add(map, t.date, t));
    return [...map.values()];
  }
  const from = range.from && range.from > first ? range.from : first;
  const maxEnd = last > today ? last : today;
  const to = range.to ? (range.to < maxEnd ? range.to : maxEnd) : last;
  let fk = from.slice(0, 7);
  let tk = to.slice(0, 7);
  if (tk < fk) tk = fk;
  const keys = monthKeys(fk, tk);
  const map = new Map<string, Bucket>(keys.map(k => [k, { key: k, sub: 0, topup: 0, n: 0 }]));
  list.forEach(t => add(map, t.date.slice(0, 7), t));
  return keys.map(k => map.get(k)!);
}
