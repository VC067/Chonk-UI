import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { formatHourLabel, getWeatherSnapshot, HOURLY_TEMPS_C, PIXEL_FONT, type WeatherKind } from "./pixelWeather/palettes";
import { renderPixelScene } from "./pixelWeather/sceneRenderer";

const SCENE_WIDTH = 160, SCENE_HEIGHT = 122, MAX_HOUR = 23.75;
const TEMP_PIXEL_SIZE = 4, TEMP_TRANSITION_MS = 300;
// Phase A (dissolve outgoing-only pixels) consumes this fraction of the
// transition; phase B (assemble incoming-only pixels) uses the rest. The two
// sets of pixels are never drawn in the same phase, so old and new digits can
// never both be legible at once. Pixels common to both stay put throughout.
const TEMP_DISSOLVE_FRACTION = 0.45;
const TEMP_MIN_C = Math.min(...HOURLY_TEMPS_C), TEMP_MAX_C = Math.max(...HOURLY_TEMPS_C);
const AXIS_LABELS: readonly { hour: number; label: string }[] = [
  { hour: 0, label: "12 am" }, { hour: 6, label: "6 am" },
  { hour: 12, label: "Noon" }, { hour: 18, label: "6 pm" },
];

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
const clampHour = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.min(MAX_HOUR, value)) : 0;
function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent): void => setReducedMotion(event.matches);
    setReducedMotion(query.matches); query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reducedMotion;
}

function buildPixelGrid(text: string): boolean[][] {
  const cols = Math.max(1, text.length * 6 - 1);
  const grid: boolean[][] = Array.from({ length: 7 }, () => Array<boolean>(cols).fill(false));
  [...text].forEach((char, charIndex) => {
    const glyph = PIXEL_FONT[char];
    if (!glyph) return;
    glyph.forEach((row, rowIndex) =>
      [...row].forEach((cell, colIndex) => { if (cell === "#") grid[rowIndex]![charIndex * 6 + colIndex] = true; }));
  });
  return grid;
}

interface TempAnimState {
  /** Text being formed (the current target). */
  toText: string;
  toGrid: boolean[][];
  /**
   * Grid that was on screen when this transition started. This may be a
   * partial grid captured mid-transition (see `visibleGrid`), not
   * necessarily a complete glyph grid.
   */
  fromText: string;
  fromGrid: boolean[][];
  /** What was actually drawn in the most recent frame (absolute columns). */
  visibleText: string;
  visibleGrid: boolean[][] | null;
  startedAt: number;
}

