"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { PAYMENT_METHODS } from "@/lib/business";
import { dayLabel, inMonth, money, monthLabel, today, total } from "./format";

/** Daily entry form + month list, used for both expenses and revenue. */
export default function EntriesView({ type, noun, categoryLabel, categories, entries, month, setMonth, change }) {
  const blank = () => ({ date: today(), category: categories[0], note: "", amount: "", method: PAYMENT_METHODS[0] });
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = inMonth(entries, month).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const run = async (payload) => {
    setBusy(true);
    setError("");
    try {
      await change(payload);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!(await run({ action: "save", type, record: form }))) return;
    setMonth(form.date.slice(0, 7)); // show the month the entry went into
    setForm({ ...blank(), date: form.id ? today() : form.date });
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${noun} of ${money(row.amount)} (${row.category}, ${dayLabel(row.date)})?`)) return;
    if ((await run({ action: "delete", type, id: row.id })) && form.id === row.id) setForm(blank());
  };

  return (
    <>
      <form className="adm-card adm-form" onSubmit={submit}>
        <h2>{form.id ? `Edit ${noun}` : `Add ${noun}`}</h2>
        <div className="adm-fields">
          <label>Date<input type="date" required value={form.date} onChange={set("date")} /></label>
          <label>
            {categoryLabel}
            <select value={form.category} onChange={set("category")}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>Amount (₹)<input type="number" inputMode="decimal" min="0.01" step="0.01" required value={form.amount} onChange={set("amount")} /></label>
          <label>
            Paid by
            <select value={form.method} onChange={set("method")}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <label className="adm-wide">Note<input type="text" maxLength={200} placeholder="Optional" value={form.note} onChange={set("note")} /></label>
        </div>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-actions">
          <button type="submit" className="adm-primary" disabled={busy}>{busy ? "Saving…" : form.id ? "Save changes" : `Add ${noun}`}</button>
          {form.id && <button type="button" className="adm-secondary" onClick={() => setForm(blank())}>Cancel</button>}
        </div>
      </form>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>{monthLabel(month)}</h2>
          <strong>Total {money(total(rows))}</strong>
        </div>
        {rows.length === 0 ? (
          <p className="adm-empty">No {noun} entries in this month.</p>
        ) : (
          <div className="adm-scroll">
            <table>
              <thead><tr><th>Date</th><th>{categoryLabel}</th><th>Note</th><th>Paid by</th><th className="num">Amount</th><th><span className="adm-sr">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="nowrap">{dayLabel(row.date)}</td>
                    <td>{row.category}</td>
                    <td>{row.note || "–"}</td>
                    <td className="nowrap">{row.method}</td>
                    <td className="num">{money(row.amount)}</td>
                    <td className="nowrap">
                      {row.billId ? <small>From Bills</small> : <>
                      <button type="button" className="adm-icon" aria-label={`Edit ${row.category} ${money(row.amount)}`} onClick={() => { setForm({ ...row }); window.scrollTo({ top: 0 }); }}><Pencil size={15} /></button>
                      <button type="button" className="adm-icon" aria-label={`Delete ${row.category} ${money(row.amount)}`} disabled={busy} onClick={() => remove(row)}><Trash2 size={15} /></button>
                      </>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
