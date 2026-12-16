"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { blank, type Case } from "../lib/msmedEngine";
import { presets } from "../lib/cases";
import TopNavbar from "../components/TopNavbar";
import CursorAura from "../components/CursorAura";
import AskVasoolDrawer from "../components/AskVasoolDrawer";
export type Evidence = {
  name: string;
  kind: string;
  facts: Partial<Case>;
  file?: File;
};
export type Entry = { id: string; c: Case; docs: Evidence[] };
const seed = () =>
  presets.map((c, i): Entry => ({ id: "demo" + i, c, docs: [] }));
const initial = { entries: seed(), active: "demo0", language: 0 };
const store = "vasool.portfolio.v1";
function usePortfolio(configured: boolean) {
  const [data, set] = useState(initial),
    [loaded, ready] = useState(false),
    [error, warn] = useState(""),
    [key, connect] = useState("");
  const { entries, active, language } = data,
    router = useRouter();
  useEffect(() => {
    try {
      const raw = localStorage.getItem(store);
      if (raw) {
        const d = JSON.parse(raw);
        if (
          !Array.isArray(d.entries) ||
          !d.entries.every((e: Entry) => e?.c && Array.isArray(e.docs))
        )
          throw Error();
        set(d);
      }
    } catch {
      warn("Cannot read saved cases. Reset to restore local saving.");
      return;
    }
    ready(true);
  }, []);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem(
          store,
          JSON.stringify(data, (k, v) => (k === "file" ? undefined : v)),
        );
        warn("");
      } catch {
        warn("Local save failed. Export before leaving.");
      }
  }, [data, loaded]);
  const entry = entries.find((e) => e.id === active) ?? entries[0];
  function update(p: Partial<Entry>) {
    set((d) => ({
      ...d,
      entries: d.entries.map((e) => (e.id === entry?.id ? { ...e, ...p } : e)),
    }));
  }
  function open(active: string, path?: string) {
    set((d) => ({ ...d, active }));
    if (path) router.push(path);
  }
  function create() {
    const id = crypto.randomUUID();
    set((d) => ({
      ...d,
      active: id,
      entries: [{ id, c: { ...blank }, docs: [] }, ...d.entries],
    }));
    router.push("/intake");
  }
  function remove(id: string) {
    if (confirm("Delete this case and its saved information?"))
      set((d) => {
        const entries = d.entries.filter((e) => e.id !== id);
        return {
          ...d,
          entries,
          active: id === d.active ? entries[0]?.id || "" : d.active,
        };
      });
  }
  function reset() {
    if (confirm("Replace all saved cases with the three test cases?")) {
      set({ ...initial, entries: seed() });
      ready(true);
    }
  }
  return {
    entries,
    entry,
    open,
    update,
    remove,
    reset,
    create,
    language,
    lang: (language: number) => set((d) => ({ ...d, language })),
    key,
    connect,
    configured,
    ai: configured || !!key,
    dialog: useRef<HTMLDialogElement>(null),
    error,
    loaded,
  };
}
const Context = createContext<ReturnType<typeof usePortfolio> | null>(null);
export function useCases() {
  return useContext(Context)!;
}
export default function Provider({
  children,
  configured,
}: {
  children: React.ReactNode;
  configured: boolean;
}) {
  const value = usePortfolio(configured);
  const { entry, dialog, connect, error, loaded, create } = value;
  const path = usePathname();
  return (
    <Context.Provider value={value}>
      <div className="sky" />
      <CursorAura />
      <TopNavbar />
      {error && <p role="alert">{error}</p>}
      <div key={entry?.id} className="shell">
        {!loaded && !error ? (
          <p>Opening portfolio…</p>
        ) : entry || path === "/" ? (
          children
        ) : (
          <section>
            <h2>No active case</h2>
            <button className="primary" onClick={create}>
              Create a case
            </button>
          </section>
        )}
      </div>
      {entry && <AskVasoolDrawer key={"chat-" + entry.id} />}
      <dialog ref={dialog}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            connect(String(new FormData(e.currentTarget).get("key")).trim());
            e.currentTarget.reset();
            dialog.current?.close();
          }}
        >
          <h3>Google Gemini</h3>
          <p>
            {configured
              ? "Server key configured."
              : "Local mode supports text PDFs, manual entry, calculations and templates."}{" "}
            With Gemini enabled, uploads, audio and drafting inputs go to Google
            via this server. A session key stays in memory until reload.
          </p>
          <input
            name="key"
            type="password"
            autoComplete="off"
            placeholder="Gemini API key"
          />
          <div className="actions">
            <button className="primary">Save key</button>
            <button
              type="button"
              onClick={() => {
                connect("");
                dialog.current?.close();
              }}
            >
              Clear session
            </button>
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
        </form>
      </dialog>
    </Context.Provider>
  );
}
