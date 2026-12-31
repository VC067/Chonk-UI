import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { CLONE_COMMAND, copyText } from "./HowToUse";

interface UsageDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  componentKey: string;
  usageCode: string;
}

export function UsageDialog({
  open,
  onClose,
  title,
  description,
  componentKey,
  usageCode,
}: UsageDialogProps): React.JSX.Element {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copiedTarget, setCopiedTarget] = useState<"usage" | "clone" | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy(text: string, target: "usage" | "clone") {
    const ok = await copyText(text, componentKey);
    if (!ok) return;
    setCopiedTarget(target);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedTarget(null), 1800);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="usage-dialog m-auto w-[min(560px,calc(100vw-24px))] max-h-[90dvh] overflow-y-auto rounded-[28px] border-0 bg-[#FFFCF7] p-0 text-[#2A1B24] shadow-[0_24px_64px_rgba(42,27,36,0.18)]"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-[24px] font-semibold leading-tight tracking-tight">
              {title}
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#6A5761]">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title} usage`}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F3F0EC] text-[#6A5761] transition hover:bg-[#EAE5DF] hover:text-[#2A1B24] active:scale-95"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-mono text-[12px] text-[#6A5761]">Demo.tsx</span>
            <button
              type="button"
              onClick={() => handleCopy(usageCode, "usage")}
              aria-label={`Copy ${title} usage code`}
              aria-live="polite"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#2A1B24] px-3.5 text-[12.5px] font-medium text-[#FFFCF7] transition hover:bg-[#3B2834] active:scale-95"
            >
              {copiedTarget === "usage" ? (
                <>
                  <Check size={13} aria-hidden="true" />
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
          <pre className="max-h-[42dvh] overflow-x-auto rounded-[18px] bg-[#F3F0EC] p-4 font-mono text-[12.5px] leading-6 text-[#2A1B24] sm:text-[13px]">
            <code className="whitespace-pre">{usageCode}</code>
          </pre>
        </div>

        <div className="mt-4">
          <p className="pb-2 text-[12.5px] font-medium text-[#6A5761]">Get the files</p>
          <div className="flex items-center justify-between gap-2 rounded-[16px] bg-[#F3F0EC] py-2 pl-4 pr-2">
            <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[#2A1B24] sm:text-[12.5px]">
              {CLONE_COMMAND}
            </code>
            <button
              type="button"
              onClick={() => handleCopy(CLONE_COMMAND, "clone")}
              aria-label={`Copy git clone command for ${title}`}
              aria-live="polite"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#FFFCF7] px-3 text-[12.5px] font-medium text-[#2A1B24] shadow-[0_1px_2px_rgba(42,27,36,0.08)] transition hover:bg-white active:scale-95"
            >
              {copiedTarget === "clone" ? (
                <>
                  <Check size={13} aria-hidden="true" />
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
        </div>
      </div>
    </dialog>
  );
}
