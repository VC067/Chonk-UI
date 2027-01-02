import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { clamp, clamp01, hash2D, usePrefersReducedMotion } from "./utils";

export type AsciiDecodeTrigger = "mount" | "hover" | "click" | "manual";
export type AsciiDecodeDirection = "forward" | "center" | "random";
export type AsciiDecodeElement = "span" | "p" | "h1" | "h2" | "h3" | "div";

export interface AsciiDecodeProps {
  /** Final text string to decode into place. */
  text: string;
  /** Weighted optical density glyphs sampled while characters resolve. */
  charset?: string;
  /** Approximate duration for each individual character to settle, in ms. */
  duration?: number;
  /** Delay between adjacent characters starting their wave, in ms. */
  stagger?: number;
  /** Wave sweep direction across the string. */
  direction?: AsciiDecodeDirection;
  /** What automatically kicks off the decode animation. */
  trigger?: AsciiDecodeTrigger;
  /** Change this value to replay the decode animation on demand. */
  replayKey?: string | number;
  /** Highlight color used on the active leading edge of the decode wave. */
  accentColor?: string;
  /** Semantic HTML tag to render. */
  as?: AsciiDecodeElement;
  /** Additional CSS classes on the root element. */
  className?: string;
  /** Optional inline styles on the root element. */
  style?: React.CSSProperties;
  /** Called once every character locks into its final letterform. */
  onComplete?: () => void;
}

const DEFAULT_DECODE_CHARSET = "·:;-~=+*#%01";

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Computes per-character start delay based on wave direction.
 */
function buildDelays(length: number, stagger: number, direction: AsciiDecodeDirection): number[] {
  const delays = new Array<number>(length);
  const mid = (length - 1) * 0.5;
  for (let i = 0; i < length; i++) {
    if (direction === "center") {
      delays[i] = Math.abs(i - mid) * stagger * 1.45;
    } else if (direction === "random") {
      delays[i] = hash2D(i * 3.17 + 1.1, length * 0.73) * Math.max(1, length) * stagger * 0.68;
    } else {
      delays[i] = i * stagger;
    }
  }
  return delays;
}

