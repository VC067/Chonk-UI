import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, RotateCcw } from "lucide-react";
import {
  AsciiDecode,
  AsciiDissolve,
  AsciiFlameButton,
  AsciiOrbit3D,
  type AsciiDecodeDirection,
  type AsciiDissolveArtwork,
  type AsciiDissolvePalette,
  type AsciiFlamePalette,
  type AsciiOrbitPalette,
  type AsciiOrbitShape,
} from "../components";
import { track } from "../lib/track";
import { copyText } from "./HowToUse";
import { UsageDialog } from "./UsageDialog";

const DISSOLVE_CODE = `import { AsciiDissolve } from "./components/ascii";

export function Demo() {
  return (
    <AsciiDissolve
      artwork="orb"
      palette="ember"
      radius={96}
      className="h-[320px] w-full rounded-[20px]"
    />
  );
}`;

const ORBIT_CODE = `import { AsciiOrbit3D } from "./components/ascii";

export function Demo() {
  return (
    <AsciiOrbit3D
      shape="knot"
      palette="dark"
      autoRotate
      className="h-[320px] w-full rounded-[20px]"
    />
  );
}`;

const FLAME_CODE = `import { AsciiFlameButton } from "./components/ascii";

export function Demo() {
  return (
    <AsciiFlameButton
      palette="ember"
      onClick={() => console.log("Ignited")}
    >
      Ship it
    </AsciiFlameButton>
  );
}`;

const DECODE_CODE = `import { AsciiDecode } from "./components/ascii";

export function Demo() {
  return (
    <AsciiDecode
      as="h3"
      text="Crafted in plain text."
      direction="forward"
      trigger="click"
    />
  );
}`;

const DECODE_PHRASES: readonly string[] = [
  "Crafted in plain text.",
  "Warm ink, living grid.",
  "Small glyphs, big feel.",
];

interface CardFooterProps {
  title: string;
  titleId: string;
  componentKey: string;
  usageCode: string;
  description: string;
}

