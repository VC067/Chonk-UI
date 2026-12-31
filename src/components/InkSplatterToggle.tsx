import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { Moon, Sun } from "lucide-react";

export interface InkSplatterToggleProps {
  theme: "light" | "dark";
  onToggle: (nextTheme: "light" | "dark") => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
}

type Theme = "light" | "dark";
type ToggleSize = NonNullable<InkSplatterToggleProps["size"]>;

interface ActiveInkAnimation {
  x: number;
  y: number;
  nextTheme: Theme;
  isDarkInk: boolean;
}

interface InkSplatterCanvasProps {
  x: number;
  y: number;
  isDarkInk: boolean;
  onMidpoint: () => void;
  onComplete: () => void;
}

interface WebGlRenderer {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  positionLocation: number;
}

/**
 * One tapered capsule segment. A is the thick root end, B is the thin tip
 * end. As the local window [start, start + dur] of overall progress plays,
 * the tip travels A -> B with a cubic ease-out while the radii scale in.
 */
interface SegSpec {
  ax: number;
  ay: number;
  rA: number;
  start: number;
  bx: number;
  by: number;
  rB: number;
  dur: number;
}

/** One splatter droplet sitting just ahead of a leading tendril path. */
interface DropSpec {
  x: number;
  y: number;
  radius: number;
  start: number;
}

interface PrimaryTendril {
  mid: { x: number; y: number };
  tip: { x: number; y: number };
  seg1Len: number;
  seg2Len: number;
  totalLen: number;
  seg1Start: number;
  seg1Dur: number;
  seg2Start: number;
  seg2Dur: number;
}

const EXPANSION_MS = 860;
const MIDPOINT_MS = 815;
const TOTAL_MS = 1120;
// 12 primary tendrils x 2 segments + 16 branching offshoots = 40 segments.
const MAX_SEGS = 40;
const MAX_DROPS = 16;

const sizeClasses: Record<ToggleSize, string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
};

