"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, FileText, IndianRupee, LayoutDashboard, LogOut, Receipt, Users } from "lucide-react";
import { EXPENSE_CATEGORIES, REVENUE_SOURCES, revenueWithBills } from "@/lib/business";
import BillsView from "./BillsView";
import Dashboard from "./Dashboard";
import EntriesView from "./EntriesView";
import InstallApp from "./InstallApp";
import StaffView from "./StaffView";
import { monthLabel, shiftMonth, today } from "./format";

const PASS_KEY = "hirea_editor_pass";
const SECTIONS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "expenses", label: "Expenses", icon: Receipt },
  { id: "revenue", label: "Revenue", icon: IndianRupee },
  { id: "bills", label: "Bills", icon: FileText },
  { id: "staff", label: "Staff & Attendance", short: "Staff", icon: Users },
];

async function callApi(password, payload) {
  const res = await fetch("/api/admin/business", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, password }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error || "Something went wrong. Please try again."), { status: res.status });
  return json.data;
}

export default function AdminApp() {
  const [password, setPassword] = useState("");
  const [data, setData] = useState(null);
  const [checking, setChecking] = useState(true);
  const [section, setSection] = useState("dashboard");
  const [month, setMonth] = useState("");
  const [wantsInstall, setWantsInstall] = useState(false);

  const load = useCallback(async (pass) => {
    const fresh = await callApi(pass, { action: "list" });
    setPassword(pass);
    setData(fresh);
  }, []);

  useEffect(() => {
    setMonth(today().slice(0, 7));
    setWantsInstall(new URLSearchParams(window.location.search).has("install"));
    let saved = "";
    try {
      saved = sessionStorage.getItem(PASS_KEY) || "";
    } catch {
      // storage blocked: ask for the password
    }
    if (!saved) {
      setChecking(false);
      return;
    }
    load(saved).catch(() => {}).finally(() => setChecking(false));
  }, [load]);

  const logout = () => {
    try {
      sessionStorage.removeItem(PASS_KEY);
      sessionStorage.removeItem("hirea_editor_active");
    } catch {
      // ignore
    }
    setPassword("");
    setData(null);
  };

  const change = async (payload) => {
    try {
      const fresh = await callApi(password, payload);
      setData(fresh);
      return fresh;
    } catch (err) {
      if (err.status === 401) logout();
      throw err;
    }
  };

  if (checking) return <div className="adm-center">Loading…</div>;
  if (!data) return <Login onLogin={load} showInstall={wantsInstall} />;

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-brand">
          hiréa <span>Business</span>
        </div>
        <nav aria-label="Business sections">
          {SECTIONS.map(({ id, label, short, icon: Icon }) => (
            <button key={id} type="button" aria-current={section === id ? "page" : undefined} onClick={() => setSection(id)}>
              <Icon size={17} strokeWidth={1.7} />
              <span className="adm-long">{label}</span>
              <span className="adm-short">{short || label}</span>
            </button>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" className="adm-website">
            <ArrowLeft size={15} /> Website
          </a>
          <button type="button" onClick={logout}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <header className="adm-head">
          <h1>{SECTIONS.find((s) => s.id === section).label}</h1>
          <div className="adm-month">
            <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>
              <ChevronLeft size={17} />
            </button>
            <strong aria-live="polite">{monthLabel(month)}</strong>
            <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}>
              <ChevronRight size={17} />
            </button>
          </div>
        </header>

        {wantsInstall && <InstallApp />}
        {section === "dashboard" && <Dashboard data={data} month={month} onOpen={setSection} />}
        {section === "expenses" && (
          <EntriesView key="expenses" type="expenses" noun="expense" categoryLabel="Category" categories={EXPENSE_CATEGORIES}
            entries={data.expenses} month={month} setMonth={setMonth} change={change} />
        )}
        {section === "revenue" && (
          <EntriesView key="revenue" type="revenue" noun="revenue" categoryLabel="Source" categories={REVENUE_SOURCES}
            entries={revenueWithBills(data)} month={month} setMonth={setMonth} change={change} />
        )}
        {section === "bills" && <BillsView bills={data.bills} month={month} setMonth={setMonth} change={change} />}
        {section === "staff" && <StaffView data={data} month={month} change={change} />}
      </main>
    </div>
  );
}

function Login({ onLogin, showInstall }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onLogin(value);
      try {
        sessionStorage.setItem(PASS_KEY, value);
      } catch {
        // ignore: stays logged in until the page is closed
      }
    } catch (err) {
      setError(err.status === 401 ? "Incorrect password." : err.message);
      setBusy(false);
    }
  };

  return (
    <div className="adm-center">
      <div className="adm-login-wrap">
      {showInstall && <InstallApp />}
      <form className="adm-card adm-login" onSubmit={submit}>
        <h1>Business Dashboard</h1>
        {/* Lets phones save the password and fill it in next time */}
        <input type="text" name="username" autoComplete="username" value="hirea-dashboard" readOnly hidden />
        <label>
          Studio password
          <input type="password" autoComplete="current-password" autoFocus required value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button type="submit" className="adm-primary" disabled={busy}>{busy ? "Checking…" : "Open dashboard"}</button>
        <a href="/" className="adm-website">Back to website</a>
      </form>
      </div>
    </div>
  );
}
