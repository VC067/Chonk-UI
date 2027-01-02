import React, { useEffect, useRef } from "react";
import {
  DEFAULT_ASCII_RAMP,
  clamp,
  clamp01,
  fbm2D,
  getDpr,
  getMonoFont,
  hash2D,
  hexToRgb,
  lerp,
  mixRgb,
  smoothstep,
  usePrefersReducedMotion,
} from "./utils";

export type AsciiDissolveArtwork = "orb" | "arch" | "cat";
export type AsciiDissolvePalette = "dark" | "light" | "ember";

export interface AsciiDissolveProps {
  /** Optional image URL. Falls back seamlessly to the procedural built-in artwork. */
  src?: string;
  /** Accessible description of the image or artwork. */
  alt?: string;
  /** Built-in procedural studio artwork used when `src` is omitted or fails to load. */
  artwork?: AsciiDissolveArtwork;
  /** Optical density character ramp from sparse to dense. */
  charset?: string;
  /** Character cell height in CSS pixels. */
  cellSize?: number;
  /** Cursor/touch dissolve radius in CSS pixels. */
  radius?: number;
  /** Color theme for the dissolved character field and background. */
  palette?: AsciiDissolvePalette;
  /** How strongly characters repel away from the pointer inside the wake. */
  strength?: number;
  /** Additional CSS classes for the outer container. */
  className?: string;
  /** Optional inline styles for the outer container. */
  style?: React.CSSProperties;
  /** Called once the first time the user interacts with the canvas. */
  onInteract?: () => void;
}

interface PaletteSpec {
  bg: string;
  bgRgb: [number, number, number];
  glyphLow: [number, number, number];
  glyphHigh: [number, number, number];
  accent: [number, number, number];
  dot: string;
}

const PALETTES: Record<AsciiDissolvePalette, PaletteSpec> = {
  dark: {
    bg: "#1B1318",
    bgRgb: hexToRgb("#1B1318"),
    glyphLow: hexToRgb("#6B5560"),
    glyphHigh: hexToRgb("#FAF2E6"),
    accent: hexToRgb("#F08A4B"),
    dot: "rgba(250, 242, 230, 0.08)",
  },
  ember: {
    bg: "#1A1115",
    bgRgb: hexToRgb("#1A1115"),
    glyphLow: hexToRgb("#8F3B2E"),
    glyphHigh: hexToRgb("#FFE8CC"),
    accent: hexToRgb("#F59E56"),
    dot: "rgba(255, 194, 145, 0.09)",
  },
  light: {
    bg: "#F6F1EA",
    bgRgb: hexToRgb("#F6F1EA"),
    glyphLow: hexToRgb("#B3A198"),
    glyphHigh: hexToRgb("#2A1B24"),
    accent: hexToRgb("#C94F38"),
    dot: "rgba(42, 27, 36, 0.08)",
  },
};

let cachedGrainCanvas: HTMLCanvasElement | null = null;

/** Generates a single reusable 128×128 studio film-grain tile (zero per-resize hash loops). */
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const size = 128;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const tCtx = tile.getContext("2d");
  if (!tCtx) return null;
  const img = tCtx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const g = hash2D(x * 0.73 + 1.9, y * 0.79 + 4.3);
      const bright = g >= 0.5 ? 255 : 18;
      d[i] = bright;
      d[i + 1] = bright;
      d[i + 2] = bright;
      d[i + 3] = Math.round(Math.abs(g - 0.5) * 28);
    }
  }
  tCtx.putImageData(img, 0, 0);
  cachedGrainCanvas = tile;
  return tile;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): void {
  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;
  let drawW = dstW;
  let drawH = dstH;
  let offsetX = 0;
  let offsetY = 0;

  if (srcRatio > dstRatio) {
    drawW = dstH * srcRatio;
    offsetX = (dstW - drawW) * 0.5;
  } else {
    drawH = dstW / srcRatio;
    offsetY = (dstH - drawH) * 0.5;
  }

  ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
}

/**
 * Generates high-contrast editorial procedural artwork directly onto an
 * offscreen canvas so the component works offline with zero CORS issues.
 */
