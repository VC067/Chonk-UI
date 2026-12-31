import {
  CAT_PALETTES,
  clamp01,
  hexToRgba,
  lerp,
  mulberry32,
  pickWeighted,
  type CatPalette,
  type CatVariant,
  type WeightedColor,
} from "./palettes";

export function drawSoftBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation: number,
  color: string,
  alpha: number,
): void {
  if (rx <= 0 || ry <= 0 || alpha <= 0) return;
  const a = clamp01(alpha);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(1, ry / rx);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  gradient.addColorStop(0, hexToRgba(color, a));
  gradient.addColorStop(0.55, hexToRgba(color, a * 0.5));
  gradient.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFurLock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  width: number,
  angle: number,
  curve: number,
  color: string,
  alpha: number,
): void {
  if (length <= 0 || width <= 0 || alpha <= 0) return;
  const a = clamp01(alpha);
  // Local lock space: x runs root -> tip, y is perpendicular.
  // Feathered gradient (invisible root AND tip) eliminates blunt bases.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const gradient = ctx.createLinearGradient(0, 0, length, 0);
  gradient.addColorStop(0.0, hexToRgba(color, 0));
  gradient.addColorStop(0.25, hexToRgba(color, a));
  gradient.addColorStop(0.68, hexToRgba(color, a * 0.78));
  gradient.addColorStop(1.0, hexToRgba(color, 0));
  ctx.fillStyle = gradient;

  // Slender tapered leaf: gentle root at (0,0), swelling to
  // +/- width * 0.42 around 28% of length, needle tip at (length, curve).
  // Controls either side of each swell point are collinear with it so the
  // outline stays smooth through the widest point.
  const swellTopY = width * 0.42 + curve * 0.28;
  const swellBotY = -width * 0.42 + curve * 0.28;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.1, width * 0.34 + curve * 0.1, length * 0.28, swellTopY);
  ctx.quadraticCurveTo(length * 0.55, width * 0.54 + curve * 0.55, length, curve);
  ctx.quadraticCurveTo(length * 0.55, -width * 0.54 + curve * 0.55, length * 0.28, swellBotY);
  ctx.quadraticCurveTo(length * 0.1, -width * 0.34 + curve * 0.1, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawWispStrand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  curve: number,
  lineWidth: number,
  color: string,
  alpha: number,
): void {
  if (length <= 0 || lineWidth <= 0 || alpha <= 0) return;
  const a = clamp01(alpha);
  // Local rotated space: delicate curved strand, feathered at both ends.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const gradient = ctx.createLinearGradient(0, 0, length, curve);
  gradient.addColorStop(0.0, hexToRgba(color, 0));
  gradient.addColorStop(0.2, hexToRgba(color, a));
  gradient.addColorStop(0.72, hexToRgba(color, a * 0.65));
  gradient.addColorStop(1.0, hexToRgba(color, 0));
  ctx.strokeStyle = gradient;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, curve, length, curve);
  ctx.stroke();
  ctx.restore();
}

export interface FurRegionOptions {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  count: number;
  lengthRange: readonly [number, number];
  widthRange: readonly [number, number];
  curveRange: readonly [number, number];
  alphaRange: readonly [number, number];
  colors: readonly WeightedColor[];
  flowAngle: (x: number, y: number) => number;
  angleJitter?: number;
  sortByY?: boolean;
}

export function paintFurRegion(
  ctx: CanvasRenderingContext2D,
  rng: () => number,
  options: FurRegionOptions,
): void {
  const { cx, cy, rx, ry, count } = options;
  if (count <= 0 || rx <= 0 || ry <= 0 || options.colors.length === 0) return;
  const angleJitter = options.angleJitter ?? 0.55;

  interface Sample {
    x: number;
    y: number;
    length: number;
    width: number;
    angle: number;
    curve: number;
    color: string;
    alpha: number;
  }
  const samples: Sample[] = [];
  for (let i = 0; i < count; i += 1) {
    const theta = rng() * Math.PI * 2;
    const radius = Math.sqrt(rng());
    const x = cx + Math.cos(theta) * rx * radius;
    const y = cy + Math.sin(theta) * ry * radius;
    const length = lerp(options.lengthRange[0], options.lengthRange[1], rng());
    samples.push({
      x,
      y,
      length,
      width: lerp(options.widthRange[0], options.widthRange[1], rng()),
      angle: options.flowAngle(x, y) + (rng() - 0.5) * angleJitter,
      curve: lerp(options.curveRange[0], options.curveRange[1], rng()),
      color: pickWeighted(rng, options.colors),
      alpha: lerp(options.alphaRange[0], options.alphaRange[1], rng()),
    });
  }
  if (options.sortByY) samples.sort((a, b) => a.y - b.y);

  for (const s of samples) {
    drawFurLock(ctx, s.x, s.y, s.length, s.width, s.angle, s.curve, s.color, s.alpha);
  }

  // Fine silky micro-strands: 1-2 thin wisps per ~3 locks, following the
  // same flow angle, so sheen sits on top of the soft clumped depth.
  for (const s of samples) {
    if (rng() >= 0.34) continue;
    const wispCount = rng() < 0.5 ? 1 : 2;
    for (let w = 0; w < wispCount; w += 1) {
      const wispLen = s.length * (0.75 + rng() * 0.35);
      const wispAngle = s.angle + (rng() - 0.5) * 0.3;
      drawWispStrand(
        ctx,
        s.x,
        s.y,
        wispLen,
        wispAngle,
        s.curve + (rng() - 0.5) * wispLen * 0.3,
        0.9 + rng() * 0.9,
        pickWeighted(rng, options.colors),
        0.35 + rng() * 0.25,
      );
    }
  }
}

