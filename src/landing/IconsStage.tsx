import { useEffect, useRef, useState } from "react";
import { Check, Copy, Play, RotateCcw } from "lucide-react";
import { CHONK_ICONS, type ChonkIconEntry } from "../components/icons";
import { track } from "../lib/track";
import { copyText } from "./HowToUse";

interface IconTileProps {
  entry: ChonkIconEntry;
  active: boolean;
  playCount: number;
  onPlay: () => void;
}

function IconTile({ entry, active, playCount, onPlay }: IconTileProps): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const Icon = entry.Component;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyText(entry.usage, `icon_${entry.name}`);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div
      className="group flex flex-col justify-between rounded-[24px] bg-[#F3F0EC] p-3 transition-colors hover:bg-[#ECE8E2] sm:p-4"
      data-icon-tile={entry.name}
    >
      <div className="flex h-[96px] items-center justify-center sm:h-[108px]">
        <Icon
          size={48}
          active={active}
          animate={playCount}
          onClick={onPlay}
          aria-label={`Play ${entry.label} icon animation`}
        />
      </div>

      <div className="flex items-center justify-between gap-1.5 pt-1 sm:gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-[12.5px] font-semibold leading-tight tracking-tight text-[#2A1B24] sm:text-[13.5px]">
            {entry.label}
          </h3>
          <p className="mt-0.5 text-[11px] leading-tight text-[#6A5761]">
            {entry.durationMs}ms
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? `Copied ${entry.label} code snippet` : `Copy ${entry.label} code snippet`}
          className="relative inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#FFFCF7] px-2 text-[11px] font-medium text-[#2A1B24] shadow-[0_1px_2px_rgba(42,27,36,0.08)] transition after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] hover:bg-white active:scale-95 sm:px-2.5 sm:text-[11.5px]"
        >
          {copied ? (
            <>
              <Check size={11} aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy size={11} aria-hidden="true" />
              Copy
            </>
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? `${entry.label} code copied to clipboard` : ""}
        </span>
      </div>
    </div>
  );
}

export function IconsStage(): React.JSX.Element {
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>({});
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const staggerTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      staggerTimersRef.current.forEach((id) => window.clearTimeout(id));
      staggerTimersRef.current = [];
    };
  }, []);

  const anyActive = CHONK_ICONS.some((icon) => activeMap[icon.name]);

  const clearStagger = () => {
    staggerTimersRef.current.forEach((id) => window.clearTimeout(id));
    staggerTimersRef.current = [];
  };

  const triggerOne = (name: string) => {
    setActiveMap((prev) => ({ ...prev, [name]: true }));
    setPlayCounts((prev) => ({ ...prev, [name]: (prev[name] ?? 0) + 1 }));
    track("component_interact", { component: "chonk_icons", action: "play", icon: name });
  };

  const handlePlayAll = () => {
    clearStagger();
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const nextActive: Record<string, boolean> = {};
      for (const icon of CHONK_ICONS) nextActive[icon.name] = true;
      setActiveMap(nextActive);
      return;
    }

    CHONK_ICONS.forEach((icon, index) => {
      const id = window.setTimeout(() => {
        setActiveMap((prev) => ({ ...prev, [icon.name]: true }));
        setPlayCounts((prev) => ({ ...prev, [icon.name]: (prev[icon.name] ?? 0) + 1 }));
      }, index * 45);
      staggerTimersRef.current.push(id);
    });
    track("component_interact", { component: "chonk_icons", action: "play_all" });
  };

  const handleReset = () => {
    clearStagger();
    setActiveMap({});
    setPlayCounts({});
    track("component_interact", { component: "chonk_icons", action: "reset" });
  };

  return (
    <section
      id="chonk-icons"
      aria-labelledby="icons-title"
      className="landing-enter mx-auto mt-12 w-full max-w-[1200px] scroll-mt-24 px-3 sm:mt-16 sm:px-6"
      style={{ "--landing-delay": "140ms" } as React.CSSProperties}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1 sm:mb-5">
        <div>
          <h2
            id="icons-title"
            className="font-display text-[22px] font-semibold leading-tight tracking-tight text-[#2A1B24] sm:text-[25px]"
          >
            Chonk Icons
          </h2>
          <p className="mt-1 text-[14px] text-[#6A5761]">
            Thirty-two chunky icons. Click or press Enter to play each story.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {anyActive && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset all icons to resting gray"
              className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#F3F0EC] px-3 text-[12.5px] font-medium text-[#2A1B24] transition after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] hover:bg-[#EAE5DF] active:scale-95"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={handlePlayAll}
            aria-label="Play all thirty-two icon animations"
            className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#2A1B24] px-3.5 text-[12.5px] font-medium text-[#FFFCF7] transition after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] hover:bg-[#3B2834] active:scale-95"
          >
            <Play size={12} fill="currentColor" aria-hidden="true" />
            Play all
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 lg:gap-4">
        {CHONK_ICONS.map((entry) => (
          <IconTile
            key={entry.name}
            entry={entry}
            active={Boolean(activeMap[entry.name])}
            playCount={playCounts[entry.name] ?? 0}
            onPlay={() => triggerOne(entry.name)}
          />
        ))}
      </div>
    </section>
  );
}
