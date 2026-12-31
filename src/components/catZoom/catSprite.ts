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
import {
  drawFurLock,
  drawSoftBlob,
  drawWispStrand,
  paintFurRegion,
} from "./furRenderer";

export const SPRITE_WIDTH = 1280;
export const SPRITE_HEIGHT = 1024;
export const ZOOM_ANCHOR = { x: 890, y: 540 } as const;

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

// --- Ear outline paths (organic rounded lobes, reused for mask + inner ear) ---
function leftEarPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(295, 315);
  ctx.bezierCurveTo(280, 260, 285, 200, 298, 175);
  ctx.bezierCurveTo(320, 180, 350, 210, 375, 240);
  ctx.bezierCurveTo(390, 258, 395, 268, 395, 275);
  ctx.bezierCurveTo(355, 300, 320, 312, 295, 315);
  ctx.closePath();
}
function rightEarPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(485, 272);
  ctx.bezierCurveTo(525, 225, 565, 200, 598, 185);
  ctx.bezierCurveTo(615, 195, 612, 235, 605, 270);
  ctx.bezierCurveTo(598, 300, 592, 315, 585, 322);
  ctx.bezierCurveTo(545, 305, 505, 290, 485, 272);
  ctx.closePath();
}

// Solid base mask: every anatomical shape drawn as its own filled path.
function buildMask(palette: CatPalette): HTMLCanvasElement {
  const mask = makeCanvas(SPRITE_WIDTH, SPRITE_HEIGHT);
  const ctx = mask.getContext("2d");
  if (!ctx) return mask;
  ctx.fillStyle = palette.base;

  const ellipse = (x: number, y: number, rx: number, ry: number, rot = 0): void => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  };

  // Long torso first (so head/neck overlaps read cleanly).
  ellipse(720, 535, 225, 225); // shoulder & mid-back
  ellipse(920, 530, 245, 228); // mid-torso
  ellipse(1135, 540, 215, 220); // rear torso to right edge
  ellipse(850, 725, 240, 92); // belly fluff

  // Neck & shaggy chest mane.
  ellipse(475, 610, 175, 155);
  ellipse(385, 665, 118, 105);

  // Raised front paw + supporting right front leg.
  ellipse(355, 735, 68, 88, 0.42);
  ellipse(290, 845, 68, 54, 0.2);
  ellipse(525, 785, 74, 115, -0.08);
  ellipse(515, 895, 68, 46);

  // Ears.
  leftEarPath(ctx); ctx.fill();
  rightEarPath(ctx); ctx.fill();

  // Head: cranium, cheek ruffs, chin.
  ellipse(430, 415, 178, 158);
  ellipse(310, 465, 96, 76);
  ellipse(545, 455, 102, 80);
  ellipse(425, 540, 84, 54);

  // Generous solid bridges so every junction is gap-free (100% solid silhouette).
  ellipse(565, 365, 118, 105); // right ear-to-shoulder bridge
  ellipse(338, 560, 112, 102); // left cheek-to-chest bridge
  ellipse(435, 735, 155, 115); // chest-to-raised-paw bridge
  ellipse(575, 710, 145, 115); // chest-to-right-front-leg bridge
  ellipse(580, 475, 155, 165); // upper neck-to-torso bridge

  return mask;
}

type Flow = (x: number, y: number) => number;
const torsoFlow: Flow = (x, y) =>
  0.66 + Math.sin((x - y) * 0.0055) * 0.12 + Math.sin((x + y) * 0.0021) * 0.06;
const radialFrom = (cx: number, cy: number): Flow => (x, y) => Math.atan2(y - cy, x - cx);
const downOut = (cx: number): Flow => (x) => Math.PI / 2 + (x - cx) * 0.0016;

// White cat: pure creamy ivory / warm-taupe / snow-white body locks only —
// ginger lives solely in the soft forehead/ear-tip blobs (gingerBlobs).
function ivoryFurPalette(p: CatPalette, variant: CatVariant): CatPalette {
  if (variant !== "white") return p;
  const noGinger = (entries: readonly WeightedColor[]): readonly WeightedColor[] =>
    entries.filter(([c]) => !["#ecc59b", "#dfa974"].includes(c.toLowerCase()));
  return {
    ...p,
    shadowLocks: noGinger(p.shadowLocks),
    midLocks: noGinger(p.midLocks),
    highlightLocks: noGinger(p.highlightLocks),
    wispLocks: noGinger(p.wispLocks),
  };
}

