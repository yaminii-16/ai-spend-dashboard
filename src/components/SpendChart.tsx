import type { Bucket } from '../lib/aggregate';
import { dayLabel, dayShort, monthLong, monthShort } from '../lib/dates';
import { rs } from '../lib/format';

interface Props {
  title: string;
  data: Bucket[];
  daily: boolean;
  /** Which series to draw. Used by the tool view's subscriptions-only and top-ups-only switch. */
  show: 'all' | 'sub' | 'topup';
}

const HEIGHT = 170;

export function SpendChart({ title, data, daily, show }: Props) {
  const val = (b: Bucket) => (show === 'topup' ? 0 : b.sub) + (show === 'sub' ? 0 : b.topup);
  const max = Math.max(1, ...data.map(val));
  const h = (v: number) => (v > 0 ? Math.max(2, Math.round((v / max) * HEIGHT)) : 0);
  const step = daily ? (data.length <= 10 ? 1 : 5) : 3;
  const label = (b: Bucket, i: number) => (i % step === 0 || (!daily && data.length <= 8) ? (daily ? dayShort(b.key) : monthShort(b.key)) : '');

  return (
    <section className="card">
      <div className="card-head">
        <h2>{title}</h2>
        <div className="legend">
          {show !== 'topup' && (
            <span>
              <i style={{ background: 'var(--yellow)' }} />
              Subscriptions
            </span>
          )}
          {show !== 'sub' && (
            <span>
              <i style={{ background: 'var(--blue)' }} />
              Top-ups
            </span>
          )}
        </div>
      </div>
      <div className="chart">
        {data.map(b => (
          <div className="bar" key={b.key} title={`${daily ? dayLabel(b.key) : monthLong(b.key)}: subscriptions ${rs(b.sub)}, top-ups ${rs(b.topup)}`}>
            <div className="bar-topup" style={{ height: show === 'sub' ? 0 : h(b.topup) }} />
            <div className="bar-sub" style={{ height: show === 'topup' ? 0 : h(b.sub) }} />
          </div>
        ))}
      </div>
      <div className="axis">
        {data.map((b, i) => (
          <div key={b.key}>{label(b, i)}</div>
        ))}
      </div>
    </section>
  );
}
