import { useId, useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import { Character, characterPainter } from "./chonk/Character";
import { confetti, letters, soundEffects, spring } from "./chonk/effects";

export interface HoldButtonHandle {
  reset(): void;
}
export interface HoldButtonProps {
  ref?: Ref<HoldButtonHandle>;
  label?: string;
  doneLabel?: string;
  durationMs?: number;
  resetAfterMs?: number | null;
  disabled?: boolean;
  sound?: boolean;
  className?: string;
  onStart?: () => void;
  onCancel?: () => void;
  onConfirm?: () => void;
}

function Caption({ children, done = false }: { children: string; done?: boolean }) {
  return (
    <g
      data-caption={done ? "done" : "idle"}
      fill={done ? "white" : "#211a1e"}
      fontFamily="system-ui, sans-serif"
      fontSize="20"
      fontWeight="600"
      letterSpacing="-.025em"
      textAnchor="middle"
      style={{ whiteSpace: "pre" }}
    >
      {Array.from(children).map((letter, i) => (
        <text key={i} y="7" transform="scale(0)">
          {letter === " " ? "\u00a0" : letter}
        </text>
      ))}
    </g>
  );
}

export function HoldButton({
  ref,
  label = "Hold to pay",
  doneLabel = "Paid",
  className,
  ...props
}: HoldButtonProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const options = useRef(props);
  const engine = useRef<ReturnType<typeof mount> | null>(null);
  useImperativeHandle(ref, () => ({ reset: () => engine.current?.reset() }), []);
  useLayoutEffect(() => {
    options.current = props;
  });
  useLayoutEffect(() => {
    const instance = mount(button.current!, () => options.current, label, doneLabel);
    engine.current = instance;
    return () => {
      engine.current = null;
      instance.dispose();
    };
  }, [label, doneLabel]);
  useLayoutEffect(() => {
    engine.current?.disable(!!props.disabled);
  }, [props.disabled]);
  return (
    <button
      ref={button}
      type="button"
      disabled={props.disabled}
      aria-label={label}
      className={`relative inline-block aspect-square max-w-full touch-none select-none rounded-full border-0 bg-transparent p-0 align-middle cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3d7bff] disabled:cursor-not-allowed disabled:opacity-50 ${className ?? "w-48"}`}
      style={{ WebkitTouchCallout: "none", WebkitTapHighlightColor: "transparent" }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg
        viewBox="-100 -100 200 200"
        aria-hidden="true"
        className="block size-full pointer-events-none overflow-visible"
      >
        <defs>
          <clipPath id={id}>
            <circle r="100" />
          </clipPath>
        </defs>
        <g data-particles="" style={{ display: "none" }}>
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x="-10" y="-4" width="20" height="8" rx="3" fill={i % 2 ? "#ffa6c6" : "#ff4085"} />
          ))}
        </g>
        <g data-disc="">
          <circle data-base="" r="100" fill="#e1dbd1" />
          <g clipPath={`url(#${id})`}>
            <Caption>{label}</Caption>
            <Caption done>{doneLabel}</Caption>
            <Character />
          </g>
        </g>
      </svg>
      <span className="sr-only" aria-live="polite" aria-atomic="true" />
    </button>
  );
}

type Phase = "idle" | "holding" | "escaping" | "dizzy" | "confirmed" | "disabled";
const unit = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => unit(x) ** 2 * (3 - 2 * unit(x));
const turn = 2 * Math.PI;