export function paintShaggyContour(
  ctx: CanvasRenderingContext2D,
  rng: () => number,
  points: ReadonlyArray<readonly [number, number]>,
  centerX: number,
  centerY: number,
  palette: CatPalette,
  lockLen: readonly [number, number],
  density?: number,
): void {
  if (points.length < 2) return;

  // Drop orange/ginger flecks (only present on the white palette).
  const noOrange = (entries: readonly WeightedColor[]): readonly WeightedColor[] =>
    entries.filter(([c]) => !["#ecc59b", "#dfa974"].includes(c.toLowerCase()));
  const contourColors: readonly WeightedColor[] = [
    ...noOrange(palette.midLocks),
    ...noOrange(palette.highlightLocks),
    ...noOrange(palette.wispLocks),
  ];
  const contourWisps = noOrange(palette.wispLocks);

  // Closed-contour arc lengths.
  const segLens: number[] = [];
  let perimeter = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i]!;
    const [x2, y2] = points[(i + 1) % points.length]!;
    const len = Math.hypot(x2 - x1, y2 - y1);
    segLens.push(len);
    perimeter += len;
  }
  if (perimeter <= 0) return;

  // density: <=20 treated as a multiplier on the default density
  // (~1 tuft per 7px); >20 treated as a total tuft count.
  let target: number;
  if (density === undefined || density <= 0) target = perimeter / 7;
  else if (density <= 20) target = (perimeter / 7) * density;
  else target = density;
  const count = Math.max(1, Math.round(target));
  const spacing = perimeter / count;

  const pointAt = (dist: number): { x: number; y: number; tx: number; ty: number } => {
    let d = ((dist % perimeter) + perimeter) % perimeter;
    for (let i = 0; i < points.length; i += 1) {
      const len = segLens[i]!;
      if (d <= len || i === points.length - 1) {
        const [x1, y1] = points[i]!;
        const [x2, y2] = points[(i + 1) % points.length]!;
        const t = len > 0 ? Math.min(1, Math.max(0, d / len)) : 0;
        return {
          x: lerp(x1, x2, t),
          y: lerp(y1, y2, t),
          tx: len > 0 ? (x2 - x1) / len : 1,
          ty: len > 0 ? (y2 - y1) / len : 0,
        };
      }
      d -= len;
    }
    const first = points[0]!;
    return { x: first[0], y: first[1], tx: 1, ty: 0 };
  };

  // Swept-back direction: mostly tangent along the contour, a little
  // outward normal and slight downward gravity — never straight out at 90°.
  const sweptDir = (tx: number, ty: number, nx: number, ny: number, jitter: number) => {
    let dx = tx * 0.78 + nx * 0.26;
    let dy = ty * 0.78 + ny * 0.26 + 0.22;
    const mag = Math.hypot(dx, dy) || 1;
    dx /= mag;
    dy /= mag;
    return Math.atan2(dy, dx) + (rng() - 0.5) * jitter;
  };
  const outwardNormal = (x: number, y: number, tx: number, ty: number) => {
    let nx = -ty;
    let ny = tx;
    if (nx * (x - centerX) + ny * (y - centerY) < 0) {
      nx = -nx;
      ny = -ny;
    }
    return { nx, ny };
  };

  // First pass: overlapping soft feathered edge tufts right on the
  // contour so the silhouette edge is cloud-soft and plush.
  for (let i = 0; i < count; i += 1) {
    const jitterDist = (rng() - 0.5) * spacing * 0.7;
    const { x, y, tx, ty } = pointAt(i * spacing + jitterDist);
    const { nx, ny } = outwardNormal(x, y, tx, ty);
    const off = (rng() - 0.5) * 6;
    drawSoftBlob(
      ctx,
      x + nx * off,
      y + ny * off,
      lerp(14, 24, rng()),
      lerp(10, 16, rng()),
      Math.atan2(ty, tx),
      pickWeighted(rng, contourColors),
      0.15 + rng() * 0.18,
    );
  }

  // Second pass: soft gradient-feathered fur locks, narrower (6-13 wide),
  // swept back along the contour with slight downward gravity.
  for (let i = 0; i < count; i += 1) {
    const jitterDist = (rng() - 0.5) * spacing * 0.7;
    const { x, y, tx, ty } = pointAt(i * spacing + jitterDist);
    const { nx, ny } = outwardNormal(x, y, tx, ty);
    const angle = sweptDir(tx, ty, nx, ny, 0.45);
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const length = lerp(lockLen[0], lockLen[1], rng());
    const width = lerp(6, 13, rng());
    const curve = (rng() - 0.5) * length * 0.3 + length * 0.08;
    // Root sits back along the sweep so the lock straddles the contour.
    const inset = length * (0.45 + rng() * 0.2);
    drawFurLock(
      ctx,
      x - dirX * inset,
      y - dirY * inset,
      length,
      width,
      angle,
      curve,
      pickWeighted(rng, contourColors),
      0.5 + rng() * 0.35,
    );
  }

  // Third pass: delicate long curved guard-hair wisps sweeping back and
  // down — a silky fluffy halo, with no glow halo.
  for (let i = 0; i < count; i += 1) {
    const jitterDist = (rng() - 0.5) * spacing * 0.7;
    const { x, y, tx, ty } = pointAt(i * spacing + jitterDist);
    const { nx, ny } = outwardNormal(x, y, tx, ty);
    const wispCount = rng() < 0.3 ? 2 : 1;
    for (let w = 0; w < wispCount; w += 1) {
      const angle = sweptDir(tx, ty, nx, ny, 0.55);
      const wispLen = Math.min(48, Math.max(22, lerp(lockLen[0], lockLen[1], rng()) * (1.1 + rng() * 0.4)));
      const wispInset = wispLen * (0.5 + rng() * 0.15);
      drawWispStrand(
        ctx,
        x - Math.cos(angle) * wispInset,
        y - Math.sin(angle) * wispInset,
        wispLen,
        angle,
        (rng() - 0.5) * wispLen * 0.3 + wispLen * 0.1,
        lerp(1.1, 2.2, rng()),
        pickWeighted(rng, contourWisps),
        0.3 + rng() * 0.35,
      );
    }
  }
}

