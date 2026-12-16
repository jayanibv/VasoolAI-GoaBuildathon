"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  UploadCloud,
  Mic,
  Plus,
  ChevronDown,
  ArrowUpRight,
  ShieldCheck,
  FileText,
  Download,
  Printer,
  Copy,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  IndianRupee,
  TrendingUp,
  Landmark,
  SlidersHorizontal,
} from "lucide-react";
import {
  audit,
  blank,
  money,
  shift,
  valid,
  type Case,
} from "../lib/msmedEngine";
import { documentText } from "../lib/cases";
import { ingest, request } from "./input";
function save(name: string, content: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function fmt(s: string) {
  return s
    ? new Date(s).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      })
    : "—";
}
type Result = ReturnType<typeof audit>;
function Curve({ a }: { a: Result }) {
  const points = [0, ...a.ledger.map((l) => l.closingBalance - a.balance)];
  const path = points
    .map(
      (p, i) =>
        (i ? "L" : "M") +
        (8 + (384 * i) / Math.max(1, points.length - 1)) +
        "," +
        (105 - (94 * p) / (a.interest || 1)),
    )
    .join(" ");
  return (
    <div className="curve">
      <div className="between">
        <small>Interest growth</small>
        <a href="#ledger">
          View ledger <ArrowUpRight />
        </a>
      </div>
      <svg viewBox="0 0 400 116" preserveAspectRatio="none" className="graph">
        <defs>
          <linearGradient id="gold" x2="0" y2="1">
            <stop stopColor="#f59e0b" stopOpacity=".38" />
            <stop offset="1" stopColor="#f59e0b" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {[12, 43, 74, 105].map((y) => (
          <path
            key={y}
            d={"M8 " + y + " H392"}
            stroke="#34343a"
            strokeDasharray="3 4"
          />
        ))}
        <path fill="url(#gold)" d={path + " L392 105 H8Z"} />
        <motion.path
          d={path}
          stroke="#ffb52e"
          strokeWidth="2.3"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={8 + (384 * i) / Math.max(1, points.length - 1)}
            cy={105 - (94 * p) / (a.interest || 1)}
            r={points.length > 30 ? 2 : 4}
            stroke="#ffb42c"
            strokeWidth="2"
            fill={i === points.length - 1 ? "orange" : "#171717"}
          >
            <title>
              {fmt(i ? a.ledger[i - 1].monthLabel : a.due)} · {money(p)}
            </title>
          </circle>
        ))}
      </svg>
      <div className="between mono muted">
        {[a.due, ...a.ledger.map((l) => l.monthLabel)]
          .filter(
            (_, i) =>
              i === points.length - 1 || i % Math.ceil(points.length / 6) === 0,
          )
          .map((s, i) => (
            <span key={i}>{fmt(s).slice(0, 6)}</span>
          ))}
      </div>
    </div>
  );
}
function ClaimTotal({ a }: { a: Result }) {
  return (
    <div>
      <small>Total statutory claim</small>
      <h1>{a.active ? money(a.total) : "—"}</h1>
      <div className="flex items-center gap-3 flex-wrap">
        <span className="tag amber">
          <Clock3 />
          {a.overdue} days overdue
        </span>
        <span className="muted">{"As of " + fmt(a.date)}</span>
      </div>
    </div>
  );
}
import { useReportingDay } from "./useReportingDay";
import { useCases, type Evidence } from "../context/VasoolContext";
import { translations } from "../components/TopNavbar";
import DelaySimulator from "../components/DelaySimulator";
import { DocumentScannerArt } from "../components/VisualArt";
import { checklist } from "../lib/review";
import Link from "next/link";
import { useRouter } from "next/navigation";
function Preview({ file }: { file: File }) {
  const [url, set] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    set(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  if (!url) return null;
  return file.type === "application/pdf" ? (
    <iframe title={file.name} src={url} />
  ) : file.type.startsWith("audio") ? (
    <audio controls src={url} />
  ) : (
    <img alt={file.name} src={url} />
  );
}
const languages = ["English", "Hindi", "Marathi", "Konkani", "Hinglish"];
const kinds = [
  "Invoice",
  "Delivery challan",
  "Udyam",
  "Purchase order",
  "Voice note",
  "Other",
];
function classify(name: string, p: Partial<Case>) {
  return /voice/i.test(name)
    ? 4
    : /challan|delivery|pod/i.test(name)
      ? 1
      : /udyam/i.test(name) || (p.udyam && !p.invoice)
        ? 2
        : /purchase|\bpo\b/i.test(name)
          ? 3
          : /inv/i.test(name) || p.invoice
            ? 0
            : 5;
}
export default function Workspace({
  mode,
}: {
  mode: "intake" | "audit" | "studio";
}) {
  const { entry, update, language, key, ai, dialog, create } = useCases();
  const { c, docs } = entry,
    files = docs.map((d) => d.name),
    t = translations[language],
    router = useRouter();
  const [stage, select] = useState(0),
    [message, say] = useState(""),
    [busy, work] = useState(false),
    [body, write] = useState(""),
    [recording, record] = useState(false),
    [focus, mark] = useState(-1);
  const rec = useRef<MediaRecorder | null>(null),
    held = useRef(false),
    preview = useRef<HTMLDialogElement>(null);
  const [selected, show] = useState<Evidence>(),
    [voice, speak] = useState<File>(),
    [spoken, pick] = useState(language),
    [tone, setTone] = useState(0);
  const tones = [
    "Diplomatic CFO nudge",
    "Firm statutory warning",
    "Final pre-ODR notice",
  ];
  const phrases = [
    "Please confirm a convenient settlement date and share the transfer reference.",
    "Please arrange immediate settlement or provide a written reconciliation of the outstanding balance.",
    legalText(),
  ];
  function legalText() {
    return "This is our final request for payment before we consider the dispute resolution options available to us.";
  }
  const day = useReportingDay();
  const a = audit({ ...c, asOf: c.asOf || day });
  function change(p: Partial<Case>) {
    update({ c: { ...c, ...p } });
  }
  const locked = busy || recording;
  useEffect(
    () => () => {
      held.current = false;
      const r = rec.current;
      if (r) {
        r.ondataavailable = null;
        r.stream.getTracks().forEach((t) => t.stop());
      }
    },
    [],
  );
  useEffect(() => pick(language), [language]);
  useEffect(() => {
    if (mode === "audit" && location.hash === "#simulator")
      document.getElementById("simulator")?.scrollIntoView();
  }, [mode]);
  async function upload(input: File[]) {
    if (locked || !input.length) return;
    work(true);
    say("Reading evidence…");
    const next = { ...c },
      items = [...docs],
      errors: string[] = [];
    for (const f of input) {
      if (
        !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
          f.type,
        ) &&
        !f.type.startsWith("audio")
      ) {
        errors.push("Unsupported format");
        continue;
      }
      if (f.size > 8388608) {
        errors.push(f.name + " exceeds 8 MB");
        continue;
      }
      let p: Partial<Case> = {};
      try {
        p = await ingest(f, ai, key, languages[spoken]);
      } catch (e) {
        errors.push(f.name + " · " + String(e));
        if (ai && f.type === "application/pdf")
          try {
            p = await ingest(f, false, key);
          } catch {}
      }
      items.push({
        name: f.name,
        kind: kinds[classify(f.name, p)],
        facts: p,
        file: f,
      });
      for (const k of Object.keys(p) as (keyof Case)[]) {
        if (k === "notes")
          next.notes = [next.notes, p.notes].filter(Boolean).join("\n");
        else if (next[k] === blank[k]) Object.assign(next, { [k]: p[k] });
      }
    }
    update({ c: next, docs: items });
    say(
      errors.join(" ") || "Review extracted fields before running the audit.",
    );
    work(false);
  }
  async function begin() {
    held.current = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stop = () => stream.getTracks().forEach((t) => t.stop());
      if (!held.current) {
        stop();
        return;
      }
      try {
        const r = new MediaRecorder(stream);
        rec.current = r;
        r.ondataavailable = (e) => {
          stop();
          record(false);
          speak(new File([e.data], "Voice note", { type: e.data.type }));
        };
        r.start();
        record(true);
        setTimeout(() => {
          if (r.state === "recording") r.stop();
        }, 60000);
      } catch (e) {
        stop();
        throw e;
      }
    } catch {
      say("Microphone unavailable. Check site permissions and HTTPS.");
    }
  }
  function end() {
    held.current = false;
    if (rec.current?.state === "recording") rec.current.stop();
  }
  function field(k: keyof Case, label: string, type = "text", wide = false) {
    return (
      <label className={wide ? "col-span-2" : ""}>
        {label}
        <input
          type={type}
          min={type === "date" ? "2000-01-01" : 0}
          max={type === "date" ? "2099-12-31" : undefined}
          step={type === "number" ? "any" : undefined}
          value={String(c[k])}
          onChange={(e) => change({ [k]: e.target.value })}
        />
      </label>
    );
  }
  function check(k: "written" | "pod" | "objection", s: string) {
    return (
      <label className="col-span-2 flex items-center gap-2">
        <input
          type="checkbox"
          checked={c[k]}
          onChange={(e) => change({ [k]: e.target.checked })}
        />
        {s}
      </label>
    );
  }
  const events = [
    ["Invoice", c.issued, "Invoice issued"],
    ["Acceptance", a.accepted, "Delivery or removal of timely objection"],
    ["Day " + a.terms + " due", a.due, "Last payment day under §15"],
    [
      "Interest starts",
      a.due ? shift(a.due, 1) : "",
      "Section 16 if eligible and unpaid",
    ],
    ["FY cutoff", a.cutoff, "Check actual payment and deductibility"],
    [c.asOf ? "As of" : "Today", a.date, "Calculation date in India"],
  ].sort((x, y) => x[1].localeCompare(y[1]));
  const fatal = a.rules.some((r) => r[1] === "FATAL");
  const legal = a.active && a.overdue > 0 && a.balance > 0;
  const titles = [
    "Payment reminder",
    legal ? "Statutory demand notice" : "Commercial demand",
    legal ? "ODR filing dossier" : "Commercial case summary",
  ];
  const doc =
    titles[stage] +
    "\n\n" +
    documentText(c, a, stage, body || phrases[tone], files);
  const ok = !!(
    c.seller.trim() &&
    c.buyer.trim() &&
    c.invoice.trim() &&
    valid(c.issued) &&
    valid(c.delivery) &&
    a.balance
  );
  async function draft() {
    if (!ai) {
      dialog.current?.showModal();
      return;
    }
    work(true);
    try {
      write(
        (
          await request(
            "draft-recovery",
            {
              text:
                tones[tone] + " " + titles[stage] + "\n" + JSON.stringify(c),
            },
            key,
          )
        ).body,
      );
      say("Review generated wording.");
    } catch (e) {
      say(String(e));
    } finally {
      work(false);
    }
  }
  const issues = [
    !c.seller.trim() || !c.buyer.trim() || !c.invoice.trim()
      ? "Enter both parties and invoice number."
      : "",
    !a.due
      ? "Check invoice, delivery, reporting and objection dates or agreed credit days."
      : "",
    !a.balance
      ? "Enter a positive outstanding balance with up to two decimal places."
      : "",
    !valid(c.registration) || !c.size || !/^\d{2,5}$/.test(c.nic)
      ? "Check registration date, enterprise class and NIC code."
      : "",
    !(+c.rate > 0 && +c.rate <= 30)
      ? "Enter a bank rate above 0 and up to 30%."
      : "",
  ].filter(Boolean);
  const header = (
    <div className="between heading">
      <div>
        <small>
          {entry.id.startsWith("demo") ? "Test case" : "Recovery case"} ·{" "}
          {c.invoice || "Draft"}
        </small>
        <h2>{t[mode === "intake" ? 1 : mode === "audit" ? 2 : 3]}</h2>
        <p>
          {c.seller} {c.buyer && "vs " + c.buyer}
        </p>
      </div>
      {mode === "intake" ? (
        <button onClick={create}>
          <Plus />
          {t[4]}
        </button>
      ) : (
        <Link className="btn" href="/intake">
          Edit case
        </Link>
      )}
    </div>
  );
  if (mode === "audit")
    return (
      <>
        {header}
        <section className="hero">
          <div className="top">
            <ClaimTotal a={a} />
            <Curve a={a} />
          </div>
          <div className="metrics">
            {(
              [
                [IndianRupee, "Unpaid principal", money(a.balance), ""],
                [
                  TrendingUp,
                  "Compound interest",
                  a.active ? money(a.interest) : "—",
                  "amber",
                ],
                [
                  Landmark,
                  "Buyer tax risk",
                  a.active ? money(a.risk) : "—",
                  a.risk ? "red" : "",
                ],
              ] as const
            ).map(([Icon, label, value, color]) => (
              <div key={label}>
                <small>
                  <Icon />
                  {label}
                </small>
                <strong className={color}>{value}</strong>
              </div>
            ))}
          </div>
        </section>
        <section>
          <div className="between">
            <h3>
              <Clock3 />
              Statutory timeline
            </h3>
            <small>§15 / §16</small>
          </div>
          <div className="events">
            {events.map(([label, d, hint], i) => (
              <button
                key={label}
                title={hint}
                onFocus={() => mark(i)}
                onMouseEnter={() => mark(i)}
                className={i === focus ? "selected" : ""}
              >
                <span>{label}</span>
                <i />
                <code>{fmt(d)}</code>
              </button>
            ))}
          </div>
          <input
            aria-label="Explore timeline"
            type="range"
            min="0"
            max="5"
            value={focus < 0 ? 5 : focus}
            onChange={(e) => mark(+e.target.value)}
          />
          {events[focus] && <p>{events[focus][2]}</p>}
        </section>
        <section className={"scan"}>
          <div className="between">
            <h3>
              <ShieldCheck />
              Compliance matrix
            </h3>
            <span className={"tag " + (fatal ? "red" : "green")}>
              {a.rules.filter((r) => r[1] === "PASS").length} / 7 passed
            </span>
          </div>
          <div key={JSON.stringify(c) + busy} className="rules">
            {a.rules.map(([label, status, note], i) => (
              <details key={label}>
                <summary>
                  {status === "PASS" ? (
                    <CheckCircle2 className="green" />
                  ) : (
                    <AlertTriangle
                      className={status === "WARN" ? "amber" : "red"}
                    />
                  )}
                  {label}
                  <motion.b
                    initial={{ scale: 0.75 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: i * 0.05 }}
                    className={
                      "tag " +
                      (status === "PASS"
                        ? "green"
                        : status === "WARN"
                          ? "amber"
                          : "red")
                    }
                  >
                    {status === "FATAL" ? "Fatal rejection risk" : status}
                  </motion.b>
                  <ChevronDown />
                </summary>
                <p>{note}</p>
              </details>
            ))}
          </div>
        </section>
        <DelaySimulator c={c} />
        <section id="ledger">
          <div className="between">
            <h3>
              <TrendingUp />
              Interest ledger
            </h3>
            <button
              disabled={!a.ledger.length}
              onClick={() =>
                save(
                  "ledger.csv",
                  "End,Opening,Interest,Closing\n" +
                    a.ledger.map((l) => Object.values(l).join(",")).join("\n"),
                )
              }
            >
              <Download />
              CSV
            </button>
          </div>
          <details>
            <summary>
              {a.ledger.length} periods · {money(a.interest)}
              <ChevronDown />
            </summary>
            <div className="overflow-auto">
              <table>
                <thead>
                  <tr>
                    {["Period end", "Opening", "Interest", "Closing"].map(
                      (x) => (
                        <th key={x}>{x}</th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {a.ledger.map((l) => (
                    <tr key={l.monthLabel}>
                      <td>{l.monthLabel}</td>
                      <td>{money(l.openingBalance)}</td>
                      <td>{money(l.interestAccrued)}</td>
                      <td>{money(l.closingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p>
            Estimate using a constant bank rate, net balance throughout, monthly
            anniversaries and proportional partial months. Totals follow the
            ledger reporting date. Verify historical rates and payment dates.
          </p>
          <p>
            Tax timing scenario at 25.17% on eligible overdue principal still
            unpaid at year end. Assumes a deductible expense. Confirm with a CA
            before relying on this figure.
          </p>
        </section>
        <Link href="/studio" className="btn primary">
          Open recovery studio →
        </Link>
      </>
    );
  if (mode === "studio")
    return (
      <>
        {header}
        <div className="split studio">
          <section>
            <h3>
              <FileText />
              Recovery studio
            </h3>
            <nav>
              {["CFO nudge", "Demand notice", "ODR dossier"].map((x, i) => (
                <button
                  disabled={busy}
                  key={x}
                  onClick={() => {
                    select(i);
                    write("");
                  }}
                >
                  {stage === i && <motion.i layoutId="stage" />}
                  <span>
                    {i + 1}. {x}
                  </span>
                </button>
              ))}
            </nav>
            {!legal && (
              <p>
                Statutory recovery on hold. Review eligibility and overdue
                balance. Commercial wording only.
              </p>
            )}
            <label>
              Tone
              <select
                disabled={busy}
                value={tone}
                onChange={(e) => {
                  setTone(+e.target.value);
                  write("");
                }}
              >
                {tones.map((s, i) => (
                  <option value={i} key={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <h4>Evidence checklist</h4>
            {Object.entries(checklist(c)).map(([name, v]) => (
              <p key={name} className={v ? "green" : "amber"}>
                {v ? "✓" : "○"} {name}
              </p>
            ))}
            <Link href="/intake">Review evidence →</Link>
          </section>
          <section className="sheet">
            {ok ? (
              <>
                <pre className={stage === 0 ? "email" : ""}>{doc}</pre>
                <div className="actions">
                  <button disabled={locked} onClick={draft}>
                    <Sparkles />
                    Draft with Gemini
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(doc);
                        say("Copied");
                      } catch {
                        say("Select the document to copy manually.");
                      }
                    }}
                  >
                    <Copy />
                    Copy
                  </button>
                  <button onClick={() => window.print()}>
                    <Printer />
                    Print / PDF
                  </button>
                  <button onClick={() => save("claim.md", "# " + doc)}>
                    <Download />
                    MD
                  </button>
                  {stage === 2 && (
                    <>
                      <button
                        onClick={() =>
                          save(
                            "claim.json",
                            JSON.stringify(
                              { inputs: c, audit: a, files, doc },
                              null,
                              2,
                            ),
                          )
                        }
                      >
                        JSON
                      </button>
                      {legal && (
                        <a
                          href="https://odr.msme.gov.in/"
                          target="_blank"
                          rel="noreferrer"
                        >
                          ODR portal <ArrowUpRight />
                        </a>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : (
              <p>
                Enter both parties, invoice number, valid invoice and delivery
                dates and a positive outstanding balance.
              </p>
            )}
            <p>{busy ? "Processing…" : message}</p>
            <p>
              Draft for professional review. Verify Udyam status, evidence,
              applicable law and amounts before sending or filing.
            </p>
          </section>
        </div>
      </>
    );
  return (
    <>
      {header}
      <div className="split intake">
        <div>
          <section>
            <DocumentScannerArt />
            <label
              className="drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void upload(Array.from(e.dataTransfer.files));
              }}
            >
              <UploadCloud />
              <strong>
                Drop documents or <b>browse</b>
              </strong>
              Invoice, challan, Udyam · PDF / image
              <input
                type="file"
                multiple
                disabled={locked}
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  void upload(Array.from(e.target.files || []));
                  e.target.value = "";
                }}
              />
            </label>
            <p>
              Up to 8 MB each. Originals stay available until refresh. Extracted
              fields are stored locally.{" "}
              {ai
                ? "Gemini receives uploaded evidence."
                : "Local mode extracts text PDFs."}
            </p>
            <button onClick={() => dialog.current?.showModal()}>
              <KeyRound />
              Gemini settings
            </button>
            <h4>
              <Mic />
              Voice dispute
            </h4>
            <select
              aria-label="Voice language"
              value={spoken}
              onChange={(e) => pick(+e.target.value)}
            >
              {languages.map((l, i) => (
                <option value={i} key={l}>
                  {l}
                </option>
              ))}
            </select>
            <button
              className="voice"
              disabled={busy}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                void begin();
              }}
              onPointerUp={end}
              onPointerCancel={end}
              onKeyDown={(e) => {
                if (e.key === " " && !e.repeat) void begin();
              }}
              onKeyUp={end}
            >
              <Mic />
              {recording ? "Release to preview" : t[7]}
              {recording && (
                <span className="wave">
                  {Array.from({ length: 12 }, (_, i) => (
                    <i key={i} style={{ animationDelay: i * 0.08 + "s" }} />
                  ))}
                </span>
              )}
            </button>
            {voice && (
              <>
                <Preview file={voice} />
                <button
                  disabled={locked}
                  onClick={() =>
                    ai ? upload([voice]) : dialog.current?.showModal()
                  }
                >
                  {ai ? "Transcribe" : "Connect Gemini to transcribe"}
                </button>
              </>
            )}
            <p role="status">{message}</p>
          </section>
          <section>
            <h3>Evidence comparison</h3>
            {!docs.length && (
              <p>
                Upload documents to compare extracted values against this case.
              </p>
            )}
            {docs.map((d, i) => (
              <div className="evidence" key={i}>
                <button
                  onClick={() => {
                    show(d);
                    preview.current?.showModal();
                  }}
                >
                  {d.name}
                </button>
                <select
                  disabled={locked}
                  aria-label="Document type"
                  value={d.kind}
                  onChange={(e) =>
                    update({
                      docs: docs.map((v, j) =>
                        j === i ? { ...v, kind: e.target.value } : v,
                      ),
                    })
                  }
                >
                  {kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
                <button
                  disabled={locked}
                  onClick={() =>
                    update({ docs: docs.filter((_, j) => j !== i) })
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            {docs.length > 0 && (
              <div className="overflow-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Case</th>
                      {docs.map((d, i) => (
                        <th key={i}>{d.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        "buyer",
                        "invoice",
                        "issued",
                        "delivery",
                        "amount",
                      ] as const
                    ).map((k) => {
                      const values = [c, ...docs.map((d) => d.facts)].map(
                        (d) => d[k] || "",
                      );
                      const conflict =
                        new Set(
                          values
                            .filter(Boolean)
                            .map((v) =>
                              k === "amount"
                                ? Number(v)
                                : v.trim().toLowerCase(),
                            ),
                        ).size > 1;
                      return (
                        <tr key={k} className={conflict ? "red" : ""}>
                          <th>
                            {conflict ? "⚠ " : ""}
                            {k}
                          </th>
                          {values.map((v, i) => (
                            <td key={i}>{v || "—"}</td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p>
                  Red rows have conflicting values. Verify against originals and
                  correct the case fields.
                </p>
              </div>
            )}
            <dialog className="preview" ref={preview}>
              <button onClick={() => preview.current?.close()}>Close</button>
              <h3>{selected?.name}</h3>
              {selected?.file ? (
                <Preview file={selected.file} />
              ) : (
                <p>Original unavailable after refresh. Re-upload to preview.</p>
              )}
              <p>{JSON.stringify(selected?.facts)}</p>
            </dialog>
          </section>
        </div>
        <section>
          <fieldset disabled={locked}>
            <h4>
              <FileText />
              Invoice details
            </h4>
            <div className="fields">
              {field("seller", "Supplier", "text", true)}
              {field("buyer", "Buyer", "text", true)}
              {field("invoice", "Invoice number", "text", true)}
              {field("amount", "Invoice value (₹)", "number")}
              {field("paid", "Amount paid (₹)", "number")}
              {field("issued", "Invoice date", "date")}
              {field("delivery", "Delivery date", "date")}
              {check("pod", "Proof of delivery available")}
              {check("written", "Written credit agreement")}
              {c.written && field("days", "Credit days", "number", true)}
              {check("objection", "Written objection within 15 days")}
              {c.objection &&
                field("resolved", "Objection removed", "date", true)}
            </div>
            <h4>
              <SlidersHorizontal />
              Statutory inputs
            </h4>
            <div className="fields">
              {field("udyam", "Udyam number", "text", true)}
              {field("registration", "Registered", "date")}
              {field("nic", "NIC code")}
              <label>
                Enterprise
                <select
                  value={c.size}
                  onChange={(e) => change({ size: e.target.value })}
                >
                  {["", "Micro", "Small", "Medium"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {field("rate", "Bank rate (%)", "number")}
              {field("asOf", "As of · clear for today (IST)", "date", true)}
              <label className="col-span-2">
                Dispute notes
                <textarea
                  rows={5}
                  value={c.notes}
                  onChange={(e) => change({ notes: e.target.value })}
                />
              </label>
            </div>
          </fieldset>
          {issues.map((i) => (
            <p key={i} className="amber">
              {i}
            </p>
          ))}
          <p>Edits save automatically on this browser.</p>
          <button
            className="primary"
            disabled={locked || !!issues.length}
            onClick={() => router.push("/audit")}
          >
            {t[8]} →
          </button>
        </section>
      </div>
    </>
  );
}
