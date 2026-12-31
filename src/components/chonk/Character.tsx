const ink = "#291e23";
const cream = "#fff9ed";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Matching control points keep the curl and little arms attached as the belly fills.
const rest =
  "M0 -55 C12 -54 15 -46 21 -43 C39 -38 52 -23 56 -4 C58 3 68 8 65 16 C63 21 57 20 53 19 C45 33 23 38 0 38 C-23 38 -45 33 -53 19 C-57 20 -63 21 -65 16 C-68 8 -58 3 -56 -4 C-52 -24 -39 -37 -17 -43 C-5 -46 -5 -51 -6 -54 Q-4 -56 0 -55Z";
const full =
  "M0 -92 C15 -91 17 -86 25 -84 C59 -74 79 -53 87 -16 C89 -6 91 4 89 14 C88 20 87 25 85 30 C73 68 41 83 0 83 C-41 83 -73 68 -85 30 C-87 25 -88 20 -89 14 C-91 4 -89 -6 -87 -16 C-79 -53 -59 -74 -22 -84 C-12 -87 -10 -89 -10 -91 Q-6 -93 0 -92Z";
const numbers = /-?\d+/g;
const ends = full.match(numbers)!.map(Number);
const starts = rest.match(numbers)!.map(Number);
const parts = rest.split(numbers);
function outline(t: number) {
  if (!t) return rest;
  return starts.reduce((path, n, i) => path + mix(n, ends[i], t).toFixed(2) + parts[i + 1], parts[0]);
}

