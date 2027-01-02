import React, { useEffect, useRef } from "react";
import {
  DEFAULT_ASCII_RAMP,
  clamp,
  clamp01,
  getDpr,
  getMonoFont,
  hexToRgb,
  lerp,
  mixRgb,
  smoothstep,
  usePrefersReducedMotion,
} from "./utils";

export type AsciiOrbitShape = "knot" | "torus" | "sphere";
export type AsciiOrbitPalette = "dark" | "light" | "ember";

export interface AsciiOrbit3DProps {
  /** 3D sculptural primitive rendered directly into ASCII characters. */
  shape?: AsciiOrbitShape;
  /** Character cell height in CSS pixels. */
  cellSize?: number;
  /** Optical density ramp from faintest silhouette to brightest specular ridge. */
  charset?: string;
  /** Color theme matching light editorial or deep espresso-plum surfaces. */
  palette?: AsciiOrbitPalette;
  /** Automatically rotates gently when idle or after drag momentum settles. */
  autoRotate?: boolean;
  /** Auto-rotation angular speed multiplier. */
  speed?: number;
  /** Enables pointer & touch drag rotation with inertia. */
  interactive?: boolean;
  /** Renders a soft elliptical ASCII studio shadow underneath the sculpture. */
  showShadow?: boolean;
  /** Accessible label for the interactive 3D canvas. */
  ariaLabel?: string;
  /** Additional CSS classes on the container element. */
  className?: string;
  /** Optional inline styles on the container element. */
  style?: React.CSSProperties;
  /** Called once the first time the user drags the sculpture. */
  onInteract?: () => void;
}

interface OrbitPaletteSpec {
  bg: string;
  low: [number, number, number];
  mid: [number, number, number];
  warm?: [number, number, number];
  spec: [number, number, number];
  shadow: [number, number, number];
  shadowAlpha: number;
}

const ORBIT_PALETTES: Record<AsciiOrbitPalette, OrbitPaletteSpec> = {
  dark: {
    bg: "#1B1318",
    low: hexToRgb("#5B434F"),
    mid: hexToRgb("#EEDCCB"),
    spec: hexToRgb("#FFF8EE"),
    shadow: hexToRgb("#725666"),
    shadowAlpha: 0.8,
  },
  ember: {
    bg: "#191015",
    low: hexToRgb("#6E2B2A"),
    mid: hexToRgb("#F08A4B"),
    spec: hexToRgb("#FFF3E0"),
    shadow: hexToRgb("#8C3B32"),
    shadowAlpha: 0.78,
  },
  light: {
    bg: "#F3F0EC",
    low: hexToRgb("#B5A19A"),
    mid: hexToRgb("#3A2531"),
    warm: hexToRgb("#7E4943"),
    spec: hexToRgb("#C94F38"),
    shadow: hexToRgb("#A8948A"),
    shadowAlpha: 0.78,
  },
};

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

// Precomputed normalized studio lighting vectors
const KEY_LIGHT = normalize({ x: 0.56, y: 0.72, z: 0.74 });
const KEY_HALF = normalize({ x: KEY_LIGHT.x, y: KEY_LIGHT.y, z: KEY_LIGHT.z + 1 });
const FILL_LIGHT = normalize({ x: -0.78, y: -0.25, z: 0.42 });

interface SamplePoint {
  px: number;
  py: number;
  pz: number;
  nx: number;
  ny: number;
  nz: number;
  tone: number;
}

/**
 * Generates dense point-normal cloud on the selected parametric 3D surface.
 * Sampling analytically once per shape keeps 60fps rendering allocation-free.
 */
