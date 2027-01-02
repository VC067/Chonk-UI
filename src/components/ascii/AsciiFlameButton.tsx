import React, { useEffect, useRef } from "react";
import {
  DEFAULT_ASCII_RAMP,
  clamp,
  clamp01,
  fbm2D,
  getDpr,
  getMonoFont,
  hexToRgb,
  lerp,
  mixRgb,
  smoothstep,
  usePrefersReducedMotion,
} from "./utils";

export type AsciiFlamePalette = "ember" | "gold" | "ink";

export interface AsciiFlameButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Button label rendered crisply over the live ASCII flame bed. */
  children?: React.ReactNode;
  /** Visual heat & ink palette. */
  palette?: AsciiFlamePalette;
  /** Character ramp from cool sparse tips to dense core heat. */
  charset?: string;
  /** Flame liveliness multiplier (0.2–1.6). */
  intensity?: number;
  /** Extra upward flame headroom in CSS pixels above the pill border. */
  flameHeight?: number;
  /** Keeps the button in a stoked, higher-energy active burn state. */
  active?: boolean;
  /** Additional CSS classes applied to the button element. */
  className?: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  glyph: string;
}

interface FlamePaletteSpec {
  stops: readonly [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  exteriorStops: readonly [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  scrimRgb: [number, number, number];
  surfaceClass: string;
  textClass: string;
  borderGlow: string;
  sparkColor: [number, number, number];
}

const FLAME_PALETTES: Record<AsciiFlamePalette, FlamePaletteSpec> = {
  ember: {
    stops: [
      hexToRgb("#6E1F2A"),
      hexToRgb("#C94F38"),
      hexToRgb("#F39A4A"),
      hexToRgb("#FFF4DC"),
    ],
    // Rich high-contrast ember ramp so rising ASCII tongues pop vividly on cream backgrounds
    exteriorStops: [
      hexToRgb("#E68A57"),
      hexToRgb("#D45A32"),
      hexToRgb("#B33528"),
      hexToRgb("#5E1721"),
    ],
    scrimRgb: hexToRgb("#1C1217"),
    surfaceClass: "bg-[#1C1217] text-[#FFF8EE]",
    textClass: "drop-shadow-[0_1px_8px_rgba(28,18,23,0.95)]",
    borderGlow: "rgba(218, 92, 52, 0.42)",
    sparkColor: hexToRgb("#C94F38"),
  },
  gold: {
    stops: [
      hexToRgb("#7A2E14"),
      hexToRgb("#DE7A26"),
      hexToRgb("#F6C15A"),
      hexToRgb("#FFFBE6"),
    ],
    exteriorStops: [
      hexToRgb("#ECC060"),
      hexToRgb("#DC8826"),
      hexToRgb("#A85118"),
      hexToRgb("#5A2710"),
    ],
    scrimRgb: hexToRgb("#1D1510"),
    surfaceClass: "bg-[#1D1510] text-[#FFFDF5]",
    textClass: "drop-shadow-[0_1px_8px_rgba(29,21,16,0.95)]",
    borderGlow: "rgba(220, 136, 38, 0.44)",
    sparkColor: hexToRgb("#C76E1C"),
  },
  ink: {
    stops: [
      hexToRgb("#E2D8D2"),
      hexToRgb("#B8A9A1"),
      hexToRgb("#6B5560"),
      hexToRgb("#3A2531"),
    ],
    // True warm ink-smoke ramp with zero unintended orange blush
    exteriorStops: [
      hexToRgb("#B8A9A1"),
      hexToRgb("#6B5560"),
      hexToRgb("#3A2531"),
      hexToRgb("#1B1318"),
    ],
    scrimRgb: hexToRgb("#FAF4EC"),
    surfaceClass: "bg-[#FAF4EC] text-[#2A1B24] ring-1 ring-[#2A1B24]/25",
    textClass: "drop-shadow-[0_1px_6px_rgba(250,244,236,0.96)]",
    borderGlow: "rgba(42, 27, 36, 0.22)",
    sparkColor: hexToRgb("#4A3640"),
  },
};

const SPARK_GLYPHS = ["·", "˙", "'", "*", "°", "+"];

function sampleFlameColor(
  stops: FlamePaletteSpec["stops"],
  heat: number,
): [number, number, number] {
  const h = clamp01(heat);
  if (h < 0.35) {
    const t = h / 0.35;
    return [
      Math.round(lerp(stops[0][0], stops[1][0], t)),
      Math.round(lerp(stops[0][1], stops[1][1], t)),
      Math.round(lerp(stops[0][2], stops[1][2], t)),
    ];
  }
  if (h < 0.72) {
    const t = (h - 0.35) / 0.37;
    return [
      Math.round(lerp(stops[1][0], stops[2][0], t)),
      Math.round(lerp(stops[1][1], stops[2][1], t)),
      Math.round(lerp(stops[1][2], stops[2][2], t)),
    ];
  }
  const t = (h - 0.72) / 0.28;
  return [
    Math.round(lerp(stops[2][0], stops[3][0], t)),
    Math.round(lerp(stops[2][1], stops[3][1], t)),
    Math.round(lerp(stops[2][2], stops[3][2], t)),
  ];
}

function traceRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  traceRoundedRectPath(ctx, x, y, w, h, r);
}

export function AsciiFlameButton({
  children = "Ignite",
  palette = "ember",
  charset = DEFAULT_ASCII_RAMP,
  intensity = 1,
  flameHeight = 46,
  active = false,
  className = "",
  type = "button",
  disabled = false,
  onClick,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onFocus,
  onBlur,
  ...rest
}: AsciiFlameButtonProps): React.JSX.Element {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const redrawRef = useRef<(() => void) | null>(null);

  const stateRef = useRef({
    hovered: false,
    focused: false,
    pressed: false,
    active,
    surge: active ? 1 : 0,
    flare: 0,
    pulseWave: 0,
    sparks: [] as Spark[],
    spawnAcc: 0,
  });

  useEffect(() => {
    stateRef.current.active = active;
    if (reducedMotion) {
      // Derive static reduced-motion state solely from `active` (never pin transient flare)
      stateRef.current.surge = active ? 0.85 : 0;
      stateRef.current.flare = 0;
      stateRef.current.pulseWave = 0;
      stateRef.current.sparks = [];
      redrawRef.current?.();
      return;
    }
    if (active) {
      stateRef.current.flare = Math.max(stateRef.current.flare, 0.32);
    }
  }, [active, reducedMotion]);

  useEffect(() => {
    const button = buttonRef.current;
    const canvas = canvasRef.current;
    if (!button || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = FLAME_PALETTES[palette];
    const ramp = charset.length >= 2 ? charset : DEFAULT_ASCII_RAMP;
    const safeIntensity = clamp(intensity, 0.2, 1.6);
    const padTop = Math.max(76, flameHeight + 22);
    const padSide = 26;
    const padBottom = 16;

    let btnW = 0;
    let btnH = 0;
    let canvasW = 0;
    let canvasH = 0;
    let dpr = getDpr();
    let inView = true;
    let rafId: number | null = null;
    let lastTime = 0;
    let elapsed = 2.4; // Start on an already lively flame frame

    function measure(): void {
      const rect = button!.getBoundingClientRect();
      btnW = Math.max(1, rect.width);
      btnH = Math.max(1, rect.height);
      canvasW = btnW + padSide * 2;
      canvasH = btnH + padTop + padBottom;
      dpr = getDpr();

      canvas!.width = Math.max(1, Math.round(canvasW * dpr));
      canvas!.height = Math.max(1, Math.round(canvasH * dpr));
      canvas!.style.width = `${canvasW}px`;
      canvas!.style.height = `${canvasH}px`;
      canvas!.style.left = `${-padSide}px`;
      canvas!.style.top = `${-padTop}px`;
    }

    function emitBurst(count: number, speedScale = 1): void {
      const st = stateRef.current;
      for (let i = 0; i < count; i++) {
        if (st.sparks.length > 42) break;
        const x = padSide + btnW * (0.14 + Math.random() * 0.72);
        const y = padTop + Math.random() * 14;
        st.sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 38 * speedScale,
          vy: -(34 + Math.random() * 54) * speedScale,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.55,
          glyph: SPARK_GLYPHS[(Math.random() * SPARK_GLYPHS.length) | 0],
        });
      }
    }

    function renderFrame(dt: number): void {
      if (btnW < 8 || btnH < 8) return;
      const st = stateRef.current;
      elapsed += dt * (0.95 + st.surge * 0.55) * clamp(safeIntensity, 0.55, 1.35);

      const targetSurge =
        disabled ? 0 : st.pressed ? 1.25 : st.hovered || st.focused || st.active ? 0.92 : 0;
      st.surge = lerp(st.surge, targetSurge, 1 - Math.exp(-dt * 11));
      st.flare = Math.max(0, st.flare - dt * 1.9);
      st.pulseWave = Math.max(0, st.pulseWave - dt * 1.45);

      const energy = clamp((0.68 + st.surge * 0.48 + st.flare * 0.48) * safeIntensity, 0.2, 1.85);

      // Update sparks
      if (!reducedMotion && !disabled) {
        const sparkRate = (3.8 + st.surge * 8.5 + st.flare * 12) * safeIntensity;
        st.spawnAcc += dt * sparkRate;
        while (st.spawnAcc >= 1) {
          st.spawnAcc -= 1;
          emitBurst(1, 0.75 + st.surge * 0.45);
        }

        for (let i = st.sparks.length - 1; i >= 0; i--) {
          const sp = st.sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            st.sparks.splice(i, 1);
            continue;
          }
          sp.vx += Math.sin(elapsed * 8 + i * 2.1) * 18 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy *= 1 - Math.min(0.4, dt * 0.9);
        }
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, canvasW, canvasH);

      // Subtle warm aura halo fully contained inside the canvas bounds (zero clipped edge)
      const auraCenterX = padSide + btnW * 0.5;
      const auraCenterY = padTop + btnH * 0.08;
      const auraRx = btnW * 0.56;
      const auraRy = padTop * 0.88;
      ctx!.save();
      ctx!.translate(auraCenterX, auraCenterY);
      ctx!.scale(1, auraRy / Math.max(1, auraRx));
      const aura = ctx!.createRadialGradient(0, 0, 2, 0, 0, auraRx);
      const auraColorA = palette === "ink" ? pal.exteriorStops[1] : pal.stops[2];
      const auraColorB = palette === "ink" ? pal.exteriorStops[0] : pal.stops[1];
      aura.addColorStop(
        0,
        mixRgb(auraColorA, auraColorB, 0.45, clamp01((palette === "ink" ? 0.1 : 0.15) + st.surge * 0.08 + st.flare * 0.12)),
      );
      aura.addColorStop(
        0.55,
        mixRgb(auraColorB, pal.stops[0], 0.5, clamp01((palette === "ink" ? 0.04 : 0.055) + st.surge * 0.04)),
      );
      aura.addColorStop(1, mixRgb(auraColorB, pal.stops[0], 0.5, 0));
      ctx!.fillStyle = aura;
      ctx!.beginPath();
      ctx!.arc(0, 0, auraRx, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();

      const fontSize = 11;
      ctx!.font = getMonoFont(fontSize, 700);
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";
      const cellW = Math.max(6.8, (ctx!.measureText("M").width || 6.6) * 1.04);
      const cellH = 9.0;

      const cols = Math.ceil(canvasW / cellW);
      const rows = Math.ceil((padTop + btnH + 2) / cellH);
      const pillRadius = Math.min(btnH * 0.5, 28);
      const lastRampIdx = ramp.length - 1;

      const drawAsciiField = (insidePill: boolean) => {
        ctx!.save();
        if (insidePill) {
          drawRoundedRectPath(ctx!, padSide + 1, padTop + 1, btnW - 2, btnH - 2, pillRadius);
          ctx!.clip();
        } else {
          // Compound path covering the ENTIRE canvas minus the pill so evenodd cleanly excludes the pill
          ctx!.beginPath();
          ctx!.rect(0, 0, canvasW, canvasH);
          traceRoundedRectPath(ctx!, padSide, padTop, btnW, btnH, pillRadius);
          ctx!.clip("evenodd");
        }

        const startRow = insidePill ? Math.floor(padTop / cellH) : 0;
        const endRow = insidePill ? rows : Math.ceil((padTop + 6) / cellH);
        const tongueReach = clamp(padTop * (0.68 + st.surge * 0.22 + st.flare * 0.14), 40, padTop - 3);
        const extEnergy = clamp(energy * (st.active ? 0.84 : 0.92), 0.2, 1.38);

        for (let r = startRow; r < endRow; r++) {
          const y = (r + 0.5) * cellH;
          for (let c = 0; c < cols; c++) {
            const x = (c + 0.5) * cellW;
            const normX = clamp01((x - padSide) / btnW);
            // Smooth shoulder taper that narrows organically at the pill ends
            const edgeDist = Math.abs(normX - 0.5) * 2;
            const bell = Math.pow(clamp01(1 - Math.pow(edgeDist, 2.0)), 0.88);
            if (bell < 0.05) continue;

            // Curl sway advected upward for crisp flickering flame tongues
            const curl = Math.sin(y * 0.088 - elapsed * 4.8 + normX * 9.2) * 0.2;
            const nx = (x - padSide) * 0.056 + curl * 2.1;
            const ny = (padTop + btnH - y) * 0.068 - elapsed * 2.65;
            const n = fbm2D(nx, ny);
            const nDetail = fbm2D(nx * 2.15 + 5.1, ny * 1.9 - elapsed * 1.35);

            // Sharp 2-3 peak multi-harmonic envelope carves distinct licking tongues with clear valleys
            const tongueA = Math.pow(0.5 + 0.5 * Math.sin(normX * Math.PI * 5.0 - 0.55 + elapsed * 1.9), 1.35);
            const tongueB = 0.5 + 0.5 * Math.sin(normX * Math.PI * 8.0 + 1.4 - elapsed * 2.6);
            const tongueNoise = fbm2D(normX * 7.5 + 1.8, -elapsed * 1.15);
            const peakMask = clamp(tongueA * 0.58 + tongueB * 0.24 + tongueNoise * 0.18, 0, 1);
            const localReach = tongueReach * clamp(0.18 + 0.82 * peakMask, 0.16, 1.12) * (0.45 + 0.55 * bell);

            const turbulence = n * 0.62 + nDetail * 0.38;

            let heat = 0;
            if (insidePill) {
              const distFromBottom = clamp01((padTop + btnH - y) / btnH);
              const baseHeat = smoothstep(0.92, 0.0, distFromBottom) * (palette === "ink" ? 0.24 : 0.34);
              const rimHeat = smoothstep(0.62, 1.0, distFromBottom) * (palette === "ink" ? 0.3 : 0.62);
              const pulseBoost =
                st.pulseWave > 0.01
                  ? Math.max(0, 1 - Math.abs(normX - 0.5) * 1.75 - (1 - st.pulseWave) * 0.65) * 0.34 * st.pulseWave
                  : 0;
              // Quiet center interior behind the label so button copy stays effortlessly crisp
              const centerQuiet =
                smoothstep(0.08, 0.28, normX) *
                smoothstep(0.92, 0.72, normX) *
                smoothstep(0.1, 0.32, distFromBottom) *
                smoothstep(0.88, 0.64, distFromBottom);
              heat = ((baseHeat + rimHeat) * (0.4 + turbulence * 0.88) * energy + pulseBoost) * bell;
              heat *= lerp(1, palette === "ink" ? 0.08 : 0.24, centerQuiet);
            } else {
              // Strictly above the top pill edge — keep `ink` glyphs fully intact (no guillotined halves on rim)
              if (palette === "ink" && y + fontSize * 0.42 > padTop - 0.5) continue;
              const heightAbove = (padTop + (palette === "ink" ? 2 : 6) - y) / localReach;
              if (heightAbove < 0 || heightAbove > 1.0) continue;
              const verticalFade = Math.pow(clamp01(1 - heightAbove), 1.78);
              const coreBoost = 0.72 + 0.44 * peakMask;
              heat = verticalFade * (0.3 + turbulence * 1.12) * coreBoost * bell * extEnergy;
              // Crisp flickering taper + slight column asymmetry avoids flat `- -` apex pairs
              if (heightAbove > 0.48) {
                const apexBreak = 0.86 + 0.18 * Math.sin(c * 2.35 + elapsed * 2.7);
                heat *= smoothstep(1.0, 0.46, heightAbove) * (0.68 + nDetail * 0.56) * apexBreak;
              }
            }

            if (heat < 0.12) continue;

            const idx = clamp(Math.round(clamp01(heat * 0.92) * lastRampIdx), 1, lastRampIdx);
            const ch = ramp[idx];
            if (ch === " ") continue;

            const rgb = sampleFlameColor(insidePill ? pal.stops : pal.exteriorStops, heat);
            const maxAlpha = insidePill ? (palette === "ink" ? 0.28 : 0.78) : 0.96;
            const contactFade =
              !insidePill && palette === "ink" ? smoothstep(padTop, padTop - 9, y) : 1;
            const alpha = clamp01(smoothstep(0.1, 0.46, heat) * maxAlpha * contactFade);
            ctx!.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
            ctx!.fillText(ch, x, y + 0.5);
          }
        }

        // Wide pill-shaped center scrim keeps "Ship it" / "Ignited" razor-legible on Ember, Gold, and Ink
        if (insidePill) {
          ctx!.save();
          const scrimRx = btnW * 0.48;
          const scrimRy = btnH * 0.62;
          ctx!.translate(padSide + btnW * 0.5, padTop + btnH * 0.52);
          ctx!.scale(1, scrimRy / Math.max(1, scrimRx));
          const scrim = ctx!.createRadialGradient(0, 0, Math.max(2, scrimRx * 0.18), 0, 0, scrimRx);
          scrim.addColorStop(0, mixRgb(pal.scrimRgb, pal.scrimRgb, 0, palette === "ink" ? 0.98 : 0.94));
          scrim.addColorStop(0.58, mixRgb(pal.scrimRgb, pal.scrimRgb, 0, palette === "ink" ? 0.88 : 0.78));
          scrim.addColorStop(0.84, mixRgb(pal.scrimRgb, pal.scrimRgb, 0, palette === "ink" ? 0.45 : 0.34));
          scrim.addColorStop(1, mixRgb(pal.scrimRgb, pal.scrimRgb, 0, 0));
          ctx!.fillStyle = scrim;
          ctx!.beginPath();
          ctx!.arc(0, 0, scrimRx, 0, Math.PI * 2);
          ctx!.fill();
          ctx!.restore();
        }
        ctx!.restore();
      };

      drawAsciiField(false);
      drawAsciiField(true);

      // Rising ember sparks (omitted completely under prefers-reduced-motion)
      if (!reducedMotion) {
        ctx!.font = getMonoFont(11, 700);
        for (let i = 0; i < st.sparks.length; i++) {
          const sp = st.sparks[i];
          const t = sp.life / sp.maxLife;
          const alpha = Math.sin(clamp01(t) * Math.PI) * 0.95;
          ctx!.fillStyle = mixRgb(pal.sparkColor, pal.exteriorStops[2], t * 0.5, alpha);
          ctx!.fillText(sp.glyph, sp.x, sp.y);
        }
      }
    }

    function stopLoop(): void {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function startLoop(): void {
      if (rafId !== null || reducedMotion || !inView) return;
      lastTime = performance.now();
      const tick = (now: number) => {
        const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
        lastTime = now;
        renderFrame(dt);
        if (inView && !reducedMotion) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(tick);
    }

    measure();
    redrawRef.current = () => renderFrame(0);
    // Keep reduced-motion snapshots spark-free; live mode starts with two subtle drifting sparks
    if (reducedMotion) {
      stateRef.current.sparks = [];
    } else {
      stateRef.current.sparks = [
        { x: padSide + btnW * 0.28, y: padTop - 16, vx: 0, vy: -22, life: 0.2, maxLife: 0.7, glyph: "·" },
        { x: padSide + btnW * 0.68, y: padTop - 22, vx: 0, vy: -25, life: 0.3, maxLife: 0.8, glyph: "*" },
      ];
    }
    renderFrame(0.016);

    if (!reducedMotion) {
      startLoop();
    }

    const ro = new ResizeObserver(() => {
      measure();
      renderFrame(0.016);
    });
    ro.observe(button);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            if (inView && !reducedMotion) startLoop();
            else stopLoop();
          })
        : null;
    io?.observe(button);

    // Trigger a live click burst without pinning flare under prefers-reduced-motion
    const handleClickFlare = () => {
      if (disabled || reducedMotion) return;
      stateRef.current.flare = 1.0;
      stateRef.current.pulseWave = 1.0;
      emitBurst(10, 1.35);
    };
    button.addEventListener("click", handleClickFlare);

    return () => {
      redrawRef.current = null;
      stopLoop();
      ro.disconnect();
      io?.disconnect();
      button.removeEventListener("click", handleClickFlare);
    };
  }, [palette, charset, intensity, flameHeight, disabled, reducedMotion]);

