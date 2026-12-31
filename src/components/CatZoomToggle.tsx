import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Cat, Moon, Sun } from "lucide-react";
import { createCatSprite, SPRITE_HEIGHT, SPRITE_WIDTH, ZOOM_ANCHOR } from "./catZoom/catSprite";
import { createMacroFurCanvas } from "./catZoom/furRenderer";
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  lerp,
  smoothstep,
  type CatVariant,
  type ThemeMode,
} from "./catZoom/palettes";

export interface CatZoomToggleProps {
  theme: "light" | "dark";
  onToggle: (nextTheme: "light" | "dark") => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
}

type SizeKey = NonNullable<CatZoomToggleProps["size"]>;

const ENTER_MS = 380;
const HOLD_END_MS = 500;
const ZOOM_START_MS = 500;
const ZOOM_END_MS = 1180;
const SWAP_MS = 1140;
const FADE_START_MS = 1180;
const FADE_END_MS = 1650;

const MACRO_SIZE = 1024;

interface PendingAnimation {
  nextTheme: ThemeMode;
  sprite: HTMLCanvasElement;
  macroFur: HTMLCanvasElement;
  onToggle: (nextTheme: ThemeMode) => void;
}

const spriteCache = new Map<CatVariant, HTMLCanvasElement>();
const macroFurCache = new Map<CatVariant, HTMLCanvasElement>();

function getCatSprite(variant: CatVariant): HTMLCanvasElement {
  const cached = spriteCache.get(variant);
  if (cached) return cached;
  const sprite = createCatSprite(variant);
  spriteCache.set(variant, sprite);
  return sprite;
}