function buildShapeSamples(shape: AsciiOrbitShape): SamplePoint[] {
  const points: SamplePoint[] = [];

  if (shape === "torus") {
    const R = 1.05;
    const r = 0.44;
    const uSteps = 168;
    const vSteps = 72;
    for (let iu = 0; iu < uSteps; iu++) {
      const u = (iu / uSteps) * Math.PI * 2;
      const cu = Math.cos(u);
      const su = Math.sin(u);
      for (let iv = 0; iv < vSteps; iv++) {
        const v = (iv / vSteps) * Math.PI * 2;
        const cv = Math.cos(v);
        const sv = Math.sin(v);
        const ring = R + r * cv;
        points.push({
          px: ring * cu,
          py: r * sv,
          pz: ring * su,
          nx: cv * cu,
          ny: sv,
          nz: cv * su,
          tone: 1,
        });
      }
    }
    return points;
  }

  if (shape === "sphere") {
    // Crisp architectural sphere with subtle latitudinal/meridian tonal bands (no jagged silhouette bumps)
    const uSteps = 144;
    const vSteps = 88;
    const rad = 1.18;
    for (let iv = 0; iv <= vSteps; iv++) {
      const phi = (iv / vSteps) * Math.PI;
      const sp = Math.sin(phi);
      const cp = Math.cos(phi);
      const latBand = Math.sin(phi * 10);
      for (let iu = 0; iu < uSteps; iu++) {
        const theta = (iu / uSteps) * Math.PI * 2;
        const st = Math.sin(theta);
        const ct = Math.cos(theta);
        const lonBand = Math.cos(theta * 6);
        const nx = sp * ct;
        const ny = cp;
        const nz = sp * st;
        // Purely tonal surface modulation keeps silhouette perfectly smooth while making rotation unmistakable
        const tone = 1 + 0.075 * latBand + 0.04 * lonBand * sp;
        points.push({
          px: rad * nx,
          py: rad * ny,
          pz: rad * nz,
          nx,
          ny,
          nz,
          tone,
        });
      }
    }
    return points;
  }

  // Default: sculptural (2, 3) trefoil torus knot with exact Frenet frame normals
  const p = 2;
  const q = 3;
  const tubeR = 0.22;
  const uSteps = 280;
  const vSteps = 36;
  const eps = 0.001;

  const knotCenter = (t: number): Vec3 => {
    const r = Math.cos(q * t) + 2.15;
    return {
      x: r * Math.cos(p * t) * 0.48,
      y: r * Math.sin(p * t) * 0.48,
      z: -Math.sin(q * t) * 0.82,
    };
  };

  for (let iu = 0; iu < uSteps; iu++) {
    const u = (iu / uSteps) * Math.PI * 2;
    const c0 = knotCenter(u);
    const c1 = knotCenter(u + eps);
    const c2 = knotCenter(u - eps);
    const T = normalize({ x: c1.x - c2.x, y: c1.y - c2.y, z: c1.z - c2.z });
    // Reference up vector that never aligns with tangent
    const up = Math.abs(T.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 };
    const N = normalize({
      x: T.y * up.z - T.z * up.y,
      y: T.z * up.x - T.x * up.z,
      z: T.x * up.y - T.y * up.x,
    });
    const B = normalize({
      x: T.y * N.z - T.z * N.y,
      y: T.z * N.x - T.x * N.z,
      z: T.x * N.y - T.y * N.x,
    });

    for (let iv = 0; iv < vSteps; iv++) {
      const v = (iv / vSteps) * Math.PI * 2;
      const cv = Math.cos(v);
      const sv = Math.sin(v);
      const nx = N.x * cv + B.x * sv;
      const ny = N.y * cv + B.y * sv;
      const nz = N.z * cv + B.z * sv;
      points.push({
        px: c0.x + nx * tubeR,
        py: c0.y + ny * tubeR,
        pz: c0.z + nz * tubeR,
        nx,
        ny,
        nz,
        tone: 1,
      });
    }
  }

  return points;
}

