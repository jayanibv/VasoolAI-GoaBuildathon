"use client";
import { useCases } from "../context/VasoolContext";
import { translations } from "../components/TopNavbar";
import { SovereignGuardianArt } from "../components/VisualArt";
import { audit, money, shift, round } from "../lib/msmedEngine";
import { checklist } from "../lib/review";
import { useReportingDay } from "./useReportingDay";
import {
  IndianRupee,
  TrendingUp,
  Landmark,
  BriefcaseBusiness,
  Plus,
  ChartSpline,
  ArrowUpRight,
  Trash2,
  Pencil,
  RotateCcw,
  Activity,
  Info,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
function Avatar({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden>
      <rect width="44" height="44" rx="12" fill="currentColor" opacity=".12" />
      <path d="M10 32L32 10M16 34L34 16" stroke="currentColor" opacity=".15" />
      <text
        x="22"
        y="28"
        textAnchor="middle"
        fill="currentColor"
        fontWeight="800"
        fontSize="16"
      >
        {name
          .split(" ")
          .slice(0, 2)
          .map((w) => w[0])
          .join("") || "?"}
      </text>
    </svg>
  );
}
export default function Home() {
  const { entries, open, create, remove, reset, language } = useCases(),
    t = translations[language];
  const day = useReportingDay();
  const rows = entries.map((e) => ({
    ...e,
    a: audit({ ...e.c, asOf: e.c.asOf || day }),
  }));
  const sum = (k: "interest" | "balance" | "risk") =>
    rows.reduce((s, { a }) => s + a[k], 0);
  const tomorrow = shift(day, 1);
  const daily = round(
    rows.reduce((sum, { c, a }) => {
      if (c.asOf || !a.active || !a.balance || a.due > day) return sum;
      return sum + (audit({ ...c, asOf: tomorrow }).interest - a.interest);
    }, 0),
  );
  return (
    <>
      <section className="banner">
        <SovereignGuardianArt />
        <div className="lead">
          <div className="eyebrow">
            <Activity /> Recovery command
          </div>
          <h2>
            Portfolio <em>overview</em>
          </h2>
          <small>Accrued interest · Updated daily (IST)</small>
          <h1>{money(sum("interest"))}</h1>
          <details className="forecast">
            <summary>
              <span>
                Next day <b>+{money(daily)}</b>
              </span>
              <span>≈ ₹{(daily / 86400).toFixed(4)}/sec</span>
              <Info aria-label="How interest is calculated" />
            </summary>
            <p>
              The total includes interest through each case’s reporting date.
              Cases without a fixed date use {day} (IST). The forecast compares
              today’s ledger with tomorrow’s assuming no payments or rate
              changes. Fixed-date and fully paid cases add nothing to the
              forecast. The per-second figure is the daily estimate divided by
              86,400.
            </p>
          </details>
          <div className="actions">
            <button className="primary" onClick={create}>
              <Plus />
              {t[4]}
            </button>
            {entries.length > 0 && (
              <Link className="btn" href="/audit#simulator">
                <ChartSpline />
                {t[5]}
              </Link>
            )}
          </div>
        </div>
      </section>
      <div className="strip">
        {(
          [
            [IndianRupee, "Outstanding principal", money(sum("balance"))],
            [TrendingUp, "§16 interest", money(sum("interest"))],
            [Landmark, "§43B(h) exposure", money(sum("risk"))],
            [
              BriefcaseBusiness,
              "Active cases",
              rows.filter((x) => x.a.balance > 0).length,
            ],
          ] as const
        ).map(([Icon, label, v]) => (
          <section key={label}>
            <small>
              <Icon />
              {label}
            </small>
            <strong>{v}</strong>
          </section>
        ))}
      </div>
      <div className="between heading">
        <h3>
          {t[6]} <code>{rows.length}</code>
        </h3>
        <button onClick={reset}>
          <RotateCcw />
          Reset demos
        </button>
      </div>
      <div className="tiles">
        {rows.map(({ a, c, id }) => {
          const checks = Object.values(checklist(c)),
            score = Math.round(
              (checks.filter(Boolean).length / checks.length) * 100,
            );
          const high = a.rules.some((r) => r[1] === "FATAL");
          return (
            <section className="tile" key={id}>
              <div className="between">
                <span
                  className={
                    "tag " + (high ? "red" : a.active ? "green" : "amber")
                  }
                >
                  {high ? <ShieldAlert /> : <ShieldCheck />}
                  {high ? "High risk" : a.active ? "Eligible" : "Review"}
                </span>
                <div className="flex">
                  <button aria-label="Edit" onClick={() => open(id, "/intake")}>
                    <Pencil />
                  </button>
                  <button aria-label="Delete" onClick={() => remove(id)}>
                    <Trash2 />
                  </button>
                </div>
              </div>
              <div className="identity">
                <Avatar name={c.seller} />
                <div>
                  <h3>{c.seller || "Untitled case"}</h3>
                  <p>vs {c.buyer || "Buyer pending"}</p>
                </div>
              </div>
              <small>
                {id.startsWith("demo") ? "Test case · " : ""}
                {c.invoice || "Draft"}
              </small>
              <div className="between">
                <strong>{money(a.balance)}</strong>
                <code>
                  {a.balance
                    ? a.overdue + "d overdue"
                    : +c.amount > 0 && +c.amount === +c.paid
                      ? "Settled"
                      : "Review"}
                </code>
              </div>
              <div className="between muted">
                Evidence readiness <b>{score}%</b>
              </div>
              <progress max="100" value={score} />
              <button className="open" onClick={() => open(id, "/audit")}>
                Open in audit workspace <ArrowUpRight />
              </button>
            </section>
          );
        })}
      </div>
      <p>
        Totals include any saved test cases and use each case’s reporting date.
        Evidence scores reflect completed fields, not verified originals. Cases
        are saved on this browser.
      </p>
    </>
  );
}