function renderProceduralArtwork(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  artwork: AsciiDissolveArtwork,
  palette: AsciiDissolvePalette,
): void {
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isLight = palette === "light";
  const cx = width * 0.5;
  const cy = height * 0.5;
  const minDim = Math.min(width, height);

  // Subtle backdrop studio gradient
  const bgGrad = ctx.createRadialGradient(
    cx - minDim * 0.14,
    cy - minDim * 0.18,
    minDim * 0.05,
    cx,
    cy,
    Math.max(width, height) * 0.78,
  );
  if (isLight) {
    bgGrad.addColorStop(0, "#FFFDF9");
    bgGrad.addColorStop(0.58, "#EFE8DF");
    bgGrad.addColorStop(1, "#DED3C6");
  } else {
    bgGrad.addColorStop(0, "#33222A");
    bgGrad.addColorStop(0.52, "#1E1419");
    bgGrad.addColorStop(1, "#120C10");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  if (artwork === "orb") {
    // Architectural concentric glass rings behind the sculptural sphere
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 3; i >= 1; i--) {
      const r = minDim * (0.28 + i * 0.095);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.18, r * 0.42, -0.34, 0, Math.PI * 2);
      ctx.strokeStyle = isLight
        ? `rgba(42, 27, 36, ${0.12 + (4 - i) * 0.05})`
        : `rgba(255, 226, 196, ${0.09 + (4 - i) * 0.055})`;
      ctx.lineWidth = i === 1 ? 1.8 : 1.1;
      ctx.stroke();
    }

    // Diagonal sun halo glow
    const halo = ctx.createRadialGradient(-minDim * 0.08, -minDim * 0.1, minDim * 0.04, 0, 0, minDim * 0.46);
    if (palette === "ember") {
      halo.addColorStop(0, "rgba(255, 194, 145, 0.42)");
      halo.addColorStop(0.5, "rgba(201, 79, 56, 0.22)");
      halo.addColorStop(1, "rgba(201, 79, 56, 0)");
    } else if (isLight) {
      halo.addColorStop(0, "rgba(201, 79, 56, 0.22)");
      halo.addColorStop(0.6, "rgba(255, 194, 145, 0.1)");
      halo.addColorStop(1, "rgba(255, 194, 145, 0)");
    } else {
      halo.addColorStop(0, "rgba(255, 232, 206, 0.25)");
      halo.addColorStop(0.55, "rgba(201, 79, 56, 0.16)");
      halo.addColorStop(1, "rgba(201, 79, 56, 0)");
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, minDim * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted ceramic eclipse sphere
    const orbR = minDim * 0.285;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, orbR, 0, Math.PI * 2);
    ctx.clip();

    const sphereGrad = ctx.createRadialGradient(
      -orbR * 0.36,
      -orbR * 0.38,
      orbR * 0.08,
      orbR * 0.1,
      orbR * 0.12,
      orbR * 1.15,
    );
    if (palette === "ember") {
      sphereGrad.addColorStop(0, "#FFF4E0");
      sphereGrad.addColorStop(0.28, "#F4A460");
      sphereGrad.addColorStop(0.62, "#C94F38");
      sphereGrad.addColorStop(0.88, "#4A1C23");
      sphereGrad.addColorStop(1, "#200E14");
    } else if (isLight) {
      sphereGrad.addColorStop(0, "#FFFFFF");
      sphereGrad.addColorStop(0.32, "#E8D5C4");
      sphereGrad.addColorStop(0.64, "#B5513C");
      sphereGrad.addColorStop(0.9, "#3B242F");
      sphereGrad.addColorStop(1, "#23151D");
    } else {
      sphereGrad.addColorStop(0, "#FFFBF4");
      sphereGrad.addColorStop(0.3, "#F2D2B4");
      sphereGrad.addColorStop(0.62, "#C46246");
      sphereGrad.addColorStop(0.86, "#492832");
      sphereGrad.addColorStop(1, "#1D1218");
    }
    ctx.fillStyle = sphereGrad;
    ctx.fillRect(-orbR, -orbR, orbR * 2, orbR * 2);

    // Sculpted latitudinal relief grooves inside sphere
    ctx.strokeStyle = isLight ? "rgba(255, 252, 247, 0.34)" : "rgba(255, 248, 236, 0.24)";
    ctx.lineWidth = Math.max(1, minDim * 0.0045);
    for (let k = -4; k <= 4; k++) {
      const yOff = k * orbR * 0.19;
      ctx.beginPath();
      ctx.ellipse(0, yOff, orbR * 1.12, orbR * 0.12, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp dark eclipse band crossing the sphere
    ctx.rotate(-0.34);
    const bandGrad = ctx.createLinearGradient(0, -orbR * 0.18, 0, orbR * 0.24);
    bandGrad.addColorStop(0, "rgba(26, 17, 22, 0)");
    bandGrad.addColorStop(0.45, "rgba(26, 17, 22, 0.38)");
    bandGrad.addColorStop(0.7, "rgba(26, 17, 22, 0.08)");
    bandGrad.addColorStop(1, "rgba(26, 17, 22, 0)");
    ctx.fillStyle = bandGrad;
    ctx.fillRect(-orbR * 1.4, -orbR * 0.18, orbR * 2.8, orbR * 0.42);
    ctx.restore();

    // Front half of the hero orbital ring so it wraps cleanly in front of the sphere
    ctx.beginPath();
    ctx.ellipse(0, 0, minDim * 0.375, minDim * 0.132, -0.34, 0.08, Math.PI - 0.08);
    ctx.strokeStyle = isLight ? "#2A1B24" : "#FFF3E2";
    ctx.lineWidth = Math.max(2, minDim * 0.011);
    ctx.lineCap = "round";
    ctx.stroke();

    // Tiny orbital satellite dot
    const satX = Math.cos(-0.34) * minDim * 0.375 * 0.78 - Math.sin(-0.34) * minDim * 0.132 * 0.62;
    const satY = Math.sin(-0.34) * minDim * 0.375 * 0.78 + Math.cos(-0.34) * minDim * 0.132 * 0.62;
    ctx.fillStyle = palette === "light" ? "#C94F38" : "#FFE0BA";
    ctx.beginPath();
    ctx.arc(satX, satY, Math.max(3.5, minDim * 0.018), 0, Math.PI * 2);
    ctx.fill();

    // Crisp rim highlight
    ctx.beginPath();
    ctx.arc(0, 0, orbR, -Math.PI * 0.92, -Math.PI * 0.25);
    ctx.strokeStyle = isLight ? "rgba(255,255,255,0.65)" : "rgba(255, 248, 236, 0.45)";
    ctx.lineWidth = Math.max(1.2, minDim * 0.005);
    ctx.stroke();

    ctx.restore();
  } else if (artwork === "arch") {
    // Editorial sunlit architectural arch with stepped shadows
    const archW = minDim * 0.56;
    const archH = minDim * 0.72;
    const ax = cx - archW * 0.5;
    const ay = cy - archH * 0.46;
    const r = archW * 0.5;

    // Warm sun circle rising behind arch opening
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax, ay + archH);
    ctx.lineTo(ax, ay + r);
    ctx.arc(cx, ay + r, r, Math.PI, 0, false);
    ctx.lineTo(ax + archW, ay + archH);
    ctx.closePath();
    ctx.clip();

    const skyGrad = ctx.createLinearGradient(0, ay, 0, ay + archH);
    if (isLight) {
      skyGrad.addColorStop(0, "#F8C393");
      skyGrad.addColorStop(0.55, "#C94F38");
      skyGrad.addColorStop(1, "#2A1B24");
    } else {
      skyGrad.addColorStop(0, "#FFF1DC");
      skyGrad.addColorStop(0.36, "#F09B59");
      skyGrad.addColorStop(0.7, "#B84434");
      skyGrad.addColorStop(1, "#28151D");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(ax, ay, archW, archH);

    // Rising sun disc
    ctx.fillStyle = isLight ? "#FFFCF7" : "#FFF8EC";
    ctx.beginPath();
    ctx.arc(cx, ay + archH * 0.58, minDim * 0.145, 0, Math.PI * 2);
    ctx.fill();

    // Horizon bands / stepped terraces
    for (let i = 0; i < 6; i++) {
      const y = ay + archH * (0.64 + i * 0.062);
      ctx.fillStyle = isLight
        ? `rgba(42, 27, 36, ${0.14 + i * 0.14})`
        : `rgba(27, 19, 24, ${0.16 + i * 0.14})`;
      ctx.fillRect(ax, y, archW, archH * 0.065);
    }
    ctx.restore();

    // Subtle crisp frame outline around arch
    ctx.beginPath();
    ctx.moveTo(ax, ay + archH);
    ctx.lineTo(ax, ay + r);
    ctx.arc(cx, ay + r, r, Math.PI, 0, false);
    ctx.lineTo(ax + archW, ay + archH);
    ctx.strokeStyle = isLight ? "rgba(42, 27, 36, 0.35)" : "rgba(255, 232, 206, 0.38)";
    ctx.lineWidth = Math.max(1.5, minDim * 0.008);
    ctx.stroke();

    // Horizontal ground rule
    ctx.beginPath();
    ctx.moveTo(width * 0.14, ay + archH);
    ctx.lineTo(width * 0.86, ay + archH);
    ctx.strokeStyle = isLight ? "rgba(42, 27, 36, 0.25)" : "rgba(255, 232, 206, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    // Stylized Chonk mascot silhouette emblem (minimalist geometric cat bust)
    ctx.save();
    ctx.translate(cx, cy + minDim * 0.05);

    // Warm halo disk
    const halo = ctx.createRadialGradient(0, -minDim * 0.05, minDim * 0.06, 0, -minDim * 0.05, minDim * 0.38);
    halo.addColorStop(0, isLight ? "rgba(201, 79, 56, 0.28)" : "rgba(255, 204, 158, 0.34)");
    halo.addColorStop(0.65, isLight ? "rgba(255, 194, 145, 0.12)" : "rgba(201, 79, 56, 0.16)");
    halo.addColorStop(1, "rgba(201, 79, 56, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -minDim * 0.05, minDim * 0.38, 0, Math.PI * 2);
    ctx.fill();

    // Round body & head
    const headR = minDim * 0.23;
    const catGrad = ctx.createRadialGradient(-headR * 0.35, -headR * 0.55, headR * 0.1, 0, 0, headR * 1.4);
    if (isLight) {
      catGrad.addColorStop(0, "#4B3340");
      catGrad.addColorStop(0.6, "#2A1B24");
      catGrad.addColorStop(1, "#180E14");
    } else {
      catGrad.addColorStop(0, "#FFF6E8");
      catGrad.addColorStop(0.45, "#F2C6A0");
      catGrad.addColorStop(1, "#C94F38");
    }
    ctx.fillStyle = catGrad;

    // Ears
    const earOffsetX = headR * 0.62;
    ctx.beginPath();
    ctx.moveTo(-headR * 0.92, -headR * 0.18);
    ctx.lineTo(-earOffsetX - headR * 0.28, -headR * 1.18);
    ctx.lineTo(-headR * 0.12, -headR * 0.85);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(headR * 0.92, -headR * 0.18);
    ctx.lineTo(earOffsetX + headR * 0.28, -headR * 1.18);
    ctx.lineTo(headR * 0.12, -headR * 0.85);
    ctx.closePath();
    ctx.fill();

    // Rounded head
    ctx.beginPath();
    ctx.ellipse(0, 0, headR * 1.06, headR * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp expressive eyes
    const eyeFill = isLight ? "#FFFCF7" : "#1B1318";
    ctx.fillStyle = eyeFill;
    ctx.beginPath();
    ctx.ellipse(-headR * 0.36, -headR * 0.06, headR * 0.11, headR * 0.16, 0, 0, Math.PI * 2);
    ctx.ellipse(headR * 0.36, -headR * 0.06, headR * 0.11, headR * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny eye speculars
    ctx.fillStyle = isLight ? "#C94F38" : "#FFF6E8";
    ctx.beginPath();
    ctx.arc(-headR * 0.39, -headR * 0.12, headR * 0.04, 0, Math.PI * 2);
    ctx.arc(headR * 0.33, -headR * 0.12, headR * 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Subtle coral nose & whiskers
    ctx.fillStyle = isLight ? "#C94F38" : "#1B1318";
    ctx.beginPath();
    ctx.ellipse(0, headR * 0.16, headR * 0.085, headR * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isLight ? "rgba(255, 252, 247, 0.55)" : "rgba(27, 19, 24, 0.55)";
    ctx.lineWidth = Math.max(1.5, minDim * 0.008);
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * headR * 0.52, headR * 0.14);
      ctx.lineTo(side * headR * 1.18, headR * 0.06);
      ctx.moveTo(side * headR * 0.52, headR * 0.28);
      ctx.lineTo(side * headR * 1.15, headR * 0.32);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Fine editorial corner ticks for optical framing
  const tickPad = Math.max(14, minDim * 0.055);
  const tickLen = 9;
  ctx.strokeStyle = isLight ? "rgba(42, 27, 36, 0.22)" : "rgba(255, 238, 218, 0.22)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(tickPad, tickPad + tickLen);
  ctx.lineTo(tickPad, tickPad);
  ctx.lineTo(tickPad + tickLen, tickPad);
  // Top-right
  ctx.moveTo(width - tickPad - tickLen, tickPad);
  ctx.lineTo(width - tickPad, tickPad);
  ctx.lineTo(width - tickPad, tickPad + tickLen);
  // Bottom-left
  ctx.moveTo(tickPad, height - tickPad - tickLen);
  ctx.lineTo(tickPad, height - tickPad);
  ctx.lineTo(tickPad + tickLen, height - tickPad);
  // Bottom-right
  ctx.moveTo(width - tickPad - tickLen, height - tickPad);
  ctx.lineTo(width - tickPad, height - tickPad);
  ctx.lineTo(width - tickPad, height - tickPad - tickLen);
  ctx.stroke();

  // Tiled subtle studio film grain using a pre-generated 128×128 pattern (fast on resize)
  const grainTile = getGrainCanvas();
  if (grainTile) {
    const pattern = ctx.createPattern(grainTile, "repeat");
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }
}

export function AsciiDissolve({
  src,
  alt = "Interactive artwork that dissolves into ASCII characters",
  artwork = "orb",
  charset = DEFAULT_ASCII_RAMP,
  cellSize = 11,
  radius = 96,
  palette = "dark",
  strength = 1,
  className = "",
  style,
  onInteract,
}: AsciiDissolveProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ramp = charset.length >= 2 ? charset : DEFAULT_ASCII_RAMP;
    const pal = PALETTES[palette];
    const safeCellSize = clamp(cellSize, 7, 22);
    const safeRadius = Math.max(28, radius);

    // Offscreen crisp artwork canvas, grid sample canvas, and continuous feathered mask canvases
    const artCanvas = document.createElement("canvas");
    const sampleCanvas = document.createElement("canvas");
    const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    const veilCanvas = document.createElement("canvas");
    const veilCtx = veilCanvas.getContext("2d");
    let maskImageData: ImageData | null = null;
    let maskAlphaBuf = new Float32Array(0);
    let maskBlurBuf = new Float32Array(0);

    let width = 0;
    let height = 0;
    let dpr = getDpr();
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let fontSize = safeCellSize;

    let energy = new Float32Array(0);
    let offsetX = new Float32Array(0);
    let offsetY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let lum = new Float32Array(0);
    let cellR = new Uint8Array(0);
    let cellG = new Uint8Array(0);
    let cellB = new Uint8Array(0);
    let cellSeed = new Float32Array(0);

    let loadedImage: HTMLImageElement | null = null;
    let imageDisposed = false;

    const pointer = {
      x: 0,
      y: 0,
      prevX: 0,
      prevY: 0,
      vx: 0,
      vy: 0,
      active: false,
      down: false,
    };
    let hasInteracted = false;
    let inView = true;
    let rafId: number | null = null;
    let lastTime = 0;
    let elapsed = 0;

    function buildSourceAndSamples(): void {
      if (width < 4 || height < 4) return;
      artCanvas.width = Math.max(1, Math.round(width * dpr));
      artCanvas.height = Math.max(1, Math.round(height * dpr));
      const artCtx = artCanvas.getContext("2d");
      if (!artCtx) return;

      if (loadedImage && loadedImage.naturalWidth > 0 && loadedImage.naturalHeight > 0) {
        artCtx.fillStyle = pal.bg;
        artCtx.fillRect(0, 0, artCanvas.width, artCanvas.height);
        drawCoverImage(
          artCtx,
          loadedImage,
          loadedImage.naturalWidth,
          loadedImage.naturalHeight,
          artCanvas.width,
          artCanvas.height,
        );
      } else {
        renderProceduralArtwork(
          artCanvas,
          Math.max(1, Math.round(width * dpr)),
          Math.max(1, Math.round(height * dpr)),
          artwork,
          palette,
        );
      }

      if (!sampleCtx || cols <= 0 || rows <= 0) return;
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
      sampleCtx.clearRect(0, 0, cols, rows);
      sampleCtx.drawImage(artCanvas, 0, 0, cols, rows);

      let data: Uint8ClampedArray;
      try {
        data = sampleCtx.getImageData(0, 0, cols, rows).data;
      } catch {
        // Cross-origin tainted canvas: gracefully fall back to the built-in procedural artwork
        loadedImage = null;
        renderProceduralArtwork(
          artCanvas,
          Math.max(1, Math.round(width * dpr)),
          Math.max(1, Math.round(height * dpr)),
          artwork,
          palette,
        );
        sampleCtx.clearRect(0, 0, cols, rows);
        sampleCtx.drawImage(artCanvas, 0, 0, cols, rows);
        data = sampleCtx.getImageData(0, 0, cols, rows).data;
      }

      const count = cols * rows;
      if (lum.length !== count) {
        lum = new Float32Array(count);
        cellR = new Uint8Array(count);
        cellG = new Uint8Array(count);
        cellB = new Uint8Array(count);
        cellSeed = new Float32Array(count);
        energy = new Float32Array(count);
        offsetX = new Float32Array(count);
        offsetY = new Float32Array(count);
        velX = new Float32Array(count);
        velY = new Float32Array(count);
        maskAlphaBuf = new Float32Array(count);
        maskBlurBuf = new Float32Array(count);
        maskCanvas.width = cols;
        maskCanvas.height = rows;
        maskImageData = maskCtx ? maskCtx.createImageData(cols, rows) : null;
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const p = i * 4;
          const red = data[p];
          const green = data[p + 1];
          const blue = data[p + 2];
          cellR[i] = red;
          cellG[i] = green;
          cellB[i] = blue;
          const l = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
          lum[i] = palette === "light" ? 1 - l : l;
          cellSeed[i] = hash2D(c * 1.13 + 3.7, r * 1.71 + 9.1);
        }
      }
    }

    function measure(): void {
      const rect = container!.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = getDpr();

      canvas!.width = Math.max(1, Math.round(width * dpr));
      canvas!.height = Math.max(1, Math.round(height * dpr));
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;

      // Half-resolution veil buffer keeps feathered mask compositing silky and fast
      veilCanvas.width = Math.max(1, Math.round(width * 0.5));
      veilCanvas.height = Math.max(1, Math.round(height * 0.5));

      fontSize = safeCellSize;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = getMonoFont(fontSize, 600);
      const measuredW = ctx!.measureText("M").width || fontSize * 0.6;
      const targetCellW = Math.max(6, measuredW * 1.06);
      const targetCellH = Math.max(8, fontSize * 1.12);

      cols = Math.max(1, Math.ceil(width / targetCellW));
      rows = Math.max(1, Math.ceil(height / targetCellH));
      cellW = width / cols;
      cellH = height / rows;

      buildSourceAndSamples();
    }

    function renderFrame(dt: number): boolean {
      if (width < 4 || height < 4) return false;
      elapsed += dt;

      // Smooth pointer velocity
      pointer.vx = lerp(pointer.vx, (pointer.x - pointer.prevX) / Math.max(dt, 0.008), 0.35);
      pointer.vy = lerp(pointer.vy, (pointer.y - pointer.prevY) / Math.max(dt, 0.008), 0.35);
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;

      const effectiveRadius = pointer.down ? safeRadius * 1.28 : safeRadius;
      const radiusSq = effectiveRadius * effectiveRadius;
      const invDecay = Math.exp(-dt * 2.15);
      const springK = 140;
      const damping = 16;

      let activeCells = 0;

      // 1. Update dissolve energy field and damped micro-spring displacements
      if (!reducedMotion) {
        for (let r = 0; r < rows; r++) {
          const cy = (r + 0.5) * cellH;
          const dy = cy - pointer.y;
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const cx = (c + 0.5) * cellW;
            const dx = cx - pointer.x;

            let e = energy[i] * invDecay;

            if (pointer.active) {
              const distSq = dx * dx + dy * dy;
              if (distSq < radiusSq * 1.7) {
                const dist = Math.sqrt(distSq);
                const noise = (fbm2D(cx * 0.022 + elapsed * 0.45, cy * 0.022 - elapsed * 0.3) - 0.5) * 0.42;
                const falloff = smoothstep(effectiveRadius * (1.02 + noise), effectiveRadius * 0.14, dist);
                const targetE = clamp01(falloff * (pointer.down ? 1.15 : 1.0));
                if (targetE > e) {
                  e = lerp(e, targetE, 1 - Math.exp(-dt * 22));
                }

                if (dist > 1 && falloff > 0.04) {
                  const push = falloff * (pointer.down ? 5.6 : 3.2) * strength;
                  const nx = dx / dist;
                  const ny = dy / dist;
                  const wakeBoost = clamp(Math.hypot(pointer.vx, pointer.vy) * 0.0022, 0, 2.2);
                  velX[i] += (nx * push * 18 + pointer.vx * falloff * 0.045 * wakeBoost) * dt;
                  velY[i] += (ny * push * 18 + pointer.vy * falloff * 0.045 * wakeBoost) * dt;
                }
              }
            }

            // Spring back to cell home
            velX[i] += (-springK * offsetX[i] - damping * velX[i]) * dt;
            velY[i] += (-springK * offsetY[i] - damping * velY[i]) * dt;
            offsetX[i] += velX[i] * dt;
            offsetY[i] += velY[i] * dt;

            if (e < 0.006 && Math.abs(offsetX[i]) < 0.05 && Math.abs(offsetY[i]) < 0.05) {
              e = 0;
              offsetX[i] = 0;
              offsetY[i] = 0;
              velX[i] = 0;
              velY[i] = 0;
            } else {
              activeCells++;
            }
            energy[i] = e;
          }
        }
      }

      // 2. Draw crisp base artwork
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.fillStyle = pal.bg;
      ctx!.fillRect(0, 0, width, height);
      ctx!.drawImage(artCanvas, 0, 0, width, height);

      // 3. Draw continuous feathered knock-out veil (ZERO per-cell rects, ZERO 1px grid seams)
      if (reducedMotion && !pointer.active) {
        return false;
      }

      const drawContinuousVeil = () => {
        if (!maskCtx || !veilCtx || !maskImageData) return false;
        let maxMask = 0;

        for (let r = 0; r < rows; r++) {
          const baseY = (r + 0.5) * cellH;
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            let e = energy[i];
            if (reducedMotion && pointer.active) {
              const dx = (c + 0.5) * cellW - pointer.x;
              const dy = baseY - pointer.y;
              const dist = Math.hypot(dx, dy);
              e = smoothstep(effectiveRadius, effectiveRadius * 0.25, dist);
              if (e > 0.02) activeCells++;
            }
            const a = smoothstep(0.06, 0.72, e);
            maskAlphaBuf[i] = a;
            if (a > maxMask) maxMask = a;
          }
        }

        if (maxMask <= 0.01) return false;

        // Separable soft neighborhood blur eliminates cell stepping so the dissolve melts smoothly
        const md = maskImageData.data;
        for (let r = 0; r < rows; r++) {
          const rPrev = Math.max(0, r - 1) * cols;
          const rCurr = r * cols;
          const rNext = Math.min(rows - 1, r + 1) * cols;
          for (let c = 0; c < cols; c++) {
            const cPrev = Math.max(0, c - 1);
            const cNext = Math.min(cols - 1, c + 1);
            const val =
              (maskAlphaBuf[rCurr + c] * 4 +
                (maskAlphaBuf[rCurr + cPrev] + maskAlphaBuf[rCurr + cNext] + maskAlphaBuf[rPrev + c] + maskAlphaBuf[rNext + c]) * 2 +
                (maskAlphaBuf[rPrev + cPrev] + maskAlphaBuf[rPrev + cNext] + maskAlphaBuf[rNext + cPrev] + maskAlphaBuf[rNext + cNext])) /
              16;
            maskBlurBuf[rCurr + c] = val;
            const p = (rCurr + c) * 4;
            md[p] = 255;
            md[p + 1] = 255;
            md[p + 2] = 255;
            md[p + 3] = Math.round(clamp01(val * 1.12) * 255);
          }
        }

        maskCtx.putImageData(maskImageData, 0, 0);

        veilCtx.globalCompositeOperation = "source-over";
        veilCtx.clearRect(0, 0, veilCanvas.width, veilCanvas.height);
        veilCtx.imageSmoothingEnabled = true;
        veilCtx.imageSmoothingQuality = "high";
        veilCtx.drawImage(maskCanvas, 0, 0, veilCanvas.width, veilCanvas.height);
        veilCtx.globalCompositeOperation = "source-in";
        veilCtx.fillStyle = pal.bg;
        veilCtx.fillRect(0, 0, veilCanvas.width, veilCanvas.height);
        veilCtx.globalCompositeOperation = "source-over";

        ctx!.imageSmoothingEnabled = true;
        ctx!.imageSmoothingQuality = "high";
        ctx!.drawImage(veilCanvas, 0, 0, width, height);
        return true;
      };

      const hasMask = drawContinuousVeil();
      if (!hasMask) {
        return pointer.active || activeCells > 0;
      }

      ctx!.font = getMonoFont(fontSize, 600);
      ctx!.textAlign = "center";
      ctx!.textBaseline = "middle";

      const lastRampIdx = ramp.length - 1;

      for (let r = 0; r < rows; r++) {
        const baseY = (r + 0.5) * cellH;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const e = reducedMotion && pointer.active
            ? smoothstep(effectiveRadius, effectiveRadius * 0.25, Math.hypot((c + 0.5) * cellW - pointer.x, baseY - pointer.y))
            : energy[i];

          if (e <= 0.035) continue;

          const baseX = (c + 0.5) * cellW;
          const ox = reducedMotion ? 0 : offsetX[i];
          const oy = reducedMotion ? 0 : offsetY[i];
          const maskAlpha = maskBlurBuf[i];

          // Tiny optical matrix dot in sparse areas
          const cellLum = lum[i];
          if (cellLum < 0.14 && maskAlpha > 0.45) {
            ctx!.fillStyle = pal.dot;
            ctx!.fillRect(baseX - 0.75, baseY - 0.75, 1.5, 1.5);
          }

          // Edge shimmer maps energy transition smoothly through the optical density ramp
          const isRim = e > 0.1 && e < 0.65;
          const shimmer =
            !reducedMotion && isRim
              ? Math.sin(elapsed * 14 + cellSeed[i] * 28) * 0.16 * (1 - e)
              : 0;
          const glyphVal = clamp01(cellLum * lerp(0.55, 1.0, e) + shimmer);
          const idx = clamp(Math.round(glyphVal * lastRampIdx), 0, lastRampIdx);
          const ch = ramp[idx];
          if (ch === " ") continue;

          // Color blends artwork RGB → crisp palette ink with subtle warm coral edge rim
          const rimFactor = Math.sin(clamp01((e - 0.06) / 0.7) * Math.PI) * (isRim ? 0.58 : 0.22);
          const artRgb: [number, number, number] = [cellR[i], cellG[i], cellB[i]];
          const targetTone: [number, number, number] = [
            lerp(pal.glyphLow[0], pal.glyphHigh[0], cellLum),
            lerp(pal.glyphLow[1], pal.glyphHigh[1], cellLum),
            lerp(pal.glyphLow[2], pal.glyphHigh[2], cellLum),
          ];
          const baseInk: [number, number, number] = [
            lerp(targetTone[0], artRgb[0], palette === "light" ? 0.2 : 0.34),
            lerp(targetTone[1], artRgb[1], palette === "light" ? 0.2 : 0.34),
            lerp(targetTone[2], artRgb[2], palette === "light" ? 0.2 : 0.34),
          ];
          ctx!.fillStyle = mixRgb(baseInk, pal.accent, rimFactor, clamp01(smoothstep(0.04, 0.38, e) * 1.04));
          ctx!.fillText(ch, baseX + ox, baseY + oy + 0.5);
        }
      }

      return pointer.active || activeCells > 0;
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
        const keepRunning = renderFrame(dt);
        if (keepRunning && inView && !reducedMotion) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(tick);
    }

    function updatePointerFromEvent(event: PointerEvent): void {
      const rect = container!.getBoundingClientRect();
      const nx = event.clientX - rect.left;
      const ny = event.clientY - rect.top;
      if (!pointer.active) {
        pointer.prevX = nx;
        pointer.prevY = ny;
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      if (!hasInteracted) {
        hasInteracted = true;
        onInteractRef.current?.();
      }
      if (reducedMotion) {
        renderFrame(0.016);
      } else {
        startLoop();
      }
    }

    function handlePointerEnter(event: PointerEvent): void {
      updatePointerFromEvent(event);
    }

    function handlePointerMove(event: PointerEvent): void {
      updatePointerFromEvent(event);
    }

    function handlePointerDown(event: PointerEvent): void {
      pointer.down = true;
      updatePointerFromEvent(event);
      try {
        container!.setPointerCapture(event.pointerId);
      } catch {
        /* ignore synthetic pointer events */
      }
    }

    function handlePointerUp(event: PointerEvent): void {
      pointer.down = false;
      if (event.pointerType === "touch") {
        pointer.active = false;
        if (reducedMotion) renderFrame(0.016);
      }
    }

    function handlePointerLeave(): void {
      pointer.down = false;
      pointer.active = false;
      if (reducedMotion) {
        renderFrame(0.016);
      } else {
        startLoop();
      }
    }

    // Load optional external image with graceful fallback to procedural artwork
    if (src) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (imageDisposed) return;
        loadedImage = img;
        buildSourceAndSamples();
        renderFrame(0.016);
      };
      img.onerror = () => {
        if (imageDisposed) return;
        loadedImage = null;
        buildSourceAndSamples();
        renderFrame(0.016);
      };
      img.src = src;
    }

    measure();
    renderFrame(0.016);

    const ro = new ResizeObserver(() => {
      measure();
      renderFrame(0.016);
    });
    ro.observe(container);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            if (!inView) {
              stopLoop();
            } else if (!reducedMotion) {
              let hasMotion = pointer.active;
              if (!hasMotion) {
                for (let i = 0; i < energy.length; i++) {
                  if (energy[i] > 0 || Math.abs(velX[i]) > 0.05 || Math.abs(velY[i]) > 0.05) {
                    hasMotion = true;
                    break;
                  }
                }
              }
              if (hasMotion) startLoop();
            }
          })
        : null;
    io?.observe(container);

    container.addEventListener("pointerenter", handlePointerEnter);
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointerup", handlePointerUp);
    container.addEventListener("pointercancel", handlePointerLeave);
    container.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      imageDisposed = true;
      stopLoop();
      ro.disconnect();
      io?.disconnect();
      container.removeEventListener("pointerenter", handlePointerEnter);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointerup", handlePointerUp);
      container.removeEventListener("pointercancel", handlePointerLeave);
      container.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [src, artwork, charset, cellSize, radius, palette, strength, reducedMotion]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      style={style}
      className={`relative select-none overflow-hidden touch-none cursor-crosshair ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