/** Deterministic pseudo-random rank in [0, 1) for one pixel position. */
function pixelRank(salt: number, row: number, col: number): number {
  let h = (salt ^ Math.imul(row + 1, 0x9e3779b1) ^ Math.imul(col + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

function cloneGrid(grid: boolean[][]): boolean[][] {
  return grid.map((r) => [...r]);
}

/** Pixel equality with both grids right-aligned (extra left columns are off). */
function gridsEqualRightAligned(a: boolean[][], b: boolean[][]): boolean {
  const aCols = a[0]?.length ?? 0;
  const bCols = b[0]?.length ?? 0;
  const totalCols = Math.max(aCols, bCols);
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < totalCols; col++) {
      const av = a[row]?.[col - (totalCols - aCols)] === true;
      const bv = b[row]?.[col - (totalCols - bCols)] === true;
      if (av !== bv) return false;
    }
  }
  return true;
}

// Sequential pixel transition: phase A dissolves the outgoing-only pixels
// pixel by pixel in a scattered (deterministic pseudo-random) order, blinking
// off with at most a 1px drop; only then does phase B assemble the
// incoming-only pixels, also pixel by pixel in scattered order. Outgoing and
// incoming pixels are never drawn in the same phase, and pixels common to
// both stay crisp throughout, so nothing ever reads as two stacked numbers.
// Every frame records exactly what was drawn in `state.visibleGrid`; if the
// target changes mid-transition, the next transition dissolves that visible
// snapshot (partial old digits in phase A, partial new digits in phase B).
function drawPixelTemperature(canvas: HTMLCanvasElement | null, state: TempAnimState | null, now: number, reducedMotion: boolean): void {
  if (!canvas || !state) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const toCols = state.toGrid[0]?.length ?? 0;
  const fromCols = state.fromGrid[0]?.length ?? 0;
  const totalCols = Math.max(toCols, fromCols, 1);
  const toOffset = totalCols - toCols;
  const fromOffset = totalCols - fromCols;
  const width = totalCols * TEMP_PIXEL_SIZE;
  const height = 7 * TEMP_PIXEL_SIZE;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#ffffff";

  // Settled only when the on-screen grid already matches the target grid
  // pixel for pixel (text labels alone can coincide mid-transition when the
  // snapshot is a partially formed grid).
  const settled = reducedMotion || gridsEqualRightAligned(state.fromGrid, state.toGrid);
  const progress = settled ? 1 : clamp01((now - state.startedAt) / TEMP_TRANSITION_MS);
  const at = (row: number, grid: boolean[][], col: number): boolean =>
    grid[row]?.[col] === true;
  const paint = (col: number, row: number, dy: number): void => {
    ctx.fillRect(col * TEMP_PIXEL_SIZE, row * TEMP_PIXEL_SIZE + dy, TEMP_PIXEL_SIZE, TEMP_PIXEL_SIZE);
  };
  const visible: boolean[][] = Array.from({ length: 7 }, () => Array<boolean>(totalCols).fill(false));

  if (progress < TEMP_DISSOLVE_FRACTION) {
    // Phase A: common pixels stay; outgoing-only pixels blink off scattered.
    const dissolveProgress = progress / TEMP_DISSOLVE_FRACTION;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < fromCols; col++) {
        if (!at(row, state.fromGrid, col)) continue;
        const gridCol = fromOffset + col;
        const shared = at(row, state.toGrid, gridCol - toOffset);
        const rank = pixelRank(0xa17, row, gridCol);
        if (shared || dissolveProgress < rank) {
          visible[row]![gridCol] = true;
          // Tiny 1px drop in the last instant before a pixel blinks off.
          paint(gridCol, row, !shared && rank - dissolveProgress < 0.1 ? 1 : 0);
        }
      }
    }
    state.visibleText = state.fromText;
  } else if (progress < 1) {
    // Phase B: common pixels stay; incoming-only pixels blink on scattered.
    // Outgoing-only pixels are already gone, so the old number cannot show.
    const formProgress = (progress - TEMP_DISSOLVE_FRACTION) / (1 - TEMP_DISSOLVE_FRACTION);
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < toCols; col++) {
        if (!at(row, state.toGrid, col)) continue;
        const gridCol = toOffset + col;
        const shared = at(row, state.fromGrid, gridCol - fromOffset);
        if (shared || pixelRank(0xb29, row, gridCol) < formProgress) {
          visible[row]![gridCol] = true;
          paint(gridCol, row, 0);
        }
      }
    }
    state.visibleText = state.toText;
  } else {
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < toCols; col++) {
        if (!at(row, state.toGrid, col)) continue;
        const gridCol = toOffset + col;
        visible[row]![gridCol] = true;
        paint(gridCol, row, 0);
      }
    }
    state.visibleText = state.toText;
  }

  state.visibleGrid = visible;
  if (progress >= 1) {
    state.fromText = state.toText;
    state.fromGrid = state.toGrid;
    // Settled snapshot is the plain target grid, right-aligned next time.
    state.visibleGrid = cloneGrid(state.toGrid);
    state.visibleText = state.toText;
  }
}

function WeatherIcon({ kind }: { kind: WeatherKind }): React.JSX.Element {
  const shared = { width: 18, height: 18, viewBox: "0 0 18 18", "aria-hidden": true, focusable: false,
    className: "block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" } as const;
  switch (kind) {
    case "cloudy":
      return (
        <svg {...shared} fill="#ffffff">
          <circle cx="6.2" cy="11" r="3.4" /><circle cx="10.4" cy="7.4" r="4.1" />
          <circle cx="13.8" cy="11" r="3" /><rect x="2.6" y="10.6" width="12.8" height="3.6" rx="1.5" />
        </svg>
      );
    case "rain":
      return (
        <svg {...shared} fill="#ffffff">
          <path d="M9 1.8C9 1.8 4.2 7.4 4.2 10.8a4.8 4.8 0 0 0 9.6 0C13.8 7.4 9 1.8 9 1.8Z" />
        </svg>
      );
    case "sunset":
      return (
        <svg {...shared} fill="#ffffff">
          <path d="M3.5 11.5a5.5 5.5 0 0 1 11 0Z" />
          <rect x="2" y="12.6" width="14" height="1.7" rx="0.85" />
        </svg>
      );
    case "night":
      return (
        <svg {...shared} fill="#ffffff">
          <path d="M15.8 9.6a6.8 6.8 0 1 1-7.4-7.3 5.3 5.3 0 0 0 7.4 7.3Z" />
        </svg>
      );
    case "mist":
    case "sunny":
    default:
      return (
        <svg {...shared}>
          <g stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round">
            <line x1="9" y1="1.4" x2="9" y2="3.4" /><line x1="9" y1="14.6" x2="9" y2="16.6" />
            <line x1="1.4" y1="9" x2="3.4" y2="9" /><line x1="14.6" y1="9" x2="16.6" y2="9" />
            <line x1="3.6" y1="3.6" x2="5" y2="5" /><line x1="13" y1="13" x2="14.4" y2="14.4" />
            <line x1="14.4" y1="3.6" x2="13" y2="5" /><line x1="5" y1="13" x2="3.6" y2="14.4" />
          </g>
          <circle cx="9" cy="9" r="4" fill="#ffffff" />
        </svg>
      );
  }
}