export function AsciiDecode({
  text,
  charset = DEFAULT_DECODE_CHARSET,
  duration = 560,
  stagger = 26,
  direction = "forward",
  trigger = "mount",
  replayKey,
  accentColor = "#C94F38",
  as = "span",
  className = "",
  style,
  onComplete,
}: AsciiDecodeProps): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const spansRef = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const chars = useMemo(() => Array.from(text), [text]);
  const tokens = useMemo(() => {
    const out: { type: "word" | "space" | "newline"; items: { char: string; index: number }[] }[] = [];
    let current: { char: string; index: number }[] = [];
    chars.forEach((char, index) => {
      if (char === "\n") {
        if (current.length) {
          out.push({ type: "word", items: current });
          current = [];
        }
        out.push({ type: "newline", items: [{ char, index }] });
      } else if (char === " ") {
        if (current.length) {
          out.push({ type: "word", items: current });
          current = [];
        }
        out.push({ type: "space", items: [{ char, index }] });
      } else {
        current.push({ char, index });
      }
    });
    if (current.length) out.push({ type: "word", items: current });
    return out;
  }, [chars]);
  const pool = charset.length >= 2 ? charset : DEFAULT_DECODE_CHARSET;

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const settleImmediate = useCallback(() => {
    stopAnimation();
    for (let i = 0; i < chars.length; i++) {
      const span = spansRef.current[i];
      if (!span) continue;
      span.textContent = chars[i];
      span.style.color = "";
      span.style.opacity = "";
    }
  }, [chars, stopAnimation]);

  const startDecode = useCallback(() => {
    stopAnimation();
    if (reducedMotion || chars.length === 0) {
      settleImmediate();
      onCompleteRef.current?.();
      return;
    }

    const safeDuration = Math.max(120, duration);
    const safeStagger = Math.max(0, stagger);
    const delays = buildDelays(chars.length, safeStagger, direction);
    const maxDelay = delays.reduce((acc, d) => (d > acc ? d : acc), 0);
    const totalMs = maxDelay + safeDuration;
    const poolLast = pool.length - 1;

    // Seed per-character step quantization so letters flip with crisp mechanical rhythm
    const startedAt = performance.now();
    const lastStep = new Int32Array(chars.length).fill(-1);

    const tick = (now: number) => {
      const elapsed = now - startedAt;

      for (let i = 0; i < chars.length; i++) {
        const span = spansRef.current[i];
        if (!span) continue;
        const target = chars[i];

        if (target === " " || target === "\n") {
          span.textContent = target;
          span.style.color = "";
          span.style.opacity = "";
          continue;
        }

        const localElapsed = elapsed - delays[i];
        if (localElapsed <= 0) {
          // Uniform subtle placeholder keeps word cadence legible during Center & Scatter waves
          if (lastStep[i] !== -2) {
            lastStep[i] = -2;
            span.textContent = "·";
            span.style.color = "";
            span.style.opacity = "0.2";
          }
          continue;
        }

        const rawT = clamp01(localElapsed / safeDuration);
        if (rawT >= 1) {
          if (lastStep[i] !== 9999) {
            lastStep[i] = 9999;
            span.textContent = target;
            span.style.color = "";
            span.style.opacity = "1";
          }
          continue;
        }

        const eased = easeOutCubic(rawT);
        // Slow down flip cadence smoothly as the glyph locks in
        const stepBucket = Math.floor(eased * 10);
        if (stepBucket !== lastStep[i]) {
          lastStep[i] = stepBucket;
          // Weighted optical ramp: sparse early → balanced mid → crisp final lock
          const bias = Math.sin(rawT * Math.PI * 0.85);
          const jitter = hash2D(i * 1.93 + stepBucket * 4.71, rawT * 9.3);
          const rampPos = clamp01(bias * 0.55 + jitter * 0.45);
          const glyph = pool[clamp(Math.round(rampPos * poolLast), 0, poolLast)];
          span.textContent = glyph;
        }

        // Smoothly ramp accent highlight in and ease it back into inherited ink (no abrupt snap)
        const fadeIn = clamp01(rawT / 0.22);
        const fadeOut = 1 - clamp01((rawT - 0.52) / 0.48);
        const accentPct = Math.round(fadeIn * fadeOut * 100);
        if (accentPct > 1) {
          span.style.color = `color-mix(in srgb, ${accentColor} ${accentPct}%, currentColor)`;
          span.style.opacity = (0.58 + fadeIn * 0.34).toFixed(2);
        } else {
          span.style.color = "";
          span.style.opacity = (0.58 + clamp01(rawT * 1.8) * 0.42).toFixed(2);
        }
      }

      if (elapsed < totalMs) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        settleImmediate();
        onCompleteRef.current?.();
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [accentColor, chars, direction, duration, pool, reducedMotion, settleImmediate, stagger, stopAnimation]);

  // Run on mount and whenever `text` or `replayKey` changes (for mount trigger)
  useEffect(() => {
    if (trigger === "mount" || replayKey !== undefined) {
      startDecode();
    } else {
      settleImmediate();
    }
    return stopAnimation;
  }, [text, replayKey, trigger, startDecode, settleImmediate, stopAnimation]);

  // Keep array trimmed when text shrinks
  spansRef.current.length = chars.length;

  const Tag = as;
  const interactiveProps: React.HTMLAttributes<HTMLElement> = {};
  if (trigger === "hover") {
    interactiveProps.onPointerEnter = () => startDecode();
  } else if (trigger === "click") {
    interactiveProps.role = "button";
    interactiveProps.tabIndex = 0;
    interactiveProps.onClick = () => startDecode();
    interactiveProps.onKeyDown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startDecode();
      }
    };
  }

  return (
    <Tag
      style={style}
      className={`font-mono ${
        trigger === "click"
          ? "cursor-pointer select-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C94F38]"
          : ""
      } ${className}`}
      {...interactiveProps}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {tokens.map((token, tokenIdx) => {
          if (token.type === "newline") {
            return <br key={`nl-${tokenIdx}`} />;
          }
          if (token.type === "space") {
            const item = token.items[0];
            return (
              <span
                key={`sp-${item.index}`}
                ref={(el) => {
                  spansRef.current[item.index] = el;
                }}
                className="inline-block whitespace-pre"
                style={{ width: "0.62ch" }}
              >
                {" "}
              </span>
            );
          }
          return (
            <span key={`w-${tokenIdx}`} className="inline-block whitespace-nowrap">
              {token.items.map((item) => (
                <span
                  key={`${item.index}-${item.char}`}
                  ref={(el) => {
                    spansRef.current[item.index] = el;
                  }}
                  className="inline-block text-center whitespace-pre"
                  style={{ width: "1ch" }}
                >
                  {item.char}
                </span>
              ))}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
