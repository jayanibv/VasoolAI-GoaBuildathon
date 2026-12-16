"use client";
import { useState, useRef, useLayoutEffect } from "react";
import { Sparkles, X } from "lucide-react";
import { useCases } from "../context/VasoolContext";
import { request } from "../app/input";
import { answer } from "../lib/review";
import { audit, money } from "../lib/msmedEngine";
export default function AskVasoolDrawer() {
  const { entry, key, ai } = useCases(),
    c = entry.c,
    a = audit(c);
  const modal = useRef<HTMLDialogElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  function scrollToLatest() {
    const pane = thread.current;
    if (pane) pane.scrollTop = pane.scrollHeight;
  }
  const [q, set] = useState(""),
    [messages, log] = useState<string[]>([]),
    [busy, wait] = useState(false);
  useLayoutEffect(scrollToLatest, [messages]);
  async function ask(question: string) {
    if (!question.trim() || busy) return;
    wait(true);
    set("");
    const local = answer(c, question);
    log((old) => [...old, question]);
    let reply = local;
    try {
      if (ai) {
        const data = await request(
          "chat",
          { text: question, caseData: { ...c, notes: "" } },
          key,
        );
        reply = data.body || local;
      }
    } catch {
      reply = "Local answer · " + local;
    }
    log((old) => [...old, reply]);
    wait(false);
  }
  return (
    <>
      <button
        className="ask"
        onClick={() => {
          modal.current?.showModal();
          if (messages.length) scrollToLatest();
        }}
      >
        <Sparkles />
        Ask VasoolAI
      </button>
      <dialog className="drawer" ref={modal} aria-label="Ask VasoolAI">
        <div className="chat-heading">
          <div className="between">
            <h3>
              <Sparkles />
              Ask VasoolAI
            </h3>
            <button aria-label="Close" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          <p>
            {c.seller} · {c.invoice} · {money(a.balance)} · {a.date}
          </p>
        </div>
        <div className="chat-thread" ref={thread}>
          <div className="actions">
            {[
              "Why was this flagged?",
              "Explain Sec 43B(h) in Hindi",
              "What if buyer pays 50% today?",
              "List missing documents",
            ].map((x) => (
              <button key={x} disabled={busy} onClick={() => ask(x)}>
                {x}
              </button>
            ))}
          </div>
          <p>
            {ai
              ? "Gemini receives case fields and your question."
              : "Local answers from your case."}{" "}
            Confirm figures before use.
          </p>
          <div role="log" aria-label="Conversation">
            {messages.map((m, i) => (
              <p className={i % 2 ? "reply" : "question"} key={i}>
                {m}
              </p>
            ))}
            {busy && <p className="reply">Checking case details…</p>}
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(q);
          }}
        >
          <input
            aria-label="Question"
            value={q}
            onChange={(e) => set(e.target.value)}
            placeholder="Ask about this case…"
          />
          <button className="primary" disabled={busy || !q.trim()}>
            Send
          </button>
        </form>
      </dialog>
    </>
  );
}