const iconSizes: Record<ToggleSize, number> = {
  sm: 16,
  md: 20,
  lg: 24,
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep01(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Smallest signed difference from "from" to "to", wrapped to (-PI, PI]. */
function wrapAngleDiff(diff: number): number {
  return Math.atan2(Math.sin(diff), Math.cos(diff));
}

/** Distance from (x, y) to the viewport edge along "angle". */
function rayExitDistance(
  angle: number,
  x: number,
  y: number,
  width: number,
  height: number,
): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const distX = dx > 0 ? (width - x) / dx : dx < 0 ? x / -dx : Infinity;
  const distY = dy > 0 ? (height - y) / dy : dy < 0 ? y / -dy : Infinity;
  return Math.min(distX, distY);
}

function createSeededRandom(seedInput: number): () => number {
  let state = seedInput >>> 0;
  if (state === 0) state = 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Point at fraction "fraction" of a primary tendril total polyline length,
 * together with the local direction of travel there and the overall
 * progress time at which the leading tip passes that point. Segment travel
 * in the shader is cubic ease-out, so the time a fraction f of a segment
 * is reached inverts ease = 1 - (1 - lt)^3 as lt = 1 - (1 - f)^(1/3).
 */
function pointAlongPrimary(
  tendril: PrimaryTendril,
  fraction: number,
): { x: number; y: number; dirAngle: number; time: number } {
  const f = clamp01(fraction);
  const distance = f * tendril.totalLen;
  if (distance <= tendril.seg1Len) {
    const local = tendril.seg1Len > 0 ? distance / tendril.seg1Len : 0;
    return {
      x: tendril.mid.x * local,
      y: tendril.mid.y * local,
      dirAngle: Math.atan2(tendril.mid.y, tendril.mid.x),
      time: tendril.seg1Start + tendril.seg1Dur * (1 - Math.pow(1 - clamp01(local), 1 / 3)),
    };
  }
  const local = tendril.seg2Len > 0 ? (distance - tendril.seg1Len) / tendril.seg2Len : 0;
  return {
    x: lerp(tendril.mid.x, tendril.tip.x, local),
    y: lerp(tendril.mid.y, tendril.tip.y, local),
    dirAngle: Math.atan2(tendril.tip.y - tendril.mid.y, tendril.tip.x - tendril.mid.x),
    time: tendril.seg2Start + tendril.seg2Dur * (1 - Math.pow(1 - clamp01(local), 1 / 3)),
  };
}

/**
 * Core wave radius at a given progress, mirrored exactly in the fragment
 * shader: slow growth 0.02*unit -> 0.13*unit over 0..0.52, then a smooth
 * acceleration out to 1.42*unit over 0.50..0.95 using
 * pow(smoothstep(0.48, 0.95, progress), 1.75), blended so the radius is
 * strictly monotonic in progress.
 */
function coreRadiusAt(progress: number, unit: number): number {
  const early = lerp(0.02 * unit, 0.13 * unit, smoothstep01(progress / 0.52));
  const late = lerp(0.13 * unit, 1.42 * unit, Math.pow(smoothstep01((progress - 0.48) / (0.95 - 0.48)), 1.75));
  return lerp(early, late, smoothstep01((progress - 0.48) / (0.58 - 0.48)));
}

const vertexShaderSource = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const fragmentShaderSource = `
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;

uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uScale;
uniform float uProgress;
uniform float uDarkInk;
uniform float uFade;
uniform vec2 uSeed;
uniform float uFarthest;
uniform float uAa;

uniform vec4 uSegA[${MAX_SEGS}];
uniform vec4 uSegB[${MAX_SEGS}];
uniform vec4 uDrop[${MAX_DROPS}];

float hashNoise(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hashNoise(i);
  float b = hashNoise(i + vec2(1.0, 0.0));
  float c = hashNoise(i + vec2(0.0, 1.0));
  float d = hashNoise(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotation = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    value += amplitude * valueNoise(p);
    p = rotation * p * 2.02 + vec2(19.19, 7.13);
    amplitude *= 0.5;
  }
  return value / 0.875;
}

float ridgedFbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotation = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    float n = valueNoise(p);
    float r = 1.0 - abs(2.0 * n - 1.0);
    value += amplitude * r;
    p = rotation * p * 2.03 + vec2(17.31, 9.17);
    amplitude *= 0.5;
  }
  return value / 0.875;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 p = css - uCenter;

  float originFade = smoothstep(0.0, 0.20 * uFarthest, length(p));
  vec2 wp1 = p * (3.8 / uFarthest) + uSeed * 3.17;
  vec2 warp1 = vec2(fbm(wp1), fbm(wp1 + vec2(11.31, 7.97))) - 0.5;
  vec2 wp2 = p * (14.0 / uFarthest) + uSeed * 9.41 + vec2(4.71, 2.29);
  vec2 warp2 = vec2(fbm(wp2), fbm(wp2 + vec2(5.39, 9.17))) - 0.5;
  vec2 q = p + warp1 * (0.072 * uFarthest) * originFade + warp2 * (0.022 * uFarthest);

  float bead = (fbm(q * (10.5 / uFarthest) + uSeed * 0.7) - 0.5) * 0.014 * uFarthest;

  float kSmin = 0.018 * uFarthest;
  float swell = 1.0 + 3.6 * smoothstep(0.58, 0.95, uProgress);
  float sdf = 10000.0;

  for (int i = 0; i < ${MAX_SEGS}; i++) {
    vec4 segA = uSegA[i];
    vec4 segB = uSegB[i];
    if (uProgress <= segA.w) continue;
    float lt = clamp((uProgress - segA.w) / max(segB.w, 0.001), 0.0, 1.0);
    float ease = 1.0 - pow(1.0 - lt, 3.0);
    vec2 curB = mix(segA.xy, segB.xy, ease);
    float grow = smoothstep(0.0, 0.25, lt) * swell;
    float rAeff = segA.z * grow;
    float rBeff = segB.z * grow;
    vec2 ba = curB - segA.xy;
    float hSeg = clamp(dot(q - segA.xy, ba) / max(dot(ba, ba), 0.001), 0.0, 1.0);
    float radiusAt = mix(rAeff, rBeff, hSeg);
    float dSeg = length(q - (segA.xy + ba * hSeg)) - radiusAt - bead;
    sdf = smin(sdf, dSeg, kSmin);
  }

  for (int i = 0; i < ${MAX_DROPS}; i++) {
    vec4 dr = uDrop[i];
    if (uProgress <= dr.w) continue;
    float dt = clamp((uProgress - dr.w) / 0.10, 0.0, 1.0);
    float dDrop = length(q - dr.xy) - dr.z * smoothstep(0.0, 1.0, dt);
    sdf = smin(sdf, dDrop, kSmin);
  }

  float coreEarly = mix(0.02 * uFarthest, 0.13 * uFarthest, smoothstep(0.0, 0.52, uProgress));
  float coreLate = mix(0.13 * uFarthest, 1.42 * uFarthest, pow(smoothstep(0.48, 0.95, uProgress), 1.75));
  float coreR = mix(coreEarly, coreLate, smoothstep(0.48, 0.58, uProgress));
  float coreNoiseFade = 1.0 - smoothstep(0.88, 0.94, uProgress);
  float coreNoise = ((fbm(q * (2.6 / uFarthest) + uSeed) - 0.5) * 0.34 * uFarthest + (fbm(q * (7.5 / uFarthest) - uSeed * 1.3) - 0.5) * 0.12 * uFarthest + sin(atan(q.y, q.x) * 5.0 + uSeed.x * 2.0) * 0.055 * uFarthest) * coreNoiseFade;
  float dCore = length(q) - (coreR + coreNoise);
  sdf = smin(sdf, dCore, kSmin);

  float d = sdf;
  float inkAlpha = smoothstep(-uAa, uAa, -d);

  vec2 wp = q * (10.0 / uFarthest) + uSeed * 7.31;
  float ridge = ridgedFbm(wp);
  float h = smoothstep(0.0, 22.0, -d) * (1.0 + 0.30 * ridge);

  float hx = 0.0;
  float hy = 0.0;
#ifdef GL_OES_standard_derivatives
  hx = dFdx(h);
  hy = dFdy(h);
#endif

  vec3 N = normalize(vec3(-hx * 24.0, -hy * 24.0, 1.0));
  vec3 L = normalize(vec3(-0.42, 0.62, 0.72));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float diff = clamp(dot(N, L), 0.0, 1.0);
  float spec = pow(max(dot(N, H), 0.0), 58.0);
  float grad = clamp(length(vec2(hx, hy)) * 26.0, 0.0, 1.0);
  float insideMask = smoothstep(0.0, 6.0, -d);
  float settleFade = 1.0 - smoothstep(0.76, 0.90, uProgress);

  vec3 baseDark = vec3(0.0353, 0.0353, 0.0431);
  vec3 baseLight = vec3(0.9804, 0.9804, 0.9804);
  vec3 inkCol = mix(baseLight, baseDark, uDarkInk);

  vec3 crestDark = vec3(0.55, 0.68, 0.92);
  float crestDarkAmt = spec * grad * 0.58 * settleFade * insideMask;
  inkCol += crestDark * crestDarkAmt * uDarkInk;
  inkCol += vec3(0.038, 0.044, 0.062) * diff * grad * settleFade * insideMask * uDarkInk;

  vec3 slate = vec3(0.72, 0.78, 0.88);
  float bevelAmt = (1.0 - diff) * 0.38 * settleFade * insideMask * (0.25 + 0.75 * grad);
  inkCol = mix(inkCol, slate, bevelAmt * (1.0 - uDarkInk));
  float crestLightAmt = spec * grad * 0.85 * settleFade * insideMask;
  inkCol += vec3(1.0, 1.0, 1.0) * crestLightAmt * (1.0 - uDarkInk);

  float shadowFade = 1.0 - smoothstep(0.78, 0.90, uProgress);
  float shadowA = exp(-max(d, 0.0) / 5.2) * 0.22 * shadowFade;
  float totalAlpha = clamp(inkAlpha + shadowA * (1.0 - inkAlpha), 0.0, 1.0);

  float a = totalAlpha * uFade;
  vec3 premult = inkCol * inkAlpha * uFade;
  gl_FragColor = vec4(premult, a);
}
`;

function InkSplatterCanvas({
  x,
  y,
  isDarkInk,
  onMidpoint,
  onComplete,
}: InkSplatterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const midpointRef = useRef(onMidpoint);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    midpointRef.current = onMidpoint;
  }, [onMidpoint]);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const startedAt = performance.now();
    let rafId = 0;
    let midpointCalled = false;
    let completed = false;

    const callMidpoint = () => {
      if (midpointCalled || completed) return;
      midpointCalled = true;
      midpointRef.current();
    };

    const callComplete = () => {
      if (completed) return;
      completed = true;
      completeRef.current();
    };

    const midpointTimer = window.setTimeout(callMidpoint, MIDPOINT_MS);
    const completeTimer = window.setTimeout(callComplete, TOTAL_MS);

    const cssWidth = Math.max(1, window.innerWidth);
    const cssHeight = Math.max(1, window.innerHeight);
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(cssWidth * scale);
    canvas.height = Math.round(cssHeight * scale);
    canvas.style.opacity = "1";

    const farthestCorner = Math.max(
      Math.hypot(x, y),
      Math.hypot(cssWidth - x, y),
      Math.hypot(x, cssHeight - y),
      Math.hypot(cssWidth - x, cssHeight - y),
    );
    const callSeed = ((Math.round(x) + 1) * 73856093) ^ ((Math.round(y) + 1) * 19349663);
    const random = createSeededRandom(callSeed >>> 0);

    // --- Geometry layout, deterministic per click (CSS px offsets from
    // the click; unit is the farthest-corner distance). 12 primary
    // tendrils x 2 tapered segments, 16 branching offshoots (1 segment
    // each) and 16 droplets = MAX_SEGS segments + MAX_DROPS droplets.
    const unit = farthestCorner;
    const segs: SegSpec[] = [];
    const primaries: PrimaryTendril[] = [];

    const globalRotation = random() * Math.PI * 2;
    const centerAngle = Math.atan2(cssHeight / 2 - y, cssWidth / 2 - x);

    for (let i = 0; i < 12; i += 1) {
      let angle = globalRotation + (i / 12) * Math.PI * 2 + (random() - 0.5) * 0.42;
      // Bias toward angles travelling into the viewport interior, more
      // strongly when the raw ray would exit through a nearby edge, so
      // tendrils are not wasted offscreen on corner or edge clicks.
      const rawExit = rayExitDistance(angle, x, y, cssWidth, cssHeight);
      const shortness = clamp01(1 - rawExit / (unit * 0.85));
      const bias = 0.18 + shortness * 0.55;
      angle += wrapAngleDiff(centerAngle - angle) * bias;
      angle += (random() - 0.5) * 0.12;

      const exitDistance = rayExitDistance(angle, x, y, cssWidth, cssHeight);
      let length = unit * (0.72 + random() * 0.53);
      if (exitDistance * 1.06 > length) {
        length = Math.min(unit * 1.25, Math.max(length, exitDistance * 1.06));
      }

      const bendMid = (random() - 0.5) * 0.62;
      const bendSign = random() < 0.5 ? -1 : 1;
      const bendTip = bendMid + bendSign * (0.35 + random() * 0.43);
      const midDist = length * (0.36 + random() * 0.16);
      const mid = {
        x: Math.cos(angle + bendMid) * midDist,
        y: Math.sin(angle + bendMid) * midDist,
      };
      const tipRemain = length - midDist;
      const tip = {
        x: mid.x + Math.cos(angle + bendTip) * tipRemain,
        y: mid.y + Math.sin(angle + bendTip) * tipRemain,
      };

      const r0 = unit * (0.022 + random() * 0.012);
      const rMid = unit * (0.01 + random() * 0.005);
      const rTip = unit * (0.0025 + random() * 0.002);

      const seg1Start = random() * 0.14;
      const speedScale = 0.85 + random() * 0.45;
      let seg1Dur = (0.26 + random() * 0.14) * speedScale;
      if (seg1Start + seg1Dur > 0.9) seg1Dur = Math.max(0.18, 0.9 - seg1Start);
      const seg2Start = seg1Start + seg1Dur * 0.62;
      let seg2Dur = (0.3 + random() * 0.16) * speedScale;
      if (seg2Start + seg2Dur > 0.94) seg2Dur = Math.max(0.18, 0.94 - seg2Start);

      segs.push({ ax: 0, ay: 0, rA: r0, start: seg1Start, bx: mid.x, by: mid.y, rB: rMid, dur: seg1Dur });
      segs.push({ ax: mid.x, ay: mid.y, rA: rMid, start: seg2Start, bx: tip.x, by: tip.y, rB: rTip, dur: seg2Dur });

      const seg1Len = Math.hypot(mid.x, mid.y);
      const seg2Len = Math.hypot(tip.x - mid.x, tip.y - mid.y);
      primaries.push({
        mid,
        tip,
        seg1Len,
        seg2Len,
        totalLen: seg1Len + seg2Len,
        seg1Start,
        seg1Dur,
        seg2Start,
        seg2Dur,
      });
    }

    // Branching offshoots: 16 single tapered segments forking off the
    // primary tendrils 25%..75% along the parent, diverging at a sharp
    // organic angle of 24..58 degrees, starting shortly after the
    // parent front passes the fork.
    const parentOrder = primaries.map((_, index) => index);
    for (let i = parentOrder.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const held = parentOrder[i];
      parentOrder[i] = parentOrder[j];
      parentOrder[j] = held;
    }
    for (let b = 0; b < 16; b += 1) {
      const parent = primaries[parentOrder[b % parentOrder.length] as number] as PrimaryTendril;
      const atFork = pointAlongPrimary(parent, 0.25 + random() * 0.5);
      const side = random() < 0.5 ? -1 : 1;
      const branchAngle = atFork.dirAngle + side * (0.419 + random() * 0.593);
      const branchLen = unit * (0.2 + random() * 0.26);
      const branchTipAngle = branchAngle + (random() - 0.5) * 0.3;
      const branchTip = {
        x: atFork.x + Math.cos(branchTipAngle) * branchLen,
        y: atFork.y + Math.sin(branchTipAngle) * branchLen,
      };
      let dur = 0.22 + random() * 0.18;
      const start = clamp01(atFork.time + 0.025 + random() * 0.05);
      if (start + dur > 0.95) dur = Math.max(0.16, 0.95 - start);
      segs.push({
        ax: atFork.x,
        ay: atFork.y,
        rA: unit * (0.01 + random() * 0.005),
        start,
        bx: branchTip.x,
        by: branchTip.y,
        rB: unit * (0.002 + random() * 0.002),
        dur,
      });
    }

    // Splatter droplets: 16 irregular beads near and slightly ahead of
    // the leading tendril paths, appearing shortly before the front
    // reaches them so the advancing ink absorbs them seamlessly.
    const dropParentOrder = primaries.map((_, index) => index);
    for (let i = dropParentOrder.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const held = dropParentOrder[i];
      dropParentOrder[i] = dropParentOrder[j];
      dropParentOrder[j] = held;
    }
    const drops: DropSpec[] = [];
    for (let d = 0; d < MAX_DROPS; d += 1) {
      const parent = primaries[dropParentOrder[d % dropParentOrder.length] as number] as PrimaryTendril;
      let placed: DropSpec | null = null;
      for (let attempt = 0; attempt < 10 && !placed; attempt += 1) {
        const at = pointAlongPrimary(parent, 0.4 + random() * 0.58);
        const perpAngle = at.dirAngle + Math.PI / 2;
        const lateral = (random() - 0.5) * unit * 0.07;
        const ahead = random() * unit * 0.07;
        const px = at.x + Math.cos(at.dirAngle) * ahead + Math.cos(perpAngle) * lateral;
        const py = at.y + Math.sin(at.dirAngle) * ahead + Math.sin(perpAngle) * lateral;
        const radius = Math.min(26, Math.max(3, 3 + random() * 23));
        const absX = x + px;
        const absY = y + py;
        if (absX < -radius || absX > cssWidth + radius || absY < -radius || absY > cssHeight + radius) {
          continue;
        }
        const aheadTime = (ahead / Math.max(parent.totalLen, 1)) * 0.35;
        const start = clamp01(at.time + aheadTime - 0.05 - random() * 0.07);
        placed = { x: px, y: py, radius, start };
      }
      if (!placed) {
        const at = pointAlongPrimary(parent, 0.55);
        const radius = Math.min(26, Math.max(3, 3 + random() * 23));
        placed = {
          x: Math.min(cssWidth - x - radius * 0.5, Math.max(-x + radius * 0.5, at.x)),
          y: Math.min(cssHeight - y - radius * 0.5, Math.max(-y + radius * 0.5, at.y)),
          radius,
          start: clamp01(at.time - 0.06),
        };
      }
      drops.push(placed);
    }

    // Packed uniform arrays. Unused slots would get start=2 so the
    // shader skips them instead of letting a zero entry bias the field.
    const segAData = new Float32Array(MAX_SEGS * 4);
    const segBData = new Float32Array(MAX_SEGS * 4);
    for (let i = 0; i < MAX_SEGS; i += 1) {
      const seg = segs[i] as SegSpec | undefined;
      if (seg) {
        segAData.set([seg.ax, seg.ay, seg.rA, seg.start], i * 4);
        segBData.set([seg.bx, seg.by, seg.rB, seg.dur], i * 4);
      } else {
        segAData.set([0, 0, 0, 2], i * 4);
        segBData.set([0, 0, 0, 1], i * 4);
      }
    }
    const dropData = new Float32Array(MAX_DROPS * 4);
    for (let i = 0; i < MAX_DROPS; i += 1) {
      const drop = drops[i] as DropSpec | undefined;
      if (drop) {
        dropData.set([drop.x, drop.y, drop.radius, drop.start], i * 4);
      } else {
        dropData.set([0, 0, 0, 2], i * 4);
      }
    }

    const cleanupRenderer = (renderer: WebGlRenderer) => {
      const { gl, program, buffer } = renderer;
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };

    const createRenderer = (): WebGlRenderer | null => {
      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null;

      if (!gl || gl.isContextLost()) return null;
      gl.getExtension("OES_standard_derivatives");

      const compileShader = (type: number, source: string): WebGLShader | null => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
      if (!vertexShader) return null;

      const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
      if (!fragmentShader) {
        gl.deleteShader(vertexShader);
        return null;
      }

      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        return null;
      }

      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        return null;
      }

      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);

      const buffer = gl.createBuffer();
      if (!buffer) {
        gl.deleteProgram(program);
        return null;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );

      const positionLocation = gl.getAttribLocation(program, "aPosition");
      if (positionLocation < 0) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        return null;
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      return {
        gl,
        program,
        buffer,
        positionLocation,
      };
    };

    let renderer = createRenderer();
    let context2d: CanvasRenderingContext2D | null = null;
    if (!renderer) {
      context2d = canvas.getContext("2d");
    }

    // Canvas 2D fallback: the same tapered capsule segments (stroked in
    // short round-capped sub-segments so the width tapers), the same
    // droplets, and the same monotonic core fill, so coverage closes
    // from base to tip with no holes.
    const drawFallbackFrame = (
      ctx: CanvasRenderingContext2D,
      progress: number,
      fade: number,
    ) => {
      const inkColor = isDarkInk ? "#09090b" : "#fafafa";
      const swell = 1 + 3.6 * smoothstep01((progress - 0.58) / (0.95 - 0.58));

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = inkColor;
      ctx.strokeStyle = inkColor;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const seg of segs) {
        const lt = clamp01((progress - seg.start) / Math.max(seg.dur, 0.001));
        if (lt <= 0) continue;
        const ease = 1 - Math.pow(1 - lt, 3);
        const grow = smoothstep01(lt / 0.25) * swell;
        const rAeff = seg.rA * grow;
        const rBeff = seg.rB * grow;
        const curBx = lerp(seg.ax, seg.bx, ease);
        const curBy = lerp(seg.ay, seg.by, ease);
        const steps = 10;
        for (let s = 0; s < steps; s += 1) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          const radiusAt = lerp(rAeff, rBeff, (t0 + t1) / 2);
          if (radiusAt <= 0.25) continue;
          ctx.lineWidth = radiusAt * 2;
          ctx.beginPath();
          ctx.moveTo(x + lerp(seg.ax, curBx, t0), y + lerp(seg.ay, curBy, t0));
          ctx.lineTo(x + lerp(seg.ax, curBx, t1), y + lerp(seg.ay, curBy, t1));
          ctx.stroke();
        }
      }

      for (const drop of drops) {
        const dt = smoothstep01((progress - drop.start) / 0.1);
        if (dt <= 0) continue;
        ctx.beginPath();
        ctx.arc(x + drop.x, y + drop.y, drop.radius * dt, 0, Math.PI * 2);
        ctx.fill();
      }

      const coreR = coreRadiusAt(progress, unit);
      if (coreR > 0.5) {
        ctx.beginPath();
        ctx.arc(x, y, coreR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawWebGlFrame = (activeRenderer: WebGlRenderer, progress: number, fade: number) => {
      const { gl, program, buffer, positionLocation } = activeRenderer;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      const resolutionLocation = gl.getUniformLocation(program, "uResolution");
      const centerLocation = gl.getUniformLocation(program, "uCenter");
      const scaleLocation = gl.getUniformLocation(program, "uScale");
      const progressLocation = gl.getUniformLocation(program, "uProgress");
      const darkInkLocation = gl.getUniformLocation(program, "uDarkInk");
      const fadeLocation = gl.getUniformLocation(program, "uFade");
      const seedLocation = gl.getUniformLocation(program, "uSeed");
      const farthestLocation = gl.getUniformLocation(program, "uFarthest");
      const aaLocation = gl.getUniformLocation(program, "uAa");
      const segALocation = gl.getUniformLocation(program, "uSegA[0]");
      const segBLocation = gl.getUniformLocation(program, "uSegB[0]");
      const dropLocation = gl.getUniformLocation(program, "uDrop[0]");

      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform2f(centerLocation, x, y);
      gl.uniform1f(scaleLocation, scale);
      gl.uniform1f(progressLocation, progress);
      gl.uniform1f(darkInkLocation, isDarkInk ? 1 : 0);
      gl.uniform1f(fadeLocation, fade);
      gl.uniform2f(
        seedLocation,
        ((Math.round(x) % 97) / 13) + 1.7,
        ((Math.round(y) % 89) / 11) + 3.1,
      );
      gl.uniform1f(farthestLocation, farthestCorner);
      gl.uniform1f(aaLocation, 0.75);
      if (segALocation) gl.uniform4fv(segALocation, segAData);
      if (segBLocation) gl.uniform4fv(segBLocation, segBData);
      if (dropLocation) gl.uniform4fv(dropLocation, dropData);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const drawFrame = (now: number) => {
      const elapsed = now - startedAt;
      const progress = clamp01(elapsed / EXPANSION_MS);
      const fade = elapsed <= EXPANSION_MS
        ? 1
        : 1 - smoothstep01((elapsed - EXPANSION_MS) / (TOTAL_MS - EXPANSION_MS));

      canvas.style.opacity = String(fade);

      if (renderer && !renderer.gl.isContextLost()) {
        drawWebGlFrame(renderer, progress, fade);
      } else {
        if (renderer) {
          cleanupRenderer(renderer);
          renderer = null;
        }
        if (!context2d) {
          try {
            context2d = canvas.getContext("2d");
          } catch {
            context2d = null;
          }
        }
        if (context2d) {
          drawFallbackFrame(context2d, progress, fade);
        }
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      if (elapsed >= MIDPOINT_MS) callMidpoint();

      drawFrame(now);

      if (elapsed >= TOTAL_MS) {
        callComplete();
        return;
      }

      if (typeof window.requestAnimationFrame === "function") {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (typeof window.requestAnimationFrame === "function") {
      rafId = window.requestAnimationFrame(tick);
    } else {
      drawFrame(startedAt);
    }

    return () => {
      completed = true;
      window.clearTimeout(midpointTimer);
      window.clearTimeout(completeTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (renderer) cleanupRenderer(renderer);
      renderer = null;
    };
  }, [isDarkInk, x, y]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-screen w-screen"
    />
  );
}

export function InkSplatterToggle({
  theme,
  onToggle,
  className,
  size = "md",
  ariaLabel,
}: InkSplatterToggleProps) {
  const [activeAnimation, setActiveAnimation] = useState<ActiveInkAnimation | null>(null);
  const animatingRef = useRef(false);
  const onToggleRef = useRef(onToggle);

  useEffect(() => {
    onToggleRef.current = onToggle;
  }, [onToggle]);

  const isAnimating = activeAnimation !== null;
  const resolvedAriaLabel = ariaLabel ?? (theme === "light" ? "Switch to dark mode" : "Switch to light mode");
  const Icon = theme === "light" ? Moon : Sun;

  const finishAnimation = useCallback(() => {
    animatingRef.current = false;
    setActiveAnimation(null);
  }, []);

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (animatingRef.current || activeAnimation) return;

    const nextTheme: Theme = theme === "light" ? "dark" : "light";

    if (
      typeof window !== "undefined"
      && typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      onToggleRef.current(nextTheme);
      return;
    }

    animatingRef.current = true;
    setActiveAnimation({
      x: event.clientX,
      y: event.clientY,
      nextTheme,
      isDarkInk: theme === "light",
    });
  };

  const buttonClassName = [
    "inline-flex items-center justify-center rounded-full border shadow-sm transition-all duration-200 ease-out hover:scale-105 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 active:scale-90 disabled:cursor-wait disabled:opacity-80 sm:active:scale-95",
    sizeClasses[size],
    theme === "light"
      ? "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200"
      : "border-zinc-800 bg-zinc-950 text-amber-50 hover:bg-zinc-900 active:bg-zinc-800",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isAnimating}
        aria-label={resolvedAriaLabel}
        aria-pressed={theme === "dark"}
        title={resolvedAriaLabel}
        className={buttonClassName}
      >
        <Icon size={iconSizes[size]} strokeWidth={2} aria-hidden="true" />
      </button>

      {activeAnimation && typeof document !== "undefined"
        ? createPortal(
            <InkSplatterCanvas
              x={activeAnimation.x}
              y={activeAnimation.y}
              isDarkInk={activeAnimation.isDarkInk}
              onMidpoint={() => onToggleRef.current(activeAnimation.nextTheme)}
              onComplete={finishAnimation}
            />,
            document.body,
          )
        : null}
    </>
  );
}

export default InkSplatterToggle;
