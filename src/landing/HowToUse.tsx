import { track } from "../lib/track";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { brand } from "../brand";

type TabId = "usage" | "get-code";

const USAGE_CODE = `import { useState } from "react";
import { PixelWeatherWidget } from "./components/PixelWeatherWidget";

export function Demo() {
  const [hour, setHour] = useState(7);
  return <PixelWeatherWidget hour={hour} onHourChange={setHour} unit="C" />;
}`;

const GET_CODE = `git clone ${brand.repoUrl}.git`;

const TABS: readonly { id: TabId; label: string; code: string; fileName: string }[] = [
  { id: "usage", label: "Usage", code: USAGE_CODE, fileName: "Demo.tsx" },
  { id: "get-code", label: "Get the code", code: GET_CODE, fileName: "Terminal" },
];

const STEPS: readonly { number: string; text: string }[] = [
  { number: "01", text: "Grab the project from GitHub" },
  { number: "02", text: "Copy the widget files into your components folder" },
  { number: "03", text: "Wire up the hour and make it yours" },
];

export async function copyText(text: string, component = "pixel_weather"): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    track("copy_code", { component });
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      if (ok) track("copy_code", { component });
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}

export function HowToUse(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabId>("usage");
  const [copied, setCopied] = useState(false);
  const [showFade, setShowFade] = useState(true);
  const timeoutRef = useRef<number | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const updateFade = useCallback(() => {
    const el = preRef.current;
    if (!el) return;
    setShowFade(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateFade();
    window.addEventListener("resize", updateFade);
    return () => window.removeEventListener("resize", updateFade);
  }, [activeTab, updateFade]);

  const active = TABS.find((tab) => tab.id === activeTab) ?? TABS[0]!;

  const handleCopy = async () => {
    const ok = await copyText(active.code);
    if (!ok) return;
    setCopied(true);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    setCopied(false);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return (
    <section aria-labelledby="how-to-use-title" className="relative">
      <div className="grid items-start gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
        <div className="landing-enter" style={{ "--landing-delay": "40ms" } as React.CSSProperties}>
          <p className="flex items-center gap-2 font-pixel text-[11px] uppercase tracking-[0.22em] text-[#B44A2F]">
            <span aria-hidden="true" className="block h-2 w-2 bg-[#E96149]" />
            How to use
          </p>
          <h2 id="how-to-use-title" className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-[#2A1B24] sm:text-5xl">
            Copy it in.
            <br />
            <span className="text-[#C94F38]">Make it yours.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-[#5B3A4A]">
            Nothing to install right now. Take the files, drop them into your project, and shape them until they feel like they were always part of your app.
          </p>

          <ol className="mt-8 space-y-3">
            {STEPS.map((step) => (
              <li key={step.number} className="flex items-center gap-3 text-sm font-medium text-[#2A1B24]">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFE4C2] font-pixel text-[11px] text-[#8A3B4D] shadow-[0_3px_0_rgba(42,27,36,0.12)] ring-1 ring-[#2A1B24]/10"
                >
                  {step.number}
                </span>
                {step.text}
              </li>
            ))}
          </ol>
        </div>

        <div
          className="landing-enter min-w-0 overflow-hidden rounded-[32px] bg-[#22131F] shadow-[0_28px_55px_rgba(42,27,36,0.35)] ring-1 ring-[#2A1B24]/30"
          style={{ "--landing-delay": "120ms" } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
            <div role="tablist" aria-label="Code options" className="flex items-center gap-1.5">
              {TABS.map((tab) => {
                const selected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`howto-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`howto-panel-${tab.id}`}
                    onClick={() => handleTabChange(tab.id)}
                    className={
                      selected
                        ? "rounded-full bg-[#FFFBF3] px-4 py-2 font-pixel text-[11px] uppercase tracking-wider text-[#2A1B24] shadow-[0_3px_0_rgba(0,0,0,0.45)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC291]"
                        : "rounded-full px-4 py-2 font-pixel text-[11px] uppercase tracking-wider text-white/85 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC291]"
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${active.label} code to clipboard`}
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-medium text-white/85 shadow-[0_3px_0_rgba(0,0,0,0.35)] transition hover:border-white/40 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC291]"
            >
              {copied ? (
                <>
                  <Check size={13} aria-hidden="true" className="text-[#FFC291]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={13} aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>

          <div
            role="tabpanel"
            id={`howto-panel-${active.id}`}
            aria-labelledby={`howto-tab-${active.id}`}
            className="min-w-0"
          >
            <p className="flex items-center gap-2 border-b border-white/10 px-5 py-2.5 font-mono text-[11px] text-white/70">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="block h-2 w-2 rounded-full bg-[#F28F89]" />
                <span className="block h-2 w-2 rounded-full bg-[#FFC291]" />
                <span className="block h-2 w-2 rounded-full bg-[#5FD4FF]" />
              </span>
              {active.fileName}
            </p>
            <div className="relative">
              <pre
                ref={preRef}
                onScroll={updateFade}
                className="max-w-full overflow-x-auto px-5 py-5 font-mono text-[12.5px] leading-6 text-[#FFF1DE] sm:text-[13px]"
              >
                <code className="whitespace-pre">{active.code}</code>
              </pre>
              {showFade ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#22131F] via-[#22131F]/80 to-transparent"
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
