import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buckets, inRange, perTool, sortByDate, total } from './aggregate';
import { parseCsv } from './csv';
import { addDays, parseSheetDate, presetRange } from './dates';
import { buildReminders, occurrences } from './reminders';
import { checkForm, findDuplicate, toPayload, type PaymentForm } from './payment';
import { MODELS, modelsFor } from '../models';
import { parseHash, toHash } from '../route';
import { parseReminders, parseTransactions } from './sheet';

const txns = parseTransactions(readFileSync('fixtures/all-transactions.csv', 'utf8'));
const tools = [...new Set(txns.map(t => t.tool))];
const accounts = [...new Set(txns.map(t => t.account))];

describe('sheet data', () => {
  it('reads all 214 payments and the same total as the sheet', () => {
    expect(txns).toHaveLength(214);
    expect(Math.round(total(txns))).toBe(9610983);
  });
  it('knows the tools and accounts', () => {
    expect(tools).toHaveLength(16);
    expect(accounts).toHaveLength(12);
  });
  it('splits subscriptions and top-ups', () => {
    expect(txns.filter(t => t.type === 'sub')).toHaveLength(123);
    expect(txns.filter(t => t.type === 'topup')).toHaveLength(91);
  });
  it('turns dd/mm/yyyy into ISO dates', () => {
    expect(parseSheetDate('05/06/2024')).toBe('2024-06-05');
    expect(parseSheetDate('nonsense')).toBeNull();
  });
  it('handles quoted CSV fields', () => {
    expect(parseCsv('a,"b,c","d ""e"""\n1,2,3')).toEqual([['a', 'b,c', 'd "e"'], ['1', '2', '3']]);
  });
});

describe('aggregates', () => {
  it('filters one day', () => {
    const day = inRange(txns, { from: '2026-12-04', to: '2026-12-04' });
    expect(day).toHaveLength(3);
    expect(Math.round(total(day))).toBe(2432884);
  });
  it('ranks Lumina first', () => {
    expect(perTool(txns, tools)[0].tool).toBe('Lumina Bytedance');
  });
  it('sorts newest first and oldest first', () => {
    expect(sortByDate(txns, false)[0].date).toBe('2026-12-12');
    expect(sortByDate(txns, true)[0].date).toBe('2024-06-05');
  });
  it('buckets by month and keeps the total', () => {
    const b = buckets(txns, { from: '', to: '' }, txns, '2026-12-13');
    expect(Math.round(b.reduce((x, k) => x + k.sub + k.topup, 0))).toBe(9610983);
  });
  it('buckets a short range by day', () => {
    const b = buckets(inRange(txns, { from: '2026-12-01', to: '2026-12-07' }), { from: '2026-12-01', to: '2026-12-07' }, txns, '2026-12-13');
    expect(b).toHaveLength(7);
  });
});

describe('dates', () => {
  it('computes presets', () => {
    expect(presetRange('l7', '2026-12-13')).toEqual(['2026-12-07', '2026-12-13']);
    expect(presetRange('lmonth', '2026-12-13')).toEqual(['2026-11-01', '2026-11-30']);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('reminders', () => {
  const csv = readFileSync('reminders-template.csv', 'utf8');
  const parsed = parseReminders(csv, tools, accounts);
  it('reads every row of the template without skipping any', () => {
    expect(parsed.skipped).toEqual([]);
    expect(parsed.rules).toHaveLength(12);
  });
  it('skips and reports a mistyped tool', () => {
    const p = parseReminders('Tool,Account,Repeats,Day,Month,Notes\nSuno,aiteam@astrotalk.com,Monthly,22,,', tools, accounts);
    expect(p.rules).toHaveLength(0);
    expect(p.skipped[0]).toContain('"Suno" is not a tool');
  });
  it('finds next and previous dates', () => {
    const rule = parsed.rules.find(r => r.tool === 'Heygen')!;
    expect(occurrences(rule, '2026-12-13')).toEqual({ next: '2027-01-11', prev: '2026-12-11' });
  });
  it('matches the design on 13 Dec 2026', () => {
    const r = buildReminders(parsed.rules, txns, '2026-12-13');
    expect(r.recent.map(i => i.rule.tool + ':' + i.logged)).toEqual(['Heygen:false', 'Magnific Premium:false', 'Lumina Bytedance:true']);
    expect(r.upcoming.map(i => i.rule.tool)).toEqual(['OpenArt', 'Suno AI']);
    expect(r.badge).toBe(2);
  });
});

describe('models page', () => {
  it('only lists tools that exist in the sheet, with no empty or repeated names', () => {
    for (const [tool, groups] of Object.entries(MODELS)) {
      expect(tools).toContain(tool);
      for (const g of groups) {
        expect(g.names.length).toBeGreaterThan(0);
        expect(new Set(g.names).size).toBe(g.names.length);
      }
    }
    expect(modelsFor('Kling')).toEqual([]);
  });
  it('opens the Models page from the link', () => {
    const r = { kind: 'tool' as const, tool: 'Eleven Labs', view: 'models' as const };
    expect(parseHash(toHash(r))).toEqual(r);
    expect(parseHash('#/tool/Heygen')).toEqual({ kind: 'tool', tool: 'Heygen' });
  });
});

describe('add payment', () => {
  const form: PaymentForm = { tool: 'Envato', account: 'chatgpt@astrotalk.com', type: 'sub', plan: 'Monthly', currency: 'USD', amount: '33', date: '2026-12-05', note: '' };
  it('checks the form and builds what the sheet script expects', () => {
    expect(checkForm(form)).toBe('');
    expect(checkForm({ ...form, amount: '0' })).not.toBe('');
    expect(checkForm({ ...form, tool: ' ' })).not.toBe('');
    expect(checkForm({ ...form, date: '' })).not.toBe('');
    expect(toPayload(form)).toMatchObject({ type: 'Subscription', plan: 'Monthly', amount: 33 });
    expect(toPayload({ ...form, type: 'topup' })).toMatchObject({ type: 'Top-up', plan: '' });
  });
  it('spots a payment already in the sheet', () => {
    const t = txns.find(x => x.tool === 'Envato')!;
    const same: PaymentForm = { ...form, tool: t.tool, account: t.account, currency: t.currency, amount: String(t.amount), date: t.date };
    expect(findDuplicate(txns, same)).toBeDefined();
    expect(findDuplicate(txns, { ...same, date: '2030-01-01' })).toBeUndefined();
  });
  it('opens the Add payment page from the link', () => {
    expect(parseHash(toHash({ kind: 'add' }))).toEqual({ kind: 'add' });
  });
});
