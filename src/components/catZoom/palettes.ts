export type ThemeMode = "light" | "dark";
export type CatVariant = "black" | "white";
export type WeightedColor = readonly [string, number];

export interface CatPalette {
  undercoat: string;
  base: string;
  mid: string;
  warmMid: string;
  highlight: string;
  rimSheen: string;
  shadowLocks: readonly WeightedColor[];
  midLocks: readonly WeightedColor[];
  highlightLocks: readonly WeightedColor[];
  wispLocks: readonly WeightedColor[];
  earInnerDark: string;
  earInnerLight: string;
  earTuft: string;
  gingerPatch?: string;
  gingerSoft?: string;
  noseBase: string;
  noseShadow: string;
  noseHighlight: string;
  mouthDeep: string;
  mouthMid: string;
  tongue: string;
  tongueHighlight: string;
  eyeCrease: string;
  eyeLidHighlight: string;
  whiskerMain: string;
  whiskerSoft: string;
  cheekBlush: string;
}

export const CAT_PALETTES: Record<CatVariant, CatPalette> = {
  black: {
    undercoat: "#070608",
    base: "#100f12",
    mid: "#1b1716",
    warmMid: "#29221f",
    highlight: "#3a322f",
    rimSheen: "#544b47",
    shadowLocks: [
      ["#070608", 5],
      ["#0d0b0d", 4],
      ["#141010", 3],
      ["#1b1614", 3],
      ["#221a17", 2],
    ],
    midLocks: [
      ["#100f12", 5],
      ["#1b1716", 4],
      ["#241d1a", 3],
      ["#29221f", 3],
      ["#171315", 2],
    ],
    highlightLocks: [
      ["#3a322f", 4],
      ["#29221f", 3],
      ["#453b36", 2],
      ["#544b47", 1.5],
      ["#332c28", 2],
    ],
    wispLocks: [
      ["#544b47", 3],
      ["#4a403b", 3],
      ["#3a322f", 2],
      ["#6b6059", 1.2],
      ["#2d2522", 2],
    ],
    earInnerDark: "#4a2c33",
    earInnerLight: "#7d4f58",
    earTuft: "#2d2522",
    noseBase: "#d97a8b",
    noseShadow: "#9c4858",
    noseHighlight: "#f7c2cc",
    mouthDeep: "#26080f",
    mouthMid: "#4a1420",
    tongue: "#d96a7e",
    tongueHighlight: "#f29fb0",
    eyeCrease: "#040305",
    eyeLidHighlight: "#3d3533",
    whiskerMain: "#e4e0d8",
    whiskerSoft: "#9c968e",
    cheekBlush: "#5c2c35",
  },
  white: {
    undercoat: "#b8ab97",
    base: "#efe9dd",
    mid: "#e2d9c9",
    warmMid: "#d2c6b3",
    highlight: "#faf7f0",
    rimSheen: "#ffffff",
    shadowLocks: [
      ["#b8ab97", 4],
      ["#cbbda6", 4],
      ["#d2c6b3", 3],
      ["#c2b299", 2],
      ["#e2d9c9", 2],
    ],
    midLocks: [
      ["#efe9dd", 5],
      ["#e2d9c9", 4],
      ["#dccfb8", 3],
      ["#e8dfcf", 3],
      ["#d2c6b3", 2],
    ],
    highlightLocks: [
      ["#faf7f0", 4],
      ["#ffffff", 3],
      ["#f7f3eb", 3],
      ["#efe9dd", 2],
      ["#ecc59b", 1],
    ],
    wispLocks: [
      ["#ffffff", 4],
      ["#faf7f0", 3],
      ["#f7f3eb", 2],
      ["#ecc59b", 1.2],
      ["#e2d9c9", 2],
    ],
    earInnerDark: "#ce878f",
    earInnerLight: "#ebb8be",
    earTuft: "#f7f3eb",
    gingerPatch: "#dfa974",
    gingerSoft: "#ecc59b",
    noseBase: "#e38494",
    noseShadow: "#b55666",
    noseHighlight: "#ffd6de",
    mouthDeep: "#4e1420",
    mouthMid: "#7a2434",
    tongue: "#e67c8f",
    tongueHighlight: "#fab3c0",
    eyeCrease: "#5e473b",
    eyeLidHighlight: "#ffffff",
    whiskerMain: "#ffffff",
    whiskerSoft: "#cfc6b8",
    cheekBlush: "#e8a8ad",
  },
};

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge1 === edge0) return value >= edge1 ? 1 : 0;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = c - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeInQuad(t: number): number {
  const c = clamp01(t);
  return c * c;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted(
  rng: () => number,
  entries: readonly WeightedColor[],
): string {
  let total = 0;
  for (const entry of entries) total += Math.max(0, entry[1]);
  if (!entries.length || total <= 0) return entries[0]?.[0] ?? "#000000";
  let roll = rng() * total;
  for (const entry of entries) {
    roll -= Math.max(0, entry[1]);
    if (roll <= 0) return entry[0];
  }
  return entries[entries.length - 1]?.[0] ?? "#000000";
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  const expanded =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const r = parseInt(expanded.slice(0, 2), 16) || 0;
  const g = parseInt(expanded.slice(2, 4), 16) || 0;
  const b = parseInt(expanded.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha)})`;
}
