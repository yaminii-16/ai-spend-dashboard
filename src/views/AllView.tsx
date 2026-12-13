import { useState } from 'react';
import { sortByDate, total } from '../lib/aggregate';
import { dayLabel } from '../lib/dates';
import { paid, rs } from '../lib/format';
import type { Txn } from '../lib/types';

export function AllView({ rows }: { rows: Txn[] }) {
  const [asc, setAsc] = useState(false);
  const list = sortByDate(rows, asc);

  return (
    <section className="card">
      <div className="card-head">
        <h2>All Transactions</h2>
        <button className="btn big" onClick={() => setAsc(a => !a)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
          </svg>
          Date: {asc ? 'Oldest first' : 'Newest first'}
        </button>
      </div>
      <div className="tablewrap" style={{ maxHeight: 1200 }}>
        <table className="t">
          <thead>
            <tr>
              <th style={{ width: '11%' }}>Date</th>
              <th style={{ width: '13%' }}>AI tool</th>
              <th style={{ width: '11%' }}>Type</th>
              <th style={{ width: '8%' }}>Plan</th>
              <th style={{ width: '21%' }}>Account</th>
              <th className="r" style={{ width: '11%' }}>Paid</th>
              <th className="r" style={{ width: '12%' }}>Amount in rupees</th>
              <th style={{ width: '13%' }}>Notes</th>
            </tr>
          </thead>
          <tbody>
            {list.map(t => (
              <tr key={t.id}>
                <td className="nw">{dayLabel(t.date)}</td>
                <td className="strong">{t.tool}</td>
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
              <td /><td /><td /><td /><td />
              <td className="r">{rs(total(list))}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
