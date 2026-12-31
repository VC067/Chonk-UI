import { track } from "../lib/track";
import { useCallback, useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { PixelWeatherWidget } from "../components";

type TempUnit = "C" | "F";
type Rgb = readonly [number, number, number];

interface StageKeyframe {
  hour: number;
  skyTop: Rgb;
  skyMid: Rgb;
  skyLow: Rgb;
  glow: Rgb;
}

const STAGE_KEYS: readonly StageKeyframe[] = [
  { hour: 0, skyTop: [9, 15, 44], skyMid: [24, 32, 76], skyLow: [48, 60, 108], glow: [126, 164, 255] },
  { hour: 7, skyTop: [156, 112, 164], skyMid: [242, 143, 137], skyLow: [255, 194, 145], glow: [255, 192, 122] },
  { hour: 12, skyTop: [37, 149, 231], skyMid: [83, 186, 241], skyLow: [173, 226, 251], glow: [255, 221, 121] },
  { hour: 14, skyTop: [95, 118, 141], skyMid: [124, 145, 167], skyLow: [161, 177, 193], glow: [211, 222, 230] },
  { hour: 15.5, skyTop: [41, 63, 73], skyMid: [61, 88, 97], skyLow: [85, 113, 120], glow: [99, 179, 196] },
  { hour: 19, skyTop: [96, 53, 98], skyMid: [233, 97, 73], skyLow: [255, 151, 67], glow: [255, 139, 77] },
  { hour: 21, skyTop: [9, 15, 44], skyMid: [24, 32, 76], skyLow: [48, 60, 108], glow: [126, 164, 255] },
  { hour: 24, skyTop: [9, 15, 44], skyMid: [24, 32, 76], skyLow: [48, 60, 108], glow: [126, 164, 255] },
];

const PRESETS: readonly { label: string; hour: number; spoken: string }[] = [
  { label: "7 am", hour: 7, spoken: "Show morning mist at 7 am" },
  { label: "Noon", hour: 12, spoken: "Show sunny noon" },
  { label: "3 pm", hour: 15, spoken: "Show afternoon rain at 3 pm" },
  { label: "7 pm", hour: 19, spoken: "Show sunset at 7 pm" },
  { label: "10 pm", hour: 22, spoken: "Show clear night at 10 pm" },
];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function rgbText(color: Rgb, alpha = 1): string {
  const parts = color.map((channel) => Math.round(channel)).join(", ");
  return alpha >= 1 ? `rgb(${parts})` : `rgba(${parts}, ${alpha})`;
}

function stagePalette(hour: number): StageKeyframe {
  const h = ((hour % 24) + 24) % 24;
  let index = 0;
  while (index < STAGE_KEYS.length - 2 && h > STAGE_KEYS[index + 1]!.hour) index += 1;
  const a = STAGE_KEYS[index]!;
  const b = STAGE_KEYS[index + 1]!;
  const span = b.hour - a.hour;
  const t = clamp01(span === 0 ? 0 : (h - a.hour) / span);
  return {
    hour: h,
    skyTop: mixRgb(a.skyTop, b.skyTop, t),
    skyMid: mixRgb(a.skyMid, b.skyMid, t),
    skyLow: mixRgb(a.skyLow, b.skyLow, t),
    glow: mixRgb(a.glow, b.glow, t),
  };
}

function conditionLabel(hour: number): string {
  if (hour >= 20 || hour < 6) return "Clear night";
  if (hour < 9.5) return "Morning mist";
  if (hour < 13) return "Sunny";
  if (hour < 14.75) return "Clouding over";
  if (hour < 16.6) return "Heavy rain";
  return "Sunset";
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function WeatherStage(): React.JSX.Element {
  const [hour, setHour] = useState(7);
  const [unit, setUnit] = useState<TempUnit>("C");
  const hourRef = useRef(7);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    hourRef.current = hour;
  }, [hour]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const stopAnimation = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const draggedRef = useRef(false);

  const handleHourChange = useCallback(
    (nextHour: number) => {
      stopAnimation();
      setHour(nextHour);
      if (!draggedRef.current) {
        draggedRef.current = true;
        track("component_interact", { component: "pixel_weather", action: "drag" });
      }
    },
    [stopAnimation],
  );

  const animateToHour = useCallback(
    (target: number) => {
      stopAnimation();
      const reduced =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setHour(target);
        return;
      }
      const startHour = hourRef.current;
      if (Math.abs(target - startHour) < 0.01) {
        setHour(target);
        return;
      }
      const startedAt = performance.now();
      const duration = 650;
      const step = (now: number) => {
        const progress = clamp01((now - startedAt) / duration);
        setHour(startHour + (target - startHour) * easeInOutCubic(progress));
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(step);
        } else {
          frameRef.current = null;
        }
      };
      frameRef.current = requestAnimationFrame(step);
    },
    [stopAnimation],
  );

  const palette = stagePalette(hour);
  const skyBackground = `linear-gradient(180deg, ${rgbText(palette.skyTop)} 0%, ${rgbText(palette.skyMid)} 54%, ${rgbText(palette.skyLow)} 100%)`;
  const glowBackground = `radial-gradient(ellipse at center, ${rgbText(palette.glow, 0.55)} 0%, ${rgbText(palette.glow, 0.18)} 48%, rgba(255, 251, 243, 0) 72%)`;

  return (
    <section aria-label="Live demo of the pixel weather widget" className="relative w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 -z-0 rounded-full opacity-70 blur-2xl sm:-inset-10"
        style={{ background: glowBackground }}
      />
      <div
        className="relative overflow-hidden rounded-[36px] shadow-[0_28px_60px_rgba(42,27,36,0.28),0_6px_0_rgba(42,27,36,0.10)] ring-1 ring-[#2A1B24]/15"
        style={{ background: skyBackground }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.09) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <span aria-hidden="true" className="absolute left-4 top-14 block h-2 w-2 bg-[#FFFBF3]/50 shadow-[10px_0_0_rgba(255,251,243,0.35),20px_0_0_rgba(255,251,243,0.2)]" />
        <span aria-hidden="true" className="absolute right-6 top-20 block h-2 w-2 bg-[#FFFBF3]/45 shadow-[-10px_8px_0_rgba(255,251,243,0.3),-20px_16px_0_rgba(255,251,243,0.18)]" />

        <div className="relative flex items-center justify-between gap-3 px-5 pt-5 sm:px-7">
          <p className="flex items-center gap-2 rounded-full bg-[#2A1B24]/65 px-3 py-1.5 font-pixel text-[11px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
            <span aria-hidden="true" className="flex gap-1">
              <span className="block h-2 w-2 rounded-full bg-[#FFC291]" />
              <span className="block h-2 w-2 rounded-full bg-[#F28F89]" />
              <span className="block h-2 w-2 rounded-full bg-[#FFFBF3]" />
            </span>
            Live demo
          </p>
          <p className="rounded-full bg-[#2A1B24]/65 px-3 py-1.5 font-pixel text-[11px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
            {conditionLabel(hour)}
          </p>
        </div>

        <div className="relative flex justify-center px-4 pb-2 pt-5 sm:px-8 sm:pt-6">
          <PixelWeatherWidget hour={hour} onHourChange={handleHourChange} unit={unit} />
        </div>

        <div className="relative px-4 pb-7 pt-3 sm:px-8">
          <p className="mx-auto flex w-fit max-w-full items-center justify-center gap-2 rounded-[24px] bg-[#2A1B24]/65 px-4 py-2 text-center text-xs font-medium leading-5 text-white backdrop-blur-sm sm:rounded-full">
            <MoveHorizontal size={14} aria-hidden="true" className="shrink-0" />
            <span>Drag the slider inside the widget to scrub a whole day</span>
          </p>

          <div className="mx-auto mt-5 flex w-full max-w-[440px] flex-col gap-3">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="group" aria-label="Time of day presets">
              {PRESETS.map((preset) => {
                const active = Math.abs(hour - preset.hour) < 0.5;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-label={preset.spoken}
                    aria-pressed={active}
                    onClick={() => { animateToHour(preset.hour); track("component_interact", { component: "pixel_weather", action: "preset", value: preset.hour }); }}
                    className={
                      active
                        ? "w-full whitespace-nowrap rounded-full bg-[#2A1B24] px-1 py-2 text-center font-pixel text-[10px] uppercase tracking-wider text-[#FFFBF3] shadow-[0_4px_0_rgba(16,6,16,0.55)] transition hover:bg-[#3A2534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFBF3] sm:px-2 sm:text-[11px]"
                        : "w-full whitespace-nowrap rounded-full bg-[#FFFBF3]/90 px-1 py-2 text-center font-pixel text-[10px] uppercase tracking-wider text-[#2A1B24] shadow-[0_4px_0_rgba(20,10,20,0.30)] backdrop-blur-sm transition hover:bg-[#FFFBF3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFBF3] sm:px-2 sm:text-[11px]"
                    }
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-3">
              <div
                role="group"
                aria-label="Temperature unit"
                className="inline-flex h-9 items-center rounded-full bg-[#2A1B24]/65 p-1 shadow-[0_4px_0_rgba(20,10,20,0.25)] backdrop-blur-sm"
              >
                {(["C", "F"] as const).map((tempUnit) => {
                  const active = unit === tempUnit;
                  return (
                    <button
                      key={tempUnit}
                      type="button"
                      aria-label={tempUnit === "C" ? "Show temperature in Celsius" : "Show temperature in Fahrenheit"}
                      aria-pressed={active}
                      onClick={() => { setUnit(tempUnit); track("component_interact", { component: "pixel_weather", action: "unit", value: tempUnit }); }}
                      className={
                        active
                          ? "flex h-full items-center rounded-full bg-[#FFFBF3] px-3.5 text-xs font-semibold text-[#2A1B24] shadow transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFBF3]"
                          : "flex h-full items-center rounded-full px-3.5 text-xs font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFBF3]"
                      }
                    >
                      {tempUnit === "C" ? "°C" : "°F"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 400 36"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-7 w-full opacity-25"
        >
          <path
            d="M0 36 L0 22 L40 22 L40 16 L96 16 L96 24 L152 24 L152 12 L216 12 L216 20 L272 20 L272 14 L336 14 L336 24 L400 24 L400 36 Z"
            fill="#140A14"
          />
        </svg>
      </div>
    </section>
  );
}
