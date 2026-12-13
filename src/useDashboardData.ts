import { useEffect, useMemo, useState } from 'react';
import { fetchLiveRate, type LiveRate } from './lib/fx';
import starterCsv from '../reminders-template.csv?raw';
import { fetchReminders, fetchTransactions, parseReminders, type ParsedReminders } from './lib/sheet';
import { buildReminders } from './lib/reminders';
import { todayISO } from './lib/dates';
import { total } from './lib/aggregate';
import type { ReminderResult, ReminderRule, Txn } from './lib/types';

export interface DashboardData {
  status: 'loading' | 'ready' | 'error';
  error: string;
  txns: Txn[];
  tools: string[];
  accounts: string[];
  firstDate: string;
  lastDate: string;
  grandTotal: number;
  today: string;
  reminders: ReminderResult | null;
  /** Reminder rules read from the Reminders tab (empty if the tab is missing). */
  rules: ReminderRule[];
  /** True when the sheet has no Reminders tab yet, so the built-in starter list is used. */
  noRemindersTab: boolean;
  rate: LiveRate | null;
  reload: () => void;
}

export function useDashboardData(): DashboardData {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [parsed, setParsed] = useState<ParsedReminders | null>(null);
  const [rate, setRate] = useState<LiveRate | null>(null);
  const [starter, setStarter] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    (async () => {
      try {
        const t = await fetchTransactions();
        if (cancelled) return;
        if (!t.length) throw new Error('The All Transactions tab has no payments. Check the tab name and the sharing setting.');
        const tools = [...new Set(t.map(x => x.tool))];
        const accounts = [...new Set(t.map(x => x.account))];
        const r = await fetchReminders(tools, accounts);
        if (cancelled) return;
        setTxns(t);
        setParsed(r ?? parseReminders(starterCsv, tools, accounts));
        setStarter(!r);
        setStatus('ready');
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : String(e));
        setStatus('error');
      }
    })();
    fetchLiveRate().then(r => !cancelled && setRate(r)).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [nonce]);

  const today = todayISO();
  return useMemo(() => {
    const tools = [...new Set(txns.map(t => t.tool))];
    const accounts = [...new Set(txns.map(t => t.account))];
    const dates = txns.map(t => t.date).sort();
    return {
      status,
      error,
      txns,
      tools,
      accounts,
      firstDate: dates[0] ?? '',
      lastDate: dates[dates.length - 1] ?? '',
      grandTotal: total(txns),
      today,
      rules: parsed?.rules ?? [],
      reminders: parsed ? buildReminders(parsed.rules, txns, today, parsed.skipped) : null,
      noRemindersTab: status === 'ready' && starter,
      rate,
      reload: () => setNonce(n => n + 1)
    };
  }, [txns, status, error, parsed, starter, rate, today]);
}
