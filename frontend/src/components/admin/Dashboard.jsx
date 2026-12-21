"use client";

import { useState } from "react";
import { revenueWithBills } from "@/lib/business";
import { compactMoney, dayLabel, daysInMonth, inMonth, money, monthLabel, today, total } from "./format";

export default function Dashboard({ data, month, onOpen }) {
  const expenses = inMonth(data.expenses, month);
  const revenue = inMonth(revenueWithBills(data), month);
  const spent = total(expenses);
  const earned = total(revenue);
  const profit = Math.round((earned - spent) * 100) / 100;

  const now = today();
  const active = data.staff.filter((s) => s.active);
  const marks = data.attendance[now] || {};
  const present = active.filter((s) => marks[s.id] === "present" || marks[s.id] === "half").length;
  const unmarked = active.filter((s) => !marks[s.id]).length;

  const days = Array.from({ length: daysInMonth(month) }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, "0")}`;
    const of = (list) => total(list.filter((item) => item.date === date));
    return { date, day: i + 1, revenue: of(revenue), expenses: of(expenses) };
  });
  const categories = [...new Set(expenses.map((e) => e.category))]
    .map((name) => ({ name, amount: total(expenses.filter((e) => e.category === name)) }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <>
      <div className="adm-tiles">
        <div className="adm-card"><span>Revenue</span><strong>{money(earned)}</strong><small>{monthLabel(month)}</small></div>
        <div className="adm-card"><span>Expenses</span><strong>{money(spent)}</strong><small>{monthLabel(month)}</small></div>
        <div className="adm-card"><span>{profit < 0 ? "Loss" : "Profit"}</span><strong>{money(Math.abs(profit))}</strong><small>Revenue minus expenses</small></div>
        <div className="adm-card">
          <span>Staff in today</span><strong>{present} of {active.length}</strong>
          <small>{unmarked ? `${unmarked} not marked yet` : dayLabel(now)}</small>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Revenue and expenses by day</h2>
          <div className="adm-legend"><span><i className="rev" />Revenue</span><span><i className="exp" />Expenses</span></div>
        </div>
        {expenses.length + revenue.length === 0 ? (
          <p className="adm-empty">
            Nothing recorded in this month yet.{" "}
            <button type="button" className="adm-link" onClick={() => onOpen("expenses")}>Add an expense</button>{" "}or{" "}
            <button type="button" className="adm-link" onClick={() => onOpen("revenue")}>add revenue</button>.
          </p>
        ) : (
          <>
            <DayChart days={days} />
            <details>
              <summary>Show as table</summary>
              <div className="adm-scroll">
                <table>
                  <thead><tr><th>Date</th><th className="num">Revenue</th><th className="num">Expenses</th></tr></thead>
                  <tbody>
                    {days.filter((d) => d.revenue || d.expenses).map((d) => (
                      <tr key={d.date}><td>{dayLabel(d.date)}</td><td className="num">{money(d.revenue)}</td><td className="num">{money(d.expenses)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      {categories.length > 0 && (
        <section className="adm-card">
          <h2>Where the money went</h2>
          <ul className="adm-bars">
            {categories.map((c) => (
              <li key={c.name} title={`${c.name}: ${money(c.amount)} (${Math.round((c.amount / spent) * 100)}% of expenses)`}>
                <span>{c.name}</span>
                <div><i style={{ width: `${(c.amount / categories[0].amount) * 100}%` }} /></div>
                <b>{money(c.amount)}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function niceStep(max) {
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough);
}

function DayChart({ days }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...days.flatMap((d) => [d.revenue, d.expenses]));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const active = hover == null ? null : days[hover];

  return (
    <div className="adm-chart" onMouseLeave={() => setHover(null)}>
      <div className="adm-plot">
        {ticks.map((t) => (
          <div key={t} className="adm-grid" style={{ bottom: `${(t / top) * 100}%` }}><span>{compactMoney(t)}</span></div>
        ))}
        <div className="adm-cols">
          {days.map((d, i) => (
            <button key={d.date} type="button" className={hover === i ? "is-hover" : ""}
              aria-label={`${dayLabel(d.date)}: revenue ${money(d.revenue)}, expenses ${money(d.expenses)}`}
              onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(i)}>
              <i className="rev" style={{ height: `${(d.revenue / top) * 100}%` }} />
              <i className="exp" style={{ height: `${(d.expenses / top) * 100}%` }} />
              {(d.day === 1 || d.day % 5 === 0) && <em>{d.day}</em>}
            </button>
          ))}
        </div>
        {active && (
          <div className="adm-tip" style={hover < days.length / 2 ? { left: `${((hover + 1) / days.length) * 100}%` } : { right: `${(1 - hover / days.length) * 100}%` }}>
            <strong>{dayLabel(active.date)}</strong>
            <span><i className="rev" />Revenue <b>{money(active.revenue)}</b></span>
            <span><i className="exp" />Expenses <b>{money(active.expenses)}</b></span>
          </div>
        )}
      </div>
    </div>
  );
}
