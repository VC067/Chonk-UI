import { getScenePalette, rgbStr, type Rgb } from "./palettes";

export const HORIZON = 68;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const lerpRgb = (a: Rgb, b: Rgb, t: number): Rgb =>
  [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Deterministic seeded value in [0, 1) for a numeric seed. */
const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Knot = readonly [number, number, number];
const SUN_KNOTS: readonly Knot[] = [
  [6, 28, 54], [7, 44, 48], [12, 66, 22], [19, 116, 46], [19.5, 122, 50],
];
const RIDGE: readonly (readonly [number, number])[] = [
  [0, 68], [7, 54], [13, 45], [20, 37], [28, 30], [36, 26], [44, 31],
  [53, 38], [63, 44], [72, 47], [78, 48], [88, 53], [100, 60], [112, 65], [124, 68], [160, 68],
];

function knotPoint(knots: readonly Knot[], h: number): { x: number; y: number } {
  for (let i = 0; i < knots.length - 1; i++) {
    const a = knots[i]!, b = knots[i + 1]!;
    if (h <= b[0] || i === knots.length - 2) {
      const t = clamp01((h - a[0]) / Math.max(0.001, b[0] - a[0]));
      return { x: Math.round(lerp(a[1], b[1], t)), y: Math.round(lerp(a[2], b[2], t)) };
    }
  }
  const last = knots[knots.length - 1]!;
  return { x: last[1], y: last[2] };
}

function ridgeTop(x: number): number {
  for (let i = 0; i < RIDGE.length - 1; i++) {
    const a = RIDGE[i]!, b = RIDGE[i + 1]!;
    if (x <= b[0]) return Math.round(lerp(a[1], b[1], (x - a[0]) / Math.max(1, b[0] - a[0])));
  }
  return HORIZON;
}

/** Reused scratch canvas holding rows 0..HORIZON-1 for the lake reflection. */
let scratchCanvas: HTMLCanvasElement | null = null;
function getScratch(width: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (!scratchCanvas) scratchCanvas = document.createElement("canvas");
  if (scratchCanvas.width !== width || scratchCanvas.height !== HORIZON) {
    scratchCanvas.width = width;
    scratchCanvas.height = HORIZON;
  }
  return scratchCanvas;
}

export function renderPixelScene(
  ctx: CanvasRenderingContext2D, width: number, height: number,
  hour: number, timeSec: number, reducedMotion: boolean,
): void {
  const W = Math.max(1, Math.floor(width) || 160);
  const H = Math.max(HORIZON + 1, Math.floor(height) || 122);
  const h24 = ((hour % 24) + 24) % 24;
  const p = getScenePalette(h24);
  const anim = reducedMotion ? 0 : timeSec;
  ctx.imageSmoothingEnabled = false;

  const rect = (x: number, y: number, w: number, h: number, color: string, alpha = 1): void => {
    ctx.globalAlpha = clamp01(alpha);
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    ctx.globalAlpha = 1;
  };
  const px = (x: number, y: number, color: string, alpha = 1): void => rect(x, y, 1, 1, color, alpha);
  // ---- 1. Sky: clean 2px gradient bands (no dither speckle) ----
  for (let y = 0; y < HORIZON; y += 2) {
    const t = y / HORIZON;
    const col = t < 0.5 ? lerpRgb(p.skyTop, p.skyMid, t * 2) : lerpRgb(p.skyMid, p.skyLow, (t - 0.5) * 2);
    rect(0, y, W, 2, rgbStr(col));
  }
  // ---- 2. Stars & periodic shooting star ----
  if (p.starAlpha > 0.05) {
    for (let i = 0; i < 34; i++) {
      const sx = 4 + hash(i * 3.7 + 1) * (W - 10);
      const sy = 2 + hash(i * 9.1 + 7) * 46;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(anim * (0.6 + hash(i * 2.3) * 1.8) + i * 1.7));
      const a = p.starAlpha * tw;
      px(sx, sy, "#ffffff", a);
      if (i % 7 === 0) { // bright stars get a tiny cross sparkle
        px(sx - 1, sy, "#dbe9ff", a * 0.6); px(sx + 1, sy, "#dbe9ff", a * 0.6); px(sx, sy - 1, "#dbe9ff", a * 0.6); px(sx, sy + 1, "#dbe9ff", a * 0.6);
      }
    }
    if (!reducedMotion) {
      const cycle = timeSec % 6;
      if (cycle < 0.7) {
        const prog = cycle / 0.7;
        const hx = 138 - prog * 72, hy = 7 + prog * 36;
        for (let s = 0; s < 7; s++) px(hx + s * 2, hy - s, "#ffffff", p.starAlpha * (1 - s / 7) * 0.9);
      }
    }
  }
  // ---- 3. Crescent moon & sun ----
  const sunPos = knotPoint(SUN_KNOTS, h24);
  const sunVisible = h24 >= 6 && h24 <= 19.5;
  const cloudDim = Math.exp(-((h24 - 14.3) ** 2) / 1.8);
  const sunAlpha = sunVisible ? clamp01((1 - p.rainIntensity * 0.95) * (1 - cloudDim * 0.85)) : 0;
  const moonVisible = p.starAlpha > 0.1;
  if (moonVisible) { // halo + crisp crescent disc with a shadow bite, high in the open night sky (clear of the top-left HUD text)
    const mx = 58, my = 21;
    // Smooth filled annulus halo outside the disc (radius 8..11) with alpha
    // falling off by distance. No hash speckle, and nothing inside the disc
    // radius, so the crescent's shadow bite stays clean sky.
    for (let dy = -11; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 64 && d2 <= 121) {
        const falloff = clamp01((11 - Math.sqrt(d2)) / 3);
        px(mx + dx, my + dy, rgbStr(p.sunColor), 0.09 * falloff * p.starAlpha);
      }
    }
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const bite = (dx - 3) * (dx - 3) + (dy - 1) * (dy - 1);
      if (dx * dx + dy * dy <= 49 && bite >= 34) {
        px(mx + dx, my + dy, rgbStr(p.sunColor), p.starAlpha);
      }
    }
  }
  if (sunVisible && sunAlpha > 0.05) { // crisp disc + concentric pixel glow rings
    const rings: readonly (readonly [number, number])[] = [[11, 0.06], [9, 0.12], [7, 0.22]];
    for (const [r, a] of rings) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r && dx * dx + dy * dy > (r - 3) * (r - 3)) {
          px(sunPos.x + dx, sunPos.y + dy, rgbStr(p.sunColor), a * sunAlpha);
        }
      }
    }
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25) px(sunPos.x + dx, sunPos.y + dy, rgbStr(p.sunColor), sunAlpha);
    }
  }
  // ---- 4. Clouds: flat bottoms, puffy stepped tops, cover grows near 14:00 / rain ----
  const cover = clamp01(0.3 + cloudDim * 0.45 + p.rainIntensity * 0.55);
  const cloudCol = rgbStr(p.cloudColor, 0.92);
  // Underside shading fades right down at night (starAlpha -> 1): at full
  // strength against the dark sky it read as a hard dark rectangular band
  // under every cloud.
  const nightAmt = clamp01(p.starAlpha);
  const cloudShade = rgbStr(
    lerpRgb(p.cloudColor, [62, 74, 92], lerp(0.42, 0.16, nightAmt)),
    lerp(0.8, 0.4, nightAmt),
  );
  const clouds: readonly { seed: number; y: number; w: number; sp: number }[] = [
    { seed: 11, y: 9, w: 30, sp: 1.1 }, { seed: 23, y: 16, w: 24, sp: 0.8 },
    { seed: 37, y: 6, w: 20, sp: 1.5 }, { seed: 41, y: 20, w: 34, sp: 0.6 },
    { seed: 53, y: 12, w: 26, sp: 1.0 }, { seed: 67, y: 24, w: 22, sp: 0.7 },
    { seed: 71, y: 4, w: 38, sp: 0.5 },
  ];
  clouds.forEach((c, idx) => {
    if ((idx + 0.5) / clouds.length > cover) return;
    const span = W + 60;
    const cx = Math.round((((c.seed * 7 + anim * c.sp) % span) + span) % span) - 30;
    rect(cx, c.y + 3, c.w, 3, cloudCol); // flat base
    rect(cx + 3, c.y + 5, Math.max(1, c.w - 6), 1, cloudShade); // inset shaded underside (never full-width)
    for (let j = 0; j < 4; j++) { // puffy stepped tops
      const pw = Math.round(c.w * (0.22 + hash(c.seed + j * 3.1) * 0.14));
      const px0 = cx + Math.round(j * (c.w / 4) + hash(c.seed + j * 7.7) * 3);
      const ph = 3 + Math.round(hash(c.seed + j * 5.3) * 4);
      rect(px0, c.y + 3 - ph, pw, ph, cloudCol);
      rect(px0 + 1, c.y + 2 - ph, Math.max(1, pw - 2), 1, cloudCol);
    }
  });
  // ---- 5. Bird flock: tiny V birds with alternating wing-flap frames ----
  if (p.birdAlpha > 0.05) {
    const flap = reducedMotion ? 0 : Math.floor(anim * 3) % 2;
    const bx = reducedMotion ? 62 : -18 + ((anim * 5) % 196);
    const by = 14 + Math.round(Math.sin(anim * 0.4) * 2);
    const birdCol = rgbStr(lerpRgb(p.treeDark, [0, 0, 0], 0.4), p.birdAlpha);
    const offsets: readonly (readonly [number, number])[] = [
      [0, 0], [-11, 3], [11, 3], [-22, 7], [22, 7], [-33, 12], [33, 12],
    ];
    for (const [ox, oy] of offsets) {
      const x = bx + ox, y = by + oy;
      if (flap === 0) { px(x - 1, y - 1, birdCol); px(x, y, birdCol); px(x + 1, y - 1, birdCol); }
      else { px(x - 1, y, birdCol); px(x, y - 1, birdCol); px(x + 1, y, birdCol); }
    }
  }
  // ---- 6. Craggy mountain: lit sunward slope, dark shadow slope ----
  const litLeft = !(sunVisible && sunPos.x > 85);
  for (let x = 0; x < 124; x++) {
    const j = hash(x * 1.37);
    const top = ridgeTop(x) + (j > 0.86 ? -2 : j > 0.62 ? -1 : j < 0.08 ? 1 : 0); // craggy silhouette
    for (let y = top; y < HORIZON; y += 4) {
      const seg = Math.floor((y - top) / 4);
      const edge = litLeft ? 36 + Math.round((y - top) * 0.5) : 48 - Math.round((y - top) * 0.35);
      const lit = litLeft ? x < edge : x >= edge; // diagonal facet ridge from the peak
      const shade = lerpRgb(lit ? p.mountainLit : p.mountainDark, [0, 0, 0], hash(x * 3.1 + seg * 17.3) * 0.22);
      rect(x, y, 1, Math.min(4, HORIZON - y), rgbStr(shade));
    }
    px(x, top, rgbStr(x < 38 ? p.mountainLit : p.mountainDark)); // ridge highlight
    if (hash(x * 2.9 + 4) > 0.86) px(x, top + 2 + Math.floor(hash(x) * 5), rgbStr(p.mountainDark), 0.7); // crag nick
  }
  // ---- 7. Right shore, pines, house, pier deck ----
  rect(96, 64, W - 96, 2, rgbStr(p.treeMid)); rect(96, 66, W - 96, 3, rgbStr(lerpRgb(p.treeDark, p.pierWood, 0.4)));
  const pine = (cx: number, base: number, height: number): void => {
    rect(cx - 1, base - 3, 2, 3, rgbStr(p.pierWood));
    const tiers = 5, step = Math.max(3, Math.floor((height - 5) / tiers));
    for (let i = 0; i < tiers; i++) { // bottom tier widest, stepped up
      const frac = i / (tiers - 1);
      const tw = Math.max(3, Math.round(height * 0.62 * (1 - frac * 0.7)));
      const ty = base - 3 - (i + 1) * step;
      rect(cx - Math.floor(tw / 2), ty + 2, Math.floor(tw / 2), step + 1, rgbStr(p.treeMid));
      rect(cx, ty + 2, Math.ceil(tw / 2), step + 1, rgbStr(p.treeDark));
      rect(cx - Math.floor(tw / 4), ty, Math.max(1, Math.floor(tw / 2)), 2, rgbStr(i % 2 ? p.treeMid : p.treeDark));
    }
    rect(cx, base - 3 - tiers * step - 2, 1, 3, rgbStr(p.treeDark)); // connected tip spike
  };
  pine(104, 66, 24); pine(113, 64, 19); pine(139, 66, 28); pine(148, 65, 23); pine(156, 66, 20); pine(126, 58, 30);
  // House (x 114..134, y 51..66): chimney, pitched roof, walls, glowing windows.
  rect(129, 47, 3, 8, rgbStr(lerpRgb(p.pierWood, [90, 90, 96], 0.4)));
  rect(128, 47, 5, 1, rgbStr(p.houseRoof));
  for (let i = 0; i < 8; i++) {
    const rw = 6 + i * 2;
    rect(124 - rw / 2, 51 + i, rw, 1, rgbStr(i === 0 ? lerpRgb(p.houseRoof, [255, 255, 255], 0.18) : p.houseRoof));
  }
  rect(116, 59, 17, 7, rgbStr(p.houseWall));
  rect(116, 65, 17, 1, rgbStr(lerpRgb(p.houseWall, [0, 0, 0], 0.25)));
  rect(123, 61, 3, 5, rgbStr(lerpRgb(p.houseWall, [40, 26, 20], 0.75))); // door
  for (const wx of [118, 128]) {
    const glow = clamp01(p.windowGlow);
    if (glow > 0.03) rect(wx - 1, 59, 5, 6, "#ff9d3b", glow * 0.32); // warm halo
    const glass = lerpRgb([34, 40, 52], [255, 216, 107], glow);
    rect(wx, 60, 3, 4, rgbStr(glass));
    if (glow > 0.03) px(wx + 1, 61, "#ffd86b", glow);
  }
  // Pier deck jutting left into the lake (pilings redrawn over the water below).
  rect(92, 66, 24, 2, rgbStr(p.pierWood));
  rect(92, 66, 24, 1, rgbStr(lerpRgb(p.pierWood, [255, 255, 255], 0.15)));
  for (let x = 95; x < 116; x += 4) px(x, 67, rgbStr(lerpRgb(p.pierWood, [0, 0, 0], 0.4)));
  // ---- 8. Morning mist bands above the horizon ----
  if (p.mistAlpha > 0.05) {
    const mistCol = lerpRgb(p.skyLow, [255, 255, 255], 0.35);
    for (let b = 0; b < 4; b++) {
      const my = 58 + b * 3;
      const drift = Math.round(Math.sin(anim * 0.3 + b * 1.7) * 3);
      for (let s = 0; s < 3; s++) {
        const sx = 8 + s * 52 + Math.round(hash(b * 7 + s * 3) * 18) + drift;
        const sw = 26 + Math.round(hash(b * 3 + s * 11) * 30);
        rect(Math.max(0, sx), my, Math.min(sw, W), 2, rgbStr(mistCol), p.mistAlpha * (0.32 - b * 0.05));
      }
    }
  }
  // ---- 9. Lake base, genuine flipped reflection, celestial light pillar ----
  for (let y = HORIZON; y < H; y += 2) {
    const t = (y - HORIZON) / Math.max(1, H - HORIZON);
    rect(0, y, W, Math.min(2, H - y), rgbStr(lerpRgb(p.waterTop, p.waterBot, t)));
  }
  let source: CanvasImageSource | null = null;
  const scratch = getScratch(W);
  const sctx = scratch?.getContext("2d") ?? null;
  try {
    if (sctx && ctx.canvas) {
      sctx.imageSmoothingEnabled = false;
      sctx.globalAlpha = 1;
      sctx.clearRect(0, 0, W, HORIZON);
      sctx.drawImage(ctx.canvas, 0, 0, W, HORIZON, 0, 0, W, HORIZON);
      source = scratch;
    } else if (ctx.canvas) {
      source = ctx.canvas; // destination rows never overlap source rows
    }
  } catch { source = null; }
  if (source) {
    for (let dy = HORIZON + 1; dy < H; dy++) {
      const sy = Math.max(0, Math.min(HORIZON - 1, 2 * HORIZON - dy));
      const dx = reducedMotion ? 0 : Math.round(Math.sin(dy * 0.45 + anim * 2.8) * 1.4);
      const fade = 1 - ((dy - HORIZON) / Math.max(1, H - HORIZON)) * 0.45;
      ctx.globalAlpha = clamp01(0.55 * fade);
      try { ctx.drawImage(source, 0, sy, W, 1, dx, dy, W, 1); } catch { break; }
    }
    ctx.globalAlpha = 1;
  }
  const lightX = sunVisible && sunAlpha > 0.05 ? sunPos.x : moonVisible ? 58 : -99;
  const lightA = sunVisible && sunAlpha > 0.05 ? sunAlpha : moonVisible ? p.starAlpha : 0;
  if (lightX >= 0 && lightA > 0.05) {
    for (let y = HORIZON + 3; y < H - 4; y += 2) {
      const depth = (y - HORIZON) / (H - HORIZON);
      const off = reducedMotion ? 0 : Math.round(Math.sin(y * 0.45 + anim * 2.8) * 1.4);
      const len = Math.max(2, Math.round(9 * (1 - depth * 0.6) * (0.6 + hash(y * 1.3) * 0.6)));
      if (hash(y * 3.7) > 0.25) rect(lightX + off - Math.floor(len / 2), y, len, 1, rgbStr(p.sunColor), lightA * 0.22 * (1 - depth * 0.7));
    }
  }

  // Pier pilings over the water.
  const pileCol = rgbStr(lerpRgb(p.pierWood, [0, 0, 0], 0.25));
  for (const px0 of [94, 101, 108, 114]) {
    rect(px0, HORIZON, 2, 4, pileCol);
    rect(px0 - 1, HORIZON + 4, 4, 1, rgbStr(p.waterBot), 0.5);
  }
  // ---- 10. Rowboat, bobbing on the left lake ----
  const bob = reducedMotion ? 0 : Math.round(Math.sin(anim * 1.4));
  const bx = 34, by = 82 + bob;
  rect(bx + 2, by + 6, 16, 1, rgbStr(lerpRgb(p.waterBot, [0, 0, 0], 0.4)), 0.55); // shadow
  rect(bx - 1, by + 5, 5, 1, rgbStr(p.waterTop), 0.35); rect(bx + 16, by + 5, 5, 1, rgbStr(p.waterTop), 0.3);
  rect(bx, by, 20, 1, rgbStr(lerpRgb(p.boatWood, [255, 255, 255], 0.12))); // rim
  rect(bx + 1, by + 1, 18, 1, rgbStr(lerpRgb(p.boatWood, [0, 0, 0], 0.45))); rect(bx + 1, by + 2, 18, 1, rgbStr(p.boatWood)); // hollow interior
  rect(bx + 3, by + 3, 14, 1, rgbStr(lerpRgb(p.boatWood, [0, 0, 0], 0.2))); rect(bx + 6, by + 4, 8, 1, rgbStr(lerpRgb(p.boatWood, [0, 0, 0], 0.35)));
  const seatCol = rgbStr(lerpRgb(p.boatWood, [255, 255, 255], 0.2));
  rect(bx + 4, by + 1, 2, 1, seatCol); rect(bx + 14, by + 1, 2, 1, seatCol); // seats
  px(bx, by - 1, rgbStr(p.boatWood)); px(bx + 19, by - 1, rgbStr(p.boatWood)); // raised bow/stern tips
  // ---- 11. Heavy rain streaks & expanding lake ripples ----
  if (p.rainIntensity > 0.05) {
    const ripCol = rgbStr([205, 235, 242], 0.85 * p.rainIntensity);
    for (let i = 0; i < 9; i++) {
      const rx = 6 + hash(i * 13.7) * (W - 14);
      const ry = 74 + hash(i * 29.3) * 40;
      const raw = (anim * (0.35 + hash(i * 7.1) * 0.35) + hash(i * 41.7) * 1.6) % 1.6;
      const prog = raw / 1.6, rw = Math.round(3 + prog * 11), a = (1 - prog) * p.rainIntensity;
      rect(rx - rw, ry, rw * 2, 1, "rgba(205, 235, 242, 0.75)", a);
      rect(rx - rw, ry + 2, rw * 2, 1, "rgba(205, 235, 242, 0.75)", a * 0.6);
      px(rx - rw - 1, ry + 1, ripCol, a); px(rx + rw, ry + 1, ripCol, a);
    }
    const drops = Math.round(40 + p.rainIntensity * 30);
    for (let i = 0; i < drops; i++) {
      const speed = 70 + hash(i * 3.3) * 55;
      const rx = hash(i * 17.9) * (W + 20) - 10;
      const ry = ((hash(i * 23.7) * 150 + anim * speed) % 145) - 6;
      const col = i % 3 === 0 ? "rgba(255,255,255,0.9)" : "rgba(190,228,238,0.85)";
      px(rx, ry, col, p.rainIntensity); px(rx - 1, ry + 1, col, p.rainIntensity * 0.85);
      px(rx - 2, ry + 2, col, p.rainIntensity * 0.6);
    }
  }
  // ---- 12. Foreground reeds & grass, melting into bottomBg ----
  const darkReed = rgbStr(lerpRgb(p.reedColor, [0, 0, 0], 0.35));
  for (let x = 0; x < 27; x++) { const gh = Math.round(11 * (1 - x / 30) + hash(x * 1.9) * 2); rect(x, H - gh, 1, gh, darkReed); }
  for (let x = W - 24; x < W; x++) { const gh = Math.max(2, Math.round(10 * (1 - (W - 1 - x) / 28) + hash(x * 2.3) * 2)); rect(x, H - gh, 1, gh, darkReed); }
  for (let i = 0; i < 52; i++) {
    const left = i % 2 === 0;
    const gx = left ? hash(i * 9.7) * 26 : W - 25 + hash(i * 9.7) * 24;
    const gh = 13 + Math.round(hash(i * 4.1) * 17);
    const lean = Math.round((hash(i * 6.3) - 0.5) * 4);
    const col = rgbStr(lerpRgb(p.reedColor, [0, 0, 0], hash(i * 3.9) * 0.45));
    for (let s = 0; s < gh; s++) {
      px(gx + Math.round(lean * (s / gh)), H - 1 - s, col);
      if (s % 6 === 0) px(gx + Math.round(lean * (s / gh)) + (hash(i + s) > 0.5 ? 1 : -1), H - 1 - s, col);
    }
    if (i % 5 === 0) { // cattail tip on the tallest reeds
      const tx = gx + lean;
      rect(tx, H - gh - 3, 2, 4, rgbStr(lerpRgb(p.boatWood, [40, 24, 14], 0.4)));
      px(tx, H - gh - 4, col);
    }
  }
  const fadeAlphas: readonly number[] = [0.3, 0.55, 0.8, 1];
  fadeAlphas.forEach((a, i) => { ctx.globalAlpha = a; ctx.fillStyle = p.bottomBg; ctx.fillRect(0, H - 4 + i, W, 1); });
  ctx.globalAlpha = 1;
}