function mount(button: HTMLButtonElement, options: () => HoldButtonProps, label: string, done: string) {
  const svg = button.querySelector("svg")!;
  const disc = svg.querySelector<SVGGElement>("[data-disc]")!;
  const base = svg.querySelector("[data-base]")!;
  const live = button.querySelector("span")!;
  const draw = characterPainter(svg);
  const burst = confetti(svg.querySelector("[data-particles]")!);
  const idleText = letters(svg.querySelector('[data-caption="idle"]')!, true);
  const paidText = letters(svg.querySelector('[data-caption="done"]')!, false);
  const audio = soundEffects();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const inflation = spring(),
    squash = spring(),
    roll = spring(),
    color = spring(),
    pulse = spring(1);
  const x = spring(),
    y = spring(-7),
    gazeX = spring(),
    gazeY = spring();
  const strain = spring(),
    happy = spring(),
    dizzy = spring(),
    wide = spring();
  let phase: Phase = button.disabled ? "disabled" : "idle";
  let owner: number | string | null = null;
  let since = performance.now(),
    last = since,
    duration = 1100,
    released = 0,
    flight = 0;
  let frame = 0,
    timer = 0,
    visible = true,
    disposed = false;
  let lookX = 0,
    lookY = 0,
    hover = false,
    focused = false;
  let spin = 0,
    rotation = 0,
    shake = 0;

  function enter(next: Phase, now: number) {
    phase = next;
    since = now;
    button.dataset.state = phase;
  }
  function clearPress() {
    clearTimeout(timer);
    const pointer = owner;
    owner = null;
    if (typeof pointer === "number" && button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
    audio.stop();
  }
  function reset() {
    const held = phase === "holding";
    clearPress();
    const now = performance.now();
    enter(button.disabled ? "disabled" : "idle", now);
    live.textContent = "";
    button.setAttribute("aria-label", label);
    paidText.show(Infinity);
    idleText.show(now + (held ? 0 : 140));
    if (held) options().onCancel?.();
  }
  function confirm() {
    if (phase !== "holding" || button.disabled || disposed) return;
    const now = performance.now();
    if (now < since + duration) {
      timer = window.setTimeout(confirm, since + duration - now);
      return;
    }
    clearPress();
    enter("confirmed", now);
    paidText.show(now + 160);
    if (!motion.matches) {
      pulse.v = 2.9;
      squash.v = 10;
    }
    live.textContent = done;
    button.setAttribute("aria-label", done);
    const { resetAfterMs = 1600, sound, onConfirm } = options();
    if (resetAfterMs !== null) timer = window.setTimeout(reset, Math.max(0, resetAfterMs));
    if (sound) audio.play("pop", duration);
    onConfirm?.();
  }
  function start(input: number | string) {
    if (phase !== "idle" || button.disabled || document.hidden) return;
    if (!visible) {
      visible = true;
      syncVisibility();
    }
    const now = performance.now();
    owner = input;
    if (typeof input === "number") button.setPointerCapture(input);
    duration = Math.max(1, options().durationMs ?? 1100);
    enter("holding", now);
    idleText.show(Infinity);
    if (!motion.matches) squash.v = 5.6;
    timer = window.setTimeout(confirm, duration);
    if (options().sound) audio.play("hold", duration);
    options().onStart?.();
  }
  function cancel() {
    if (phase !== "holding") return;
    const now = performance.now();
    released = unit((now - since) / duration);
    clearPress();
    if (released < 0.12 || motion.matches) {
      enter("idle", now);
      idleText.show(now);
    } else {
      flight = 320 + 500 * released;
      enter("escaping", now);
      idleText.show(now + 400 + 400 * released);
      squash.v = -4;
      if (options().sound) audio.play("cancel", duration);
    }
    options().onCancel?.();
  }
  function finish(input: number | string, time: number) {
    if (owner !== input) return;
    if (time >= since + duration && performance.now() >= since + duration) confirm();
    else cancel();
  }

  function integrate(now: number, dt: number) {
    const reduced = motion.matches;
    if (phase === "escaping" && now >= since + flight) {
      enter("dizzy", since + flight);
      squash.v = 8;
      roll.v = -190;
      spin = 0;
    }
    if (phase === "dizzy" && now >= since + 850) enter("idle", since + 850);
    const age = Math.max(0, now - since);
    const holding = phase === "holding",
      escaping = phase === "escaping",
      paid = phase === "confirmed";
    const p = holding ? unit(age / duration) : 0;
    const landing = phase === "dizzy";
    const t = escaping ? unit(age / flight) : 0;
    const loops = released > 0.5 ? 2 : 1;
    const orbit = turn * loops * (1 - (1 - t) ** 1.5);
    const radius = escaping ? (38 + released * 15) * Math.sin(Math.PI * t) ** 0.65 * (1 - 0.48 * t) : 0;
    // End on an exact whole turn with zero angular velocity, then hand off to the wobble.
    rotation = escaping ? 360 * (loops + 1) * (1 - (1 - t) ** 1.7) : 0;
    shake = holding ? smooth((p - 0.45) / 0.55) * 2.6 * Math.sin((turn * age) / 120) : shake * Math.exp(-dt * 34);
    const idle = phase === "idle";
    const glance = Math.floor(now / 1700);
    const peek = idle && !reduced;
    gazeX.step(peek ? lookX + 2.3 * Math.sin(glance * 4.1) : 0, 260, 20, dt);
    gazeY.step(peek ? lookY + 1.6 * Math.cos(glance * 2.4) : 0, 260, 20, dt);
    const targetY = -7 + 5 * p - radius * Math.cos(orbit) - 9 * Math.sin(Math.PI * p);
    x.step(radius * Math.sin(orbit), escaping ? 900 : 260, escaping ? 60 : 20, dt);
    y.step(targetY, escaping ? 900 : 260, escaping ? 60 : 20, dt);
    roll.step(landing && age < 600 ? 12 : 0, 190, 14, dt);
    squash.step(0, 420, 14, dt);
    inflation.step(p, escaping ? 700 : paid ? 260 : 420, escaping ? 48 : paid ? 20 : 30, dt);
    pulse.step(1, 420, 14, dt);
    color.step(paid ? 1 : p, paid ? 300 : 90, paid ? 30 : 19, dt);
    strain.step(smooth((p - 0.6) / 0.29), 680, 42, dt);
    wide.step(
      escaping || (paid && age < 120) ? 1 : holding ? unit(p / 0.6) : idle && (hover || focused) ? 0.46 : 0,
      520,
      32,
      dt,
    );
    dizzy.step(landing && age < 650 ? 1 : 0, 660, 42, dt);
    if (landing && !reduced) spin += (dt * 330 * Math.PI) / 180;
    happy.step(paid && age >= 120 && age < 1400 ? 1 : 0, 600, 39, dt);
    idleText.step(now, dt, reduced);
    paidText.step(now, dt, reduced);
  }

  function tick(now: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    if (phase === "holding" && now >= since + duration) confirm();
    if (disposed) return;
    // Consume fixed simulation steps, retaining the fractional remainder across frames.
    const step = 1000 / 240;
    last = Math.max(last, now - 100);

    while (last + step <= now) {
      last += step;
      integrate(last, 1 / 240);
    }
    const reduced = motion.matches,
      age = Math.max(0, now - since);
    const blink = phase === "idle" && !reduced ? Math.max(0, 1 - Math.abs((now % 3900) - 3700) / 65) : 0;
    const bounce =
      phase === "confirmed" && age > 120 && age < 1400 ? Math.sin(((age - 120) * Math.PI) / 320) ** 2 * 3 : 0;
    const tint = unit(color.x);
    const rgb = [225 + 30 * unit(tint * 2), 219 - 161 * tint, 209 - 75 * tint + 23 * Math.sin(Math.PI * tint)];
    base.setAttribute("fill", `rgb(${rgb.join(",")})`);
    disc.setAttribute("transform", `scale(${reduced ? 1 : pulse.x})`);
    draw({
      x: reduced ? 0 : x.x,
      y: y.x - (reduced ? 0 : bounce),
      roll: reduced ? 0 : rotation + roll.x + shake,
      squash: reduced ? 0 : squash.x,
      inflation: inflation.x,
      blink,
      gazeX: gazeX.x,
      gazeY: gazeY.x,
      wide: wide.x,
      strain: strain.x,
      dizzy: dizzy.x,
      spin,
      happy: happy.x,
    });
    idleText.paint();
    paidText.paint();
    burst(phase === "confirmed" && !reduced ? age : Infinity);
    if (phase !== "disabled" && !frame) frame = requestAnimationFrame(tick);
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  function inside(event: PointerEvent) {
    const box = button.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2,
      dy = event.clientY - box.top - box.height / 2;
    return Math.hypot(dx, dy) <= box.width / 2;
  }
  button.addEventListener(
    "pointerdown",
    (event) => {
      if (event.isPrimary && event.button === 0 && inside(event)) start(event.pointerId);
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!visible || !event.isPrimary || button.disabled) return;
      if (owner === event.pointerId && !inside(event)) cancel();
      if (event.pointerType === "touch" || motion.matches) return;
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2,
        dy = event.clientY - rect.top - rect.height / 2;
      const length = Math.max(90, Math.hypot(dx, dy));
      lookX = (7 * dx) / length;
      lookY = (6 * dy) / length;
    },
    { signal, passive: true },
  );
  button.addEventListener(
    "pointerup",
    (event) => {
      if (owner !== event.pointerId) return;
      if (inside(event)) finish(event.pointerId, event.timeStamp);
      else cancel();
    },
    { signal },
  );
  for (const name of ["pointercancel", "lostpointercapture"] as const) {
    button.addEventListener(
      name,
      (event) => {
        if (owner === event.pointerId) cancel();
      },
      { signal },
    );
  }
  button.addEventListener(
    "pointerenter",
    (e) => {
      hover = e.pointerType !== "touch";
    },
    { signal },
  );
  button.addEventListener(
    "pointerleave",
    () => {
      hover = false;
    },
    { signal },
  );
  button.addEventListener(
    "focus",
    () => {
      focused = true;
    },
    { signal },
  );
  button.addEventListener(
    "blur",
    () => {
      focused = false;
      cancel();
    },
    { signal },
  );
  window.addEventListener("blur", cancel, { signal });
  button.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (!event.repeat) start(event.key);
    },
    { signal },
  );
  button.addEventListener("keyup", (event) => finish(event.key, event.timeStamp), { signal });

  function syncVisibility() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) {
      cancel();
      return;
    }
    last = performance.now() - 1000 / 240;
    tick(performance.now());
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (disposed) return;
    visible = entry.isIntersecting;
    syncVisibility();
  });
  observer.observe(button);
  document.addEventListener("visibilitychange", syncVisibility, { signal });
  enter(phase, since);
  syncVisibility();
  return {
    reset,
    disable(disabled: boolean) {
      if (disabled === (phase === "disabled")) return;
      reset();
      if (disabled) {
        for (const value of [inflation, squash, roll, color, x, strain, happy, dizzy, wide, gazeX, gazeY])
          value.jump(0);
        pulse.jump(1);
        y.jump(-7);
        rotation = shake = 0;
        idleText.show(-Infinity);
        idleText.step(0, 0, true);
        paidText.step(0, 0, true);
      }
      syncVisibility();
    },
    dispose() {
      disposed = true;
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearPress();
      audio.dispose();
      if (phase === "holding") options().onCancel?.();
    },
  };
}