function getMacroFur(variant: CatVariant): HTMLCanvasElement {
  const cached = macroFurCache.get(variant);
  if (cached) return cached;
  const macroFur = createMacroFurCanvas(variant);
  macroFurCache.set(variant, macroFur);
  return macroFur;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function scheduleFrame(callback: FrameRequestCallback): number {
  if (
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function"
  ) {
    return window.requestAnimationFrame(callback);
  }
  return window.setTimeout(() => callback(performance.now()), 16);
}

function cancelScheduledFrame(id: number): void {
  if (
    typeof window !== "undefined" &&
    typeof window.cancelAnimationFrame === "function" &&
    typeof window.requestAnimationFrame === "function"
  ) {
    window.cancelAnimationFrame(id);
  } else if (typeof window !== "undefined") {
    window.clearTimeout(id);
  }
}

function drawMacroFur(
  ctx: CanvasRenderingContext2D,
  macroFur: HTMLCanvasElement,
  vw: number,
  vh: number,
  zoomFactor: number,
  panT: number,
  alpha: number,
): void {
  const a = clamp01(alpha);
  if (a <= 0) return;
  const mw = macroFur.width || MACRO_SIZE;
  const mh = macroFur.height || MACRO_SIZE;
  const coverScale = Math.max(vw / mw, vh / mh) * zoomFactor;
  const dw = mw * coverScale;
  const dh = mh * coverScale;
  const excessX = Math.max(0, dw - vw);
  const excessY = Math.max(0, dh - vh);
  // Subtle diagonal drift along the fur flow, always well within the cover margin.
  const pan = panT - 0.5;
  const offsetX = pan * excessX * 0.4;
  const offsetY = pan * excessY * 0.4;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.drawImage(macroFur, (vw - dw) / 2 + offsetX, (vh - dh) / 2 + offsetY, dw, dh);
  ctx.restore();
}

const buttonSizeClasses: Record<
  SizeKey,
  { button: string; icon: number; badge: string; badgeIcon: number }
> = {
  sm: { button: "h-9 w-9", icon: 16, badge: "h-3.5 w-3.5", badgeIcon: 8 },
  md: { button: "h-11 w-11", icon: 20, badge: "h-4 w-4", badgeIcon: 9 },
  lg: { button: "h-14 w-14", icon: 24, badge: "h-5 w-5", badgeIcon: 11 },
};

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

export function CatZoomToggle({ theme, onToggle, className, size = "md", ariaLabel }: CatZoomToggleProps): React.ReactElement {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isOverlayMounted, setIsOverlayMounted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animatingRef = useRef(false);
  const pendingRef = useRef<PendingAnimation | null>(null);
  const warmRef = useRef<{ kind: "idle" | "timeout"; id: number; variant: CatVariant } | null>(null);

  const nextTheme: ThemeMode = theme === "light" ? "dark" : "light";
  const sizeConfig = buttonSizeClasses[size];
  const label = ariaLabel ?? `Switch to ${nextTheme} theme`;

  const cancelWarm = useCallback((): void => {
    const warm = warmRef.current;
    if (!warm) return;
    warmRef.current = null;
    try {
      const idleWindow = window as IdleWindow;
      if (warm.kind === "idle") idleWindow.cancelIdleCallback?.(warm.id);
      else window.clearTimeout(warm.id);
    } catch {
      /* noop */
    }
  }, []);

  const warmNextVariant = useCallback((): void => {
    const variant: CatVariant = theme === "light" ? "black" : "white";
    if (spriteCache.has(variant) && macroFurCache.has(variant)) return;
    if (warmRef.current?.variant === variant) return;
    cancelWarm();
    const run = (): void => {
      warmRef.current = null;
      try {
        getCatSprite(variant);
        getMacroFur(variant);
      } catch {
        /* warming is best-effort; a click creates the sprite synchronously */
      }
    };
    try {
      const idleWindow = window as IdleWindow;
      if (typeof idleWindow.requestIdleCallback === "function") {
        const id = idleWindow.requestIdleCallback(run, { timeout: 1000 });
        warmRef.current = { kind: "idle", id, variant };
      } else {
        const id = window.setTimeout(run, 0);
        warmRef.current = { kind: "timeout", id, variant };
      }
    } catch {
      /* noop */
    }
  }, [cancelWarm, theme]);

  const handleToggle = useCallback(() => {
    if (animatingRef.current) return;

    const target: ThemeMode = theme === "light" ? "dark" : "light";

    if (prefersReducedMotion()) {
      onToggle(target);
      return;
    }

    cancelWarm();
    const variant: CatVariant = target === "dark" ? "black" : "white";
    pendingRef.current = {
      nextTheme: target,
      sprite: getCatSprite(variant),
      macroFur: getMacroFur(variant),
      onToggle,
    };

    animatingRef.current = true;
    setIsAnimating(true);
    setIsOverlayMounted(true);
  }, [cancelWarm, onToggle, theme]);

  useEffect(() => {
    if (!isOverlayMounted) return;
    const pending = pendingRef.current;
    if (!pending) return;

    const canvas = canvasRef.current;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas ? canvas.getContext("2d") : null;
    } catch {
      ctx = null;
    }

    const { sprite, macroFur } = pending;
    let frameId = 0;
    let swapped = false;
    let cancelled = false;
    const startPerf = performance.now();
    let startFrameTs: number | null = null;

    const finish = (): void => {
      if (cancelled) return;
      animatingRef.current = false;
      pendingRef.current = null;
      setIsAnimating(false);
      setIsOverlayMounted(false);
    };

    const frame = (now: number): void => {
      if (cancelled) return;
      if (startFrameTs === null && typeof now === "number" && Number.isFinite(now)) {
        startFrameTs = now;
      }
      const byPerf = performance.now() - startPerf;
      const byFrame =
        startFrameTs !== null && typeof now === "number" && Number.isFinite(now)
          ? now - startFrameTs
          : 0;
      const elapsed = Math.max(0, byPerf, byFrame);

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas) {
        const desiredWidth = Math.round(vw * dpr);
        const desiredHeight = Math.round(vh * dpr);
        if (canvas.width !== desiredWidth) canvas.width = desiredWidth;
        if (canvas.height !== desiredHeight) canvas.height = desiredHeight;
      }

      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);

        const restScale = Math.max((vh * 0.76) / SPRITE_HEIGHT, (vw * 0.78) / SPRITE_WIDTH);
        const finalScale = restScale * 6.5;
        const dispW = SPRITE_WIDTH * restScale;
        const dispH = SPRITE_HEIGHT * restScale;
        const restOriginX = vw + 24 - dispW;
        const restOriginY = (vh - dispH) / 2;
        const restAnchorX = restOriginX + ZOOM_ANCHOR.x * restScale;
        const restAnchorY = restOriginY + ZOOM_ANCHOR.y * restScale;

        const enterRaw = clamp01(elapsed / ENTER_MS);
        const enterEased = easeOutBack(enterRaw);
        const zoomRaw = clamp01((elapsed - ZOOM_START_MS) / (ZOOM_END_MS - ZOOM_START_MS));
        const zoomEased = easeInOutCubic(zoomRaw);

        if (elapsed >= FADE_START_MS) {
          const fadeT = clamp01((elapsed - FADE_START_MS) / (FADE_END_MS - FADE_START_MS));
          drawMacroFur(
            ctx,
            macroFur,
            vw,
            vh,
            lerp(1.38, 1.62, fadeT),
            lerp(1, 1.15, fadeT),
            1 - smoothstep(0, 1, fadeT),
          );
        } else {
          let scale: number;
          let anchorX: number;
          let anchorY: number;
          let rotation: number;

          if (elapsed < ZOOM_START_MS) {
            let breath = 1;
            if (elapsed > ENTER_MS && elapsed < HOLD_END_MS) {
              const holdRaw = clamp01((elapsed - ENTER_MS) / (HOLD_END_MS - ENTER_MS));
              breath =
                holdRaw < 0.5
                  ? lerp(1, 1.025, holdRaw * 2)
                  : lerp(1.025, 1.01, (holdRaw - 0.5) * 2);
            }
            scale = restScale * breath;
            anchorX = restAnchorX + (1 - enterEased) * dispW;
            anchorY = restAnchorY - Math.sin(enterRaw * Math.PI) * 10;
            rotation = (1 - enterEased) * -0.05;
          } else {
            scale =
              restScale *
              Math.pow(finalScale / restScale, zoomEased) *
              lerp(1.01, 1, zoomEased);
            anchorX = lerp(restAnchorX, vw * 0.5, zoomEased);
            anchorY = lerp(restAnchorY, vh * 0.5, zoomEased);
            rotation = 0;
          }

          ctx.save();
          ctx.translate(anchorX, anchorY);
          ctx.rotate(rotation);
          ctx.scale(scale, scale);
          ctx.translate(-ZOOM_ANCHOR.x, -ZOOM_ANCHOR.y);
          ctx.drawImage(sprite, 0, 0);
          ctx.restore();

          const macroAlpha = smoothstep(0.38, 0.84, zoomRaw);
          if (macroAlpha > 0) {
            const macroPanT = smoothstep(0.38, 1.0, zoomRaw);
            drawMacroFur(
              ctx,
              macroFur,
              vw,
              vh,
              lerp(1.04, 1.38, macroPanT),
              macroPanT,
              macroAlpha,
            );
          }
        }
      }

      if (elapsed >= SWAP_MS && !swapped) {
        swapped = true;
        pending.onToggle(pending.nextTheme);
      }

      if (elapsed >= FADE_END_MS) {
        finish();
        return;
      }

      frameId = scheduleFrame(frame);
    };

    frameId = scheduleFrame(frame);

    return () => {
      cancelled = true;
      cancelScheduledFrame(frameId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOverlayMounted]);

  useEffect(() => {
    return () => {
      cancelWarm();
      animatingRef.current = false;
      pendingRef.current = null;
    };
  }, [cancelWarm]);

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        onPointerEnter={warmNextVariant}
        onFocus={warmNextVariant}
        disabled={isAnimating}
        aria-label={label}
        aria-pressed={theme === "dark"}
        title={label}
        className={[
          "group relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-zinc-900 shadow-sm transition-all duration-200 hover:scale-105 hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/70 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:ring-white/70",
          sizeConfig.button,
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <Cat
          size={sizeConfig.icon}
          strokeWidth={2.1}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 group-active:scale-95"
        />
        <span
          aria-hidden="true"
          className={[
            "absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full bg-zinc-900 text-white ring-2 ring-white transition-colors dark:bg-zinc-50 dark:text-zinc-900 dark:ring-zinc-900",
            sizeConfig.badge,
          ].join(" ")}
        >
          {theme === "light" ? (
            <Moon size={sizeConfig.badgeIcon} aria-hidden="true" />
          ) : (
            <Sun size={sizeConfig.badgeIcon} aria-hidden="true" />
          )}
        </span>
      </button>

      {isOverlayMounted &&
        typeof document !== "undefined" &&
        document.body &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9999] h-full w-full"
          />,
          document.body,
        )}
    </>
  );
}

export default CatZoomToggle;