function furPasses(
  ctx: CanvasRenderingContext2D,
  rng: () => number,
  p: CatPalette,
  cx: number, cy: number, rx: number, ry: number,
  flow: Flow,
  counts: readonly [number, number, number],
  len: readonly [readonly [number, number], readonly [number, number], readonly [number, number]],
  jitter = 0.5,
  mode: "soft" | "crisp" = "crisp",
): void {
  const base = { cx, cy, rx, ry, flowAngle: flow, angleJitter: jitter, sortByY: true };
  if (mode !== "crisp") {
    // Deep shadow & mid-tone fur (composited blurred for a velvety under-layer).
    paintFurRegion(ctx, rng, { ...base, count: counts[0]!, lengthRange: len[0]!, widthRange: [20, 38], curveRange: [-26, 26], alphaRange: [0.5, 0.85], colors: p.shadowLocks });
    paintFurRegion(ctx, rng, { ...base, count: counts[1]!, lengthRange: len[1]!, widthRange: [13, 28], curveRange: [-22, 22], alphaRange: [0.55, 0.92], colors: p.midLocks });
  }
  if (mode !== "soft") {
    // Crisp upper highlight locks (+ delicate silky wisps added per-lock by paintFurRegion).
    paintFurRegion(ctx, rng, { ...base, count: counts[2]!, lengthRange: len[2]!, widthRange: [7, 17], curveRange: [-16, 16], alphaRange: [0.45, 0.85], colors: p.highlightLocks });
  }
}

function gingerBlobs(ctx: CanvasRenderingContext2D, p: CatPalette, a: number): void {
  if (!p.gingerSoft || !p.gingerPatch) return;
  drawSoftBlob(ctx, 438, 308, 64, 38, -0.25, p.gingerSoft, 0.38 * a);
  drawSoftBlob(ctx, 446, 300, 38, 26, -0.2, p.gingerPatch, 0.34 * a);
  drawSoftBlob(ctx, 308, 205, 36, 44, 0.15, p.gingerPatch, 0.42 * a);
  drawSoftBlob(ctx, 586, 215, 34, 42, -0.15, p.gingerSoft, 0.36 * a);
  drawSoftBlob(ctx, 586, 210, 22, 30, -0.1, p.gingerPatch, 0.3 * a);
}

