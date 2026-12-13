import { useMemo, useState } from 'react';
import { Kpis } from '../components/Kpis';
import { SpendChart } from '../components/SpendChart';
import { buckets, countBy, isDailyRange, sortByDate, sumBy, total } from '../lib/aggregate';
import { dayLabel, dayShort } from '../lib/dates';
import { compact, dash, paid, rs } from '../lib/format';
import type { DateRange, ReminderRule, Txn } from '../lib/types';

type Show = 'all' | 'sub' | 'topup';

interface Props {
  tool: string;
  all: Txn[];
  rows: Txn[];
  range: DateRange;
  today: string;
  rules: ReminderRule[];
}

const ordinalDay = (n: number) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0] ?? 'th');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function ToolView({ tool, all, rows, range, today, rules }: Props) {
  const [show, setShow] = useState<Show>('all');
  const [account, setAccount] = useState('');

  const toolRows = useMemo(() => rows.filter(t => t.tool === tool), [rows, tool]);
  const typed = useMemo(() => toolRows.filter(t => show === 'all' || t.type === show), [toolRows, show]);
  const byAccount = useMemo(() => {
    const m = new Map<string, Txn[]>();
    typed.forEach(t => m.set(t.account, [...(m.get(t.account) ?? []), t]));
    return [...m.entries()].sort((a, b) => total(b[1]) - total(a[1]));
  }, [typed]);

  const selected = byAccount.some(([a]) => a === account) ? account : '';
  const cur = selected ? typed.filter(t => t.account === selected) : typed;
  const sub = sumBy(cur, 'sub');
  const top = sumBy(cur, 'topup');
  const last = cur.reduce((m, t) => (t.date > m ? t.date : m), '');
  const daily = isDailyRange(range);
  const series = buckets(cur, range, all.filter(t => t.tool === tool), today);
  const log = sortByDate(cur, false);

  const renews = (acct: string) => {
    const l = rules.filter(r => r.tool === tool && r.account === acct);
    return l.length ? l.map(r => (r.month ? `${ordinalDay(r.day)} ${MONTHS[r.month - 1].slice(0, 3)}, yearly` : `${ordinalDay(r.day)}, monthly`)).join(' · ') : 'Not set';
  };

  return (
    <>
      <section className="card filters">
        <div className="row">
          <div className="lbl">Show spend for</div>
          <div className="seg">
            {([['all', 'All'], ['sub', 'Subscriptions only'], ['topup', 'Top-ups only']] as [Show, string][]).map(([k, label]) => (
              <button key={k} className={show === k ? 'on' : ''} onClick={() => setShow(k)}>{label}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="lbl">Accounts this tool is on</div>
          <div className="pills">
            <button className={`pill ${selected === '' ? 'on' : ''}`} onClick={() => setAccount('')}>
              All accounts <b>· {compact(total(typed))}</b>
            </button>
            {byAccount.map(([a, l]) => (
              <button key={a} className={`pill ${selected === a ? 'on' : ''}`} onClick={() => setAccount(a)}>
                {a} <b>· {compact(total(l))}</b>
              </button>
            ))}
          </div>
        </div>
      </section>

      {toolRows.length === 0 && <div className="notice">No payments for {tool} between the dates picked. Pick another range, or choose Maximum to see everything.</div>}

      <Kpis
        items={[
          { label: 'Total spend', value: compact(sub + top), sub: rs(sub + top) },
          { label: 'Subscriptions', value: compact(sub), sub: `${countBy(cur, 'sub')} payments` },
          { label: 'Top-ups', value: compact(top), sub: `${countBy(cur, 'topup')} payments` },
          { label: 'Last payment', value: last ? dayShort(last) : '–', sub: last ? dayLabel(last) : 'none in this range' }
        ]}
      />
      <SpendChart title={`${daily ? 'Daily' : 'Monthly'} spend · ${selected || 'all accounts'}`} data={series} daily={daily} show={show} />

      <section className="card">
        <h2>Spend by account</h2>
        <div className="tablewrap">
          <table className="t">
            <thead>
              <tr>
                <th style={{ width: '28%' }}>Account</th>
                <th className="r" style={{ width: '13%' }}>Subscriptions</th>
                <th className="r" style={{ width: '13%' }}>Top-ups</th>
                <th className="r" style={{ width: '13%' }}>Total</th>
                <th className="r" style={{ width: '7%' }}>Txns</th>
                <th style={{ width: '14%' }}>Renews</th>
                <th style={{ width: '12%' }}>Last payment</th>
              </tr>
            </thead>
            <tbody>
              {byAccount.map(([a, l]) => (
                <tr key={a}>
                  <th scope="row"><button className="lk" onClick={() => setAccount(a)}>{a}</button></th>
                  <td className="r">{dash(sumBy(l, 'sub'))}</td>
                  <td className="r">{dash(sumBy(l, 'topup'))}</td>
                  <td className="r strong">{dash(total(l))}</td>
                  <td className="r">{l.length}</td>
                  <td className="small">{renews(a)}</td>
                  <td style={{ fontSize: 12 }}>{dayLabel(l.reduce((m, t) => (t.date > m ? t.date : m), ''))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>All accounts</td>
                <td className="r">{rs(sumBy(typed, 'sub'))}</td>
                <td className="r">{rs(sumBy(typed, 'topup'))}</td>
                <td className="r">{rs(total(typed))}</td>
                <td className="r">{typed.length}</td>
                <td />
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Transaction log</h2>
        <div className="tablewrap" style={{ maxHeight: 460 }}>
          <table className="t">
            <thead>
              <tr>
                <th style={{ width: '12%' }}>Date</th>
                <th style={{ width: '13%' }}>Type</th>
                <th style={{ width: '9%' }}>Plan</th>
                <th style={{ width: '23%' }}>Account</th>
                <th className="r" style={{ width: '11%' }}>Paid</th>
                <th className="r" style={{ width: '12%' }}>Amount in rupees</th>
                <th style={{ width: '20%' }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {log.map(t => (
                <tr key={t.id}>
                  <td className="nw">{dayLabel(t.date)}</td>
                  <td><span className={`chip ${t.type}`}>{t.type === 'sub' ? 'Subscription' : 'Top-up'}</span></td>
                  <td>{t.type === 'topup' ? '–' : t.plan || 'Not set'}</td>
                  <td style={{ fontSize: 12.5 }}>{t.account}</td>
                  <td className="r">{paid(t.currency, t.amount)}</td>
                  <td className="r strong">{rs(t.inr)}</td>
                  <td className="small">{t.note || '–'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td /><td /><td /><td />
                <td className="r">{rs(total(log))}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  );
}
