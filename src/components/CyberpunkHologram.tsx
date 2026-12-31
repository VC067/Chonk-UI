import { useEffect, useId, useMemo, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';

export interface CyberpunkHologramProps {
  imageSrc?: string; imageAlt?: string; title?: string; subtitle?: string;
  badge?: string; accentPrimary?: string; accentSecondary?: string; className?: string;
}

type FigureLayerVariant = 'cyan' | 'magenta' | 'main';

interface CyberFigureProps { idPrefix: string; accentPrimary: string; accentSecondary: string; label: string }
interface PointerPosition { x: number; y: number }
interface HoloMote { id: number; left: number; size: number; delay: number; duration: number; tone: 'primary' | 'secondary' }

/** Soft elliptical fade so the figure and its RGB layers dissolve into the void — no rectangular bounding box. */
const FIGURE_FADE_MASK = 'radial-gradient(ellipse 68% 72% at 50% 46%, black 45%, transparent 98%)';

/** Original built-in portrait: sleek asymmetric bob, neon edge strands, glowing cyber-eyes/visor, high-collar jacket, wireframe halo rings. */
function CyberFigure({ idPrefix, accentPrimary, accentSecondary, label }: CyberFigureProps) {
  const skinId = `${idPrefix}-skin`; const hairId = `${idPrefix}-hair`; const jacketId = `${idPrefix}-jacket`;
  const collarId = `${idPrefix}-collar`; const eyeId = `${idPrefix}-eye`; const haloId = `${idPrefix}-halo`;
  return (
    <svg viewBox="0 0 360 440" className="block h-full w-full" role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={!label} focusable="false">
      <defs>
        <linearGradient id={skinId} x1="0" y1="0" x2="0.35" y2="1"><stop offset="0%" stopColor="#fff1e8" /><stop offset="38%" stopColor="#ffcfdc" /><stop offset="72%" stopColor="#e9a8d8" /><stop offset="100%" stopColor="#a5d8ff" /></linearGradient>
        <linearGradient id={hairId} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stopColor="#0d0218" /><stop offset="30%" stopColor="#35104d" /><stop offset="58%" stopColor="#7e1a7a" /><stop offset="82%" stopColor={accentPrimary} /><stop offset="100%" stopColor={accentSecondary} /></linearGradient>
        <linearGradient id={jacketId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1b0f3a" /><stop offset="52%" stopColor="#0b0620" /><stop offset="82%" stopColor="#083344" /><stop offset="100%" stopColor="#083344" stopOpacity="0" /></linearGradient>
        <linearGradient id={collarId} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={accentPrimary} /><stop offset="100%" stopColor={accentSecondary} /></linearGradient>
        <linearGradient id={eyeId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor={accentSecondary} /></linearGradient>
        <linearGradient id={`${idPrefix}-lip`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={accentPrimary} /><stop offset="100%" stopColor="#ff7ac0" /></linearGradient>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={accentSecondary} stopOpacity="0.32" /><stop offset="62%" stopColor={accentPrimary} stopOpacity="0.12" /><stop offset="100%" stopColor={accentPrimary} stopOpacity="0" /></radialGradient>
      </defs>
      {/* Holographic wireframe contour rings & orbital data arcs around head and shoulders */}
      <ellipse cx="180" cy="172" rx="136" ry="150" fill="none" stroke={accentSecondary} strokeOpacity="0.38" strokeDasharray="3 9" transform="rotate(-7 180 172)" />
      <ellipse cx="180" cy="172" rx="116" ry="130" fill="none" stroke={accentPrimary} strokeOpacity="0.27" strokeDasharray="2 7" transform="rotate(6 180 172)" />
      <ellipse cx="180" cy="128" rx="88" ry="104" fill={`url(#${haloId})`} />
      <ellipse cx="180" cy="232" rx="150" ry="44" fill="none" stroke={accentSecondary} strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="5 7" transform="rotate(-10 180 232)" />
      <ellipse cx="180" cy="352" rx="150" ry="60" fill="none" stroke={accentSecondary} strokeOpacity="0.3" strokeDasharray="4 8" />
      <ellipse cx="180" cy="352" rx="118" ry="44" fill="none" stroke={accentPrimary} strokeOpacity="0.24" strokeDasharray="2 6" />
      <path d="M66 252 C66 142 118 58 204 38" fill="none" stroke={accentSecondary} strokeWidth="1.4" strokeDasharray="6 5" strokeOpacity="0.5" />
      <path d="M294 252 C294 150 246 66 168 40" fill="none" stroke={accentPrimary} strokeWidth="1.4" strokeDasharray="6 5" strokeOpacity="0.42" />
      <path d="M62 312 C104 372 256 372 298 312" fill="none" stroke={accentSecondary} strokeWidth="1.4" strokeDasharray="5 6" strokeOpacity="0.45" />
      <circle cx="52" cy="168" r="3.2" fill={accentSecondary} style={{ filter: `drop-shadow(0 0 5px ${accentSecondary})` }} />
      <circle cx="308" cy="168" r="3.2" fill={accentPrimary} style={{ filter: `drop-shadow(0 0 5px ${accentPrimary})` }} />
      <circle cx="86" cy="338" r="2.8" fill={accentPrimary} />
      <circle cx="274" cy="338" r="2.8" fill={accentSecondary} />
      <circle cx="180" cy="24" r="2.6" fill={accentSecondary} opacity="0.8" />
      {/* Back mass of the asymmetric sleek bob: long left tip, shorter right cut */}
      <path d="M180 22 C110 22 76 78 79 150 C81 196 72 254 54 306 C51 315 60 320 70 313 C90 299 101 272 106 234 L254 234 C257 258 266 274 282 280 C292 283 298 274 292 252 C284 214 280 182 281 142 C283 76 250 22 180 22 Z" fill={`url(#${hairId})`} opacity="0.96" />
      {/* Sleeker, shorter neck */}
      <path d="M164 178 L196 178 L199 224 C200 240 160 240 161 224 Z" fill="#e88bb4" opacity="0.9" />
      <path d="M164 192 C172 202 188 202 196 192 L197 208 C188 218 172 218 163 208 Z" fill="#9d4edd" opacity="0.38" />
      {/* Chest skin in the jacket opening, with subtle collarbones */}
      <path d="M158 218 L202 218 L216 298 C216 314 144 314 144 298 Z" fill="#f0a4c2" opacity="0.85" />
      <path d="M154 260 Q168 250 182 256" fill="none" stroke="#be185d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.35" />
      <path d="M206 260 Q192 250 178 256" fill="none" stroke="#be185d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.35" />
      {/* Popped high-collar wings beside the neck */}
      <path d="M148 242 L130 194 L156 206 L166 254 Z" fill={`url(#${collarId})`} opacity="0.95" />
      <path d="M212 242 L230 194 L204 206 L194 254 Z" fill={`url(#${collarId})`} opacity="0.95" />
      {/* Shoulders & futuristic high-collar jacket with a deep V opening (bottom fades via its gradient) */}
      <path d="M150 228 L180 288 L210 228 L244 262 C262 280 276 308 284 344 C290 376 292 408 292 438 L68 438 C68 408 70 376 76 344 C84 308 98 280 116 262 Z" fill={`url(#${jacketId})`} />
      <path d="M150 228 L180 288" fill="none" stroke={accentSecondary} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M210 228 L180 288" fill="none" stroke={accentPrimary} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M180 288 L180 362" fill="none" stroke={accentSecondary} strokeWidth="1.6" strokeDasharray="4 5" strokeOpacity="0.55" />
      <path d="M180 284 L193 300 L180 316 L167 300 Z" fill="#0f172a" fillOpacity="0.72" stroke={accentSecondary} strokeOpacity="0.75" strokeWidth="1.4" />
      <circle cx="180" cy="300" r="2.6" fill={accentPrimary} style={{ filter: `drop-shadow(0 0 5px ${accentPrimary})` }} />
      <path d="M102 342 C124 380 150 402 180 410 C210 402 236 380 258 342" fill="none" stroke={accentPrimary} strokeWidth="2" strokeOpacity="0.6" />
      <path d="M116 284 C100 312 92 346 90 382" fill="none" stroke={accentSecondary} strokeWidth="1.5" strokeDasharray="5 6" strokeOpacity="0.5" />
      <path d="M244 284 C260 312 268 346 270 382" fill="none" stroke={accentPrimary} strokeWidth="1.5" strokeDasharray="5 6" strokeOpacity="0.5" />
      <circle cx="136" cy="374" r="3" fill={accentSecondary} />
      <circle cx="180" cy="392" r="3" fill={accentPrimary} />
      <circle cx="224" cy="374" r="3" fill={accentSecondary} />
      {/* Face: shorter, sleeker sculpted chin and cheekbones (no long cartoon oval) */}
      <path d="M180 40 C148 40 134 68 136 104 C137 132 144 156 156 176 C164 189 172 196 180 198 C188 196 196 189 204 176 C216 156 223 132 224 104 C226 68 212 40 180 40 Z" fill={`url(#${skinId})`} />
      <path d="M200 48 C216 66 224 96 222 128 C220 158 212 182 200 194 C208 150 208 96 200 48 Z" fill={accentSecondary} opacity="0.15" />
      <path d="M160 48 C144 66 137 96 139 128 C140 152 146 172 156 186 C150 146 150 96 160 48 Z" fill={accentPrimary} opacity="0.1" />
      {/* Cheekbone highlights and sculpted jaw rim-light */}
      <path d="M141 142 Q151 154 164 159" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.4" />
      <path d="M219 142 Q209 154 196 159" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.35" />
      <path d="M204 176 C196 189 188 196 180 198 C172 196 164 189 156 176" fill="none" stroke={accentSecondary} strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.5" />
      <ellipse cx="150" cy="152" rx="12" ry="6" fill={accentPrimary} opacity="0.18" transform="rotate(-14 150 152)" />
      <ellipse cx="211" cy="152" rx="11" ry="5.5" fill={accentSecondary} opacity="0.16" transform="rotate(14 211 152)" />
      {/* Diagonal side-swept fringe & asymmetric front panels: long left, short right */}
      <path d="M124 98 C126 48 150 20 180 20 C212 20 236 50 238 100 C216 68 194 54 168 60 C148 64 134 78 124 98 Z" fill={`url(#${hairId})`} />
      <path d="M128 88 C150 56 196 42 232 62 C238 66 238 76 230 82 C206 64 176 66 152 84 C140 93 132 96 128 88 Z" fill={`url(#${hairId})`} opacity="0.95" />
      <path d="M126 82 C110 130 106 196 112 258 C114 284 110 304 100 320 C96 326 104 330 112 322 C128 304 136 262 136 210 C136 160 134 112 126 82 Z" fill={`url(#${hairId})`} opacity="0.96" />
      <path d="M234 82 C250 124 254 182 246 232 C244 246 248 252 254 246 C262 230 264 196 258 150 C252 112 244 92 234 82 Z" fill={`url(#${hairId})`} opacity="0.96" />
      {/* Layered luminous magenta-to-cyan neon hair strands & rim light */}
      <path d="M84 140 C80 200 74 258 60 304" fill="none" stroke={accentPrimary} strokeWidth="3" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${accentPrimary})` }} />
      <path d="M278 140 C282 194 288 238 296 268" fill="none" stroke={accentSecondary} strokeWidth="3" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${accentSecondary})` }} />
      <path d="M112 78 C138 38 166 26 190 28" fill="none" stroke={accentSecondary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.75" />
      <path d="M248 78 C232 42 208 26 190 28" fill="none" stroke={accentPrimary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M140 90 C170 68 204 66 228 80" fill="none" stroke={accentSecondary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" style={{ filter: `drop-shadow(0 0 5px ${accentSecondary})` }} />
      <path d="M122 120 C114 172 112 232 120 286" fill="none" stroke={accentPrimary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" style={{ filter: `drop-shadow(0 0 5px ${accentPrimary})` }} />
      <path d="M238 120 C246 168 248 210 242 244" fill="none" stroke={accentSecondary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" style={{ filter: `drop-shadow(0 0 5px ${accentSecondary})` }} />
      <path d="M150 38 C138 64 132 92 132 120" fill="none" stroke={accentPrimary} strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.5" />
      <path d="M210 38 C222 64 228 92 228 120" fill="none" stroke={accentSecondary} strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.5" />
      {/* Brows, subtle sleek visor reflection & striking glowing cyan cyber-eyes (narrow almonds, not flat ovals) */}
      <path d="M142 114 Q155 105 170 111" fill="none" stroke="#2e1065" strokeWidth="2.3" strokeLinecap="round" strokeOpacity="0.75" />
      <path d="M190 111 Q205 105 218 114" fill="none" stroke="#2e1065" strokeWidth="2.3" strokeLinecap="round" strokeOpacity="0.75" />
      <path d="M134 120 L226 116 L228 133 L136 137 Z" fill={accentSecondary} fillOpacity="0.08" stroke={accentSecondary} strokeOpacity="0.3" />
      <path d="M164 118 L178 135 L189 134 L175 117 Z" fill="#ffffff" fillOpacity="0.12" />
      <path d="M144 128 Q156 119 169 128 Q156 134 144 128 Z" fill={`url(#${eyeId})`} style={{ filter: `drop-shadow(0 0 6px ${accentSecondary})` }} />
      <path d="M191 128 Q204 119 216 128 Q204 134 191 128 Z" fill={`url(#${eyeId})`} style={{ filter: `drop-shadow(0 0 6px ${accentSecondary})` }} />
      <path d="M140 128 L152 128 M208 128 L220 128" fill="none" stroke={accentSecondary} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="156" cy="128" r="2.4" fill="#ecfeff" />
      <circle cx="204" cy="128" r="2.4" fill="#ecfeff" />
      {/* Refined minimalist nose & lips, close to the sculpted chin */}
      <path d="M180 122 L177 146 Q179 151 185 149" fill="none" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.45" />
      <path d="M172 152 Q180 156 188 152" fill="none" stroke="#be185d" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.35" />
      <path d="M166 172 Q174 165 180 170 Q186 165 194 172 Q188 182 180 183 Q172 182 166 172 Z" fill={`url(#${idPrefix}-lip)`} opacity="0.92" style={{ filter: `drop-shadow(0 0 5px ${accentPrimary})` }} />
      <path d="M174 178 Q180 180 186 178" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M176 192 Q180 194 184 192" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.45" />
      {/* Tech details: cheek circuit, ear tech, diagonal hair pins, neck circuit */}
      <path d="M144 158 L156 158 L161 165" fill="none" stroke={accentSecondary} strokeWidth="1.5" strokeOpacity="0.85" />
      <circle cx="144" cy="158" r="2.4" fill={accentSecondary} /><circle cx="161" cy="165" r="2.4" fill={accentPrimary} />
      <path d="M128 150 L128 170" stroke={accentSecondary} strokeWidth="1.6" strokeOpacity="0.8" /><circle cx="128" cy="174" r="3.4" fill="none" stroke={accentPrimary} strokeWidth="1.6" />
      <path d="M232 150 L232 170" stroke={accentPrimary} strokeWidth="1.6" strokeOpacity="0.8" /><circle cx="232" cy="174" r="3.4" fill="none" stroke={accentSecondary} strokeWidth="1.6" />
      <rect x="218" y="62" width="20" height="5" rx="2.5" fill={accentSecondary} transform="rotate(32 228 64)" /><rect x="122" y="66" width="16" height="5" rx="2.5" fill={accentPrimary} transform="rotate(-32 130 68)" />
      <circle cx="252" cy="146" r="3" fill={accentPrimary} /><circle cx="108" cy="146" r="3" fill={accentSecondary} />
      <path d="M180 208 L180 226" stroke={accentSecondary} strokeWidth="1.6" strokeOpacity="0.8" /><circle cx="180" cy="212" r="2.4" fill={accentSecondary} /><circle cx="180" cy="222" r="2.4" fill={accentPrimary} />
      {/* Front orbital arc across the shoulders, dissolving toward the projector cone below */}
      <path d="M70 296 C112 358 248 358 290 296" fill="none" stroke={accentSecondary} strokeWidth="1.4" strokeDasharray="5 6" strokeOpacity="0.4" />
      <path d="M104 356 C122 388 148 406 176 414" fill="none" stroke={accentPrimary} strokeWidth="1.3" strokeDasharray="3 6" strokeOpacity="0.35" />
      <path d="M256 356 C238 388 212 406 184 414" fill="none" stroke={accentSecondary} strokeWidth="1.3" strokeDasharray="3 6" strokeOpacity="0.35" />
      <circle cx="72" cy="300" r="2.8" fill={accentSecondary} opacity="0.85" /><circle cx="288" cy="300" r="2.8" fill={accentPrimary} opacity="0.85" />
    </svg>
  );
}

export function CyberpunkHologram({
  imageSrc, imageAlt = 'Holographic projection', title = 'NOVA // 2049', subtitle = 'NEURAL HOLOGRAM · SYNC 99.4%',
  badge = 'LIVE PROJECTION', accentPrimary = '#ff2a85', accentSecondary = '#00f0ff', className,
}: CyberpunkHologramProps) {
  const [pointer, setPointer] = useState<PointerPosition>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Periodic glitch burst every ~3.2–4.8s, lasting ~140ms.
  useEffect(() => {
    if (reducedMotion) return undefined;
    let cancelled = false;
    let sliceTimer: ReturnType<typeof setTimeout>;
    let glitchTimer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      sliceTimer = setTimeout(() => {
        if (cancelled) return;
        setIsGlitching(true);
        glitchTimer = setTimeout(() => {
          if (cancelled) return;
          setIsGlitching(false);
          schedule();
        }, 140);
      }, 3200 + Math.random() * 1600);
    };
    schedule();
    return () => { cancelled = true; clearTimeout(sliceTimer); clearTimeout(glitchTimer); };
  }, [reducedMotion]);

  const motes = useMemo<HoloMote[]>(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: 36 + ((i * 29) % 28),
        size: 2 + (i % 3),
        delay: (i % 10) * 0.45,
        duration: 4 + (i % 5),
        tone: i % 3 === 0 ? 'primary' : ('secondary' as const),
      })),
    [],
  );

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(-1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const y = Math.min(1, Math.max(-1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    setPointer({ x, y });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const isGlitchActive = isGlitching && !reducedMotion;
  const chromaticOffset = reducedMotion ? 2.5 : isGlitchActive ? 9 : isHovered ? 4 : 2.5;
  const tiltX = reducedMotion ? 0 : -pointer.y * 7;
  const tiltY = reducedMotion ? 0 : pointer.x * 10;
  const backgroundTransform = reducedMotion ? 'scale(1.12)' : `translate3d(${pointer.x * -18}px, ${pointer.y * -13}px, 0) scale(1.12)`;
  const figureTransform = reducedMotion ? 'translate3d(0, 0, 0)' : `translate3d(${pointer.x * 10}px, ${pointer.y * 7}px, 0) translateX(${isGlitchActive ? 6 : 0}px) skewX(${isGlitchActive ? -2 : 0}deg)`;
  const hudTransform = reducedMotion ? 'translate3d(0, 0, 0)' : `translate3d(${pointer.x * 16}px, ${pointer.y * 12}px, 0)`;
  const sheenX = ((pointer.x + 1) / 2) * 100;
  const sheenY = ((pointer.y + 1) / 2) * 100;

  const renderFigureLayer = (variant: FigureLayerVariant) => {
    const offset = variant === 'cyan' ? -chromaticOffset : variant === 'magenta' ? chromaticOffset : 0;
    const channelFilter =
      variant === 'cyan'
        ? 'saturate(1.5) brightness(1.1) drop-shadow(0 0 10px rgba(0,240,255,0.65))'
        : variant === 'magenta'
          ? 'saturate(1.5) brightness(1.1) drop-shadow(0 0 10px rgba(255,42,133,0.65))'
          : imageSrc
            ? 'drop-shadow(0 0 22px rgba(0,240,255,0.35))'
            : 'drop-shadow(0 0 18px rgba(0,240,255,0.35))';
    return (
      <div
        key={variant}
        aria-hidden={variant !== 'main'}
        className="absolute inset-0 mix-blend-screen"
        style={{
          transform: `translateX(${offset}px)`,
          opacity: variant === 'main' ? 1 : 0.55,
          filter: channelFilter,
          maskImage: FIGURE_FADE_MASK,
          WebkitMaskImage: FIGURE_FADE_MASK,
        }}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={variant === 'main' ? imageAlt : ''}
            draggable={false}
            className="h-full w-full object-cover object-[50%_18%]"
            style={{ filter: 'contrast(1.15) saturate(1.4) brightness(1.05)' }}
          />
        ) : (
          <CyberFigure
            idPrefix={`${uid}-${variant}`}
            accentPrimary={accentPrimary}
            accentSecondary={accentSecondary}
            label={variant === 'main' ? imageAlt : ''}
          />
        )}
      </div>
    );
  };

  return (
    <section className={`group relative w-full ${className ?? ''}`.trim()} onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)} onPointerLeave={handlePointerLeave} style={{ perspective: '1000px' }}>
      <style>{`
        .holo2049-flicker { animation: holo2049-flicker 4.6s linear infinite; }
        .holo2049-beam { animation: holo2049-beam-pulse 3.4s ease-in-out infinite; }
        .holo2049-scanbar { position: absolute; left: 0; right: 0; top: 0; height: 18%; animation: holo2049-scan-sweep 5.8s linear infinite; background: linear-gradient(to bottom, transparent, rgba(0,240,255,0.12) 42%, rgba(255,42,133,0.16) 58%, rgba(0,240,255,0.28) 78%, transparent); filter: drop-shadow(0 0 12px rgba(0,240,255,0.45)); }
        .holo2049-mote { position: absolute; border-radius: 9999px; animation-name: holo2049-rise; animation-timing-function: linear; animation-iteration-count: infinite; }
        .holo2049-pulse-dot { animation: holo2049-pulse-dot 1.6s ease-in-out infinite; }
        .holo2049-emitter-ring { animation: holo2049-emitter-ring 2.4s ease-out infinite; }
        @keyframes holo2049-flicker { 0%, 100% { opacity: 1; } 92% { opacity: 1; } 93% { opacity: 0.72; } 94% { opacity: 1; } 96% { opacity: 0.85; } 97% { opacity: 1; } }
        @keyframes holo2049-scan-sweep { 0% { transform: translateY(-115%); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(565%); opacity: 0; } }
        @keyframes holo2049-rise { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(8px, -190px, 0); opacity: 0; } }
        @keyframes holo2049-beam-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.85; } }
        @keyframes holo2049-pulse-dot { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
        @keyframes holo2049-emitter-ring { 0% { transform: scale(0.9); opacity: 0.8; } 100% { transform: scale(1.25); opacity: 0; } }
      `}</style>

      <div
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[#05030d] shadow-[0_0_70px_rgba(255,42,133,0.18),0_0_90px_rgba(0,240,255,0.14)] ring-1 ring-white/10"
        style={{
          transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          transition: isHovered ? 'transform 120ms ease-out' : 'transform 500ms ease-out',
          border: `1px solid ${accentSecondary}55`,
          willChange: 'transform',
        }}
      >
        {/* Layer 0 — Deep parallax background: perspective grid + ambient volumetric bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-10"
          style={{
            transform: backgroundTransform,
            backgroundImage: 'linear-gradient(rgba(0,240,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,42,133,0.06) 1px, transparent 1px), radial-gradient(circle at 28% 24%, rgba(255,42,133,0.28), transparent 42%), radial-gradient(circle at 74% 66%, rgba(0,240,255,0.22), transparent 46%), radial-gradient(circle at 50% 110%, rgba(255,42,133,0.18), transparent 55%)',
            backgroundSize: '44px 44px, 44px 44px, 100% 100%, 100% 100%, 100% 100%',
          }}
        >
          <div
            className="absolute -bottom-24 left-[-20%] h-[55%] w-[140%] opacity-50"
            style={{
              backgroundImage: 'linear-gradient(rgba(0,240,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,42,133,0.12) 1px, transparent 1px)',
              backgroundSize: '44px 36px',
              transform: 'perspective(520px) rotateX(62deg)',
              transformOrigin: 'bottom',
              maskImage: 'linear-gradient(to top, black 55%, transparent 96%)',
            }}
          />
        </div>

        {/* Layer 1 — Volumetric projector beam, rising motes & emitter pedestal */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%]">
          <div
            className={`absolute bottom-[52px] left-1/2 h-full w-[46%] -translate-x-1/2 blur-[1px] ${reducedMotion ? '' : 'holo2049-beam'}`}
            style={{
              clipPath: 'polygon(42% 0, 58% 0, 86% 100%, 14% 100%)',
              background: `linear-gradient(to top, ${accentSecondary}55, ${accentPrimary}38 55%, transparent)`,
            }}
          />
          {!reducedMotion &&
            motes.map((mote) => (
              <span
                key={mote.id}
                className="holo2049-mote"
                style={
                  {
                    left: `${mote.left}%`,
                    bottom: '16%',
                    width: mote.size,
                    height: mote.size,
                    backgroundColor: mote.tone === 'primary' ? accentPrimary : accentSecondary,
                    boxShadow: `0 0 ${mote.size * 3}px ${mote.tone === 'primary' ? accentPrimary : accentSecondary}`,
                    animationDelay: `${mote.delay}s`,
                    animationDuration: `${mote.duration}s`,
                  } as CSSProperties
                }
              />
            ))}
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <div
              className="relative h-11 w-44 rounded-[50%] border backdrop-blur-[2px]"
              style={{
                borderColor: accentSecondary,
                background: `radial-gradient(ellipse at center, ${accentSecondary}33, ${accentPrimary}22 58%, transparent 75%)`,
                boxShadow: `0 0 26px ${accentSecondary}88, inset 0 0 18px ${accentSecondary}66`,
              }}
            >
              <div className="absolute inset-[7px] rounded-[50%] border" style={{ borderColor: `${accentPrimary}aa` }} />
              {!reducedMotion && (
                <div className="holo2049-emitter-ring absolute inset-0 rounded-[50%] border" style={{ borderColor: accentSecondary }} />
              )}
            </div>
            <div
              className="mt-2 h-2 w-52 rounded-full"
              style={{ background: `linear-gradient(90deg, transparent, ${accentSecondary}, ${accentPrimary}, transparent)` }}
            />
          </div>
        </div>

        {/* Layer 2 — Holographic figure with RGB chromatic aberration */}
        <div className="pointer-events-none absolute inset-x-0 top-[5%] bottom-[13%] flex justify-center" style={{ transform: figureTransform }}>
          {/* No background/bounding box here — the soft radial mask on this wrapper (and each RGB layer) fades the figure into the void. */}
          <div
            className={`relative aspect-[9/11] w-[78%] max-w-[360px] ${reducedMotion ? '' : 'holo2049-flicker'}`}
            style={{
              maskImage: 'radial-gradient(ellipse 68% 72% at 50% 46%, black 45%, transparent 98%)',
              WebkitMaskImage: 'radial-gradient(ellipse 68% 72% at 50% 46%, black 45%, transparent 98%)',
            }}
          >
            {renderFigureLayer('cyan')}
            {renderFigureLayer('magenta')}
            {renderFigureLayer('main')}
            {imageSrc && (
              <div
                className="pointer-events-none absolute inset-0 opacity-40 mix-blend-color"
                style={{ background: `linear-gradient(160deg, ${accentSecondary}, transparent 42%, ${accentPrimary})`, maskImage: FIGURE_FADE_MASK, WebkitMaskImage: FIGURE_FADE_MASK }}
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
              style={{ background: `linear-gradient(160deg, ${accentSecondary}66, transparent 42%, ${accentPrimary}66)`, maskImage: FIGURE_FADE_MASK, WebkitMaskImage: FIGURE_FADE_MASK }}
            />
          </div>
        </div>

        {/* Layer 3 — Scanlines, sweep beam, specular sheen, glitch slice & vignette */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 4px)' }} />
          {!reducedMotion && <div className="holo2049-scanbar" />}
          <div className="absolute inset-0" style={{ background: reducedMotion ? 'transparent' : `radial-gradient(600px circle at ${sheenX}% ${sheenY}%, rgba(0,240,255,0.14), transparent 45%)` }} />
          {isGlitchActive && (
            <div
              className="absolute inset-x-[7%] top-[38%] h-[11%] mix-blend-screen"
              style={{
                background: `linear-gradient(90deg, transparent, ${accentPrimary}66 35%, ${accentSecondary}66 65%, transparent)`,
                borderTop: `1px solid ${accentPrimary}`,
                borderBottom: `1px solid ${accentSecondary}`,
                transform: 'translateX(10px)',
              }}
            />
          )}
          <div
            className="absolute inset-0"
            style={{ backgroundImage: 'radial-gradient(ellipse at center, transparent 52%, rgba(3,1,10,0.55) 100%)' }}
          />
          <div className="absolute inset-0 rounded-[28px] shadow-[inset_0_0_80px_rgba(0,240,255,0.12)]" />
        </div>

        {/* Layer 4 — Floating foreground HUD telemetry (highest parallax depth) */}
        <div className="pointer-events-none absolute inset-0 z-20" style={{ transform: hudTransform }}>
          <span aria-hidden="true" className="absolute left-3 top-3 h-6 w-6 border-l-2 border-t-2 opacity-80" style={{ borderColor: accentSecondary }} />
          <span aria-hidden="true" className="absolute right-3 top-3 h-6 w-6 border-r-2 border-t-2 opacity-80" style={{ borderColor: accentSecondary }} />
          <span aria-hidden="true" className="absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 opacity-80" style={{ borderColor: accentPrimary }} />
          <span aria-hidden="true" className="absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 opacity-80" style={{ borderColor: accentPrimary }} />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
            <div className="flex items-center gap-2 rounded-full border px-3 py-1 backdrop-blur-sm"
              style={{ borderColor: `${accentPrimary}99`, backgroundColor: `${accentPrimary}1f`, boxShadow: `0 0 18px ${accentPrimary}55` }}>
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${reducedMotion ? '' : 'holo2049-pulse-dot'}`} style={{ backgroundColor: accentPrimary, boxShadow: `0 0 8px ${accentPrimary}` }} />
              <span className="font-mono text-[10px] font-semibold tracking-[0.22em]" style={{ color: accentPrimary, textShadow: `0 0 10px ${accentPrimary}` }}>{badge}</span>
            </div>
            <div className="text-right" style={{ color: accentSecondary }}>
              <p className="font-mono text-[10px] tracking-[0.24em] opacity-90">SIG 2049.7 MHZ</p>
              <div aria-hidden="true" className="mt-1 flex h-4 items-end justify-end gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-sm"
                    style={{
                      height: `${6 + i * 2}px`,
                      backgroundColor: i < 3 ? accentSecondary : `${accentSecondary}44`,
                      boxShadow: i < 3 ? `0 0 8px ${accentSecondary}` : 'none',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          <p
            aria-hidden="true"
            className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[9px] tracking-[0.35em] text-white/45 [writing-mode:vertical-rl]"
          >
            HOLO.SYNC /// ACTIVE
          </p>
          <div className="absolute bottom-16 left-5 max-w-[68%]">
            <p className="font-mono text-[9px] tracking-[0.32em]" style={{ color: accentSecondary }}>
              JOI PROTOCOL // 07
            </p>
            <h3
              className="mt-1 font-mono text-[26px] font-bold leading-none tracking-[0.08em] text-white"
              style={{ textShadow: `0 0 12px ${accentPrimary}, 0 0 32px ${accentSecondary}66` }}
            >
              {title}
            </h3>
            <p className="mt-2 font-mono text-[9px] leading-relaxed tracking-[0.22em] text-cyan-100/85">{subtitle}</p>
          </div>
          <div className="absolute bottom-6 right-5 text-right font-mono text-[9px] leading-relaxed tracking-[0.2em] text-white/55">
            <p>PARALLAX X {pointer.x.toFixed(2)}</p>
            <p>PARALLAX Y {pointer.y.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CyberpunkHologram;