function buildBody(variant: CatVariant, mask: HTMLCanvasElement): HTMLCanvasElement {
  const p = CAT_PALETTES[variant];
  const body = makeCanvas(SPRITE_WIDTH, SPRITE_HEIGHT);
  const ctx = body.getContext("2d");
  if (!ctx) return body;
  const rng = mulberry32(variant === "black" ? 0xca7011 : 0x5a07ca7);

  ctx.drawImage(mask, 0, 0); // solid palette.base silhouette on transparent ground
  ctx.globalCompositeOperation = "source-atop"; // clip all paint to the mask

  // -- Volumetric shading --
  const hl = p.highlight;
  drawSoftBlob(ctx, 430, 320, 190, 95, -0.3, hl, 0.5); // crown key light
  drawSoftBlob(ctx, 940, 355, 350, 115, 0.12, hl, 0.45); // upper back
  drawSoftBlob(ctx, 700, 385, 210, 90, 0.2, hl, 0.38);
  drawSoftBlob(ctx, 300, 430, 110, 70, -0.4, hl, 0.34); // upper cheek ruffs
  drawSoftBlob(ctx, 545, 420, 115, 72, 0.35, hl, 0.34);
  drawSoftBlob(ctx, 318, 782, 95, 80, 0.4, hl, 0.4); // raised paw top
  drawSoftBlob(ctx, 530, 720, 95, 120, 0.1, hl, 0.28); // supporting leg light
  // Warm mid-tone depth waves along the torso.
  const waves: readonly (readonly [number, number, number])[] = [
    [700, 520, 0.26], [900, 565, 0.24], [1100, 545, 0.26], [855, 655, 0.22], [1030, 430, 0.2],
  ];
  for (const [x, y, a] of waves) drawSoftBlob(ctx, x, y, 230, 62, 0.62, p.warmMid, a);
  drawSoftBlob(ctx, 560, 470, 190, 80, 0.4, p.mid, 0.3);
  // Ambient occlusion.
  const ao = p.undercoat;
  drawSoftBlob(ctx, 430, 578, 115, 56, 0, ao, 0.55); // under chin/jaw
  drawSoftBlob(ctx, 585, 518, 92, 82, 0.5, ao, 0.5); // behind right cheek ruff
  drawSoftBlob(ctx, 335, 902, 120, 42, 0.15, ao, 0.45); // under raised paw
  drawSoftBlob(ctx, 405, 800, 85, 70, 0.3, ao, 0.42); // paw/chest crevice
  drawSoftBlob(ctx, 840, 752, 290, 84, 0.05, ao, 0.5); // lower belly
  drawSoftBlob(ctx, 1010, 730, 230, 75, 0.1, ao, 0.38);
  drawSoftBlob(ctx, 600, 770, 150, 70, 0, ao, 0.4); // inner legs shadow

  if (variant === "white") gingerBlobs(ctx, p, 1);

  // -- Multi-pass clumped fur, velvety layering --
  // White cat body locks use the ginger-free ivory palette (soft ginger
  // blobs on forehead/ear tips only, via gingerBlobs above/below).
  const furPalette = ivoryFurPalette(p, variant);
  const paintBodyFur = (target: CanvasRenderingContext2D, mode: "soft" | "crisp"): void => {
    // Torso & back.
    furPasses(target, rng, furPalette, 960, 550, 355, 245, torsoFlow, [850, 1050, 650],
      [[85, 155], [70, 140], [50, 110]], 0.3, mode);
    // Extra lush density around the zoom anchor.
    furPasses(target, rng, furPalette, ZOOM_ANCHOR.x, ZOOM_ANCHOR.y, 275, 205, torsoFlow, [550, 720, 460],
      [[90, 165], [75, 145], [55, 115]], 0.28, mode);
    // Belly fluff, sweeping down-back.
    furPasses(target, rng, furPalette, 850, 720, 245, 95, torsoFlow, [380, 460, 260],
      [[80, 140], [65, 120], [45, 95]], 0.35, mode);

    // Chest mane & neck: long cascading downward/outward locks.
    furPasses(target, rng, furPalette, 450, 625, 185, 165, downOut(450), [480, 560, 320],
      [[110, 195], [95, 175], [65, 130]], 0.45, mode);

    // Head & cheek ruffs radiating from the nose bridge (422, 435).
    furPasses(target, rng, furPalette, 430, 425, 195, 175, radialFrom(422, 435), [620, 700, 380],
      [[75, 140], [60, 120], [42, 90]], 0.5, mode);
    furPasses(target, rng, furPalette, 310, 465, 100, 80, radialFrom(422, 435), [220, 240, 120],
      [[80, 140], [65, 120], [45, 90]], 0.5, mode);
    furPasses(target, rng, furPalette, 545, 455, 105, 84, radialFrom(422, 435), [220, 240, 120],
      [[80, 140], [65, 120], [45, 90]], 0.5, mode);
    furPasses(target, rng, furPalette, 425, 535, 90, 58, downOut(425), [160, 180, 90],
      [[70, 120], [55, 100], [40, 75]], 0.5, mode);
    // Ears fur (shorter, sweeping up/out).
    furPasses(target, rng, furPalette, 340, 250, 62, 78, radialFrom(360, 300), [140, 160, 70],
      [[55, 105], [45, 90], [32, 65]], 0.5, mode);
    furPasses(target, rng, furPalette, 545, 255, 62, 78, radialFrom(520, 300), [140, 160, 70],
      [[55, 105], [45, 90], [32, 65]], 0.5, mode);

    // Raised paw & front legs: downward-sweeping plush locks.
    furPasses(target, rng, furPalette, 345, 790, 105, 150, downOut(330), [260, 300, 160],
      [[75, 135], [60, 115], [42, 85]], 0.45, mode);
    furPasses(target, rng, furPalette, 520, 820, 95, 150, downOut(520), [240, 280, 150],
      [[75, 135], [60, 115], [42, 85]], 0.45, mode);
  };

  // Velvety soft layer: deep shadow & mid-tone passes on a temporary
  // offscreen canvas, blurred onto the masked body (still source-atop).
  const softCanvas = makeCanvas(SPRITE_WIDTH, SPRITE_HEIGHT);
  const softCtx = softCanvas.getContext("2d");
  if (softCtx) {
    paintBodyFur(softCtx, "soft");
    ctx.filter = "blur(1.6px)";
    ctx.drawImage(softCanvas, 0, 0);
    ctx.filter = "none";
  } else {
    paintBodyFur(ctx, "soft");
  }

  // Crisp upper highlight locks & delicate silky wisps on top, unblurred.
  paintBodyFur(ctx, "crisp");

  if (variant === "white") gingerBlobs(ctx, p, 0.55); // soft re-glaze over fur

  ctx.globalCompositeOperation = "source-over";
  return body;
}

