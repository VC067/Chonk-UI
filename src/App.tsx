import { ArrowUpRight, Github } from "lucide-react";
import { brand } from "./brand";
import { MascotSlot } from "./landing/MascotSlot";
import { WeatherStage } from "./landing/WeatherStage";
import { HowToUse } from "./landing/HowToUse";

const DAY_SPECTRUM: readonly string[] = [
  "#0B1124",
  "#9C70A4",
  "#F28F89",
  "#2595E7",
  "#94A9BE",
  "#63B3C4",
  "#FF8B4D",
  "#E96149",
  "#0B1124",
];

const META_CHIPS: readonly string[] = [
  "MIT License",
  "React 19",
  "TypeScript",
  "Tailwind CSS V4",
];

const COMING_SOON_SLOTS: readonly string[] = ["Coming soon", "Coming soon", "Coming soon"];

function SpectrumDivider(): React.JSX.Element {
  return (
    <div aria-hidden="true" className="mx-auto flex max-w-6xl gap-1.5 px-4 sm:px-6">
      {DAY_SPECTRUM.map((color, index) => (
        <span
          key={index}
          className="h-2.5 flex-1 rounded-full"
          style={{ backgroundColor: color, opacity: 0.9 }}
        />
      ))}
    </div>
  );
}

function PixelSquares({ className = "" }: { className?: string }): React.JSX.Element {
  return (
    <span aria-hidden="true" className={`inline-flex items-end gap-1 ${className}`}>
      <span className="block h-2 w-2 rounded-[3px] bg-[#E96149]" />
      <span className="block h-3 w-3 rounded-[3px] bg-[#FF8B4D]" />
      <span className="block h-2 w-2 rounded-[3px] bg-[#F28F89]" />
      <span className="block h-1.5 w-1.5 rounded-full bg-[#9C70A4]" />
    </span>
  );
}

