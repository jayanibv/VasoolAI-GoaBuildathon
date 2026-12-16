export const blank = {
  seller: "",
  buyer: "",
  invoice: "",
  amount: "",
  paid: "0",
  issued: "",
  delivery: "",
  registration: "",
  udyam: "",
  nic: "",
  size: "",
  pod: false,
  written: false,
  days: "30",
  objection: false,
  resolved: "",
  rate: "6.75",
  asOf: "",
  notes: "",
};
export type Case = typeof blank;
const day = 86400000;
export const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const today = () => iso(Date.now() + 19800000);
export const shift = (date: string, n: number) =>
  iso(Date.parse(date) + day * n);
export const diff = (a: string, b: string) =>
  (Date.parse(a) - Date.parse(b)) / day;
export function valid(d: string) {
  return (
    /^20\d\d-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    iso(Date.parse(d)) === d
  );
}
export const money = (n: number) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  });
export const round = (v: number) =>
  Math.round((v + Number.EPSILON) * 100) / 100;
export function audit(c: Case) {
  const { delivery, issued, registration, asOf, objection, resolved, written } =
    c;
  const date = asOf || today();
  const accepted = objection ? resolved : delivery;
  const terms = written ? Math.min(45, +c.days) : 15;
  const ready =
    [delivery, issued, accepted, date].every(valid) &&
    accepted >= delivery &&
    date >= accepted &&
    date >= issued &&
    (!written || (!!c.days && Number.isInteger(+c.days) && +c.days >= 0));
  const due = ready ? shift(accepted, terms) : "";
  const overdue = ready ? Math.max(0, diff(date, due)) : 0;
  const cliff = valid(delivery) ? shift(delivery, 15) : "";
  const cutoff = due
    ? +due.slice(0, 4) + (due.slice(5) > "03-31" ? 1 : 0) + "-03-31"
    : "";
  const amounts =
    +c.amount > 0 &&
    +c.amount <= 1e12 &&
    +c.paid >= 0 &&
    +c.paid <= +c.amount &&
    [c.amount, c.paid].every((v) => /^\d+(\.\d{1,2})?$/.test(v));
  const balance = amounts ? round(+c.amount - +c.paid) : 0;
  const rate = +c.rate * 3;
  const eligible =
    valid(registration) &&
    valid(issued) &&
    registration <= issued &&
    /^\d{2,5}$/.test(c.nic) &&
    !/^4[567]/.test(c.nic) &&
    ["Micro", "Small"].includes(c.size);
  const active = ready && eligible && amounts && rate > 0 && rate <= 90;
  const crossed =
    active &&
    balance > 0 &&
    date >= cutoff &&
    date > due &&
    cutoff >= "2024-03-31";
  const risk = crossed ? round(balance * 0.2517) : 0;
  const ledger: {
    monthLabel: string;
    openingBalance: number;
    interestAccrued: number;
    closingBalance: number;
  }[] = [];
  let start = due,
    total = balance;
  for (let i = 1; active && start < date; i++) {
    const [y, m, d] = due.split("-").map(Number);
    const end = iso(
      Date.UTC(
        y,
        m + i - 1,
        Math.min(d, new Date(Date.UTC(y, m + i, 0)).getUTCDate()),
      ),
    );
    const stop = end > date ? date : end;
    const interest = round(
      (((total * rate) / 1200) * diff(stop, start)) / diff(end, start),
    );
    ledger.push({
      monthLabel: stop,
      openingBalance: total,
      interestAccrued: interest,
      closingBalance: round(total + interest),
    });
    total = round(total + interest);
    start = stop;
  }
  const rules = [
    [
      "Udyam registration",
      !valid(registration) || !valid(issued)
        ? "WARN"
        : registration > issued
          ? "FATAL"
          : "PASS",
      "Check registration before contract and supply. Earlier invoices need legal review (Silpi Industries, Mahakali Foods).",
    ],
    [
      "NIC activity",
      !/^\d{2,5}$/.test(c.nic)
        ? "WARN"
        : /^4[567]/.test(c.nic)
          ? "FATAL"
          : "PASS",
      "Verify actual activity. Trade divisions 45–47 are flagged for commercial recovery only.",
    ],
    [
      "Enterprise class",
      !c.size ? "WARN" : c.size === "Medium" ? "FATAL" : "PASS",
      "Confirm micro or small status at supply.",
    ],
    [
      "Delivery · §2(b)",
      !c.pod || !ready || (!objection && date <= cliff) ? "WARN" : "PASS",
      !c.pod
        ? "Attach proof of delivery."
        : objection
          ? "Document timely written objection and removal date."
          : "Absent timely written objection, delivery anchors acceptance. Window ends " +
            cliff,
    ],
    [
      "Payment terms · §15",
      !ready || (written && +c.days > 45) ? "WARN" : "PASS",
      ready
        ? terms + " days from acceptance. Written terms capped at 45 days."
        : "Check dates, credit days and any unresolved objection.",
    ],
    [
      "Interest · §16",
      active && balance ? "PASS" : "WARN",
      active && balance
        ? "Monthly rests at " + rate.toFixed(2) + "% per year."
        : "Check eligibility, positive balance, amounts, dates and bank rate (0–30%).",
    ],
    [
      "Buyer tax · §43B(h)",
      !active || crossed ? "WARN" : "PASS",
      "Review deduction timing with buyer’s CA. From April 2026 see Income-tax Act 2025 §37.",
    ],
  ];
  return {
    date,
    due,
    accepted,
    terms,
    cliff,
    overdue,
    cutoff,
    balance,
    rate,
    active,
    risk,
    total,
    interest: round(total - balance),
    ledger,
    rules,
  };
}
