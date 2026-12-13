import { addDays, daysInMonth, diffDays, iso, dayLabel } from './dates';
import { rs } from './format';
import type { ReminderItem, ReminderResult, ReminderRule, Txn } from './types';

/** Next and previous due dates for a rule, relative to today. Short months use their last day. */
export function occurrences(rule: ReminderRule, today: string): { next: string; prev: string } {
  const ty = Number(today.slice(0, 4));
  const tm = Number(today.slice(5, 7));
  const cand = (y: number, m: number) => iso(y, m, Math.min(rule.day, daysInMonth(y, m)));
  if (rule.month === 0) {
    const c = cand(ty, tm);
    const nm: [number, number] = tm === 12 ? [ty + 1, 1] : [ty, tm + 1];
    const pm: [number, number] = tm === 1 ? [ty - 1, 12] : [ty, tm - 1];
    return c >= today ? { next: c, prev: cand(...pm) } : { next: cand(...nm), prev: c };
  }
  const c = cand(ty, rule.month);
  return c >= today ? { next: c, prev: cand(ty - 1, rule.month) } : { next: cand(ty + 1, rule.month), prev: c };
}

/**
 * Work out what is due today, what was due in the last 7 days (and whether the payment shows up
 * in the sheet), and what is coming in the next 14 days.
 */
export function buildReminders(rules: ReminderRule[], txns: Txn[], today: string, skipped: string[] = []): ReminderResult {
  const items: ReminderItem[] = rules.map(rule => {
    const { next, prev } = occurrences(rule, today);
    const subs = txns.filter(t => t.type === 'sub' && t.tool === rule.tool && t.account === rule.account);
    const last = subs.reduce<Txn | null>((best, t) => (!best || t.date >= best.date ? t : best), null);
    const logged = subs.some(t => t.date >= addDays(prev, -5) && t.date <= today);
    return {
      rule,
      next,
      prev,
      daysTo: diffDays(today, next),
      daysAgo: diffDays(prev, today),
      logged,
      lastPaid: last ? `Last paid ${rs(last.inr)} on ${dayLabel(last.date)}` : 'No payment logged yet in the sheet'
    };
  });
  const dueToday = items.filter(i => i.daysTo === 0);
  const recent = items.filter(i => i.daysAgo >= 1 && i.daysAgo <= 7).sort((a, b) => a.daysAgo - b.daysAgo);
  const upcoming = items.filter(i => i.daysTo >= 1 && i.daysTo <= 14).sort((a, b) => a.daysTo - b.daysTo);
  return { dueToday, recent, upcoming, badge: dueToday.length + recent.filter(i => !i.logged).length, skipped };
}