// Tapered whisker with a smooth fade to transparent at the tip.
function drawWhisker(
  ctx: CanvasRenderingContext2D,
  x0: number, y0: number, len: number, angle: number, curve: number, width: number, color: string,
): void {
  const ex = x0 + Math.cos(angle) * len;
  const ey = y0 + Math.sin(angle) * len + curve * 0.4;
  const cxp = x0 + Math.cos(angle) * len * 0.5 - Math.sin(angle) * curve;
  const cyp = y0 + Math.sin(angle) * len * 0.5 + Math.cos(angle) * curve;
  const grad = ctx.createLinearGradient(x0, y0, ex, ey);
  grad.addColorStop(0, hexToRgba(color, 0.95));
  grad.addColorStop(0.7, hexToRgba(color, 0.55));
  grad.addColorStop(1, hexToRgba(color, 0));
  const steps = 14;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const px = u * u * x0 + 2 * u * t * cxp + t * t * ex;
    const py = u * u * y0 + 2 * u * t * cyp + t * t * ey;
    const tx = 2 * u * (cxp - x0) + 2 * t * (ex - cxp);
    const ty = 2 * u * (cyp - y0) + 2 * t * (ey - cyp);
    const m = Math.hypot(tx, ty) || 1;
    const hw = (width / 2) * (1 - t) + 0.15;
    left.push([px - (ty / m) * hw, py + (tx / m) * hw]);
    right.push([px + (ty / m) * hw, py - (tx / m) * hw]);
  }
  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(left[0]![0], left[0]![1]);
  for (const pt of left) ctx.lineTo(pt[0], pt[1]);
  for (let i = right.length - 1; i >= 0; i -= 1) ctx.lineTo(right[i]![0], right[i]![1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawInnerEars(ctx: CanvasRenderingContext2D, p: CatPalette, rng: () => number): void {
  const inner = (
    build: () => void,
  ): void => {
    ctx.save();
    build();
    const g = ctx.createLinearGradient(0, 310, 0, 180);
    g.addColorStop(0, p.earInnerDark);
    g.addColorStop(1, p.earInnerLight);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  };
  inner(() => {
    ctx.beginPath();
    ctx.moveTo(308, 298);
    ctx.quadraticCurveTo(296, 238, 312, 202);
    ctx.quadraticCurveTo(328, 193, 349, 215);
    ctx.quadraticCurveTo(378, 250, 382, 278);
    ctx.quadraticCurveTo(345, 298, 308, 298);
    ctx.closePath();
  });
  inner(() => {
    ctx.beginPath();
    ctx.moveTo(500, 282);
    ctx.quadraticCurveTo(530, 225, 575, 205);
    ctx.quadraticCurveTo(596, 210, 591, 242);
    ctx.quadraticCurveTo(586, 286, 573, 306);
    ctx.quadraticCurveTo(535, 291, 500, 282);
    ctx.closePath();
  });
  drawSoftBlob(ctx, 340, 255, 42, 52, 0.1, p.earInnerDark, 0.35);
  drawSoftBlob(ctx, 548, 256, 42, 50, -0.1, p.earInnerDark, 0.35);
  // Organic ear tufts: 8 gently curved, varying-length wispy strands per
  // ear fanning from the lower inner-ear rim upward/inward, feathering
  // softly into the surrounding head fur (no straight parallel lines).
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const len = 52 + Math.sin(t * Math.PI) * 48 + rng() * 18; // mid strands longest
    drawWispStrand(ctx, 314 + t * 62 + (rng() - 0.5) * 6, 296 - t * 10 + (rng() - 0.5) * 5, len,
      -1.85 + t * 0.95 + (rng() - 0.5) * 0.22, (rng() - 0.5) * 34, 1.3 + rng() * 1.4, p.earTuft, 0.42 + rng() * 0.28);
    drawWispStrand(ctx, 570 - t * 62 + (rng() - 0.5) * 6, 300 - t * 12 + (rng() - 0.5) * 5, len,
      -1.26 - t * 0.95 + (rng() - 0.5) * 0.22, (rng() - 0.5) * 34, 1.3 + rng() * 1.4, p.earTuft, 0.42 + rng() * 0.28);
  }
}

function drawFace(ctx: CanvasRenderingContext2D, p: CatPalette, variant: CatVariant): void {
  const faceCx = 422;

  // Muzzle puffs (same fur tones as the face, never white) + cheek blush.
  drawSoftBlob(ctx, 392, 470, 54, 34, -0.12, p.mid, 0.5);
  drawSoftBlob(ctx, 452, 470, 54, 34, 0.12, p.mid, 0.5);
  drawSoftBlob(ctx, 392, 464, 38, 24, -0.12, p.highlight, 0.34);
  drawSoftBlob(ctx, 452, 464, 38, 24, 0.12, p.highlight, 0.34);
  drawSoftBlob(ctx, 348, 472, 38, 26, 0, p.cheekBlush, 0.2);
  drawSoftBlob(ctx, 496, 472, 38, 26, 0, p.cheekBlush, 0.2);

  // Happy squinting eyes: shadowed socket, tapered crescent lid, fur highlight above.
  const eye = (cx: number, cy: number, flip: number): void => {
    drawSoftBlob(ctx, cx, cy + 9, 58, 28, 0, p.eyeCrease, 0.3);
    ctx.save();
    ctx.strokeStyle = hexToRgba(p.eyeCrease, 0.9);
    ctx.lineCap = "round";
    // Filled tapered crescent, thick at centre, outer corner upturned.
    ctx.beginPath();
    ctx.moveTo(cx - 44 * flip, cy + 7);
    ctx.quadraticCurveTo(cx, cy - 30, cx + 42 * flip, cy - 5 - 4 * flip);
    ctx.quadraticCurveTo(cx, cy - 12, cx - 44 * flip, cy + 7);
    ctx.closePath();
    ctx.fillStyle = hexToRgba(p.eyeCrease, 0.92);
    ctx.fill();
    // Lighter lid-fur highlight just above the crease (reads on black fur).
    ctx.beginPath();
    ctx.moveTo(cx - 40 * flip, cy - 2);
    ctx.quadraticCurveTo(cx, cy - 34, cx + 38 * flip, cy - 12 - 4 * flip);
    ctx.strokeStyle = hexToRgba(p.eyeLidHighlight, variant === "black" ? 0.55 : 0.7);
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.restore();
  };
  eye(352, 405, 1); // left: outer corner is the left end, upturned via flip handled in path
  eye(492, 402, -1);

  // Nose: sculpted glossy heart/triangle.
  ctx.save();
  const noseGrad = ctx.createLinearGradient(0, 436, 0, 470);
  noseGrad.addColorStop(0, p.noseBase);
  noseGrad.addColorStop(1, p.noseShadow);
  ctx.beginPath();
  ctx.moveTo(faceCx, 439);
  ctx.bezierCurveTo(faceCx - 16, 433, faceCx - 26, 442, faceCx - 20, 452);
  ctx.bezierCurveTo(faceCx - 14, 462, faceCx - 5, 468, faceCx, 470);
  ctx.bezierCurveTo(faceCx + 5, 468, faceCx + 14, 462, faceCx + 20, 452);
  ctx.bezierCurveTo(faceCx + 26, 442, faceCx + 16, 433, faceCx, 439);
  ctx.closePath();
  ctx.fillStyle = noseGrad;
  ctx.fill();
  ctx.fillStyle = hexToRgba(p.noseShadow, 0.5);
  for (const nx of [faceCx - 10, faceCx + 10]) {
    ctx.beginPath();
    ctx.ellipse(nx, 457, 5.5, 3.4, nx < faceCx ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hexToRgba(p.noseHighlight, 0.95);
  ctx.beginPath();
  ctx.ellipse(faceCx - 8, 447, 5.5, 3.2, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Open laughing mouth.
  const mouthPath = (): void => {
    ctx.beginPath();
    ctx.moveTo(372, 493);
    ctx.quadraticCurveTo(faceCx, 514, 472, 493);
    ctx.quadraticCurveTo(468, 535, faceCx, 562);
    ctx.quadraticCurveTo(376, 535, 372, 493);
    ctx.closePath();
  };
  ctx.save();
  mouthPath();
  const mouthGrad = ctx.createRadialGradient(faceCx, 532, 4, faceCx, 528, 58);
  mouthGrad.addColorStop(0, p.mouthDeep);
  mouthGrad.addColorStop(0.7, p.mouthMid);
  mouthGrad.addColorStop(1, p.mouthMid);
  ctx.fillStyle = mouthGrad;
  ctx.fill();
  ctx.clip();
  // Tiny lower tooth rim along the bottom of the cavity.
  ctx.fillStyle = "rgba(255, 241, 214, 0.8)";
  ctx.beginPath();
  ctx.ellipse(faceCx, 560, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tongue nestled in the lower half.
  const tongueGrad = ctx.createLinearGradient(0, 526, 0, 564);
  tongueGrad.addColorStop(0, p.tongueHighlight);
  tongueGrad.addColorStop(0.45, p.tongue);
  tongueGrad.addColorStop(1, p.tongue);
  ctx.beginPath();
  ctx.moveTo(390, 544);
  ctx.quadraticCurveTo(faceCx, 522, 454, 544);
  ctx.quadraticCurveTo(450, 562, faceCx, 563);
  ctx.quadraticCurveTo(394, 562, 390, 544);
  ctx.closePath();
  ctx.fillStyle = tongueGrad;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(p.mouthMid, 0.45);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(faceCx, 534);
  ctx.quadraticCurveTo(faceCx + 2, 548, faceCx, 558);
  ctx.stroke();
  ctx.fillStyle = hexToRgba(p.tongueHighlight, 0.75);
  ctx.beginPath();
  ctx.ellipse(faceCx - 14, 542, 13, 6, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Two small rounded upper fangs (translucent warm ivory, soft tips).
  for (const fx of [398, 446]) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = "#fff1d6";
    ctx.beginPath();
    ctx.moveTo(fx - 8, 500);
    ctx.quadraticCurveTo(fx, 494, fx + 8, 500);
    ctx.quadraticCurveTo(fx + 6, 514, fx, 522);
    ctx.quadraticCurveTo(fx - 6, 514, fx - 8, 500);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Upper lip line + philtrum groove.
  ctx.save();
  ctx.strokeStyle = hexToRgba(p.eyeCrease, variant === "black" ? 0.85 : 0.6);
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(372, 493);
  ctx.quadraticCurveTo(faceCx, 514, 472, 493);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(faceCx, 470);
  ctx.quadraticCurveTo(faceCx + 1, 484, faceCx, 498);
  ctx.stroke();
  // Gentle mouth-corner creases.
  ctx.lineWidth = 2;
  for (const s of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(faceCx + s * 50, 492);
    ctx.quadraticCurveTo(faceCx + s * 60, 496, faceCx + s * 64, 503);
    ctx.stroke();
  }
  ctx.restore();

  // Whiskers: 6 long per side from the muzzle puffs + 3 brow whiskers per eye.
  const spread = [-0.32, -0.19, -0.06, 0.07, 0.2, 0.33];
  const lens = [150, 185, 205, 200, 175, 140];
  for (let i = 0; i < 6; i += 1) {
    const dy = (i - 2.5) * 7;
    const arc = 10 + Math.abs(i - 2.5) * 4;
    drawWhisker(ctx, 384, 462 + dy, lens[i]!, Math.PI + spread[i]! + 0.06, arc, 2.6, p.whiskerMain);
    drawWhisker(ctx, 460, 462 + dy, lens[i]!, -spread[i]! - 0.06, arc, 2.6, p.whiskerMain);
  }
  for (let i = 0; i < 3; i += 1) {
    const a = -0.5 + i * 0.28;
    drawWhisker(ctx, 345, 382 - i * 3, 78 - i * 8, Math.PI + 0.9 + a * 0.4, 8, 1.8, p.whiskerSoft);
    drawWhisker(ctx, 500, 379 - i * 3, 78 - i * 8, -0.9 - a * 0.4, 8, 1.8, p.whiskerSoft);
  }
}

// Mask-derived edge fur: scan the actual mask silhouette for boundary
// points and grow fur only there, so locks never float across empty air
// between separate body parts (concavities stay clean).
function paintMaskEdgeFur(
  ctx: CanvasRenderingContext2D,
  mask: HTMLCanvasElement,
  palette: CatPalette,
  rng: () => number,
): void {
  const maskCtx = mask.getContext("2d");
  if (!maskCtx) return;
  const data = maskCtx.getImageData(0, 0, SPRITE_WIDTH, SPRITE_HEIGHT).data;
  const alphaAt = (px: number, py: number): number => {
    if (px < 0 || py < 0 || px >= SPRITE_WIDTH || py >= SPRITE_HEIGHT) return 0;
    return data[(py * SPRITE_WIDTH + px) * 4 + 3] ?? 0;
  };

  const lockColors: readonly WeightedColor[] = [...palette.midLocks, ...palette.highlightLocks];
  // Down-right sweep (matches torso flow) blended into the outward normal.
  const sweepAngle = 0.66;
  const sweepX = Math.cos(sweepAngle);
  const sweepY = Math.sin(sweepAngle);

  for (let y = 8; y <= SPRITE_HEIGHT - 12; y += 6) {
    for (let x = 8; x <= SPRITE_WIDTH - 12; x += 6) {
      if (x > SPRITE_WIDTH - 24) continue; // keep torso flush with right edge
      if (alphaAt(x, y) < 128) continue;
      const isBoundary =
        alphaAt(x - 6, y) < 64 || alphaAt(x + 6, y) < 64 ||
        alphaAt(x, y - 6) < 64 || alphaAt(x, y + 6) < 64;
      if (!isBoundary) continue;

      // Outward normal: sum (-d * alpha) over an 8-neighbor ring, r=10px.
      let nx = 0;
      let ny = 0;
      for (const dy of [-10, 0, 10]) {
        for (const dx of [-10, 0, 10]) {
          if (dx === 0 && dy === 0) continue;
          const a = alphaAt(x + dx, y + dy);
          nx += -dx * a;
          ny += -dy * a;
        }
      }
      const mag = Math.hypot(nx, ny);
      if (mag <= 0) continue;
      nx /= mag;
      ny /= mag;

      const outwardAngle = Math.atan2(ny, nx);
      const blendedAngle = Math.atan2(
        0.72 * ny + 0.28 * sweepY,
        0.72 * nx + 0.28 * sweepX,
      );

      // Soft feathered edge blob, slightly inset into the body.
      drawSoftBlob(
        ctx,
        x - nx * 6,
        y - ny * 6,
        lerp(16, 24, rng()),
        lerp(11, 17, rng()),
        outwardAngle,
        rng() < 0.5 ? palette.base : palette.mid,
        lerp(0.55, 0.75, rng()),
      );

      // 1-2 slender fur locks starting inset inside the silhouette.
      const lockCount = rng() < 0.5 ? 1 : 2;
      for (let i = 0; i < lockCount; i += 1) {
        drawFurLock(
          ctx,
          x - nx * 12,
          y - ny * 12,
          lerp(24, 46, rng()),
          lerp(6, 12, rng()),
          blendedAngle + (rng() - 0.5) * 0.35,
          (rng() - 0.5) * 14,
          pickWeighted(rng, lockColors),
          lerp(0.48, 0.78, rng()),
        );
      }

      // Occasional delicate long wispy guard hair.
      if (rng() < 0.45) {
        drawWispStrand(
          ctx,
          x - nx * 8,
          y - ny * 8,
          lerp(22, 46, rng()),
          blendedAngle + (rng() - 0.5) * 0.3,
          (rng() - 0.5) * 14,
          lerp(1.0, 2.1, rng()),
          pickWeighted(rng, palette.wispLocks),
          lerp(0.3, 0.58, rng()),
        );
      }
    }
  }
}

export function createCatSprite(variant: CatVariant): HTMLCanvasElement {
  const canvas = makeCanvas(SPRITE_WIDTH, SPRITE_HEIGHT);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const p = CAT_PALETTES[variant];
  const rng = mulberry32(variant === "black" ? 0xca7202 : 0x5a07ca8);

  const mask = buildMask(p);
  const body = buildBody(variant, mask);
  ctx.drawImage(body, 0, 0);

  // Edge fur grown from the real mask boundary (ivory palette for the
  // white cat, so no orange flecks at the silhouette edge).
  const furPalette = ivoryFurPalette(p, variant);
  paintMaskEdgeFur(ctx, mask, furPalette, rng);

  drawInnerEars(ctx, p, rng);
  drawFace(ctx, p, variant);

  return canvas;
}
