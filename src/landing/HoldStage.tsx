import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy } from "lucide-react";
import { HoldButton } from "../components";
import { track } from "../lib/track";
import { copyText } from "./HowToUse";
import { UsageDialog } from "./UsageDialog";

const USAGE_CODE = `import { HoldButton } from "./components/HoldButton";

export function Demo() {
  return (
    <HoldButton
      label="Hold to pay"
      doneLabel="Paid"
      onConfirm={() => console.log("Paid")}
    />
  );
}`;

export function HoldStage(): React.JSX.Element {
  const [usageOpen, setUsageOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyText(USAGE_CODE, "hold_button");
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article
      id="hold-button"
      aria-labelledby="hold-title"
      className="flex min-w-0 scroll-mt-24 flex-col"
    >
      <div className="relative flex min-h-[360px] flex-1 flex-col items-center justify-between rounded-[28px] bg-[#F3F0EC] px-6 py-6 sm:px-7 sm:py-5 lg:min-h-[490px]">
        <div className="flex flex-1 items-center justify-center py-8">
          <HoldButton
            className="w-44 sm:w-52"
            onConfirm={() => track("component_interact", { component: "hold_button", action: "confirm" })}
            onCancel={() => track("component_interact", { component: "hold_button", action: "early_release" })}
          />
        </div>
        <p className="flex h-8 items-center justify-center text-center text-[12.5px] text-[#6A5761]">
          Hold it down. Try letting go halfway.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 px-2 pt-3">
        <h2 id="hold-title" className="text-[15px] font-semibold tracking-tight text-[#2A1B24]">
          Hold Button
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setUsageOpen(true)}
            aria-label="View Hold Button usage"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#F3F0EC] px-3 text-[12.5px] font-medium text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-95"
          >
            <Code2 size={14} aria-hidden="true" />
            Usage
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy Hold Button usage"
            aria-live="polite"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#F3F0EC] px-3 text-[12.5px] font-medium text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-95"
          >
            {copied ? (
              <>
                <Check size={14} aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy size={14} aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <UsageDialog
        open={usageOpen}
        onClose={() => setUsageOpen(false)}
        title="Hold Button"
        description="Copy HoldButton.tsx and the chonk folder into your components folder."
        componentKey="hold_button"
        usageCode={USAGE_CODE}
      />
    </article>
  );
}