export function Character() {
  return (
    <>
      <ellipse data-shadow="" cy="0" rx="50" ry="6" fill="black" opacity=".13" />
      <g data-body="" transform="translate(0 -7)" fill={cream}>
        <path data-knot="" opacity="0" d="M-4 -4L-10 9Q-11 13 -6 12Q0 10 6 12Q11 13 10 9L4 -4Z" />
        <path data-belly="" d={rest} />
        <path
          data-curl=""
          transform="translate(0 -55)"
          fill="#ecdfcd"
          d="M-2 4Q5 19 -15 21Q-2 17 -2 4M6 7Q17 15 7 23Q11 15 6 7"
        />
        <g data-face="" fill={ink}>
          <ellipse cx="-39" cy="8" rx="8" ry="4.8" fill="#f6a8bb" />
          <ellipse cx="39" cy="8" rx="8" ry="4.8" fill="#f6a8bb" />
          {[-1, 1].map((side) => (
            <path
              key={side}
              data-eye=""
              transform={`translate(${side * 23} -7)`}
              d="M0 0v.1"
              stroke={ink}
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
          <path data-mouth="" d="M-7 7Q0 15 7 7Q0 19 -7 7" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <ellipse data-tongue="" opacity="0" fill="#ff8d9b" rx="4" ry="2.4" />
        </g>
        <path data-sweat="" opacity="0" fill="#69bdee" d="M0 -12C-2 -6 -8 0 -8 5A8 8 0 0 0 8 5C8 0 2 -6 0 -12" />
      </g>
    </>
  );
}

export interface Pose {
  x: number;
  y: number;
  roll: number;
  squash: number;
  inflation: number;
  gazeX: number;
  gazeY: number;
  blink: number;
  wide: number;
  strain: number;
  dizzy: number;
  spin: number;
  happy: number;
}

export function characterPainter(root: SVGSVGElement) {
  const find = (name: string) => root.querySelector<SVGElement>(`[data-${name}]`)!;
  const body = find("body"),
    belly = find("belly"),
    curl = find("curl"),
    knot = find("knot");
  const face = find("face"),
    mouth = find("mouth"),
    tongue = find("tongue"),
    sweat = find("sweat");
  const shadow = find("shadow"),
    eyes = [...root.querySelectorAll<SVGPathElement>("[data-eye]")];
  let lastSize = -1;
  let previous: Pose | undefined;
  return (p: Pose) => {
    const t = clamp(p.inflation),
      s = clamp(p.strain),
      h = clamp(p.happy),
      d = clamp(p.dizzy);
    const stretch = 1 + Math.max(-0.19, Math.min(0.34, p.squash));
    // Keep a sliver of rim even when the rebound starts at full inflation.
    const widthScale = Math.min(stretch, 95 / (65 + 24 * t));
    const bottom = 38 + 45 * t;
    body.setAttribute(
      "transform",
      `translate(${p.x} ${p.y + bottom * (1 - 1 / stretch) * 0.7}) rotate(${p.roll}) scale(${widthScale} ${1 / stretch})`,
    );
    const shadowY = Math.min(91, p.y + bottom + 6 + 18 * Math.sin(Math.PI * t));
    shadow.setAttribute("transform", `translate(${p.x} ${shadowY}) scale(${stretch * (1 - 0.3 * t)} 1)`);
    if (lastSize !== t) {
      belly.setAttribute("d", outline(t));
      curl.setAttribute("transform", `translate(0 ${-55 - 37 * t})`);
      knot.setAttribute("transform", `translate(0 ${bottom - 1}) scale(${clamp((t - 0.08) * 4)})`);
      knot.setAttribute("opacity", String(clamp((t - 0.08) * 4)));
      lastSize = t;
    }
    face.setAttribute("transform", `translate(${p.gazeX} ${p.gazeY - 2 * t}) scale(${1 + 0.28 * t})`);
    // Glances move the whole face. Reuse its paths while the expression is unchanged.
    const old = previous;
    previous = p;
    if (
      old &&
      old.inflation === p.inflation &&
      old.strain === p.strain &&
      old.blink === p.blink &&
      old.wide === p.wide &&
      old.dizzy === p.dizzy &&
      old.spin === p.spin &&
      old.happy === p.happy
    )
      return;
    sweat.setAttribute("opacity", String(s));
    sweat.setAttribute("transform", `translate(57 ${-51 + 14 * s}) scale(${s})`);

    // Each eye is one round ended stroke. Uncoil the same points into a spiral.
    eyes.forEach((eye, i) => {
      const side = i ? 1 : -1;
      const width = mix(15 + p.wide * 3, 3.6, clamp(s + h + d));
      let path = "";
      const count = d ? 48 : 12;
      for (let j = 0; j <= count; j++) {
        const u = j / count,
          v = u * 2 - 1;
        const theta = u * 3.8 * Math.PI + p.spin;
        const radius = 1 + 11 * u;
        const x = mix(-side * (8 - 17 * Math.abs(v)) * s + v * 9 * h, side * radius * Math.cos(theta), d);
        const y = mix(
          v * (0.08 + 2 * p.wide) * (1 - s - h) + v * 7 * s + (11 * v * v - 4) * h,
          radius * Math.sin(theta),
          d,
        );
        path += (j ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
      }
      eye.setAttribute("d", path);
      eye.setAttribute("stroke-width", String(width));
      eye.setAttribute("transform", `translate(${side * (23 + 2 * s)} -7) scale(1 ${1 - 0.94 * p.blink})`);
    });
    const open = clamp(t * 2.7) * (1 - s);
    const w = 7 + 2 * h + 4 * s + 3 * d,
      y = 7 + 2 * s + 3 * d;
    const wave = 4 * d + 2 * s;
    const top = 5 * (1 - s - d) - 11 * open - 6 * h;
    const low = top + 1.4 + 11 * open + 7 * h;
    // Matching cubic segments interpolate the smile into the open and wavy mouths.
    const bend = (edge: number, dir: number) => {
      const dx = (w * dir) / 3;
      return `c${dx} ${edge * 0.6 - wave * dir} ${2 * dx} ${edge + wave * dir} ${3 * dx} ${edge} s${2 * dx} ${-edge * 0.4 - wave * dir} ${3 * dx} ${-edge}`;
    };
    mouth.setAttribute("d", `M${-w} ${y} ${bend(top, 1)} ${bend(low, -1)}Z`);
    tongue.setAttribute("cy", String(y + low - 3));
    tongue.setAttribute("opacity", String(clamp((open + h - 0.6) * 2.5)));
  };
}