export interface PixelWeatherWidgetProps {
  location?: string;
  initialHour?: number;
  unit?: "C" | "F";
  hour?: number;
  onHourChange?: (hour: number) => void;
  className?: string;
}

export function PixelWeatherWidget({ location = "Glen Orrin", initialHour = 7, unit = "C", hour, onHourChange, className }: PixelWeatherWidgetProps): React.JSX.Element {
  const [internalHour, setInternalHour] = useState<number>(() => clampHour(initialHour));
  const reducedMotion = usePrefersReducedMotion();
  const activeHour = clampHour(hour ?? internalHour);
  const snapshot = getWeatherSnapshot(activeHour);
  const displayTemp =
    unit === "F" ? Math.round((snapshot.tempC * 9) / 5 + 32) : snapshot.tempC;
  const tempText = `${displayTemp}°`;
  const tempCols = Math.max(1, tempText.length * 6 - 1);
  const thumbPct = clamp01(activeHour / MAX_HOUR) * 100;

  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tempAnimRef = useRef<TempAnimState | null>(null);
  const hourRef = useRef<number>(activeHour);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const draggingRef = useRef<boolean>(false);

  useEffect(() => { hourRef.current = activeHour; }, [activeHour]);
  useEffect(() => { reducedMotionRef.current = reducedMotion; }, [reducedMotion]);
  useEffect(() => {
    const state = tempAnimRef.current;
    if (!state) {
      const grid = buildPixelGrid(tempText);
      tempAnimRef.current = {
        toText: tempText, toGrid: grid,
        fromText: tempText, fromGrid: grid,
        visibleText: tempText, visibleGrid: cloneGrid(grid),
        startedAt: 0,
      };
      return;
    }
    // Already the target (settled or still forming): let it finish.
    if (state.toText === tempText) return;
    const nextGrid = buildPixelGrid(tempText);
    if (reducedMotion) {
      state.fromText = tempText;
      state.fromGrid = nextGrid;
      state.toText = tempText;
      state.toGrid = nextGrid;
      state.visibleText = tempText;
      state.visibleGrid = cloneGrid(nextGrid);
      state.startedAt = performance.now();
      return;
    }
    // Start from what is actually on screen in the last drawn frame, not
    // from the previous target: mid-phase-A that is the partly dissolved old
    // digits, mid-phase-B the partly formed new digits. If what is visible
    // already is exactly the new target, settle instantly with no flicker.
    const visibleGrid = state.visibleGrid ? cloneGrid(state.visibleGrid) : cloneGrid(state.fromGrid);
    if (gridsEqualRightAligned(visibleGrid, nextGrid)) {
      state.fromText = tempText;
      state.fromGrid = nextGrid;
      state.toText = tempText;
      state.toGrid = nextGrid;
      state.visibleText = tempText;
      state.visibleGrid = cloneGrid(nextGrid);
      state.startedAt = performance.now();
      return;
    }
    state.fromText = state.visibleText;
    state.fromGrid = visibleGrid;
    state.toText = tempText;
    state.toGrid = nextGrid;
    state.startedAt = performance.now();
  }, [tempText, reducedMotion]);

  useEffect(() => {
    let rafId = 0;
    const startedAt = performance.now();
    const frame = (now: number): void => {
      const ctx = sceneCanvasRef.current?.getContext("2d");
      if (ctx) renderPixelScene(ctx, SCENE_WIDTH, SCENE_HEIGHT, hourRef.current, (now - startedAt) / 1000, reducedMotionRef.current);
      drawPixelTemperature(tempCanvasRef.current, tempAnimRef.current, now, reducedMotionRef.current);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const applyHour = (nextHour: number): void => {
    const clamped = clampHour(nextHour);
    if (hour === undefined) setInternalHour(clamped);
    onHourChange?.(clamped);
  };
  const updateFromClientX = (clientX: number, element: HTMLDivElement): void => {
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0) return;
    applyHour(clamp01((clientX - rect.left) / rect.width) * MAX_HOUR);
  };
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    event.preventDefault();
    draggingRef.current = true;
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* already released */ }
    event.currentTarget.focus();
    updateFromClientX(event.clientX, event.currentTarget);
  };
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (draggingRef.current) updateFromClientX(event.clientX, event.currentTarget);
  };
  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>): void => {
    draggingRef.current = false;
    try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* already released */ }
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "ArrowLeft") { event.preventDefault(); applyHour(activeHour - 0.5); }
    else if (event.key === "ArrowRight") { event.preventDefault(); applyHour(activeHour + 0.5); }
  };

  return (
    <div
      className={`w-full max-w-[390px] aspect-square rounded-[28px] overflow-hidden select-none shadow-2xl relative flex flex-col ${className ?? ""}`}
      style={{ backgroundColor: snapshot.bottomBg }}
    >
      <div className="relative h-[76%] shrink-0 overflow-hidden">
        <canvas ref={sceneCanvasRef} width={SCENE_WIDTH} height={SCENE_HEIGHT}
          className="block h-full w-full" style={{ imageRendering: "pixelated" }} aria-hidden="true" />
        <div className="absolute top-5 left-5 z-10 pointer-events-none">
          <p className="text-[17px] font-semibold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">{location}</p>
          <p className="text-[13px] font-medium text-white/75 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">{snapshot.conditionLabel}</p>
        </div>
        <div
          className="absolute top-4 right-5 z-10 pointer-events-none"
          role="img"
          aria-label={`${displayTemp} degrees ${unit === "F" ? "Fahrenheit" : "Celsius"}`}
        >
          {/* Soft dark halo behind the digits (fades out before the edges of
              its box, so there is no hard backdrop) keeps them readable when
              a cloud passes behind them. */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-4 -inset-y-3 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at center, rgba(6,10,24,0.34) 0%, rgba(6,10,24,0.18) 52%, rgba(6,10,24,0) 72%)" }}
          />
          <canvas ref={tempCanvasRef} width={tempCols * TEMP_PIXEL_SIZE} height={7 * TEMP_PIXEL_SIZE}
            className="relative block" aria-hidden="true"
            style={{ imageRendering: "pixelated", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.5)) drop-shadow(0 0 6px rgba(0,0,0,0.28))" }} />
          <span className="sr-only">{tempText}</span>
        </div>
      </div>

      <div
        className="flex h-[24%] shrink-0 flex-col px-5 pb-3 pt-7 transition-colors duration-500"
        style={{ backgroundColor: snapshot.bottomBg }}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label="Time of day"
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={Math.round(activeHour)}
          aria-valuetext={formatHourLabel(activeHour)}
          aria-orientation="horizontal"
          className="relative min-h-[30px] flex-1 cursor-pointer touch-none rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 flex h-full items-end gap-[3px]"
          >
            {HOURLY_TEMPS_C.map((tempC, index) => {
              const heightPct = 28 + ((tempC - TEMP_MIN_C) / (TEMP_MAX_C - TEMP_MIN_C)) * 72;
              return (
                <div
                  key={index}
                  className="flex-1 rounded-t-[2px]"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: index <= activeHour ? snapshot.barAccent : "rgba(255,255,255,0.22)",
                  }}
                />
              );
            })}
          </div>
          {/* Clean white round knob on the bar track at the current hour.
              It sits on the bars' baseline, well below the hour label/icon
              stacked above the track, and is purely decorative. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[3px] z-20 h-[18px] w-[18px] -translate-x-1/2 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.45)] ring-1 ring-black/10"
            style={{ left: `clamp(9px, ${thumbPct}%, calc(100% - 9px))` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[32px] z-10 flex -translate-x-1/2 flex-col items-center gap-[1px]"
            style={{ left: `clamp(16px, ${thumbPct}%, calc(100% - 16px))` }}
          >
            <span className="text-[11px] font-semibold text-white/95 whitespace-nowrap leading-none">
              {formatHourLabel(activeHour)}
            </span>
            <WeatherIcon kind={snapshot.kind} />
          </div>
        </div>
        <div className="relative mt-2 h-4 shrink-0" aria-hidden="true">
          {AXIS_LABELS.map((item, index) => (
            <span
              key={item.label}
              className={`absolute top-0 text-[11px] text-white/50 font-medium whitespace-nowrap leading-none ${index === 0 ? "left-0" : "-translate-x-1/2"}`}
              style={{ left: `${(item.hour / MAX_HOUR) * 100}%` }}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PixelWeatherWidget;
