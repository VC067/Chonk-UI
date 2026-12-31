import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Code2, Copy } from "lucide-react";
import { PixelWeatherWidget } from "../components";
import { track } from "../lib/track";
import { copyText } from "./HowToUse";
import { UsageDialog } from "./UsageDialog";

type TempUnit = "C" | "F";

const USAGE_CODE = `import { useState } from "react";
import { PixelWeatherWidget } from "./components/PixelWeatherWidget";

export function Demo() {
  const [hour, setHour] = useState(7);
  return <PixelWeatherWidget hour={hour} onHourChange={setHour} unit="C" />;
}`;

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

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function WeatherStage(): React.JSX.Element {
  const [hour, setHour] = useState(7);
  const [unit, setUnit] = useState<TempUnit>("C");
  const [usageOpen, setUsageOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const hourRef = useRef(7);
  const frameRef = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    hourRef.current = hour;
  }, [hour]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const stopAnimation = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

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

  async function handleCopy() {
    const ok = await copyText(USAGE_CODE, "pixel_weather");
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article
      id="pixel-weather"
      aria-labelledby="weather-title"
      className="flex min-w-0 scroll-mt-24 flex-col"
    >
      <div className="flex flex-1 flex-col items-center justify-center rounded-[28px] bg-[#F3F0EC] px-2 py-4 sm:px-7 sm:py-5 lg:min-h-[490px]">
        <div className="flex w-full justify-center">
          <PixelWeatherWidget
            hour={hour}
            onHourChange={handleHourChange}
            unit={unit}
            className="min-h-[396px] shadow-[0_14px_34px_rgba(42,27,36,0.14)] sm:min-h-0"
          />
        </div>

        <div className="mt-4 flex w-full max-w-[390px] flex-col items-center gap-2.5 px-2 sm:mt-5 sm:px-0">
          <div
            role="group"
            aria-label="Time of day presets"
            className="grid w-full grid-cols-5 gap-0.5 rounded-full bg-[#2A1B24]/[0.06] p-1"
          >
            {PRESETS.map((preset) => {
              const active = Math.abs(hour - preset.hour) < 0.5;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-label={preset.spoken}
                  aria-pressed={active}
                  onClick={() => {
                    animateToHour(preset.hour);
                    track("component_interact", { component: "pixel_weather", action: "preset", value: preset.hour });
                  }}
                  className={
                    active
                      ? "h-8 w-full cursor-pointer whitespace-nowrap rounded-full bg-[#FFFCF7] px-1 text-[12px] font-semibold text-[#2A1B24] shadow-[0_1px_3px_rgba(42,27,36,0.12)] transition"
                      : "h-8 w-full cursor-pointer whitespace-nowrap rounded-full px-1 text-[12px] font-medium text-[#6A5761] transition hover:text-[#2A1B24]"
                  }
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center justify-between gap-3 px-1">
            <p className="text-[12.5px] text-[#6A5761]">Drag the slider to scrub a day</p>
            <div
              role="group"
              aria-label="Temperature unit"
              className="inline-flex h-8 shrink-0 items-center rounded-full bg-[#2A1B24]/[0.06] p-0.5"
            >
              {(["C", "F"] as const).map((tempUnit) => {
                const active = unit === tempUnit;
                return (
                  <button
                    key={tempUnit}
                    type="button"
                    aria-label={tempUnit === "C" ? "Show temperature in Celsius" : "Show temperature in Fahrenheit"}
                    aria-pressed={active}
                    onClick={() => {
                      setUnit(tempUnit);
                      track("component_interact", { component: "pixel_weather", action: "unit", value: tempUnit });
                    }}
                    className={
                      active
                        ? "flex h-full cursor-pointer items-center rounded-full bg-[#FFFCF7] px-3 text-[12px] font-semibold text-[#2A1B24] shadow-[0_1px_3px_rgba(42,27,36,0.12)] transition"
                        : "flex h-full cursor-pointer items-center rounded-full px-3 text-[12px] font-medium text-[#6A5761] transition hover:text-[#2A1B24]"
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

      <div className="flex items-center justify-between gap-3 px-2 pt-3">
        <h2 id="weather-title" className="text-[15px] font-semibold tracking-tight text-[#2A1B24]">
          Pixel Weather
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setUsageOpen(true)}
            aria-label="View Pixel Weather usage"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#F3F0EC] px-3 text-[12.5px] font-medium text-[#2A1B24] transition hover:bg-[#EAE5DF] active:scale-95"
          >
            <Code2 size={14} aria-hidden="true" />
            Usage
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy Pixel Weather usage"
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
        title="Pixel Weather"
        description="Copy PixelWeatherWidget.tsx and the pixelWeather folder into your components folder."
        componentKey="pixel_weather"
        usageCode={USAGE_CODE}
      />
    </article>
  );
}