function CardFooter({
  title,
  titleId,
  componentKey,
  usageCode,
  description,
}: CardFooterProps): React.JSX.Element {
  const [usageOpen, setUsageOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyText(usageCode, componentKey);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3 px-2 pt-2.5">
        <h3 id={titleId} className="text-[15px] font-semibold tracking-tight text-[#2A1B24]">
          {title}
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setUsageOpen(true)}
            aria-label={`View ${title} usage`}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#F3F0EC] px-3 text-[12.5px] font-medium text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-95"
          >
            <Code2 size={14} aria-hidden="true" />
            Usage
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${title} usage`}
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
        title={title}
        description={description}
        componentKey={componentKey}
        usageCode={usageCode}
      />
    </>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (next: T) => void;
}): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex h-8 shrink-0 items-center rounded-full bg-[#2A1B24]/[0.06] p-0.5"
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={
              active
                ? "flex h-full cursor-pointer items-center whitespace-nowrap rounded-full bg-[#FFFCF7] px-3 text-[12px] font-semibold text-[#2A1B24] shadow-[0_1px_3px_rgba(42,27,36,0.12)] transition"
                : "flex h-full cursor-pointer items-center whitespace-nowrap rounded-full px-3 text-[12px] font-medium text-[#6A5761] transition hover:text-[#2A1B24]"
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function AsciiStage(): React.JSX.Element {
  // Dissolve controls
  const [dissolveArt, setDissolveArt] = useState<AsciiDissolveArtwork>("orb");
  const [dissolvePalette, setDissolvePalette] = useState<AsciiDissolvePalette>("ember");

  // Orbit 3D controls
  const [orbitShape, setOrbitShape] = useState<AsciiOrbitShape>("knot");
  const [orbitPalette, setOrbitPalette] = useState<AsciiOrbitPalette>("dark");

  // Flame Button controls
  const [flamePalette, setFlamePalette] = useState<AsciiFlamePalette>("ember");
  const [flameStoked, setFlameStoked] = useState(false);
  const [flameConfirmed, setFlameConfirmed] = useState(false);
  const flameTimerRef = useRef<number | null>(null);

  // Decode controls
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [decodeDirection, setDecodeDirection] = useState<AsciiDecodeDirection>("forward");
  const [replayKey, setReplayKey] = useState(0);
  const [decodeTheme, setDecodeTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    return () => {
      if (flameTimerRef.current !== null) window.clearTimeout(flameTimerRef.current);
    };
  }, []);

  function handleFlameClick() {
    track("component_interact", { component: "ascii_flame_button", action: "click" });
    setFlameConfirmed(true);
    if (flameTimerRef.current !== null) window.clearTimeout(flameTimerRef.current);
    flameTimerRef.current = window.setTimeout(() => setFlameConfirmed(false), 1200);
  }

  function handleReplayDecode(nextPhrase?: number) {
    if (typeof nextPhrase === "number") {
      setPhraseIndex(nextPhrase);
    }
    setReplayKey((k) => k + 1);
    track("component_interact", { component: "ascii_decode", action: "replay" });
  }

  return (
    <section
      id="chonk-ascii"
      aria-labelledby="ascii-section-title"
      className="landing-enter mx-auto mt-14 w-full max-w-[1200px] px-3 sm:mt-20 sm:px-6"
      style={{ "--landing-delay": "140ms" } as React.CSSProperties}
    >
      <div className="mx-auto mb-6 max-w-2xl px-1 text-center sm:mb-8">
        <h2
          id="ascii-section-title"
          className="font-display text-[clamp(1.65rem,3.4vw,2.25rem)] font-semibold leading-[1.1] tracking-tight text-[#2A1B24]"
        >
          Chonk <span className="text-[#C94F38]">ASCII</span>
        </h2>
        <p className="mx-auto mt-2 max-w-md text-balance text-[14.5px] leading-relaxed text-[#6A5761] sm:text-[15px]">
          Four crisp character pieces. Drag, hover, press, and copy the folder.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-5">
        {/* 1. AsciiDissolve */}
        <article
          id="ascii-dissolve"
          aria-labelledby="ascii-dissolve-title"
          className="flex min-w-0 scroll-mt-24 flex-col"
        >
          <div className="flex flex-1 flex-col rounded-[28px] bg-[#F3F0EC] p-4 sm:p-5">
            <div className="overflow-hidden rounded-[20px] shadow-[0_12px_30px_rgba(42,27,36,0.12)]">
              <AsciiDissolve
                artwork={dissolveArt}
                palette={dissolvePalette}
                radius={96}
                cellSize={10.5}
                alt={`Interactive ${dissolveArt} artwork that dissolves into ASCII glyphs under the pointer`}
                onInteract={() =>
                  track("component_interact", { component: "ascii_dissolve", action: "hover" })
                }
                className="h-[290px] w-full sm:h-[320px]"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
              <Segmented
                label="Dissolve artwork"
                value={dissolveArt}
                options={[
                  { value: "orb", label: "Orb" },
                  { value: "arch", label: "Arch" },
                  { value: "cat", label: "Cat" },
                ]}
                onChange={setDissolveArt}
              />
              <Segmented
                label="Dissolve palette"
                value={dissolvePalette}
                options={[
                  { value: "ember", label: "Ember" },
                  { value: "dark", label: "Dark" },
                  { value: "light", label: "Light" },
                ]}
                onChange={setDissolvePalette}
              />
            </div>
            <p className="mt-2.5 px-1 text-[12.5px] text-[#6A5761]">
              Sweep your cursor or drag across the frame.
            </p>
          </div>

          <CardFooter
            title="ASCII Dissolve"
            titleId="ascii-dissolve-title"
            componentKey="ascii_dissolve"
            usageCode={DISSOLVE_CODE}
            description="Copy the src/components/ascii folder into your project. Pass any image URL or use the built-in artwork."
          />
        </article>

        {/* 2. AsciiOrbit3D */}
        <article
          id="ascii-orbit"
          aria-labelledby="ascii-orbit-title"
          className="flex min-w-0 scroll-mt-24 flex-col"
        >
          <div className="flex flex-1 flex-col rounded-[28px] bg-[#F3F0EC] p-4 sm:p-5">
            <div className="overflow-hidden rounded-[20px] shadow-[0_12px_30px_rgba(42,27,36,0.12)]">
              <AsciiOrbit3D
                shape={orbitShape}
                palette={orbitPalette}
                cellSize={9.5}
                autoRotate
                onInteract={() =>
                  track("component_interact", { component: "ascii_orbit", action: "drag" })
                }
                className="h-[290px] w-full sm:h-[320px]"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
              <Segmented
                label="3D shape"
                value={orbitShape}
                options={[
                  { value: "knot", label: "Knot" },
                  { value: "torus", label: "Torus" },
                  { value: "sphere", label: "Sphere" },
                ]}
                onChange={setOrbitShape}
              />
              <Segmented
                label="Orbit palette"
                value={orbitPalette}
                options={[
                  { value: "dark", label: "Dark" },
                  { value: "ember", label: "Ember" },
                  { value: "light", label: "Light" },
                ]}
                onChange={setOrbitPalette}
              />
            </div>
            <p className="mt-2.5 px-1 text-[12.5px] text-[#6A5761]">
              Drag to spin with inertia. Auto-orbit resumes smoothly.
            </p>
          </div>

          <CardFooter
            title="ASCII Orbit 3D"
            titleId="ascii-orbit-title"
            componentKey="ascii_orbit"
            usageCode={ORBIT_CODE}
            description="Copy the src/components/ascii folder into your project. Pure canvas z-buffering with zero WebGL dependencies."
          />
        </article>

        {/* 3. AsciiFlameButton */}
        <article
          id="ascii-flame"
          aria-labelledby="ascii-flame-title"
          className="flex min-w-0 scroll-mt-24 flex-col"
        >
          <div className="flex min-h-[340px] flex-1 flex-col justify-between rounded-[28px] bg-[#F3F0EC] p-4 sm:p-5">
            <div
              className={`flex flex-1 flex-col items-center justify-center rounded-[20px] px-6 pb-16 pt-24 transition-colors duration-200 ${
                flamePalette === "ink"
                  ? "bg-[#FFFCF7]"
                  : "bg-[#FBF6F0]"
              }`}
            >
              <AsciiFlameButton
                palette={flamePalette}
                active={flameStoked}
                intensity={flameStoked ? 1.25 : 1}
                flameHeight={60}
                onClick={handleFlameClick}
                className="min-w-[168px]"
              >
                {flameConfirmed ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    Ignited
                  </>
                ) : (
                  "Ship it"
                )}
              </AsciiFlameButton>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
              <Segmented
                label="Flame palette"
                value={flamePalette}
                options={[
                  { value: "ember", label: "Ember" },
                  { value: "gold", label: "Gold" },
                  { value: "ink", label: "Ink" },
                ]}
                onChange={setFlamePalette}
              />
              <button
                type="button"
                aria-pressed={flameStoked}
                onClick={() => setFlameStoked((s) => !s)}
                className={
                  flameStoked
                    ? "inline-flex h-8 cursor-pointer items-center rounded-full bg-[#2A1B24] px-3.5 text-[12px] font-semibold text-[#FFFCF7] transition active:scale-95"
                    : "inline-flex h-8 cursor-pointer items-center rounded-full bg-[#2A1B24]/[0.06] px-3.5 text-[12px] font-medium text-[#2A1B24] transition hover:bg-[#2A1B24]/[0.11] active:scale-95"
                }
              >
                {flameStoked ? "Stoked" : "Stoke"}
              </button>
            </div>
            <p className="mt-2.5 px-1 text-[12.5px] text-[#6A5761]">
              Hover, focus, or press to surge the ASCII flames.
            </p>
          </div>

          <CardFooter
            title="ASCII Flame Button"
            titleId="ascii-flame-title"
            componentKey="ascii_flame_button"
            usageCode={FLAME_CODE}
            description="Copy the src/components/ascii folder into your project. Works as a drop-in button with full keyboard and touch support."
          />
        </article>

        {/* 4. AsciiDecode */}
        <article
          id="ascii-decode"
          aria-labelledby="ascii-decode-title"
          className="flex min-w-0 scroll-mt-24 flex-col"
        >
          <div className="flex min-h-[340px] flex-1 flex-col justify-between rounded-[28px] bg-[#F3F0EC] p-4 sm:p-5">
            <div
              className={`flex flex-1 flex-col items-start justify-center rounded-[20px] px-5 py-12 transition-colors duration-200 sm:px-8 ${
                decodeTheme === "dark"
                  ? "bg-[#1B1318] text-[#FAF3EA] shadow-[0_12px_30px_rgba(42,27,36,0.12)]"
                  : "bg-[#FFFCF7] text-[#2A1B24]"
              }`}
            >
              <AsciiDecode
                as="p"
                text={DECODE_PHRASES[phraseIndex]}
                direction={decodeDirection}
                trigger="click"
                replayKey={replayKey}
                duration={580}
                stagger={28}
                accentColor={decodeTheme === "dark" ? "#FFC291" : "#C94F38"}
                className="text-[clamp(1.25rem,2.4vw,1.7rem)] font-semibold leading-[1.35] tracking-[-0.02em]"
              />
              <button
                type="button"
                onClick={() => handleReplayDecode((phraseIndex + 1) % DECODE_PHRASES.length)}
                className={`mt-5 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition active:scale-95 ${
                  decodeTheme === "dark"
                    ? "bg-white/10 text-[#FAF3EA] hover:bg-white/16"
                    : "bg-[#2A1B24]/[0.06] text-[#2A1B24] hover:bg-[#2A1B24]/[0.11]"
                }`}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Next phrase
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
              <Segmented
                label="Decode wave direction"
                value={decodeDirection}
                options={[
                  { value: "forward", label: "Left" },
                  { value: "center", label: "Center" },
                  { value: "random", label: "Scatter" },
                ]}
                onChange={(next) => {
                  setDecodeDirection(next);
                  setReplayKey((k) => k + 1);
                }}
              />
              <div className="flex items-center gap-1.5">
                <Segmented
                  label="Decode theme"
                  value={decodeTheme}
                  options={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                  ]}
                  onChange={setDecodeTheme}
                />
                <button
                  type="button"
                  onClick={() => handleReplayDecode()}
                  aria-label="Replay ASCII decode"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#2A1B24]/[0.06] text-[#2A1B24] transition hover:bg-[#2A1B24]/[0.11] active:scale-95"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="mt-2.5 px-1 text-[12.5px] text-[#6A5761]">
              Click the text or replay to run the density wave.
            </p>
          </div>

          <CardFooter
            title="ASCII Decode"
            titleId="ascii-decode-title"
            componentKey="ascii_decode"
            usageCode={DECODE_CODE}
            description="Copy the src/components/ascii folder into your project. Fixed-width slots prevent any layout shift while decoding."
          />
        </article>
      </div>
    </section>
  );
}
