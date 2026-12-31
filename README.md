# Chonk UI

React components that do way too much. In a good way.

Chonk UI is a small open source collection of extremely polished React pieces, made by Vedant Chhajed and released under the MIT license. The goal is not to be sensible. The goal is to make something you notice, poke at, drag around and immediately want to show someone.

To rename the library, edit `src/brand.ts`. It is the single source of truth for the name, wordmark, package name, repo URL, social links, tagline and mascot slot used across the landing page. Also update `package.json`, `package-lock.json` and `index.html` to match.

Try the weather widget or hold button on the landing page. Open Usage to see which files to grab, or hit Copy for the example.

`MIT` · React 19 · TypeScript · Tailwind CSS v4 · Vite

## Components

| Component | What it does | Key props |
| --- | --- | --- |
| `InkSplatterToggle` | Theme toggle with a full viewport ink burst transition (Canvas 2D fallback). | `theme`, `onToggle`, `size`, `className`, `ariaLabel` |
| `CatZoomToggle` | Theme toggle where a procedurally drawn cat zooms into the lens and swaps the theme at full fur. | `theme`, `onToggle`, `size`, `className`, `ariaLabel` |
| `PixelWeatherWidget` | Pixel art day cycle covering mist, sun, cloud, rain, sunset and night, with a scrubbable 24 hour slider and an animated pixel temperature. | `location`, `initialHour`, controlled `hour` / `onHourChange`, `unit`, `className` |
| `HoldButton` | Hold to inflate Chonk. Let go early to send it spinning. | `label`, `doneLabel`, `durationMs`, `onConfirm`, `resetAfterMs`, `sound` |
| `CyberpunkHologram` | Pointer reactive holographic projection with parallax layers, RGB chromatic aberration, glitch bursts and scanlines. Ships with a built in portrait or projects any image via `imageSrc`. | `imageSrc`, `imageAlt`, `title`, `subtitle`, `badge`, `accentPrimary`, `accentSecondary`, `className` |

Toggle props: `size` is `"sm" | "md" | "lg"` (default `"md"`); `theme` is `"light" | "dark"` and `onToggle` receives the next theme.

## Tech stack

- **React 19** plus **TypeScript** (strict)
- **Tailwind CSS v4** via `@tailwindcss/vite`
- **Vite 6** build and dev tooling
- **lucide react** icons

## Quick local setup

```bash
npm install
npm run dev
```

Opens the landing page at `http://127.0.0.1:5173`. Other scripts:

```bash
npm run build    # tsc -b && vite build
npm run preview  # preview the production build
```

## Usage

Import everything from the barrel, or directly from each component file:

```tsx
import {
  InkSplatterToggle,
  CatZoomToggle,
  PixelWeatherWidget,
  HoldButton,
  CyberpunkHologram,
} from "./components";
import type { InkSplatterToggleProps } from "./components";
```

### Theme toggles

Both toggles are fully controlled. Drive them from one piece of state to switch your whole site between light and dark using the class based dark variant in Tailwind:

```css
/* Tailwind CSS v4: enable class based dark mode */
@custom-variant dark (&:where(.dark, .dark *));
```

```tsx
import { useEffect, useState } from "react";
import { InkSplatterToggle, CatZoomToggle } from "./components";

const [theme, setTheme] = useState<"light" | "dark">("light");

useEffect(() => {
  document.documentElement.classList.toggle("dark", theme === "dark");
}, [theme]);

<InkSplatterToggle theme={theme} onToggle={setTheme} size="lg" />
<CatZoomToggle theme={theme} onToggle={setTheme} size="lg" />
```

### Pixel Weather Widget

Works uncontrolled with `initialHour`, or controlled with `hour` plus `onHourChange`. The built in slider moves smoothly through 24 hours, and `unit` switches between °C and °F.

```tsx
import { useState } from "react";
import { PixelWeatherWidget } from "./components";

const [hour, setHour] = useState(7);
const [unit, setUnit] = useState<"C" | "F">("C");

<PixelWeatherWidget
  hour={hour}
  onHourChange={setHour}
  unit={unit}
/>
```

### Hold to confirm

Copy `HoldButton.tsx` and the `chonk/` folder together. Hold with a pointer, Space or Enter. Move outside the circle to cancel.

```tsx
import { useRef } from "react";
import { HoldButton, type HoldButtonHandle } from "./components/HoldButton";

export function Demo() {
  const button = useRef<HoldButtonHandle>(null);
  return (
    <>
      <HoldButton ref={button} label="Hold to pay" doneLabel="Paid"
        onConfirm={() => console.log("Confirmed")} resetAfterMs={null} />
      <button onClick={() => button.current?.reset()}>Reset</button>
    </>
  );
}
```

The default hold takes 1100 ms. Confirmation fires once while you are still pressing. The button resets after 1600 ms unless you pass `resetAfterMs={null}`. Use `durationMs` to change the hold time, `onStart` and `onCancel` for feedback, and `disabled` to block input. Sound is opt in with `sound={true}`. Set a width with `className` and leave room for confetti. Reduced motion keeps the timer and skips the flight, shake, squash and burst.

Inspired by [nicorvn’s moody controls](https://moody-ball.pages.dev).

### Cyberpunk Hologram

Renders the built in Nova 2049 portrait by default. Pass `imageSrc` to project your own image, and tune the palette with the accent props.

```tsx
import { CyberpunkHologram } from "./components";

<CyberpunkHologram
  accentPrimary="#ff2a85"
  accentSecondary="#00f0ff"
/>

// Or project any image:
<CyberpunkHologram imageSrc="/your-image.jpg" imageAlt="My hologram" />
```

## Accessibility

- **Reduced motion**: Every component respects your reduced motion setting. The ink and cat toggles swap theme instantly with no fullscreen animation, the weather widget settles its temperature and scene animation, and the hologram drops tilt, glitch bursts, motes and scan sweeps.
- **Keyboard and focus**: Toggles are real buttons with `aria-pressed`, descriptive labels you can customise through `ariaLabel`, and visible focus rings. The weather slider is a keyboard operable slider with arrow keys and time announcements through `aria-valuetext`.
- **Semantics**: Decorative layers are hidden from assistive tech, meaningful imagery takes an accessible name from `imageAlt`, and the weather temperature is exposed as text.

## Project structure

```
src/
  components/
    index.ts                  # barrel exports plus Props types
    InkSplatterToggle.tsx
    CatZoomToggle.tsx
    PixelWeatherWidget.tsx
    HoldButton.tsx
    chonk/                    # mascot, springs, lettering and effects
    CyberpunkHologram.tsx
    catZoom/                  # cat sprite and fur rendering
    pixelWeather/             # palettes plus scene renderer
  landing/
    MascotSlot.tsx            # mascot slot, placeholder until the final mascot lands
    HoldStage.tsx             # hold button demo and usage
    WeatherStage.tsx          # live weather widget stage
    HowToUse.tsx              # clone command and clipboard helper
    UsageDialog.tsx           # usage examples and file instructions
  brand.ts                    # single source of truth for the library name and links
  App.tsx                     # landing page
  main.tsx
  index.css                   # Tailwind v4 plus class based dark variant
public/
  favicon.svg                 # Chonk UI mascot placeholder
```

## License

MIT. Made by Vedant Chhajed. See [LICENSE](LICENSE) for the full text.
