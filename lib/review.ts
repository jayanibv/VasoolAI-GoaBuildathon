import { audit, valid, money, round, type Case } from "./msmedEngine";
export function checklist(c: Case) {
  return {
    "Invoice details": !!(
      c.invoice &&
      c.seller &&
      c.buyer &&
      valid(c.issued) &&
      +c.amount > 0
    ),
    "Delivery proof": c.pod && valid(c.delivery),
    "Udyam number and date": !!c.udyam && valid(c.registration),
    "Classification and NIC": !!c.size && /^\d{2,5}$/.test(c.nic),
    "Payment terms": !c.written || !!c.days,
    "Dispute notes": !!c.notes.trim(),
  };
}
export function answer(c: Case, q: string) {
  const a = audit(c),
    missing = Object.entries(checklist(c))
      .filter(([, v]) => !v)
      .map(([s]) => s);
  const flags = a.rules
    .filter((r) => r[1] !== "PASS")
    .map((r) => r.join(" · "))
    .join("\n");
  if (/50%?|half/i.test(q))
    return (
      "A 50% payment against the recorded balance would leave " +
      money(round(a.balance / 2)) +
      " principal. Confirm today’s balance and payment date. Accrued interest needs separate reconciliation."
    );
  if (/missing|evidence|documents/i.test(q))
    return missing.length
      ? "Verify or supply " + missing.join(", ")
      : "All checklist fields are present. Verify originals before filing.";
  if (/hindi|हिंदी/i.test(q))
    return (
      "धारा 43B(h) के तहत देर से भुगतान होने पर खरीदार की कर कटौती भुगतान के वर्ष तक टल सकती है। इस मामले में अनुमानित कर प्रभाव " +
      (a.active ? money(a.risk) : "उपलब्ध नहीं") +
      " है। यह जुर्माना नहीं है। अपने कर सलाहकार से पुष्टि करें।"
    );
  if (/flag|risk|why|eligible/i.test(q))
    return (
      flags ||
      "All seven screening checks pass. Verify original evidence before filing."
    );
  return (
    "As of " +
    a.date +
    " • Principal " +
    money(a.balance) +
    " • Due " +
    (a.due || "pending") +
    " • Overdue " +
    a.overdue +
    " days. " +
    (a.active
      ? "Estimated interest " +
        money(a.interest) +
        " at " +
        a.rate.toFixed(2) +
        "% p.a. with monthly rests. Claim " +
        money(a.total) +
        ". Tax timing estimate " +
        money(a.risk) +
        " at 25.17%."
      : "Review the eligibility and input checks.") +
    "\n" +
    flags
  );
}
