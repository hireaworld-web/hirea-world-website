import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getPersistentDataDir } from "./siteConfig.server";
import { ATTENDANCE_STATUSES, billTotals, EXPENSE_CATEGORIES, PAYMENT_METHODS, REVENUE_SOURCES } from "./business";

/** Thrown for input problems, so the API can answer 400 with the message. */
export class BusinessInputError extends Error {}

const EMPTY = { expenses: [], revenue: [], staff: [], attendance: {}, bills: [], lastBillNumber: 0 };

// Live: ~/hirea-site-data (survives deploys). Local checkout: frontend/.hirea-data (gitignored).
function dataDir() {
  return getPersistentDataDir() || path.join(process.cwd(), ".hirea-data");
}
const dataFile = () => path.join(dataDir(), "business.json");

export async function readBusiness() {
  let raw;
  try {
    raw = await fs.readFile(dataFile(), "utf8");
  } catch (err) {
    if (err.code === "ENOENT") return structuredClone(EMPTY);
    throw err;
  }
  // A damaged file must raise an error: treating it as empty would let the next save wipe the records.
  return { ...structuredClone(EMPTY), ...JSON.parse(raw) };
}

async function writeBusiness(data) {
  const dir = dataDir();
  await fs.mkdir(dir, { recursive: true });
  const file = dataFile();
  // First save of each day keeps a copy of the previous state.
  const backup = path.join(dir, `business-backup-${new Date().toISOString().slice(0, 10)}.json`);
  await fs.copyFile(file, backup, fs.constants.COPYFILE_EXCL).catch((err) => {
    if (err.code !== "ENOENT" && err.code !== "EEXIST") throw err;
  });
  const temp = `${file}.${randomUUID()}.tmp`;
  await fs.writeFile(temp, JSON.stringify(data, null, 2), { encoding: "utf8", mode: 0o600 });
  await fs.rename(temp, file);
}

const text = (value, max) => String(value ?? "").trim().slice(0, max);

function date(value) {
  const s = String(value ?? "");
  const parsed = new Date(`${s}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== s) {
    throw new BusinessInputError("Please choose a valid date.");
  }
  return s;
}

function amount(value, { allowZero = false } = {}) {
  const n = Math.round(Number(value) * 100) / 100;
  if (value === "" || value == null || !Number.isFinite(n) || n < 0 || (!allowZero && n === 0) || n > 1e10) {
    throw new BusinessInputError("Please enter a valid amount.");
  }
  return n;
}

function oneOf(value, list, label) {
  if (!list.includes(value)) throw new BusinessInputError(`Please choose a ${label}.`);
  return value;
}

const BUILD = {
  expenses: (r) => ({
    date: date(r.date),
    category: oneOf(r.category, EXPENSE_CATEGORIES, "category"),
    note: text(r.note, 200),
    amount: amount(r.amount),
    method: oneOf(r.method, PAYMENT_METHODS, "payment method"),
  }),
  revenue: (r) => ({
    date: date(r.date),
    category: oneOf(r.category, REVENUE_SOURCES, "source"),
    note: text(r.note, 200),
    amount: amount(r.amount),
    method: oneOf(r.method, PAYMENT_METHODS, "payment method"),
  }),
  staff: (r) => {
    const name = text(r.name, 100);
    if (name.length < 2) throw new BusinessInputError("Please enter the staff member's name.");
    return {
      name,
      role: text(r.role, 80),
      phone: text(r.phone, 30),
      salary: r.salary === "" || r.salary == null ? 0 : amount(r.salary, { allowZero: true }),
      active: r.active !== false,
    };
  },
  bills: (r) => {
    const customer = text(r.customer, 100);
    if (customer.length < 2) throw new BusinessInputError("Please enter the customer's name.");
    const items = (Array.isArray(r.items) ? r.items : []).slice(0, 100).map((item) => {
      const name = text(item?.name, 150);
      const qty = Math.round(Number(item?.qty) * 1000) / 1000;
      if (!name) throw new BusinessInputError("Please enter a name for every item.");
      if (!Number.isFinite(qty) || qty <= 0 || qty > 1e6) throw new BusinessInputError("Please enter a valid quantity.");
      return { name, qty, rate: amount(item.rate) };
    });
    if (items.length === 0) throw new BusinessInputError("Please add at least one item.");
    const discount = r.discount === "" || r.discount == null ? 0 : amount(r.discount, { allowZero: true });
    const gstRate = Number(r.gstRate || 0);
    if (!Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) throw new BusinessInputError("Please enter a valid GST %.");
    const totals = billTotals({ items, discount, gstRate });
    if (totals.taxable < 0) throw new BusinessInputError("The discount is more than the bill amount.");
    return {
      date: date(r.date),
      customer,
      phone: text(r.phone, 30),
      items,
      discount,
      gstRate,
      gstin: text(r.gstin, 15).toUpperCase(),
      method: oneOf(r.method, PAYMENT_METHODS, "payment method"),
      cancelled: r.cancelled === true,
      ...totals,
    };
  },
};

function applyChange(data, { action, type, record, id, date: day, status }) {
  if (action === "attendance") {
    const key = date(day);
    if (!data.staff.some((s) => s.id === id)) throw new BusinessInputError("Staff member not found.");
    const marks = { ...(data.attendance[key] || {}) };
    if (status === "") delete marks[id];
    else marks[id] = oneOf(status, ATTENDANCE_STATUSES, "valid attendance status");
    data.attendance[key] = marks;
    return;
  }

  if (!Object.hasOwn(BUILD, type)) throw new BusinessInputError("Unknown record type.");
  const list = data[type];
  if (action === "save") {
    const clean = BUILD[type](record ?? {});
    if (!record?.id) {
      const entry = { id: randomUUID(), ...clean, createdAt: new Date().toISOString() };
      if (type === "bills") {
        data.lastBillNumber += 1; // numbers are never reused
        entry.number = data.lastBillNumber;
      }
      list.push(entry);
      return;
    }
    const index = list.findIndex((item) => item.id === record.id);
    if (index < 0) throw new BusinessInputError("This entry no longer exists.");
    list[index] = { ...list[index], ...clean };
    return;
  }
  // Staff are marked as left and bills as cancelled instead of deleted, so the history stays complete.
  if (action === "delete" && type !== "staff" && type !== "bills") {
    data[type] = list.filter((item) => item.id !== id);
    return;
  }
  throw new BusinessInputError("Unknown action.");
}

// Changes run one after another, so two saves at the same time cannot overwrite each other.
let queue = Promise.resolve();
export function changeBusiness(change) {
  const run = queue.then(async () => {
    const data = await readBusiness();
    applyChange(data, change);
    await writeBusiness(data);
    return data;
  });
  queue = run.catch(() => {});
  return run;
}
