"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Plus, Printer, X } from "lucide-react";
import { billNumber, billTotals, PAYMENT_METHODS } from "@/lib/business";
import { useEditor } from "../EditorContext";
import { dayLabel, inMonth, money, monthLabel, today, total } from "./format";

const ITEM = { name: "", qty: 1, rate: "" };

export default function BillsView({ bills, month, setMonth, change }) {
  // GST details carry over from the latest bill, so they are typed only once.
  const blank = (list = bills) => {
    const last = list.at(-1);
    return { date: today(), customer: "", phone: "", items: [{ ...ITEM }], discount: "", gstRate: last?.gstRate || "", gstin: last?.gstin || "", method: PAYMENT_METHODS[0] };
  };
  const [form, setForm] = useState(() => blank());
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const open = bills.find((b) => b.id === openId);
  const rows = inMonth(bills, month).sort((a, b) => b.number - a.number);
  const billed = total(rows.filter((b) => !b.cancelled).map((b) => ({ amount: b.total })));
  const totals = billTotals(form);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setItem = (index, key, value) =>
    setForm({ ...form, items: form.items.map((item, i) => (i === index ? { ...item, [key]: value } : item)) });

  const run = async (payload) => {
    setBusy(true);
    setError("");
    try {
      return await change(payload);
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const fresh = await run({ action: "save", type: "bills", record: form });
    if (!fresh) return;
    setMonth(form.date.slice(0, 7));
    setOpenId(form.id || fresh.bills.at(-1).id);
    setForm(blank(fresh.bills));
    window.scrollTo({ top: 0 });
  };

  const edit = (bill) => {
    setForm({ ...bill, discount: bill.discount || "", gstRate: bill.gstRate || "" });
    setOpenId(null);
    window.scrollTo({ top: 0 });
  };

  const toggleCancel = (bill) => {
    if (!bill.cancelled && !window.confirm(`Cancel bill ${billNumber(bill)} of ${money(bill.total)}? It will no longer count as revenue.`)) return;
    run({ action: "save", type: "bills", record: { ...bill, cancelled: !bill.cancelled } });
  };

  if (open) return <BillSheet bill={open} onBack={() => setOpenId(null)} onEdit={() => edit(open)} />;

  return (
    <>
      <form className="adm-card adm-form" onSubmit={submit}>
        <h2>{form.id ? `Edit bill ${billNumber(form)}` : "New bill"}</h2>
        <div className="adm-fields">
          <label>Date<input type="date" required value={form.date} onChange={set("date")} /></label>
          <label>Customer name<input type="text" required minLength={2} maxLength={100} value={form.customer} onChange={set("customer")} /></label>
          <label>Customer phone<input type="tel" maxLength={30} placeholder="Optional" value={form.phone} onChange={set("phone")} /></label>
          <label>
            Paid by
            <select value={form.method} onChange={set("method")}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select>
          </label>
        </div>

        <div className="adm-items">
          {form.items.map((item, i) => (
            <div key={i}>
              <label>Item or service<input type="text" required maxLength={150} value={item.name} onChange={(e) => setItem(i, "name", e.target.value)} /></label>
              <label>Qty<input type="number" inputMode="decimal" required min="0.001" step="any" value={item.qty} onChange={(e) => setItem(i, "qty", e.target.value)} /></label>
              <label>Rate (₹)<input type="number" inputMode="decimal" required min="0.01" step="0.01" value={item.rate} onChange={(e) => setItem(i, "rate", e.target.value)} /></label>
              <button type="button" className="adm-icon" aria-label={`Remove item ${i + 1}`} disabled={form.items.length === 1}
                onClick={() => setForm({ ...form, items: form.items.filter((_, k) => k !== i) })}><X size={15} /></button>
            </div>
          ))}
          <button type="button" className="adm-link adm-add" onClick={() => setForm({ ...form, items: [...form.items, { ...ITEM }] })}><Plus size={14} /> Add another item</button>
        </div>

        <div className="adm-fields">
          <label>Discount (₹)<input type="number" inputMode="decimal" min="0" step="0.01" placeholder="0" value={form.discount} onChange={set("discount")} /></label>
          <label>GST %<input type="number" inputMode="decimal" min="0" max="100" step="any" placeholder="0" value={form.gstRate} onChange={set("gstRate")} /></label>
          <label>Your GSTIN<input type="text" maxLength={15} placeholder="Optional" value={form.gstin} onChange={set("gstin")} /></label>
          <div className="adm-sum">Bill total<strong>{money(totals.total)}</strong></div>
        </div>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-actions">
          <button type="submit" className="adm-primary" disabled={busy}>{busy ? "Saving…" : "Save and preview"}</button>
          {form.id && <button type="button" className="adm-secondary" onClick={() => setForm(blank())}>Cancel edit</button>}
        </div>
      </form>

      <section className="adm-card">
        <div className="adm-card-head"><h2>{monthLabel(month)}</h2><strong>Total {money(billed)}</strong></div>
        {rows.length === 0 ? (
          <p className="adm-empty">No bills in this month.</p>
        ) : (
          <div className="adm-scroll">
            <table>
              <thead><tr><th>Bill no.</th><th>Date</th><th>Customer</th><th>Paid by</th><th className="num">Total</th><th><span className="adm-sr">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((bill) => (
                  <tr key={bill.id}>
                    <td className="nowrap">{billNumber(bill)}</td>
                    <td className="nowrap">{dayLabel(bill.date)}</td>
                    <td>{bill.customer}</td>
                    <td className="nowrap">{bill.cancelled ? "Cancelled" : bill.method}</td>
                    <td className="num">{bill.cancelled ? <s>{money(bill.total)}</s> : money(bill.total)}</td>
                    <td className="nowrap">
                      <button type="button" className="adm-icon" aria-label={`Preview and print ${billNumber(bill)}`} onClick={() => setOpenId(bill.id)}><Printer size={15} /></button>
                      {!bill.cancelled && <button type="button" className="adm-icon" aria-label={`Edit ${billNumber(bill)}`} onClick={() => edit(bill)}><Pencil size={15} /></button>}
                      <button type="button" className="adm-link" disabled={busy} onClick={() => toggleCancel(bill)}>{bill.cancelled ? "Restore" : "Cancel"}</button>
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

function BillSheet({ bill, onBack, onEdit }) {
  const { siteConfig } = useEditor();
  const { theme, brand, atelierDetails: shop = {} } = siteConfig;

  // The page title becomes the file name when the bill is saved as a PDF.
  useEffect(() => {
    const previous = document.title;
    document.title = `${billNumber(bill)} ${bill.customer}`;
    return () => {
      document.title = previous;
    };
  }, [bill]);

  return (
    <>
      <h2 className="adm-noprint">Preview of bill {billNumber(bill)}</h2>
      <article className="adm-bill">
        <header>
          <div>
            {theme?.logoMode === "image" && theme?.logoImage ? <img src={theme.logoImage} alt={brand} /> : <h2>{brand}</h2>}
            <p>{shop.address}</p>
            <p>{[shop.phone, shop.email].filter(Boolean).join(" · ")}</p>
            {bill.gstin && <p>GSTIN: {bill.gstin}</p>}
          </div>
          <div className="num">
            <h3>{bill.cancelled ? "CANCELLED BILL" : "Bill"}</h3>
            <p>No. {billNumber(bill)}</p>
            <p>{dayLabel(bill.date)}</p>
          </div>
        </header>
        <p className="adm-billto"><strong>{bill.customer}</strong>{bill.phone && <><br />{bill.phone}</>}</p>
        <table>
          <thead><tr><th>Item</th><th className="num">Qty</th><th className="num">Rate</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {bill.items.map((item, i) => (
              <tr key={i}><td>{item.name}</td><td className="num">{item.qty}</td><td className="num">{money(item.rate)}</td><td className="num">{money(Math.round(item.qty * item.rate * 100) / 100)}</td></tr>
            ))}
          </tbody>
        </table>
        <dl>
          <div><dt>Subtotal</dt><dd>{money(bill.subtotal)}</dd></div>
          {bill.discount > 0 && <div><dt>Discount</dt><dd>−{money(bill.discount)}</dd></div>}
          {bill.gst > 0 && <div><dt>GST {bill.gstRate}%</dt><dd>{money(bill.gst)}</dd></div>}
          <div className="adm-grand"><dt>Total</dt><dd>{money(bill.total)}</dd></div>
          <div><dt>Paid by</dt><dd>{bill.method}</dd></div>
        </dl>
        <footer>Thank you for shopping with {brand}.</footer>
      </article>
      <div className="adm-actions adm-noprint adm-printbar">
        <button type="button" className="adm-secondary" onClick={onBack}><ArrowLeft size={15} /> Back to bills</button>
        {!bill.cancelled && <button type="button" className="adm-secondary" onClick={onEdit}><Pencil size={15} /> Edit</button>}
        <button type="button" className="adm-primary" onClick={() => window.print()}><Printer size={15} /> Print</button>
      </div>
    </>
  );
}
