"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect } from "react";
import {
  LayoutGrid,
  ScanLine,
  ShieldCheck,
  Files,
  ChevronDown,
  Globe2,
  Settings2,
} from "lucide-react";
import { useCases } from "../context/VasoolContext";
const pages = ["/", "/intake", "/audit", "/studio"];
export const translations = [
  [
    "Overview",
    "Intake",
    "Audit",
    "Studio",
    "New recovery case",
    "Launch simulator",
    "Saved cases",
    "Hold to record dispute",
    "Save & run statutory audit",
  ],
  [
    "सारांश",
    "विवरण",
    "जाँच",
    "दस्तावेज़",
    "नया मामला",
    "सिम्युलेटर खोलें",
    "सहेजे मामले",
    "बोलने के लिए दबाकर रखें",
    "सहेजें और जाँचें",
  ],
  [
    "आढावा",
    "माहिती",
    "तपासणी",
    "कागदपत्रे",
    "नवीन प्रकरण",
    "सिम्युलेटर उघडा",
    "जतन केलेली प्रकरणे",
    "बोलण्यासाठी दाबून ठेवा",
    "जतन करा आणि तपासा",
  ],
  [
    "आढावो",
    "म्हायती",
    "तपासणी",
    "कागदपत्रां",
    "नवें प्रकरण",
    "सिम्युलेटर उगडात",
    "सांबाळिल्लीं प्रकरणां",
    "उलोवपाक दाबून दवरात",
    "सांबाळात आनी तपासात",
  ],
];
export default function TopNavbar() {
  const path = usePathname(),
    router = useRouter();
  const { entries, entry, open, lang, language, dialog } = useCases();
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        e.altKey &&
        pages[+e.key - 1] &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        router.push(pages[+e.key - 1]);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [router]);
  return (
    <header className="bar">
      <Link href="/" className="brand">
        <svg width="34" height="32" viewBox="0 0 34 32">
          <path
            fill="#ffa821"
            d="M0 3h8l9 17L26 3h8L19 30h-4zM12 3h10l-5 10z"
          />
        </svg>
        Vasool<span>AI</span>
      </Link>
      <div className="tabs">
        {[LayoutGrid, ScanLine, ShieldCheck, Files].map((Icon, i) => (
          <Link
            href={pages[i]}
            key={i}
            aria-current={path === pages[i] ? "page" : undefined}
          >
            {path === pages[i] && <motion.i layoutId="current" />}
            <Icon />
            {translations[language][i]}
            <kbd>⌥{i + 1}</kbd>
          </Link>
        ))}
      </div>
      <div className="tools">
        <div className="picker">
          <em>●</em>
          <span>{entry?.c.seller || "Select case"}</span>
          <ChevronDown />
          <select
            aria-label="Active case"
            value={entry?.id || ""}
            onChange={(e) => open(e.target.value)}
          >
            {entries.map((e) => (
              <option value={e.id} key={e.id}>
                {e.c.seller || "Untitled"} · {e.c.invoice || e.id.slice(-4)}
              </option>
            ))}
          </select>
        </div>
        <div className="picker">
          <Globe2 />
          {["EN", "HI", "MR", "KN"][language]}
          <select
            aria-label="Language"
            value={language}
            onChange={(e) => lang(+e.target.value)}
          >
            {["EN English", "HI Hindi", "MR Marathi", "KN Konkani"].map(
              (x, i) => (
                <option value={i} key={x}>
                  {x}
                </option>
              ),
            )}
          </select>
        </div>
        <button
          aria-label="Gemini settings"
          onClick={() => dialog.current?.showModal()}
        >
          <Settings2 />
        </button>
      </div>
    </header>
  );
}
