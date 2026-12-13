import { useState } from 'react';
import { SHEET_URL } from '../config';
import { WD, dayLabel, dow } from '../lib/dates';
import type { LiveRate } from '../lib/fx';
import type { ReminderItem, ReminderResult } from '../lib/types';

interface Props {
  rate: LiveRate | null;
  reminders: ReminderResult | null;
  noRemindersTab: boolean;
  today: string;
}

function Item({ item, chip, tone, action }: { item: ReminderItem; chip: string; tone: 'red' | 'green' | 'blue'; action: string }) {
  return (
    <div className="rem-item">
      <div className="row">
        <span className="tool">{item.rule.tool}</span>
        <span className={`chip ${tone}`}>{chip}</span>
      </div>
      <div className="acct">{item.rule.account}</div>
      <div className="last">{item.lastPaid}</div>
      <div className="act">{action}</div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="rem-empty">{text}</div>;
}

export function Header({ rate, reminders, noRemindersTab, today }: Props) {
  const [open, setOpen] = useState(false);
  const badge = reminders?.badge ?? 0;
  const dateText = `${WD[dow(today)]}, ${dayLabel(today)}`;

  return (
    <header className="header">
      <div className="brand">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </svg>
        <span>
          <b>Astrotalk</b> AI Spend Dashboard
        </span>
      </div>
      <div className="header-right">
        <div className="rate" title="USD to INR, European Central Bank rate via Frankfurter">
          <span className={rate ? 'dot' : 'dot off'} />
          <span style={{ color: 'var(--muted)' }}>USD → INR</span>
          {rate ? (
            <>
              <span className="val">₹{rate.rate}</span>
              <small>live · {dayLabel(rate.date)}</small>
            </>
          ) : (
            <small>rate unavailable</small>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <button className="rem-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>
            Reminders
            {badge > 0 && <span className="rem-badge">{badge}</span>}
          </button>
          {open && (
            <div className="rem-panel" role="dialog" aria-label="Reminders">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <div className="rem-title">Reminders</div>
                  <div className="rem-date">{dateText}</div>
                </div>
                <button className="btn" onClick={() => setOpen(false)}>
                  Close
                </button>
              </div>
              <div className="rem-list">
                {!reminders ? (
                  <div className="warn">Reminders are not available yet. Reload the page.</div>
                ) : (
                  <>
                    {noRemindersTab && (
                      <div className="warn">
                        Showing the app's starter reminders. Add a tab named Reminders to the sheet (columns: Tool, Account, Repeats, Day, Month, Notes) to manage them yourself, then reload.
                      </div>
                    )}
                    <div className="rem-head">Due today</div>
                    {reminders.dueToday.length ? (
                      reminders.dueToday.map(i => <Item key={i.rule.tool + i.rule.account} item={i} chip="Due today" tone="red" action="Send the invoice or make the payment today" />)
                    ) : (
                      <Empty text="Nothing is due today." />
                    )}
                    <div className="rem-head">Recently due, last 7 days</div>
                    {reminders.recent.length ? (
                      reminders.recent.map(i =>
                        i.logged ? (
                          <Item key={i.rule.tool + i.rule.account} item={i} chip={`${i.daysAgo} ${i.daysAgo === 1 ? 'day' : 'days'} ago`} tone="green" action="Payment found in the sheet" />
                        ) : (
                          <Item key={i.rule.tool + i.rule.account} item={i} chip="Not logged yet" tone="red" action={`Due ${dayLabel(i.prev)} · no payment in the sheet, check the invoice`} />
                        )
                      )
                    ) : (
                      <Empty text="Nothing was due in the last 7 days." />
                    )}
                    <div className="rem-head">Coming up, next 14 days</div>
                    {reminders.upcoming.length ? (
                      reminders.upcoming.map(i => (
                        <Item key={i.rule.tool + i.rule.account} item={i} chip={i.daysTo === 1 ? 'Tomorrow' : `In ${i.daysTo} days`} tone="blue" action={`Due ${dayLabel(i.next)}`} />
                      ))
                    ) : (
                      <Empty text="Nothing is due in the next 14 days." />
                    )}
                    {reminders.skipped.length > 0 && (
                      <div className="warn">
                        {reminders.skipped.length} {reminders.skipped.length === 1 ? 'row' : 'rows'} in the Reminders tab {reminders.skipped.length === 1 ? 'was' : 'were'} skipped:
                        <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                          {reminders.skipped.map(s => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
              <a className="ext" href={SHEET_URL} target="_blank" rel="noreferrer">
                Edit reminders in the sheet ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
