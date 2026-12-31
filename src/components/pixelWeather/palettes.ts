export type WeatherKind = "mist" | "sunny" | "cloudy" | "rain" | "sunset" | "night";

export type Rgb = readonly [number, number, number];

export interface ScenePalette {
  skyTop: Rgb; skyMid: Rgb; skyLow: Rgb;
  mountainLit: Rgb; mountainDark: Rgb;
  treeDark: Rgb; treeMid: Rgb;
  houseWall: Rgb; houseRoof: Rgb; pierWood: Rgb; boatWood: Rgb;
  waterTop: Rgb; waterBot: Rgb; reedColor: Rgb;
  sunColor: Rgb; cloudColor: Rgb;
  mistAlpha: number; windowGlow: number; starAlpha: number;
  rainIntensity: number; birdAlpha: number;
  bottomBg: string; barAccent: string;
}

export const HOURLY_TEMPS_C: readonly number[] = [
  11, 11, 10, 10, 10, 11, 12, 14,
  16, 18, 20, 21, 22, 21, 18, 16,
  16, 16, 17, 17, 15, 13, 12, 11,
];

type Keyframe = ScenePalette & { hour: number };

const NIGHT: Keyframe = {
  hour: 0, skyTop: [9, 15, 44], skyMid: [24, 32, 76], skyLow: [48, 60, 108],
  mountainLit: [58, 71, 116], mountainDark: [27, 34, 66], treeDark: [11, 18, 35], treeMid: [20, 33, 53],
  houseWall: [76, 86, 112], houseRoof: [37, 44, 73], pierWood: [59, 48, 38], boatWood: [85, 64, 46],
  waterTop: [25, 35, 73], waterBot: [10, 17, 41], reedColor: [21, 39, 45],
  sunColor: [221, 231, 255], cloudColor: [91, 105, 151],
  mistAlpha: 0.08, windowGlow: 1, starAlpha: 1, rainIntensity: 0, birdAlpha: 0,
  bottomBg: "#0b1124", barAccent: "#7ea4ff" };

const MIST: Keyframe = {
  hour: 7, skyTop: [156, 112, 164], skyMid: [242, 143, 137], skyLow: [255, 194, 145],
  mountainLit: [196, 128, 138], mountainDark: [111, 83, 108], treeDark: [47, 41, 59], treeMid: [73, 68, 80],
  houseWall: [235, 192, 170], houseRoof: [124, 73, 80], pierWood: [105, 77, 65], boatWood: [140, 94, 73],
  waterTop: [242, 162, 143], waterBot: [86, 67, 91], reedColor: [63, 74, 71],
  sunColor: [255, 192, 122], cloudColor: [250, 183, 171],
  mistAlpha: 0.45, windowGlow: 0.35, starAlpha: 0, rainIntensity: 0, birdAlpha: 1,
  bottomBg: "#2a1b24", barAccent: "#f59e8b" };

const SUNNY: Keyframe = {
  hour: 12, skyTop: [37, 149, 231], skyMid: [83, 186, 241], skyLow: [173, 226, 251],
  mountainLit: [93, 150, 171], mountainDark: [51, 93, 121], treeDark: [27, 75, 53], treeMid: [45, 114, 74],
  houseWall: [241, 228, 202], houseRoof: [178, 85, 65], pierWood: [141, 105, 75], boatWood: [170, 120, 84],
  waterTop: [65, 171, 212], waterBot: [28, 111, 162], reedColor: [49, 122, 86],
  sunColor: [255, 221, 121], cloudColor: [246, 251, 255],
  mistAlpha: 0, windowGlow: 0, starAlpha: 0, rainIntensity: 0, birdAlpha: 0.3,
  bottomBg: "#102838", barAccent: "#5fd4ff" };

const CLOUDY: Keyframe = {
  hour: 14, skyTop: [95, 118, 141], skyMid: [124, 145, 167], skyLow: [161, 177, 193],
  mountainLit: [103, 125, 144], mountainDark: [69, 88, 107], treeDark: [41, 62, 63], treeMid: [58, 81, 80],
  houseWall: [198, 191, 181], houseRoof: [105, 89, 90], pierWood: [109, 89, 73], boatWood: [129, 101, 83],
  waterTop: [105, 139, 159], waterBot: [62, 89, 111], reedColor: [65, 95, 85],
  sunColor: [211, 222, 230], cloudColor: [169, 185, 200],
  mistAlpha: 0.12, windowGlow: 0.15, starAlpha: 0, rainIntensity: 0, birdAlpha: 0,
  bottomBg: "#1c242d", barAccent: "#94a9be" };

