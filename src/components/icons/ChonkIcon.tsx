import { useEffect, useId, useRef, useState } from "react";
import "./chonkIcons.css";

export interface ChonkIconProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "color" | "onClick" | "children"
  > {
  /** Icon width and height (number = px, or any CSS length). Default: 36. */
  size?: number | string;
  /** Overrides the default active accent color. */
  color?: string;
  /** Overrides the resting (inactive) gray color. */
  mutedColor?: string;
  /**
   * Programmatic animation trigger.
   * - `boolean`: plays the story whenever it turns `true` (and shows active state while `true`).
   * - `number`: replays the story whenever the number changes to a value > 0.
   */
  animate?: boolean | number;
  /** Controlled active (colored) state. Leave undefined for built-in click toggle. */
  active?: boolean;
  /** Initial active state for uncontrolled usage. Default: false. */
  defaultActive?: boolean;
  /** Called when uncontrolled click interaction toggles active state. */
  onActiveChange?: (active: boolean) => void;
  /** Standard click handler, invoked alongside the built-in trigger/toggle. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Accessible label. Defaults to the icon's action name (e.g. "Liked"). */
  "aria-label"?: string;
}

export interface ChonkIconBaseProps extends ChonkIconProps {
  /** Short icon key used to bind its distinct CSS keyframes. */
  iconName: string;
  /** Human-readable action name used as default aria-label. */
  defaultLabel: string;
  /** Default active accent hex color. */
  defaultColor: string;
  /** Story duration in milliseconds (always < 700ms). */
  durationMs: number;
  /** Inner SVG markup (viewBox="0 0 48 48"). */
  children: React.ReactNode;
}

export interface ChonkIconMeta {
  name: string;
  label: string;
  defaultColor: string;
  durationMs: number;
  story: string;
  usage: string;
}

/**
 * Generates a colon-free ID safe for SVG `url(#...)` references across
 * browsers, CSS parsers, and serializers.
 */
export function useMaskId(suffix = ""): string {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return suffix ? `ci-${raw}-${suffix}` : `ci-${raw}`;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function toCssSize(size: number | string): string {
  return typeof size === "number" ? `${size}px` : size;
}

export function ChonkIcon({
  iconName,
  defaultLabel,
  defaultColor,
  durationMs,
  size = 36,
  color,
  mutedColor = "#8E8088",
  animate,
  active,
  defaultActive = false,
  onActiveChange,
  onClick,
  className = "",
  style,
  type = "button",
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
  children,
  ...rest
}: ChonkIconBaseProps): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const isControlledActive = active !== undefined;
  const [internalActive, setInternalActive] = useState(defaultActive);
  const [playing, setPlaying] = useState(false);

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const prevAnimateRef = useRef<boolean | number | undefined>(undefined);
  const prevActiveRef = useRef<boolean>(isControlledActive ? active : defaultActive);
  const timerRef = useRef<number | null>(null);

  const resolvedActive = isControlledActive
    ? active
    : internalActive || animate === true;

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const triggerStory = () => {
    if (reducedMotion) return;
    stopTimer();
    const btn = btnRef.current;
    if (btn) {
      btn.setAttribute("data-playing", "false");
      void btn.offsetWidth;
      btn.setAttribute("data-playing", "true");
    }
    setPlaying(true);
    timerRef.current = window.setTimeout(() => {
      btnRef.current?.setAttribute("data-playing", "false");
      setPlaying(false);
      timerRef.current = null;
    }, durationMs + 40);
  };

  // Reset refs and clear timer on unmount so React StrictMode re-mount
  // properly replays initial `animate={true}` / `animate={> 0}` cleanly.
  useEffect(() => {
    return () => {
      stopTimer();
      prevAnimateRef.current = undefined;
    };
  }, []);

  // Combined effect prevents double `triggerStory()` when both `active`
  // and `animate` transition together in the same render (e.g. IconsStage).
  useEffect(() => {
    const prevAnimate = prevAnimateRef.current;
    prevAnimateRef.current = animate;

    const prevActive = prevActiveRef.current;
    prevActiveRef.current = isControlledActive ? active : internalActive;

    let shouldPlay = false;

    if (typeof animate === "number") {
      if (animate > 0 && animate !== prevAnimate) {
        if (!isControlledActive) setInternalActive(true);
        shouldPlay = true;
      }
    } else if (typeof animate === "boolean") {
      if (animate && prevAnimate !== true) {
        if (!isControlledActive) setInternalActive(true);
        shouldPlay = true;
      } else if (!animate && prevAnimate === true && !isControlledActive) {
        stopTimer();
        setPlaying(false);
        setInternalActive(false);
      }
    }

    if (isControlledActive) {
      if (active && !prevActive) {
        shouldPlay = true;
      } else if (!active && prevActive) {
        stopTimer();
        setPlaying(false);
        shouldPlay = false;
      }
    }

    if (shouldPlay) {
      triggerStory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, active, isControlledActive, reducedMotion, durationMs]);

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (!isControlledActive) {
      const next = !internalActive;
      setInternalActive(next);
      onActiveChange?.(next);
      if (next) {
        triggerStory();
      } else {
        stopTimer();
        setPlaying(false);
      }
    } else if (active) {
      triggerStory();
    }
    onClick?.(event);
  };

  const accent = color ?? defaultColor;
  const dimension = toCssSize(size);
  const cssVars = {
    "--ci-accent": accent,
    "--ci-muted": mutedColor,
    "--ci-duration": `${durationMs}ms`,
    width: dimension,
    height: dimension,
    ...style,
  } as React.CSSProperties;

  return (
    <button
      {...rest}
      ref={btnRef}
      type={type}
      onClick={handleClick}
      aria-label={ariaLabel ?? defaultLabel}
      aria-pressed={ariaPressed}
      data-chonk-icon={iconName}
      data-state={resolvedActive ? "active" : "rest"}
      data-playing={playing ? "true" : "false"}
      className={`chonk-icon chonk-icon--${iconName} ${className}`.trim()}
      style={cssVars}
    >
      <svg
        viewBox="0 0 48 48"
        width="100%"
        height="100%"
        fill="none"
        overflow="visible"
        aria-hidden="true"
        className="chonk-icon__svg"
      >
        {children}
      </svg>
    </button>
  );
}
