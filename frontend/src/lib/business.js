export const EXPENSE_CATEGORIES = ["Fabric & Material", "Stitching & Production", "Salary", "Rent", "Electricity & Bills", "Marketing", "Travel & Delivery", "Food & Tea", "Other"];
export const REVENUE_SOURCES = ["Store sale", "Online sale", "Custom order", "Wholesale", "Other"];
export const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Bank transfer"];
export const ATTENDANCE_STATUSES = ["present", "half", "absent", "leave"];

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Bill amounts, shared by the form preview and the server so both always agree. */
export function billTotals({ items, discount, gstRate }) {
  const subtotal = round2(items.reduce((sum, item) => sum + round2(Number(item.qty) * Number(item.rate)), 0));
  const taxable = round2(subtotal - Number(discount || 0));
  const gst = round2((taxable * Number(gstRate || 0)) / 100);
  return { subtotal, taxable, gst, total: round2(taxable + gst) };
}

export const billNumber = (bill) => `HIR-${String(bill.number).padStart(4, "0")}`;

/** Bills count as revenue on their date, before GST (GST is collected for the government). Cancelled bills do not count. */
export function revenueWithBills(data) {
  const fromBills = data.bills
    .filter((bill) => !bill.cancelled)
    .map((bill) => ({
      id: bill.id,
      billId: bill.id,
      date: bill.date,
      category: "Bill",
      note: `${billNumber(bill)} · ${bill.customer}${bill.gst ? " (before GST)" : ""}`,
      amount: bill.taxable,
      method: bill.method,
      createdAt: bill.createdAt,
    }));
  return [...data.revenue, ...fromBills];
}