const RAIN: Keyframe = {
  hour: 15.5, skyTop: [41, 63, 73], skyMid: [61, 88, 97], skyLow: [85, 113, 120],
  mountainLit: [70, 97, 106], mountainDark: [43, 65, 73], treeDark: [25, 44, 47], treeMid: [38, 63, 64],
  houseWall: [169, 163, 152], houseRoof: [77, 71, 80], pierWood: [87, 69, 59], boatWood: [105, 81, 67],
  waterTop: [63, 101, 110], waterBot: [33, 58, 69], reedColor: [40, 71, 63],
  sunColor: [161, 191, 200], cloudColor: [111, 133, 142],
  mistAlpha: 0.25, windowGlow: 0.85, starAlpha: 0, rainIntensity: 1, birdAlpha: 0,
  bottomBg: "#121f26", barAccent: "#63b3c4" };

const SUNSET: Keyframe = {
  hour: 19, skyTop: [96, 53, 98], skyMid: [233, 97, 73], skyLow: [255, 151, 67],
  mountainLit: [190, 85, 83], mountainDark: [93, 49, 66], treeDark: [38, 26, 37], treeMid: [63, 37, 45],
  houseWall: [233, 169, 135], houseRoof: [105, 53, 57], pierWood: [97, 63, 53], boatWood: [129, 79, 61],
  waterTop: [233, 111, 79], waterBot: [65, 37, 49], reedColor: [53, 49, 51],
  sunColor: [255, 151, 65], cloudColor: [245, 131, 97],
  mistAlpha: 0.08, windowGlow: 0.7, starAlpha: 0.15, rainIntensity: 0, birdAlpha: 1,
  bottomBg: "#291412", barAccent: "#ff8b4d" };

const KEYFRAMES: readonly Keyframe[] = [
  NIGHT,
  MIST,
  SUNNY,
  CLOUDY,
  RAIN,
  SUNSET,
  { ...NIGHT, hour: 21 },
  { ...NIGHT, hour: 24 },
];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Hour the rain clears into sunset: label/icon, the rain fade and the
 *  bottom-panel flip all switch here (see kindForHour). */
const RAIN_TO_SUNSET_SWITCH_HOUR = 16.6;

function lerpPalette(a: Keyframe, b: Keyframe, t: number): ScenePalette {
  // Rain -> sunset leg only (the one leg where rainIntensity decreases):
  // the rain streaks fade out over the first ~30% of the leg (smoothstep
  // reaching 0 at the 16.6 switch hour, where the sky already reads as
  // sunset and the sun disc is uncovered), instead of raining on at half
  // strength under an orange sky. The color blend on this leg is eased
  // (ease-out) so the warm sunset colors are ~halfway there by 16.6 —
  // roughly the old 17.25 midpoint look — rather than arriving at 17.25,
  // well after the sky turns warm. Both easings hit the endpoints exactly,
  // so 15.5 (rain) and 19 (sunset) are unchanged and the blend stays
  // continuous. (Rain building up on the cloudy -> rain leg stays linear.)
  let rainT = t;
  let colorT = t;
  if (a.rainIntensity > b.rainIntensity) {
    const switchT = clamp01(
      (RAIN_TO_SUNSET_SWITCH_HOUR - a.hour) / Math.max(0.001, b.hour - a.hour),
    );
    const r = switchT > 0 ? clamp01(t / switchT) : 1;
    rainT = r * r * (3 - 2 * r);
    colorT = 1 - Math.pow(1 - t, 1.8);
  }
  return {
    skyTop: lerpRgb(a.skyTop, b.skyTop, colorT), skyMid: lerpRgb(a.skyMid, b.skyMid, colorT), skyLow: lerpRgb(a.skyLow, b.skyLow, colorT),
    mountainLit: lerpRgb(a.mountainLit, b.mountainLit, colorT), mountainDark: lerpRgb(a.mountainDark, b.mountainDark, colorT), treeDark: lerpRgb(a.treeDark, b.treeDark, colorT), treeMid: lerpRgb(a.treeMid, b.treeMid, colorT),
    houseWall: lerpRgb(a.houseWall, b.houseWall, colorT), houseRoof: lerpRgb(a.houseRoof, b.houseRoof, colorT), pierWood: lerpRgb(a.pierWood, b.pierWood, colorT), boatWood: lerpRgb(a.boatWood, b.boatWood, colorT),
    waterTop: lerpRgb(a.waterTop, b.waterTop, colorT), waterBot: lerpRgb(a.waterBot, b.waterBot, colorT), reedColor: lerpRgb(a.reedColor, b.reedColor, colorT),
    sunColor: lerpRgb(a.sunColor, b.sunColor, colorT), cloudColor: lerpRgb(a.cloudColor, b.cloudColor, colorT),
    mistAlpha: lerp(a.mistAlpha, b.mistAlpha, colorT), windowGlow: lerp(a.windowGlow, b.windowGlow, colorT), starAlpha: lerp(a.starAlpha, b.starAlpha, colorT),
    rainIntensity: lerp(a.rainIntensity, b.rainIntensity, rainT), birdAlpha: lerp(a.birdAlpha, b.birdAlpha, colorT),
    bottomBg: a.bottomBg, barAccent: a.barAccent,
  };
}