export function AsciiOrbit3D({
  shape = "knot",
  cellSize = 10,
  charset = DEFAULT_ASCII_RAMP,
  palette = "dark",
  autoRotate = true,
  speed = 1,
  interactive = true,
  showShadow = true,
  ariaLabel = "Interactive 3D ASCII sculpture. Drag to rotate.",
  className = "",
  style,
  onInteract,
}: AsciiOrbit3DProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;
  const reducedMotion = usePrefersReducedMotion();

  // Persist rotation angles across shape/palette swaps for seamless switching
  const rotRef = useRef({
    rx: 0.46,
    ry: -0.32,
    vx: 0,
    vy: 0,
    idleSince: 99,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = ORBIT_PALETTES[palette];
    const ramp = charset.length >= 2 ? charset : DEFAULT_ASCII_RAMP;
    const lastRampIdx = ramp.length - 1;
    const samples = buildShapeSamples(shape);
    const safeCellSize = clamp(cellSize, 7, 18);

    let width = 0;
    let height = 0;
    let dpr = getDpr();
    let cols = 0;
    let rows = 0;
    let cellW = 6;
    let cellH = 10;
    let charAspect = 0.6;

    let zBuf = new Float32Array(0);
    let lumBuf = new Float32Array(0);
    let specBuf = new Float32Array(0);
    let rimBuf = new Float32Array(0);
    let depthBuf = new Float32Array(0);
    let nyBuf = new Float32Array(0);
    let fillZBuf = new Float32Array(0);
    let fillLumBuf = new Float32Array(0);
    let fillSpecBuf = new Float32Array(0);
    let fillRimBuf = new Float32Array(0);
    let fillDepthBuf = new Float32Array(0);
    let fillNyBuf = new Float32Array(0);

    let dragging = false;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let hasInteracted = false;
    let inView = true;
    let rafId: number | null = null;
    let lastTime = 0;
    let elapsed = 0;

    function measure(): void {
      const rect = container!.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = getDpr();

      canvas!.width = Math.max(1, Math.round(width * dpr));
      canvas!.height = Math.max(1, Math.round(height * dpr));
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = getMonoFont(safeCellSize, 600);
      const measuredW = ctx!.measureText("M").width || safeCellSize * 0.6;
      cellW = Math.max(4.6, measuredW * 1.02);
      cellH = Math.max(6.8, safeCellSize * 0.96);
      charAspect = cellW / cellH;

      cols = Math.max(12, Math.floor(width / cellW));
      rows = Math.max(10, Math.floor(height / cellH));

      const count = cols * rows;
      zBuf = new Float32Array(count);
      lumBuf = new Float32Array(count);
      specBuf = new Float32Array(count);
      rimBuf = new Float32Array(count);
      depthBuf = new Float32Array(count);
      nyBuf = new Float32Array(count);
      fillZBuf = new Float32Array(count);
      fillLumBuf = new Float32Array(count);
      fillSpecBuf = new Float32Array(count);
      fillRimBuf = new Float32Array(count);
      fillDepthBuf = new Float32Array(count);
      fillNyBuf = new Float32Array(count);
    }

    function renderFrame(dt: number): void {
      if (cols < 4 || rows < 4) return;
      const rot = rotRef.current;
      if (!reducedMotion) {
        elapsed += dt;
      }

      if (!dragging && !reducedMotion) {
        rot.idleSince += dt;
        // Inertia coasting with smooth exponential damping
        rot.ry += rot.vy * dt;
        rot.rx += rot.vx * dt;
        const damping = Math.pow(0.055, dt);
        rot.vx *= damping;
        rot.vy *= damping;

        // Smoothly resume studio auto-rotation after drag momentum settles
        if (autoRotate) {
          const resumeFactor = clamp01((rot.idleSince - 0.9) / 1.4);
          rot.ry += dt * 0.68 * speed * resumeFactor;
          rot.rx += Math.sin(elapsed * 0.45) * dt * 0.14 * speed * resumeFactor;
        }
      }

      const cosX = Math.cos(rot.rx);
      const sinX = Math.sin(rot.rx);
      const cosY = Math.cos(rot.ry);
      const sinY = Math.sin(rot.ry);

      zBuf.fill(-999);
      lumBuf.fill(0);
      specBuf.fill(0);
      rimBuf.fill(0);
      depthBuf.fill(0);
      nyBuf.fill(0);

      const cameraZ = 4.95;
      const minPx = Math.min(width, height);
      const projScalePx = minPx * 0.98;
      const projX = projScalePx / cellW;
      const projY = projScalePx / cellH;
      const centerCol = cols * 0.5;
      const centerRow = rows * (showShadow ? 0.455 : 0.5);

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];

        // Rotate Y then X
        const x1 = s.px * cosY + s.pz * sinY;
        const z1 = -s.px * sinY + s.pz * cosY;
        const y2 = s.py * cosX - z1 * sinX;
        const z2 = s.py * sinX + z1 * cosX;

        const invZ = 1 / (cameraZ - z2);
        const col = Math.round(centerCol + x1 * invZ * projX);
        const row = Math.round(centerRow - y2 * invZ * projY);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;

        const idx = row * cols + col;
        if (invZ <= zBuf[idx]) continue;

        zBuf[idx] = invZ;

        // Rotate normal with the same matrix
        const nx1 = s.nx * cosY + s.nz * sinY;
        const nz1 = -s.nx * sinY + s.nz * cosY;
        const ny2 = s.ny * cosX - nz1 * sinX;
        const nz2 = s.ny * sinX + nz1 * cosX;

        // True Lambertian + Blinn-Phong + Fresnel rim lighting
        const ndl = Math.max(0, nx1 * KEY_LIGHT.x + ny2 * KEY_LIGHT.y + nz2 * KEY_LIGHT.z);
        const fill = Math.max(0, nx1 * FILL_LIGHT.x + ny2 * FILL_LIGHT.y + nz2 * FILL_LIGHT.z) * 0.34;
        const ndh = Math.max(0, nx1 * KEY_HALF.x + ny2 * KEY_HALF.y + nz2 * KEY_HALF.z);
        // Broader, softer Blinn-Phong lobe prevents tight red/white specular cliffs
        const rawSpec = Math.pow(ndh, 14);
        const depthCue = clamp01((z2 + 2.0) / 3.8);
        // Gate specular smoothly by depth & upward-facing normal so underside shadows never pop stray bright pixels
        const spec = rawSpec * smoothstep(0.28, 0.85, depthCue) * smoothstep(-0.15, 0.45, ny2);
        const fresnel = Math.pow(clamp01(1 - Math.abs(nz2)), 2.2) * 0.38;

        const totalLum = clamp01(
          ((0.12 + ndl * 0.72 + fill + fresnel * 0.5) * s.tone) * (0.58 + depthCue * 0.46) + spec * 0.34,
        );

        lumBuf[idx] = totalLum;
        specBuf[idx] = spec;
        rimBuf[idx] = fresnel;
        depthBuf[idx] = depthCue;
        nyBuf[idx] = ny2;
      }

      // 1-pass 4-neighbor hole fill seals rare point-cloud pinholes cleanly inside continuous surfaces
      fillZBuf.set(zBuf);
      fillLumBuf.set(lumBuf);
      fillSpecBuf.set(specBuf);
      fillRimBuf.set(rimBuf);
      fillDepthBuf.set(depthBuf);
      fillNyBuf.set(nyBuf);

      for (let r = 1; r < rows - 1; r++) {
        const rowOff = r * cols;
        for (let c = 1; c < cols - 1; c++) {
          const idx = rowOff + c;
          if (zBuf[idx] > -900) continue;
          const n0 = idx - 1;
          const n1 = idx + 1;
          const n2 = idx - cols;
          const n3 = idx + cols;
          let count = 0;
          let zSum = 0;
          let zMin = 999;
          let zMax = -999;
          let lSum = 0;
          let sSum = 0;
          let rmSum = 0;
          let dSum = 0;
          let nySum = 0;
          const neighbors = [n0, n1, n2, n3];
          for (let k = 0; k < 4; k++) {
            const ni = neighbors[k];
            const nz = zBuf[ni];
            if (nz <= -900) continue;
            count++;
            zSum += nz;
            if (nz < zMin) zMin = nz;
            if (nz > zMax) zMax = nz;
            lSum += lumBuf[ni];
            sSum += specBuf[ni];
            rmSum += rimBuf[ni];
            dSum += depthBuf[ni];
            nySum += nyBuf[ni];
          }
          // Fill only when >= 3 neighbors agree closely in depth (preserves open knot windows!)
          if (count >= 3 && zMax - zMin < 0.09) {
            const inv = 1 / count;
            fillZBuf[idx] = zSum * inv;
            fillLumBuf[idx] = lSum * inv;
            fillSpecBuf[idx] = sSum * inv;
            fillRimBuf[idx] = rmSum * inv;
            fillDepthBuf[idx] = dSum * inv;
            fillNyBuf[idx] = nySum * inv;
          }
        }
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.fillStyle = pal.bg;
      ctx!.fillRect(0, 0, width, height);

      ctx!.font = getMonoFont(safeCellSize, 600);
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";

      const gridOffsetX = (width - cols * cellW) * 0.5;
      const gridOffsetY = (height - rows * cellH) * 0.5;

      // Grounded broad elliptical ASCII studio shadow underneath the floating sculpture
      if (showShadow) {
        const shadowRow = Math.min(rows - 2, Math.round(rows * 0.84));
        const shadowRadCol = Math.max(7, Math.round((minPx * 0.29) / cellW));
        const shadowRadRow = Math.max(1.5, 2.05 / Math.max(0.5, charAspect));
        for (let r = Math.max(0, shadowRow - 3); r <= Math.min(rows - 1, shadowRow + 3); r++) {
          const dr = (r - shadowRow) / shadowRadRow;
          for (
            let c = Math.max(0, Math.floor(centerCol - shadowRadCol));
            c <= Math.min(cols - 1, Math.ceil(centerCol + shadowRadCol));
            c++
          ) {
            const idx = r * cols + c;
            if (fillZBuf[idx] > -900) continue;
            const dc = (c - centerCol) / shadowRadCol;
            const dist = Math.hypot(dc, dr);
            if (dist > 1) continue;
            const fade = Math.pow(1 - dist, 1.4);
            const ch = fade > 0.62 ? ":" : fade > 0.3 ? "·" : ".";
            const x = gridOffsetX + (c + 0.5) * cellW;
            const y = gridOffsetY + (r + 0.5) * cellH;
            ctx!.fillStyle = mixRgb(pal.shadow, pal.mid, 0.08, fade * pal.shadowAlpha);
            ctx!.fillText(ch, x, y);
          }
        }
      }

      // Draw z-buffered ASCII glyphs with smooth specular & depth blending
      for (let r = 0; r < rows; r++) {
        const y = gridOffsetY + (r + 0.5) * cellH;
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (fillZBuf[idx] <= -900) continue;

          const l = fillLumBuf[idx];
          const sp = fillSpecBuf[idx];
          const rm = fillRimBuf[idx];
          const rampIdx = clamp(Math.round(l * lastRampIdx), 1, lastRampIdx);
          const ch = ramp[rampIdx];
          if (ch === " ") continue;

          const x = gridOffsetX + (c + 0.5) * cellW;
          const specMix = smoothstep(0.02, 0.85, sp) * 0.68;
          let color: string;
          if (palette === "light") {
            const t = clamp01(l * 1.05);
            const body = mixRgb(pal.low, pal.mid, t, clamp01(0.45 + t * 0.55));
            if (specMix > 0.01 && pal.warm) {
              // Two-stop transition (#3A2531 -> #7E4943 -> #C94F38) eliminates hard red-patch cliffs
              const warmStep = clamp01(specMix / 0.34);
              const coralStep = clamp01((specMix - 0.24) / 0.44);
              const warmMix: [number, number, number] = [
                Math.round(lerp(pal.mid[0], pal.warm[0], warmStep)),
                Math.round(lerp(pal.mid[1], pal.warm[1], warmStep)),
                Math.round(lerp(pal.mid[2], pal.warm[2], warmStep)),
              ];
              color = mixRgb(warmMix, pal.spec, coralStep, clamp01(0.76 + specMix * 0.3));
            } else {
              color = body;
            }
          } else {
            const baseMix = clamp01(l * 1.08 + rm * 0.26);
            const body = mixRgb(pal.low, pal.mid, baseMix, clamp01(0.46 + l * 0.54));
            color = specMix > 0.02
              ? mixRgb(pal.mid, pal.spec, specMix, clamp01(0.72 + specMix * 0.28))
              : body;
          }
          ctx!.fillStyle = color;
          ctx!.fillText(ch, x, y);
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
      if (rafId !== null || !inView) return;
      lastTime = performance.now();
      const tick = (now: number) => {
        const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
        lastTime = now;
        renderFrame(dt);
        const moving =
          dragging ||
          Math.abs(rotRef.current.vx) > 0.015 ||
          Math.abs(rotRef.current.vy) > 0.015 ||
          (autoRotate && !reducedMotion);
        if (moving && inView) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(tick);
    }

    function handlePointerDown(event: PointerEvent): void {
      if (!interactive) return;
      dragging = true;
      lastPtrX = event.clientX;
      lastPtrY = event.clientY;
      rotRef.current.vx = 0;
      rotRef.current.vy = 0;
      rotRef.current.idleSince = 0;
      container!.style.cursor = "grabbing";
      try {
        container!.setPointerCapture(event.pointerId);
      } catch {
        /* ignore synthetic events */
      }
      if (!hasInteracted) {
        hasInteracted = true;
        onInteractRef.current?.();
      }
      if (!reducedMotion) {
        startLoop();
      }
    }

    function handlePointerMove(event: PointerEvent): void {
      if (!dragging) return;
      const dx = event.clientX - lastPtrX;
      const dy = event.clientY - lastPtrY;
      lastPtrX = event.clientX;
      lastPtrY = event.clientY;

      const sensitivity = 0.0095;
      rotRef.current.ry += dx * sensitivity;
      rotRef.current.rx = clamp(rotRef.current.rx + dy * sensitivity, -1.42, 1.42);
      rotRef.current.idleSince = 0;
      if (reducedMotion) {
        rotRef.current.vx = 0;
        rotRef.current.vy = 0;
        renderFrame(0.016);
      } else {
        rotRef.current.vy = lerp(rotRef.current.vy, dx * sensitivity * 42, 0.45);
        rotRef.current.vx = lerp(rotRef.current.vx, dy * sensitivity * 42, 0.45);
      }
    }

    function handlePointerEnd(): void {
      if (!dragging) return;
      dragging = false;
      rotRef.current.idleSince = 0;
      container!.style.cursor = interactive ? "grab" : "default";
      if (reducedMotion) {
        rotRef.current.vx = 0;
        rotRef.current.vy = 0;
      } else {
        startLoop();
      }
    }

    measure();
    renderFrame(0.016);
    if (autoRotate && !reducedMotion) {
      startLoop();
    }

    const ro = new ResizeObserver(() => {
      measure();
      renderFrame(0.016);
    });
    ro.observe(container);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            if (inView && (autoRotate && !reducedMotion)) {
              startLoop();
            } else if (!inView) {
              stopLoop();
            }
          })
        : null;
    io?.observe(container);

    if (interactive) {
      container.addEventListener("pointerdown", handlePointerDown);
      container.addEventListener("pointermove", handlePointerMove);
      container.addEventListener("pointerup", handlePointerEnd);
      container.addEventListener("pointercancel", handlePointerEnd);
      container.addEventListener("pointerleave", handlePointerEnd);
    }

    return () => {
      stopLoop();
      ro.disconnect();
      io?.disconnect();
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerup", handlePointerEnd);
      container.removeEventListener("pointercancel", handlePointerEnd);
      container.removeEventListener("pointerleave", handlePointerEnd);
    };
  }, [shape, cellSize, charset, palette, autoRotate, speed, interactive, showShadow, reducedMotion]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      style={{ backgroundColor: ORBIT_PALETTES[palette].bg, ...style }}
      className={`relative select-none overflow-hidden touch-none ${interactive ? "cursor-grab" : ""} ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
