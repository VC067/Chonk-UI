import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { HoldButton } from "../components";
import { track } from "../lib/track";
import { copyText } from "./HowToUse";

const usage = `import { HoldButton } from "./components/HoldButton";

export function Demo() {
  return (
    <HoldButton
      label="Hold to pay"
      doneLabel="Paid"
      onConfirm={() => console.log("Paid")}
    />
  );
}`;

export function HoldStage() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    if (!(await copyText(usage, "hold_button"))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <section
      id="hold-button"
      aria-labelledby="hold-title"
      className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-6 px-4 py-20 sm:px-6 lg:grid-cols-[.82fr_1.18fr] lg:gap-14"
    >
      <div className="text-center lg:text-left">
        <p className="font-pixel text-[11px] uppercase tracking-[.22em] text-[#a82c60]">Hold to confirm</p>
        <h2 id="hold-title" className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Give it a squeeze.
        </h2>
        <p className="mt-3 text-[#5B3A4A]">Try letting go halfway. No real money here.</p>
        <div className="flex justify-center py-16">
          <HoldButton
            className="w-44 sm:w-52"
            onConfirm={() => track("component_interact", { component: "hold_button", action: "confirm" })}
            onCancel={() => track("component_interact", { component: "hold_button", action: "early_release" })}
          />
        </div>
      </div>
      <div className="min-w-0 overflow-hidden rounded-[32px] bg-[#22131F] text-[#FFF1DE] shadow-[0_18px_40px_rgba(42,27,36,.2)]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <span className="font-mono text-xs">Demo.tsx</span>
          <button
            type="button"
            onClick={copy}
            aria-label="Copy hold button usage"
            className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs hover:bg-white/10"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="whitespace-pre-wrap break-words p-5 font-mono text-xs leading-6 sm:text-[13px]">
          <code>{usage}</code>
        </pre>
        <p className="border-t border-white/10 px-5 py-4 text-sm text-white/75">
          Copy HoldButton.tsx and the chonk folder together.
        </p>
      </div>
    </section>
  );
}
