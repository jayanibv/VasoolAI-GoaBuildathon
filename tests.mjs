import test from "node:test";
import assert from "node:assert/strict";
import { blank, audit } from "./lib/msmedEngine.ts";
const base = {
  ...blank,
  amount: "100000",
  issued: "2025-12-01",
  registration: "2021-01-01",
  delivery: "2026-01-16",
  size: "Micro",
  nic: "62",
  asOf: "2026-03-31",
};
test("month-end anniversaries, rounding, tax", () => {
  const r = audit(base);
  assert.equal(r.due, "2026-01-31");
  assert.equal(r.ledger[0].monthLabel, "2026-02-28");
  assert.equal(r.ledger[0].interestAccrued, 1687.5);
  assert.equal(r.total, 103403.48);
  assert.equal(r.risk, 25170);
});
test("objections and written ceiling", () => {
  assert.equal(audit({ ...base, objection: true }).due, "");
  assert.equal(
    audit({
      ...base,
      objection: true,
      resolved: "2026-02-01",
      written: true,
      days: "90",
    }).due,
    "2026-03-18",
  );
});
test("screening", () => {
  for (const p of [
    { nic: "46" },
    { nic: "4512" },
    { nic: "47" },
    { registration: "2026-01-01" },
    { size: "Medium" },
  ]) {
    const a = audit({ ...base, ...p });
    assert.equal(a.interest, 0);
    assert.ok(a.rules.some((r) => r[1] === "FATAL"));
  }
});
test("historical preset", () =>
  assert.equal(
    audit({
      ...base,
      delivery: "2025-11-08",
      written: true,
      asOf: "2026-04-29",
    }).overdue,
    142,
  ));
test("partial payment, partial month and no early tax", () => {
  const r = audit({ ...base, paid: "50000", asOf: "2026-02-14" });
  assert.equal(r.interest, 421.88);
  assert.equal(r.risk, 0);
});
test("daily forecast follows the next ledger day, including month-end", () => {
  const current = audit({ ...base, asOf: "2026-02-28" });
  const next = audit({ ...base, asOf: "2026-03-01" });
  assert.equal(current.interest, 1687.5);
  assert.equal(next.interest, 1742.85);
  assert.equal(audit({ ...base, paid: base.amount }).interest, 0);
  assert.deepEqual(audit({ ...base, asOf: "2026-02-28" }), current);
});
