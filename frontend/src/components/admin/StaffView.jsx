"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { dayLabel, money, monthLabel, today } from "./format";

const STATUS_LABEL = { present: "Present", half: "Half day", absent: "Absent", leave: "Leave" };
const BLANK = { name: "", role: "", phone: "", salary: "", active: true };

export default function StaffView({ data, month, change }) {
  const [day, setDay] = useState(today);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const active = data.staff.filter((s) => s.active);
  const marks = data.attendance[day] || {};
  const monthDays = Object.entries(data.attendance).filter(([date]) => date.startsWith(month));
  const count = (id, status) => monthDays.filter(([, m]) => m[id] === status).length;
  // Staff who left still show in months where they have attendance.
  const summary = data.staff.filter((s) => s.active || monthDays.some(([, m]) => m[s.id]));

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
    if (await run({ action: "save", type: "staff", record: form })) setForm(BLANK);
  };
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Attendance</h2>
          <label className="adm-inline">Date <input type="date" required value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></label>
        </div>
        {active.length === 0 ? (
          <p className="adm-empty">Add your first staff member below to start marking attendance.</p>
        ) : (
          <ul className="adm-att">
            {active.map((s) => (
              <li key={s.id}>
                <span><strong>{s.name}</strong>{s.role && <small>{s.role}</small>}</span>
                <div role="group" aria-label={`Attendance of ${s.name} on ${dayLabel(day)}`}>
                  {Object.entries(STATUS_LABEL).map(([status, label]) => (
                    <button key={status} type="button" disabled={busy} aria-pressed={marks[s.id] === status}
                      onClick={() => run({ action: "attendance", id: s.id, date: day, status: marks[s.id] === status ? "" : status })}>
                      {label}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form className="adm-card adm-form" onSubmit={submit}>
        <h2>{form.id ? "Edit staff member" : "Add staff member"}</h2>
        <div className="adm-fields">
          <label>Name<input type="text" required minLength={2} maxLength={100} value={form.name} onChange={set("name")} /></label>
          <label>Role<input type="text" maxLength={80} placeholder="Tailor, Sales…" value={form.role} onChange={set("role")} /></label>
          <label>Phone<input type="tel" maxLength={30} value={form.phone} onChange={set("phone")} /></label>
          <label>Monthly salary (₹)<input type="number" inputMode="decimal" min="0" step="0.01" value={form.salary} onChange={set("salary")} /></label>
        </div>
        <div className="adm-actions">
          <button type="submit" className="adm-primary" disabled={busy}>{form.id ? "Save changes" : "Add staff"}</button>
          {form.id && <button type="button" className="adm-secondary" onClick={() => setForm(BLANK)}>Cancel</button>}
        </div>
      </form>

      {data.staff.length > 0 && (
        <section className="adm-card">
          <h2>Staff list</h2>
          <div className="adm-scroll">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Phone</th><th className="num">Monthly salary</th><th>Status</th><th><span className="adm-sr">Actions</span></th></tr></thead>
              <tbody>
                {data.staff.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td><td>{s.role || "–"}</td><td className="nowrap">{s.phone || "–"}</td>
                    <td className="num">{s.salary ? money(s.salary) : "–"}</td>
                    <td>{s.active ? "Working" : "Left"}</td>
                    <td className="nowrap">
                      <button type="button" className="adm-icon" aria-label={`Edit ${s.name}`} onClick={() => setForm({ ...s, salary: s.salary || "" })}><Pencil size={15} /></button>
                      <button type="button" className="adm-link" disabled={busy} onClick={() => run({ action: "save", type: "staff", record: { ...s, active: !s.active } })}>
                        {s.active ? "Mark as left" : "Bring back"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {summary.length > 0 && (
        <section className="adm-card">
          <h2>Attendance in {monthLabel(month)}</h2>
          <div className="adm-scroll">
            <table>
              <thead><tr><th>Name</th>{Object.values(STATUS_LABEL).map((l) => <th key={l} className="num">{l}</th>)}</tr></thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.id}><td>{s.name}</td>{Object.keys(STATUS_LABEL).map((k) => <td key={k} className="num">{count(s.id, k)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
