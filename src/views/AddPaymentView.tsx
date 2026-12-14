import { useMemo, useState } from 'react';
import { ADD_PAYMENT_URL } from '../config';
import { todayISO } from '../lib/dates';
import { checkForm, findDuplicate, toPayload, type PaymentForm } from '../lib/payment';
import type { Txn } from '../lib/types';

interface Props {
  txns: Txn[];
  tools: string[];
  reload: () => void;
}

const OTHER = '__other__';
const PASS_KEY = 'addPaymentPasscode';

/** A dropdown of known values with an "Other" choice that opens a text box. */
function Choice({ label, options, value, onChange, otherLabel }: { label: string; options: string[]; value: string; onChange: (v: string) => void; otherLabel: string }) {
  const [other, setOther] = useState(false);
  const known = options.includes(value);
  const showText = other || (value !== '' && !known);
  return (
    <label className="field">
      <span>{label}</span>
      <select
        value={showText ? OTHER : value}
        onChange={e => {
          if (e.target.value === OTHER) {
            setOther(true);
            onChange('');
          } else {
            setOther(false);
            onChange(e.target.value);
          }
        }}
      >
        <option value="">Choose…</option>
        {options.map(o => (
          <option key={o} value={o}>{o}</option>
        ))}
        <option value={OTHER}>{otherLabel}</option>
      </select>
      {showText && <input type="text" value={value} placeholder={otherLabel} onChange={e => onChange(e.target.value)} />}
    </label>
  );
}

export function AddPaymentView({ txns, tools, reload }: Props) {
  const empty: PaymentForm = { tool: '', account: '', type: 'sub', plan: 'Monthly', currency: 'USD', amount: '', date: todayISO(), note: '' };
  const [f, setF] = useState<PaymentForm>(empty);
  const [pass, setPass] = useState(() => sessionStorage.getItem(PASS_KEY) ?? '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dupAsked, setDupAsked] = useState(false);

  const accounts = useMemo(() => {
    const forTool = [...new Set(txns.filter(t => t.tool === f.tool).map(t => t.account))];
    return forTool.length ? forTool : [...new Set(txns.map(t => t.account))];
  }, [txns, f.tool]);

  const set = <K extends keyof PaymentForm>(k: K, v: PaymentForm[K]) => {
    setF(p => ({ ...p, [k]: v }));
    setMsg(null);
    setDupAsked(false);
  };

  if (!ADD_PAYMENT_URL) {
    return (
      <section className="card">
        <h2>Add payment is not switched on yet</h2>
        <p className="small" style={{ marginTop: 8 }}>
          The sheet's Apps Script link has not been added to the dashboard yet. Once it is, this page saves new payments straight into the All Transactions tab.
        </p>
      </section>
    );
  }

  const dup = findDuplicate(txns, f);

  const save = async () => {
    const problem = checkForm(f) || (pass.trim() ? '' : 'Enter the passcode.');
    if (problem) return setMsg({ ok: false, text: problem });
    if (dup && !dupAsked) {
      setDupAsked(true);
      return setMsg({ ok: false, text: 'This looks like a payment already in the sheet (same tool, account, date and amount). Press Save again to add it anyway.' });
    }
    setBusy(true);
    setMsg(null);
    try {
      // No headers on purpose: a plain request needs no pre-check with Google's servers.
      const res = await fetch(ADD_PAYMENT_URL, { method: 'POST', body: JSON.stringify({ ...toPayload(f), passcode: pass.trim() }) });
      const out = (await res.json()) as { ok: boolean; error?: string; row?: number };
      if (!out.ok) throw new Error(out.error || 'The sheet did not accept it.');
      sessionStorage.setItem(PASS_KEY, pass.trim());
      setMsg({ ok: true, text: `Added to the sheet (row ${out.row}). ${f.tool} · ${f.account} · ${f.date}` });
      setF(p => ({ ...p, amount: '', note: '' }));
      setDupAsked(false);
      setTimeout(reload, 1500);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the sheet. Check your internet and try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card addform">
      <div className="grid2">
        <Choice label="Tool" options={tools} value={f.tool} onChange={v => set('tool', v)} otherLabel="Other tool…" />
        <Choice label="Account" options={accounts} value={f.account} onChange={v => set('account', v)} otherLabel="Other account…" />
      </div>

      <div className="grid2">
        <div className="field">
          <span>Type</span>
          <div className="seg">
            <button className={f.type === 'sub' ? 'on' : ''} onClick={() => set('type', 'sub')}>Subscription</button>
            <button className={f.type === 'topup' ? 'on' : ''} onClick={() => set('type', 'topup')}>Top-up</button>
          </div>
        </div>
        {f.type === 'sub' && (
          <div className="field">
            <span>Plan</span>
            <div className="seg">
              <button className={f.plan === 'Monthly' ? 'on' : ''} onClick={() => set('plan', 'Monthly')}>Monthly</button>
              <button className={f.plan === 'Yearly' ? 'on' : ''} onClick={() => set('plan', 'Yearly')}>Yearly</button>
            </div>
          </div>
        )}
      </div>

      <div className="grid3">
        <div className="field">
          <span>Currency</span>
          <div className="seg">
            <button className={f.currency === 'USD' ? 'on' : ''} onClick={() => set('currency', 'USD')}>USD</button>
            <button className={f.currency === 'INR' ? 'on' : ''} onClick={() => set('currency', 'INR')}>INR</button>
          </div>
        </div>
        <label className="field">
          <span>Amount ({f.currency})</span>
          <input type="number" inputMode="decimal" min="0" step="0.01" value={f.amount} onChange={e => set('amount', e.target.value)} />
        </label>
        <label className="field">
          <span>Date paid</span>
          <input type="date" value={f.date} onChange={e => set('date', e.target.value)} />
        </label>
      </div>

      <label className="field">
        <span>Notes (optional)</span>
        <input type="text" maxLength={300} value={f.note} onChange={e => set('note', e.target.value)} />
      </label>

      <label className="field" style={{ maxWidth: 320 }}>
        <span>Passcode</span>
        <input type="password" autoComplete="off" value={pass} onChange={e => setPass(e.target.value)} />
      </label>

      {msg && <div className={msg.ok ? 'okmsg' : 'error'}>{msg.text}</div>}

      <div>
        <button className="btn primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : dupAsked ? 'Add anyway' : 'Save payment'}</button>
      </div>
    </section>
  );
}