const MACRO_SIZE = 1024;
const MACRO_BLEED = 80;

export function createMacroFurCanvas(variant: CatVariant): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = MACRO_SIZE;
  canvas.height = MACRO_SIZE;

  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext("2d");
  } catch {
    ctx = null;
  }
  if (!ctx) return canvas;

  const palette = CAT_PALETTES[variant];
  const rng = mulberry32(variant === "black" ? 0xca7201 : 0x5a07ca7);
  const cx = MACRO_SIZE / 2;
  const cy = MACRO_SIZE / 2;
  const min = -MACRO_BLEED;
  const span = MACRO_SIZE + MACRO_BLEED * 2;

  const flowAngle = (x: number, y: number): number =>
    0.62 +
    Math.sin((x - y) * 0.0055) * 0.16 +
    Math.sin((x + y) * 0.0022) * 0.07;

  // Step A: solid opaque base gradient (undercoat -> base -> mid) plus
  // soft diagonal wave shadow troughs and sunlit crests (below).
  const baseGradient = ctx.createLinearGradient(0, 0, MACRO_SIZE, MACRO_SIZE);
  baseGradient.addColorStop(0, palette.undercoat);
  baseGradient.addColorStop(0.5, palette.base);
  baseGradient.addColorStop(1, palette.mid);
  ctx.fillStyle = baseGradient;
  ctx.fillRect(0, 0, MACRO_SIZE, MACRO_SIZE);

  // Diagonal wave shading: long soft shadow troughs and warm light
  // crests running along the fur-flow direction, spaced across it.
  const flow = 0.62;
  const perpX = -Math.sin(flow);
  const perpY = Math.cos(flow);
  for (let i = -3; i <= 3; i += 1) {
    const off = i * 170 + (rng() - 0.5) * 40;
    const bx = cx + perpX * off;
    const by = cy + perpY * off;
    drawSoftBlob(
      ctx,
      bx,
      by,
      560,
      86,
      flow,
      pickWeighted(rng, palette.shadowLocks),
      0.14 + rng() * 0.12,
    );
    if (i < 3) {
      const coff = off + 85;
      drawSoftBlob(
        ctx,
        cx + perpX * coff,
        cy + perpY * coff,
        520,
        64,
        flow,
        rng() < 0.5 ? palette.warmMid : palette.highlight,
        0.1 + rng() * 0.08,
      );
    }
  }

  interface RectSample {
    x: number;
    y: number;
    length: number;
    width: number;
    angle: number;
    curve: number;
    color: string;
    alpha: number;
  }

  const rectPass = (
    count: number,
    lengthRange: readonly [number, number],
    widthRange: readonly [number, number],
    alphaRange: readonly [number, number],
    colors: readonly WeightedColor[],
    angleJitter: number,
    draw: (s: RectSample) => void,
  ): void => {
    const samples: RectSample[] = [];
    for (let i = 0; i < count; i += 1) {
      const x = min + rng() * span;
      const y = min + rng() * span;
      const length = lerp(lengthRange[0], lengthRange[1], rng());
      samples.push({
        x,
        y,
        length,
        width: lerp(widthRange[0], widthRange[1], rng()),
        angle: flowAngle(x, y) + (rng() - 0.5) * angleJitter,
        curve: (rng() - 0.5) * length * 0.24,
        color: pickWeighted(rng, colors),
        alpha: lerp(alphaRange[0], alphaRange[1], rng()),
      });
    }
    samples.sort((a, b) => a.y - b.y);
    for (const s of samples) draw(s);
  };

  // For the white cat use only warm ivory/cream/taupe/snow-white tones:
  // strip any orange/ginger flecks out of the locks used here.
  const isWhite = variant === "white";
  const noOrange = (entries: readonly WeightedColor[]): readonly WeightedColor[] =>
    isWhite
      ? entries.filter(([c]) => !["#ecc59b", "#dfa974"].includes(c.toLowerCase()))
      : entries;
  const shadowColors = noOrange(palette.shadowLocks);
  const midColors = noOrange(palette.midLocks);
  const highlightColors = noOrange(palette.highlightLocks);
  const wispColors = noOrange(palette.wispLocks);

  // Step B: soft undercoat + mid-tone fur clumps on a temporary canvas,
  // composited with blur so the under-fur is genuinely velvety.
  const underCanvas = document.createElement("canvas");
  underCanvas.width = MACRO_SIZE;
  underCanvas.height = MACRO_SIZE;
  let underCtx: CanvasRenderingContext2D | null = null;
  try {
    underCtx = underCanvas.getContext("2d");
  } catch {
    underCtx = null;
  }
  if (underCtx) {
    const tctx = underCtx;
    rectPass(650, [95, 175], [18, 32], [0.55, 0.85], shadowColors, 0.22, (s) => {
      drawFurLock(tctx, s.x, s.y, s.length, s.width, s.angle, s.curve, s.color, s.alpha);
    });
    rectPass(950, [75, 145], [12, 24], [0.55, 0.9], midColors, 0.3, (s) => {
      drawFurLock(tctx, s.x, s.y, s.length, s.width, s.angle, s.curve, s.color, s.alpha);
    });
    ctx.save();
    ctx.filter = "blur(2.5px)";
    ctx.drawImage(underCanvas, 0, 0);
    ctx.filter = "none";
    ctx.restore();
  }

  // Step C: crisp-but-feathered upper coat directly on the main canvas.
  const upperLockColors: readonly WeightedColor[] = [...midColors, ...highlightColors];
  rectPass(900, [55, 120], [6, 13], [0.45, 0.85], upperLockColors, 0.34, (s) => {
    drawFurLock(ctx, s.x, s.y, s.length, s.width, s.angle, s.curve, s.color, s.alpha);
  });

  const wispMix: readonly WeightedColor[] = [...midColors, ...highlightColors, ...wispColors];
  rectPass(1400, [40, 110], [1.0, 2.3], [0.25, 0.62], wispMix, 0.3, (s) => {
    drawWispStrand(
      ctx,
      s.x,
      s.y,
      s.length,
      s.angle,
      s.curve * 1.4,
      s.width,
      s.color,
      s.alpha,
    );
  });

  return canvas;
}
