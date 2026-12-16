import { blank, audit, money, shift, today, type Case } from "./msmedEngine";
export const presets = [
  {
    ...blank,
    seller: "Zuari Precision Components",
    buyer: "AutoCorp Pune Ltd",
    invoice: "ZPC/25-26/084",
    issued: "2025-11-05",
    delivery: "2025-11-08",
    registration: "2021-04-06",
    size: "Micro",
    amount: "1480000",
    nic: "25920",
    pod: true,
    written: true,
    asOf: "2026-04-29",
    notes:
      "Goa manufacturer. Machined components delivered to Pune against a written 30-day order. Signed challan and Udyam certificate available.",
  },
  {
    ...blank,
    seller: "Kaveri Agro Traders",
    buyer: "Deccan Foods Ltd",
    invoice: "KAT-102",
    issued: "2026-01-05",
    delivery: "2026-01-07",
    registration: "2022-02-01",
    size: "Small",
    amount: "620000",
    nic: "46",
    pod: true,
    notes:
      "Wholesale grain resale. Signed delivery receipt. Buyer has not responded to reminders.",
  },
  {
    ...blank,
    seller: "PixelCraft Studio",
    buyer: "Konkan Digital Ltd",
    invoice: "PCS-037",
    issued: "2026-02-01",
    delivery: "2026-02-01",
    registration: "2023-04-12",
    size: "Micro",
    amount: "285000",
    nic: "6201",
    pod: true,
    notes:
      "IT services accepted by email. Buyer asserts 90 days unilaterally. Check correspondence for mutual agreement.",
  },
];
export function sample(i: number) {
  return i < 0 ? { ...blank } : { ...presets[i] };
}
export function documentText(
  c: Case,
  a: ReturnType<typeof audit>,
  stage: number,
  body: string,
  files: string[],
) {
  const {
    balance,
    interest,
    total,
    date,
    due,
    overdue,
    active,
    risk,
    cutoff,
    ledger,
  } = a;
  const legal = active && overdue && balance;
  const ref = c.invoice + " • " + c.issued;
  const summary =
    "From " +
    c.seller +
    "\nTo " +
    c.buyer +
    "\nInvoice " +
    ref +
    "   |   As of " +
    date;
  const claim =
    "Outstanding principal " +
    money(balance) +
    (legal
      ? "\nSection 15 deadline " +
        due +
        "\nSection 16 estimated interest " +
        money(interest) +
        " at " +
        a.rate.toFixed(2) +
        "% p.a., monthly rests from " +
        shift(due, 1) +
        "\nTotal requested " +
        money(total)
      : "");
  const schedule = ledger
    .map((l) =>
      [
        l.monthLabel,
        ...[l.openingBalance, l.interestAccrued, l.closingBalance].map(money),
      ].join("   "),
    )
    .join("\n");
  if (!stage)
    return [
      summary,
      "Dear Finance Team,",
      body ||
        "Please confirm the settlement date for the balance below and share the payment reference once processed.",
      claim,
      legal
        ? risk
          ? "Please review the " +
            cutoff +
            " deduction with your CA. At an assumed 25.17%, the potential timing impact is " +
            money(risk) +
            ". Payment may allow deduction in the payment year."
          : "Please consider settling before " +
            cutoff +
            " to reduce potential deduction deferral under " +
            (cutoff < "2027" ? "§43B(h)." : "Income-tax Act 2025 §37.")
        : "",
      "Regards,\n" + c.seller,
    ]
      .filter(Boolean)
      .join("\n\n");
  const facts = [
    c.issued + " • Invoice raised for " + money(+c.amount),
    c.delivery + " • Delivery reported",
    ...(a.accepted ? [a.accepted + " • Acceptance basis"] : []),
    ...(legal ? [due + " • Statutory payment deadline"] : []),
    date + " • Payments credited " + money(+c.paid),
  ]
    .sort()
    .join("\n");
  const detail = [
    summary,
    facts,
    body,
    claim,
    legal ? "Schedule • End / Opening / Interest / Closing\n" + schedule : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  if (stage === 1)
    return (
      detail +
      "\n\n" +
      (legal
        ? "Under sections 15, 16 and 17 of the MSMED Act, 2006, we demand payment of the above outstanding sum with applicable interest. We reserve the right to refer the dispute under section 18."
        : "Please settle the outstanding invoice under the agreed commercial terms.") +
      " Please remit payment promptly or provide a written reconciliation. All rights reserved.\n\nAuthorised signatory, " +
      c.seller
    );
  return [
    detail,
    "Statement of facts • " + c.notes,
    "Evidence index • verify originals\n" +
      (c.udyam || "Obtain Udyam number") +
      " • " +
      c.registration +
      " • NIC " +
      c.nic +
      " • " +
      c.size +
      "\n" +
      (c.pod ? "Verify" : "Obtain") +
      " delivery proof\nAttach invoice, account ledger, correspondence and " +
      (c.written ? "written agreement" : "evidence of terms") +
      "\nFiles reviewed in workspace: " +
      (files.join(", ") || "none"),
    "Audit\n" + a.rules.map((r) => r[0] + " — " + r[1]).join("\n"),
    legal
      ? "Relief requested under §18 • principal plus applicable interest through settlement."
      : "Commercial review only. Hold statutory filing.",
  ].join("\n\n");
}
