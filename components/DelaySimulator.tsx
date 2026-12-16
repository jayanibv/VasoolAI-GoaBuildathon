"use client";
import { useState } from "react";
import {
  type Case,
  audit,
  shift,
  round,
  money,
  valid,
} from "../lib/msmedEngine";
import { TaxShieldArt } from "./VisualArt";
export default function DelaySimulator({ c }: { c: Case }) {
  const [days, set] = useState(30),
    [rate, adjust] = useState(c.rate),
    [percent, pay] = useState(0);
  const current = audit(c);
  const scenario = {
    ...c,
    rate,
    paid: String(round(+c.paid + (current.balance * percent) / 100)),
  };
  const base = audit(scenario),
    end = valid(base.date) ? shift(base.date, days) : "",
    result = audit({ ...scenario, asOf: end });
  return (
    <section id="simulator">
      <h3>Delay simulator</h3>
      <div className="split">
        <div>
          <label>
            Additional days · +{days}
            <input
              type="range"
              min={0}
              max={180}
              value={days}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <label>
            RBI bank rate (%)
            <input
              type="number"
              min="0.01"
              max="30"
              step=".05"
              value={rate}
              onChange={(e) => adjust(e.target.value)}
            />
          </label>
          <label>
            Partial settlement · {percent}% ·{" "}
            {money(round((current.balance * percent) / 100))}
            <input
              type="range"
              min={0}
              max={100}
              value={percent}
              onChange={(e) => pay(+e.target.value)}
            />
          </label>
          <p>
            Hypothetical net principal throughout, including prior periods. No
            changes to the saved case.
          </p>
        </div>
        <div>
          <TaxShieldArt />
          <small>Extra interest by {end}</small>
          <strong className="amber">
            {result.active
              ? money(result.interest - base.interest)
              : "Unavailable"}
          </strong>
          <p>
            March cutoff {base.cutoff || "pending"} ·{" "}
            {result.active
              ? money(result.risk) + " estimated tax timing impact"
              : "Review inputs or eligibility"}
          </p>
        </div>
      </div>
    </section>
  );
}