export function getScenePalette(hour: number): ScenePalette {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < KEYFRAMES.length - 2 && h > KEYFRAMES[i + 1]!.hour) i++;
  const a = KEYFRAMES[i]!;
  const b = KEYFRAMES[i + 1]!;
  const span = b.hour - a.hour;
  const t = clamp01(span === 0 ? 0 : (h - a.hour) / span);
  // Bottom panel / bar accent flip to the nearer keyframe at the blend
  // midpoint — except on the rain -> sunset leg, where they flip with the
  // label/icon at the 16.6 switch hour (rain faded to ~0, eased colors
  // ~halfway to sunset) instead of at the 17.25 midpoint.
  const near = a.rainIntensity > b.rainIntensity
    ? (h < RAIN_TO_SUNSET_SWITCH_HOUR ? a : b)
    : (t < 0.5 ? a : b);
  return {
    ...lerpPalette(a, b, t),
    bottomBg: near.bottomBg,
    barAccent: near.barAccent,
  };
}

export interface WeatherSnapshot {
  hour: number; kind: WeatherKind; conditionLabel: string;
  tempC: number; bottomBg: string; barAccent: string;
}

const CONDITION_LABELS: Record<WeatherKind, string> = {
  night: "Clear night", mist: "Morning mist", sunny: "Sunny",
  cloudy: "Clouding over", rain: "Heavy rain", sunset: "Sunset",
};

function kindForHour(h: number): WeatherKind {
  // Each label switches at the midpoint of its palette blend (the same point
  // where getScenePalette flips bottomBg/barAccent to the nearer keyframe),
  // so the label and thumb icon name the condition the sky actually shows:
  // mist 7 -> sunny 12 at 9.5, sunny 12 -> cloudy 14 at 13, cloudy 14 ->
  // rain 15.5 at 14.75, sunset 19 -> night 21 at 20. The exception is
  // rain 15.5 -> sunset 19, which switches at 16.6 rather than the 17.25
  // midpoint: by 16.6 rainIntensity has faded to ~0 and the eased colors
  // are ~halfway to sunset (see lerpPalette), so the sky and low sun
  // already read as sunset there. Night runs until sunrise at 6, when the
  // sun first appears.
  if (h >= 20 || h < 6) return "night";
  if (h < 9.5) return "mist";
  if (h < 13) return "sunny";
  if (h < 14.75) return "cloudy";
  if (h < RAIN_TO_SUNSET_SWITCH_HOUR) return "rain";
  return "sunset";
}

export function getWeatherSnapshot(hour: number): WeatherSnapshot {
  const h = ((hour % 24) + 24) % 24;
  const palette = getScenePalette(h);
  const kind = kindForHour(h);
  const lo = Math.floor(h);
  const hi = (lo + 1) % 24;
  const tempC = Math.round(lerp(HOURLY_TEMPS_C[lo]!, HOURLY_TEMPS_C[hi]!, h - lo));
  return {
    hour: h, kind, conditionLabel: CONDITION_LABELS[kind], tempC,
    bottomBg: palette.bottomBg, barAccent: palette.barAccent,
  };
}

export function formatHourLabel(hour: number): string {
  const h = ((Math.round(hour) % 24) + 24) % 24;
  if (h === 12) return "Noon";
  if (h === 0) return "12 am";
  return h < 12 ? `${h} am` : `${h - 12} pm`;
}

export function rgbStr(c: Rgb, a?: number): string {
  const rgb = `${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}`;
  return a === undefined ? `rgb(${rgb})` : `rgba(${rgb}, ${clamp01(a)})`;
}

export const PIXEL_FONT: Record<string, readonly string[]> = {
  "0": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": [".###.", "#...#", "....#", ".###.", "....#", "#...#", ".###."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "°": [".##..", "#..#.", "#..#.", ".##..", ".....", ".....", "....."],
};
