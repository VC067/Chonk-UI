import { useEffect, useRef, useState } from "react";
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
  const [playId, setPlayId] = useState(0);
  const [playing, setPlaying] = useState(false);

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
    setPlayId((prev) => prev + 1);
    setPlaying(true);
    timerRef.current = window.setTimeout(() => {
      setPlaying(false);
      timerRef.current = null;
    }, durationMs + 40);
  };

  useEffect(() => {
    return () => stopTimer();
  }, []);

  // Respond to programmatic `animate` prop changes
  useEffect(() => {
    const prev = prevAnimateRef.current;
    prevAnimateRef.current = animate;

    if (typeof animate === "number") {
      if (animate > 0 && animate !== prev) {
        if (!isControlledActive) setInternalActive(true);
        triggerStory();
      }
      return;
    }

    if (typeof animate === "boolean") {
      if (animate && prev !== true) {
        if (!isControlledActive) setInternalActive(true);
        triggerStory();
      } else if (!animate && prev === true && !isControlledActive) {
        stopTimer();
        setPlaying(false);
        setInternalActive(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, isControlledActive, reducedMotion, durationMs]);

  // Respond to controlled `active` transitioning false -> true
  useEffect(() => {
    if (!isControlledActive) return;
    const prev = prevActiveRef.current;
    prevActiveRef.current = active;
    if (active && !prev) {
      triggerStory();
    } else if (!active && prev) {
      stopTimer();
      setPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, isControlledActive, reducedMotion, durationMs]);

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
      type={type}
      onClick={handleClick}
      aria-label={ariaLabel ?? defaultLabel}
      aria-pressed={ariaPressed ?? (isControlledActive || animate === undefined ? resolvedActive : undefined)}
      data-chonk-icon={iconName}
      data-state={resolvedActive ? "active" : "rest"}
      data-playing={playing ? "true" : "false"}
      className={`chonk-icon chonk-icon--${iconName} ${className}`.trim()}
      style={cssVars}
    >
      <svg
        key={playId}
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
