import { useMemo, useState } from 'react';
import { MF, PRESETS, dayLabel, daysInMonth, dow, iso, presetRange, shiftMonth } from '../lib/dates';

export interface Range {
  from: string;
  to: string;
  preset: string;
}

export const ALL_TIME: Range = { from: '', to: '', preset: 'max' };

interface Props {
  range: Range;
  onApply: (r: Range) => void;
  txnDays: Set<string>;
  firstDate: string;
  lastDate: string;
  today: string;
}

export function rangeText(r: Range, firstDate: string, lastDate: string) {
  if (!r.from) return `${dayLabel(firstDate)} – ${dayLabel(lastDate)}`;
  return r.from === r.to ? dayLabel(r.from) : `${dayLabel(r.from)} – ${dayLabel(r.to)}`;
}

export function RangePicker({ range, onApply, txnDays, firstDate, lastDate, today }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Range>(range);
  const [cal, setCal] = useState('');

  const label = range.preset === 'custom' ? (range.from === range.to ? dayLabel(range.from) : 'Custom range') : (PRESETS.find(p => p[0] === range.preset)?.[1] ?? 'Maximum');
  const leftKey = cal || shiftMonth((draft.to || range.to || lastDate).slice(0, 7), -1);
  const rightKey = shiftMonth(leftKey, 1);

  const toggle = () => {
    if (!open) {
      setDraft(range);
      setCal('');
    }
    setOpen(o => !o);
  };

  const pick = (date: string) => {
    let a = draft.from;
    let b = draft.to;
    if (!a || (a && b)) {
      a = date;
      b = '';
    } else if (date < a) {
      b = a;
      a = date;
    } else {
      b = date;
    }
    setDraft({ from: a, to: b, preset: 'custom' });
  };

  const apply = () => {
    let a = draft.from;
    let b = draft.to;
    if (a && !b) b = a;
    if (!a && b) a = b;
    if (a && b && a > b) [a, b] = [b, a];
    onApply({ from: a, to: b, preset: a ? draft.preset : 'max' });
    setOpen(false);
  };

  const grid = (key: string) => {
    const y = Number(key.slice(0, 4));
    const m = Number(key.slice(5, 7));
    const cells = [];
    for (let i = 0; i < dow(iso(y, m, 1)); i++) cells.push(<button key={`b${i}`} className="blank" tabIndex={-1} aria-hidden="true" />);
    const f = draft.from;
    const t = draft.to || draft.from;
    for (let d = 1; d <= daysInMonth(y, m); d++) {
      const date = iso(y, m, d);
      const edge = f && (date === f || date === t);
      const inside = f && date >= f && date <= t;
      const cls = [edge ? 'edge' : inside ? 'inside' : '', txnDays.has(date) ? 'has' : '', date === today ? 'today' : ''].join(' ');
      cells.push(
        <button key={date} className={cls} onClick={() => pick(date)}>
          {d}
          <i />
        </button>
      );
    }
    return cells;
  };

  const monthTitle = (key: string) => `${MF[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;
  const sub = useMemo(() => rangeText(range, firstDate, lastDate), [range, firstDate, lastDate]);

  return (
    <div className="picker-wrap">
      <button className="picker-btn" onClick={toggle} aria-expanded={open}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 11h18" />
        </svg>
        <span>
          <span className="a">{label}</span>
          <span className="b">{sub}</span>
        </span>
      </button>
      {open && (
        <div className="picker" role="dialog" aria-label="Choose a date range">
          <div className="presets">
            {PRESETS.map(([key, text]) => (
              <button
                key={key}
                className={draft.preset === key ? 'on' : ''}
                onClick={() => {
                  const [a, b] = presetRange(key, today);
                  setDraft({ from: a, to: b, preset: key });
                  setCal(b ? shiftMonth(b.slice(0, 7), -1) : '');
                }}
              >
                {text}
              </button>
            ))}
          </div>
          <div className="cal-side">
            <div className="cal-nav">
              <button onClick={() => setCal(shiftMonth(leftKey, -1))} aria-label="Previous month">‹</button>
              <button onClick={() => setCal(shiftMonth(leftKey, 1))} aria-label="Next month">›</button>
            </div>
            <div className="cal-months">
              {[leftKey, rightKey].map(k => (
                <div className="cal-month" key={k}>
                  <div className="cal-title">{monthTitle(k)}</div>
                  <div className="cal-dow">
                    {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>
                  <div className="cal-grid">{grid(k)}</div>
                </div>
              ))}
            </div>
            <div className="inputs">
              <label>
                From
                <input type="date" value={draft.from} onChange={e => setDraft({ ...draft, from: e.target.value, preset: 'custom' })} />
              </label>
              <label>
                To
                <input type="date" value={draft.to} onChange={e => setDraft({ ...draft, to: e.target.value, preset: 'custom' })} />
              </label>
            </div>
            <div className="picker-foot">
              <button className="btn plain" onClick={() => setDraft(ALL_TIME)}>Clear</button>
              <div className="grp">
                <button className="btn plain" onClick={toggle}>Cancel</button>
                <button className="btn primary" onClick={apply}>Apply</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
