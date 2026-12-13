import { Kpis } from '../components/Kpis';
import { SpendChart } from '../components/SpendChart';
import { buckets, countBy, isDailyRange, perTool, sumBy, total } from '../lib/aggregate';
import type { ToolSummary } from '../lib/aggregate';
import { monthLong } from '../lib/dates';
import { compact, dash, rs } from '../lib/format';
import type { DateRange, Txn } from '../lib/types';

interface Props {
  all: Txn[];
  rows: Txn[];
  tools: string[];
  range: DateRange;
  today: string;
  openTool: (tool: string) => void;
}

export function HomeView({ all, rows, tools, range, today, openTool }: Props) {
  const sub = sumBy(rows, 'sub');
  const top = sumBy(rows, 'topup');
  const tot = sub + top;
  const pct = (v: number) => `${tot ? Math.round((v / tot) * 100) : 0}% of spend`;
  const toolRows: ToolSummary[] = perTool(rows, tools);
  const series = buckets(rows, range, all, today);
  const monthRows = monthsOf(rows);

  return (
    <>
      <Kpis
        items={[
          { label: 'Total spend', value: compact(tot), sub: rs(tot) },
          { label: 'Subscriptions', value: compact(sub), sub: `${countBy(rows, 'sub')} payments · ${pct(sub)}` },
          { label: 'Top-ups', value: compact(top), sub: `${countBy(rows, 'topup')} payments · ${pct(top)}` },
          { label: 'Transactions', value: String(rows.length), sub: `${toolRows.filter(t => t.n > 0).length} tools · ${new Set(rows.map(t => t.account)).size} accounts` }
        ]}
      />
      <SpendChart title={isDailyRange(range) ? 'Daily spend' : 'Monthly spend'} data={series} daily={isDailyRange(range)} show="all" />

      <section className="card">
        <h2>Monthly summary</h2>
        <div className="tablewrap">
          <table className="t">
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Month</th>
                <th className="r" style={{ width: '20%' }}>Subscriptions</th>
                <th className="r" style={{ width: '20%' }}>Top-ups</th>
                <th className="r" style={{ width: '20%' }}>Total spend</th>
                <th className="r" style={{ width: '18%' }}>Payments</th>
              </tr>
            </thead>
            <tbody>
              {monthRows.map(m => (
                <tr key={m.key}>
                  <th scope="row">{monthLong(m.key)}</th>
                  <td className="r">{dash(m.sub)}</td>
                  <td className="r">{dash(m.topup)}</td>
                  <td className="r strong">{dash(m.sub + m.topup)}</td>
                  <td className="r">{m.n}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className="r">{rs(sub)}</td>
                <td className="r">{rs(top)}</td>
                <td className="r">{rs(tot)}</td>
                <td className="r">{rows.length}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Per-tool summary</h2>
        <div className="tablewrap">
          <table className="t">
            <thead>
              <tr>
                <th style={{ width: '24%' }}>AI tool</th>
                <th className="r" style={{ width: '18%' }}>Subscriptions</th>
                <th className="r" style={{ width: '18%' }}>Top-ups</th>
                <th className="r" style={{ width: '18%' }}>Grand total</th>
                <th className="r" style={{ width: '10%' }}>Txns</th>
                <th className="r" style={{ width: '12%' }}>Accounts</th>
              </tr>
            </thead>
            <tbody>
              {toolRows.map(t => (
                <tr key={t.tool}>
                  <th scope="row">
                    <button className="lk" onClick={() => openTool(t.tool)}>{t.tool}</button>
                  </th>
                  <td className="r">{dash(t.sub)}</td>
                  <td className="r">{dash(t.topup)}</td>
                  <td className="r strong">{dash(t.sub + t.topup)}</td>
                  <td className="r">{t.n}</td>
                  <td className="r">{t.accounts}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>All tools</td>
                <td className="r">{rs(sub)}</td>
                <td className="r">{rs(top)}</td>
                <td className="r">{rs(total(rows))}</td>
                <td className="r">{rows.length}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  );
}

/** Month-by-month totals for the table, even when the chart is showing days. */
function monthsOf(rows: Txn[]) {
  const map = new Map<string, { key: string; sub: number; topup: number; n: number }>();
  rows.forEach(t => {
    const key = t.date.slice(0, 7);
    const b = map.get(key) ?? { key, sub: 0, topup: 0, n: 0 };
    if (t.type === 'sub') b.sub += t.inr;
    else b.topup += t.inr;
    b.n++;
    map.set(key, b);
  });
  return [...map.values()].sort((a, b) => (a.key < b.key ? 1 : -1));
}