export default function App(): React.JSX.Element {
  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-[#FFFBF3] font-sans text-[#2A1B24] antialiased">
      <div
        aria-hidden="true"
        className="bg-pixel-grid pointer-events-none absolute inset-x-0 top-0 h-[760px]"
        style={{
          maskImage: "linear-gradient(to bottom, black 0%, transparent 92%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 92%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle at center, #FFC291 0%, #F28F89 42%, rgba(255,251,243,0) 72%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[420px] h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle at center, #9C70A4 0%, rgba(255,251,243,0) 68%)" }}
      />

      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-[#2A1B24] px-4 py-2 text-sm font-medium text-[#FFFBF3] focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#2A1B24]/10 bg-[#FFFBF3]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="#top"
            aria-label={`${brand.name} home`}
            className="flex shrink-0 items-center gap-2.5 rounded-full transition hover:opacity-85"
          >
            <MascotSlot className="h-9 w-9 shrink-0" />
            <span className="font-display text-[22px] font-semibold leading-none tracking-tight">
              {brand.wordmark} <span className="text-[#C94F38]">{brand.wordmarkSuffix}</span>
            </span>
          </a>

          <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={brand.repoUrl}
              data-track="outbound_click"
              data-track-target="github"
              data-track-location="nav"
              target="_blank"
              rel="noreferrer"
              aria-label={`${brand.name} on GitHub. Opens in a new tab.`}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[#2A1B24] transition hover:bg-[#2A1B24]/[0.06]"
            >
              <Github size={16} aria-hidden="true" />
              <span className="hidden sm:inline">GitHub</span>
              <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
            </a>
            <a
              href={brand.xUrl}
              data-track="outbound_click"
              data-track-target="x"
              data-track-location="nav"
              target="_blank"
              rel="noreferrer"
              aria-label={`${brand.author} on X. Opens in a new tab.`}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[#2A1B24] transition hover:bg-[#2A1B24]/[0.06]"
            >
              <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-[#2A1B24] font-pixel text-[10px] leading-none text-[#FFFBF3]"
              >
                X
              </span>
              <span className="hidden md:inline">{brand.xHandle}</span>
              <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="relative">
        <section aria-labelledby="hero-title" className="relative">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-4 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pb-8 lg:pt-20">
            <div className="min-w-0">
              <p
                className="landing-enter flex flex-wrap items-center gap-3 font-pixel text-[11px] uppercase tracking-[0.22em] text-[#8A3B4D]"
                style={{ "--landing-delay": "0ms" } as React.CSSProperties}
              >
                <PixelSquares />
                Open source React components
              </p>

              <h1
                id="hero-title"
                className="landing-enter mt-6 font-display text-[clamp(4.1rem,12vw,7rem)] font-semibold leading-[0.95] tracking-tight text-[#2A1B24]"
                style={{ "--landing-delay": "80ms" } as React.CSSProperties}
              >
                {brand.wordmark}{" "}
                <span className="text-[#E96149]">{brand.wordmarkSuffix}</span>
                <span aria-hidden="true" className="ml-3 inline-block h-[0.16em] w-[0.16em] rounded-full bg-[#FF8B4D]" />
              </h1>

              <p
                className="landing-enter mt-7 max-w-xl font-display text-[clamp(1.45rem,2.6vw,2rem)] font-medium leading-snug text-[#2A1B24]"
                style={{ "--landing-delay": "160ms" } as React.CSSProperties}
              >
                {brand.tagline}
              </p>

              <p
                className="landing-enter mt-5 max-w-xl text-base leading-7 text-[#5B3A4A] sm:text-[17px] sm:leading-8"
                style={{ "--landing-delay": "230ms" } as React.CSSProperties}
              >
                Extremely polished little pieces you copy straight into your app. Built to be poked, dragged and shown to everyone you know.
              </p>

              <ul
                aria-label="Project details"
                className="landing-enter mt-8 flex flex-wrap gap-2"
                style={{ "--landing-delay": "300ms" } as React.CSSProperties}
              >
                {META_CHIPS.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full border border-[#2A1B24]/12 bg-white/60 px-3 py-2 font-pixel text-[10px] uppercase tracking-[0.14em] text-[#5B3A4A] shadow-[0_3px_0_rgba(42,27,36,0.10)]"
                  >
                    {chip}
                  </li>
                ))}
              </ul>

              <p
                className="landing-enter mt-8 flex items-center gap-2.5 text-sm font-medium text-[#8A3B4D]"
                style={{ "--landing-delay": "360ms" } as React.CSSProperties}
              >
                <span aria-hidden="true" className="block h-2.5 w-2.5 animate-pulse rounded-full bg-[#E96149]" />
                The widget on this page is fully alive. Give it a drag.
              </p>
            </div>

            <div
              id="demo"
              className="landing-enter min-w-0 scroll-mt-24"
              style={{ "--landing-delay": "180ms" } as React.CSSProperties}
            >
              <WeatherStage />
            </div>
          </div>
        </section>

        <div className="py-10 sm:py-14">
          <SpectrumDivider />
        </div>

        <div id="how-to-use" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 sm:px-6">
          <HowToUse />
        </div>

        <section aria-labelledby="coming-soon-title" className="mx-auto w-full max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-xl text-center">
            <p className="flex items-center justify-center gap-2 font-pixel text-[11px] uppercase tracking-[0.22em] text-[#8A3B4D]">
              <span aria-hidden="true" className="block h-2.5 w-2.5 rounded-full bg-[#FF8B4D]" />
              More on the way
              <span aria-hidden="true" className="block h-2.5 w-2.5 rounded-full bg-[#F28F89]" />
            </p>
            <h2 id="coming-soon-title" className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2A1B24] sm:text-4xl">
              One widget today. <span className="text-[#C94F38]">More gloriously extra pieces soon.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-[#5B3A4A]">
              The shelf is mostly empty on purpose. New components will land here as they earn their pixels.
            </p>
          </div>

          <div aria-hidden="true" className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-3 sm:max-w-lg sm:gap-4">
            {COMING_SOON_SLOTS.map((label, index) => (
              <div
                key={index}
                className={`relative flex aspect-square flex-col items-center justify-center gap-2.5 rounded-[32px] border-2 border-dashed border-[#2A1B24]/30 shadow-[0_6px_0_rgba(42,27,36,0.10)] ${
                  ["bg-[#FFE3C7]/70", "bg-[#FBD9DC]/70", "bg-[#E6DCF3]/70"][index % 3]
                }`}
              >
                <span className="font-display text-4xl font-semibold leading-none text-[#2A1B24]/45 sm:text-5xl">?</span>
                <span className="px-2 text-center font-pixel text-[9px] uppercase tracking-[0.14em] text-[#5B3A4A]/80 sm:text-[10px]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden bg-[#140A14] text-[#FFFBF3]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle at center, #FF8B4D 0%, rgba(20,10,20,0) 70%)" }}
        />
        <span aria-hidden="true" className="absolute right-[18%] top-8 block h-1.5 w-1.5 rounded-full bg-white/50 shadow-[16px_10px_0_rgba(255,255,255,0.35),-12px_18px_0_rgba(255,194,145,0.4)]" />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="flex items-center gap-3">
                <MascotSlot className="h-10 w-10" />
                <span className="font-display text-[26px] font-semibold leading-none tracking-tight">
                  {brand.wordmark} <span className="text-[#FFC291]">{brand.wordmarkSuffix}</span>
                </span>
              </p>
              <p className="mt-3 max-w-xs text-sm leading-6 text-white/60">
                {brand.tagline}
              </p>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap items-center gap-2">
              <a
                href={brand.repoUrl}
              data-track="outbound_click"
              data-track-target="github"
              data-track-location="footer"
                target="_blank"
                rel="noreferrer"
                aria-label={`${brand.name} on GitHub. Opens in a new tab.`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white shadow-[0_3px_0_rgba(0,0,0,0.35)] transition hover:border-white/45 hover:bg-white/10"
              >
                <Github size={15} aria-hidden="true" />
                GitHub
                <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
              </a>
              <a
                href={brand.xUrl}
              data-track="outbound_click"
              data-track-target="x"
              data-track-location="footer"
                target="_blank"
                rel="noreferrer"
                aria-label={`${brand.author} on X. Opens in a new tab.`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white shadow-[0_3px_0_rgba(0,0,0,0.35)] transition hover:border-white/45 hover:bg-white/10"
              >
                <span
                  aria-hidden="true"
                  className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-[#FFFBF3] font-pixel text-[10px] leading-none text-[#140A14]"
                >
                  X
                </span>
                {brand.xHandle}
                <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
              </a>
              <span className="inline-flex items-center rounded-full bg-white/[0.07] px-4 py-2 font-pixel text-[11px] uppercase tracking-[0.14em] text-white/75 shadow-[0_3px_0_rgba(0,0,0,0.35)]">
                MIT License
              </span>
            </nav>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs leading-5 text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Made by {brand.author} <span aria-hidden="true" className="mx-1 inline-block h-1.5 w-1.5 rounded-full bg-[#FF8B4D]" /> MIT License
            </p>
            <p>© 2026 {brand.author}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
