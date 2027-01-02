import { useEffect, useRef, useState } from "react";
import { Check, Copy, Github } from "lucide-react";
import { brand } from "./brand";
import { MascotSlot } from "./landing/MascotSlot";
import { WeatherStage } from "./landing/WeatherStage";
import { HoldStage } from "./landing/HoldStage";
import { IconsStage } from "./landing/IconsStage";
import { AsciiStage } from "./landing/AsciiStage";
import { CLONE_COMMAND, copyText } from "./landing/HowToUse";

function XIcon(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function App(): React.JSX.Element {
  const [cloneCopied, setCloneCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopyClone() {
    const ok = await copyText(CLONE_COMMAND, "repo");
    if (!ok) return;
    setCloneCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCloneCopied(false), 1800);
  }

  return (
    <div id="top" className="flex min-h-dvh flex-col bg-[#FFFCF7] font-sans text-[#2A1B24] antialiased">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-[#2A1B24] px-4 py-2 text-sm font-medium text-[#FFFCF7] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="mx-auto flex h-[68px] w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#top"
          aria-label={`${brand.name} home`}
          className="inline-flex shrink-0 items-center gap-2 rounded-full transition hover:opacity-80"
        >
          <MascotSlot className="h-8 w-8 shrink-0" />
          <span className="font-display text-[21px] font-semibold leading-none tracking-tight text-[#2A1B24]">
            {brand.wordmark} <span className="text-[#C94F38]">{brand.wordmarkSuffix}</span>
          </span>
        </a>

        <nav aria-label="Primary" className="flex items-center gap-2">
          <a
            href={brand.repoUrl}
            data-track="outbound_click"
            data-track-target="github"
            data-track-location="nav"
            target="_blank"
            rel="noreferrer"
            aria-label={`${brand.name} on GitHub. Opens in a new tab.`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F3F0EC] px-3 text-[13.5px] font-medium text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-95 sm:px-4"
          >
            <Github size={16} aria-hidden="true" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href={brand.xUrl}
            data-track="outbound_click"
            data-track-target="x"
            data-track-location="nav"
            target="_blank"
            rel="noreferrer"
            aria-label={`${brand.author} on X. Opens in a new tab.`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F3F0EC] px-3 text-[13.5px] font-medium text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-95 sm:px-4"
          >
            <XIcon />
            <span className="hidden sm:inline">{brand.xHandle}</span>
          </a>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="w-full flex-1 outline-none">
        <section
          aria-labelledby="hero-title"
          className="landing-enter mx-auto max-w-2xl px-4 pb-5 pt-3 text-center sm:pb-6 sm:pt-6"
        >
          <h1
            id="hero-title"
            className="text-balance font-display text-[clamp(1.85rem,4vw,2.75rem)] font-semibold leading-[1.08] tracking-tight text-[#2A1B24]"
          >
            {brand.tagline}
          </h1>
          <p className="mx-auto mt-2.5 max-w-lg text-balance text-[15px] leading-relaxed text-[#6A5761] sm:text-[15.5px]">
            Play with them live, then copy the files.
          </p>

          <button
            type="button"
            onClick={handleCopyClone}
            aria-label="Copy git clone command"
            aria-live="polite"
            className="mt-4 inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-full bg-[#F3F0EC] py-1.5 pl-4 pr-2 text-left text-[12px] text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-[0.98] sm:text-[12.5px]"
          >
            <code className="truncate font-mono">{CLONE_COMMAND}</code>
            <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full bg-[#FFFCF7] px-2.5 font-sans text-[11.5px] font-medium text-[#2A1B24] shadow-[0_1px_2px_rgba(42,27,36,0.08)]">
              {cloneCopied ? (
                <>
                  <Check size={12} aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={12} aria-hidden="true" />
                  Copy
                </>
              )}
            </span>
          </button>
        </section>

        <section
          aria-label="Components"
          className="landing-enter mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-6 px-3 sm:px-6 lg:grid-cols-2 lg:gap-5"
          style={{ "--landing-delay": "80ms" } as React.CSSProperties}
        >
          <WeatherStage />
          <HoldStage />
        </section>

        <IconsStage />
        <AsciiStage />
      </main>

      <footer className="mx-auto mt-12 flex w-full max-w-[1200px] flex-col gap-3 px-4 pb-8 pt-4 text-[13.5px] text-[#6A5761] sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pb-10">
        <p>Made by {brand.author}</p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
          <span>MIT License</span>
          <a
            href={brand.repoUrl}
            data-track="outbound_click"
            data-track-target="github"
            data-track-location="footer"
            target="_blank"
            rel="noreferrer"
            aria-label={`${brand.name} on GitHub. Opens in a new tab.`}
            className="font-medium text-[#2A1B24] transition hover:opacity-65"
          >
            GitHub
          </a>
          <a
            href={brand.xUrl}
            data-track="outbound_click"
            data-track-target="x"
            data-track-location="footer"
            target="_blank"
            rel="noreferrer"
            aria-label={`${brand.author} on X. Opens in a new tab.`}
            className="font-medium text-[#2A1B24] transition hover:opacity-65"
          >
            {brand.xHandle}
          </a>
        </nav>
      </footer>
    </div>
  );
}