  const pal = FLAME_PALETTES[palette];

  return (
    <span className="relative inline-flex items-center justify-center overflow-visible">
      <button
        ref={buttonRef}
        type={type}
        disabled={disabled}
        aria-pressed={active || undefined}
        style={{
          boxShadow:
            palette === "ink"
              ? active
                ? "0 8px 22px rgba(42, 27, 36, 0.14), 0 1px 2px rgba(42, 27, 36, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.78)"
                : "0 6px 18px rgba(42, 27, 36, 0.10), 0 1px 2px rgba(42, 27, 36, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.72)"
              : active
                ? `0 12px 30px ${pal.borderGlow}, inset 0 1px 0 rgba(255,248,236,0.18)`
                : "0 10px 26px rgba(42, 27, 36, 0.22), inset 0 1px 0 rgba(255,248,236,0.12)",
        }}
        onPointerEnter={(event) => {
          stateRef.current.hovered = true;
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          stateRef.current.hovered = false;
          stateRef.current.pressed = false;
          onPointerLeave?.(event);
        }}
        onPointerDown={(event) => {
          stateRef.current.pressed = true;
          stateRef.current.flare = Math.max(stateRef.current.flare, 0.65);
          onPointerDown?.(event);
        }}
        onPointerUp={(event) => {
          stateRef.current.pressed = false;
          onPointerUp?.(event);
        }}
        onPointerCancel={(event) => {
          stateRef.current.pressed = false;
          onPointerCancel?.(event);
        }}
        onFocus={(event) => {
          stateRef.current.focused = true;
          onFocus?.(event);
        }}
        onBlur={(event) => {
          stateRef.current.focused = false;
          onBlur?.(event);
        }}
        onClick={onClick}
        className={`relative inline-flex h-12 cursor-pointer select-none items-center justify-center overflow-visible rounded-full px-8 font-sans text-[15px] font-semibold tracking-tight transition-transform duration-150 ease-out active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-55 ${pal.surfaceClass} ${className}`}
        {...rest}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-0"
        />
        <span className={`relative z-10 inline-flex items-center gap-2 whitespace-nowrap ${pal.textClass}`}>
          {children}
        </span>
      </button>
    </span>
  );
}
