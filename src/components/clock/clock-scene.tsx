import { useId } from "react";
import type { ClockTheme } from "@/lib/clock-appearance";

// Fixed star field (x%, y%, radius, opacity): no randomness, so the server and
// the browser draw the same sky.
const STARS: [number, number, number, number][] = [
  [6, 9, 1.1, 0.7], [14, 22, 0.8, 0.45], [21, 6, 0.9, 0.6], [27, 31, 0.7, 0.35], [33, 14, 1.2, 0.8],
  [41, 27, 0.7, 0.4], [47, 8, 0.9, 0.55], [53, 19, 0.6, 0.35], [59, 33, 0.8, 0.4], [64, 11, 1, 0.65],
  [71, 24, 0.7, 0.4], [9, 41, 0.6, 0.3], [18, 48, 0.8, 0.35], [37, 44, 0.6, 0.3], [56, 46, 0.7, 0.3],
  [88, 38, 0.8, 0.4], [94, 18, 0.9, 0.55], [3, 27, 0.7, 0.4], [44, 37, 0.5, 0.3], [97, 44, 0.6, 0.3],
  [25, 17, 0.5, 0.35], [68, 41, 0.6, 0.3], [12, 33, 0.5, 0.3], [50, 3, 0.7, 0.5], [79, 6, 0.6, 0.4],
];

/** A still night: stars, a crescent moon and low hills. */
function Night() {
  // Unique ids, so several skies (e.g. theme previews) can share a page.
  const id = useId();
  return (
    <>
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden>
        {STARS.map(([x, y, r, o], i) => (
          <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} fill="#dfe6f5" opacity={o} />
        ))}
      </svg>
      <svg className="absolute right-[8%] top-[9%] aspect-square w-[clamp(14px,7%,96px)]" viewBox="0 0 100 100" aria-hidden>
        <defs>
          <radialGradient id={`${id}glow`}>
            <stop offset="0.45" stopColor="#f2ecd8" stopOpacity="0.16" />
            <stop offset="1" stopColor="#f2ecd8" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}cut`}>
            <rect width="100" height="100" fill="white" />
            <circle cx="62" cy="40" r="22" fill="black" />
          </mask>
        </defs>
        <circle cx="50" cy="50" r="50" fill={`url(#${id}glow)`} />
        <circle cx="50" cy="50" r="24" fill="#efe8d2" mask={`url(#${id}cut)`} />
      </svg>
      <svg
        className="absolute inset-x-0 bottom-0 h-[22%] w-full"
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 120 C 180 70 320 110 470 85 S 760 50 900 90 S 1100 75 1200 95 V200 H0Z" fill="#111b31" />
        <path d="M0 160 C 220 120 380 150 560 132 S 880 110 1040 140 S 1160 130 1200 138 V200 H0Z" fill="#0b1324" />
      </svg>
    </>
  );
}

/** Dusk: a low sun glow and three layers of mountains. */
function Dusk() {
  return (
    <>
      <div className="absolute inset-x-0 bottom-[14%] mx-auto aspect-square w-[min(48%,560px)] rounded-full bg-[radial-gradient(closest-side,rgb(255_214_170/0.35),transparent)]" />
      <svg
        className="absolute inset-x-0 bottom-0 h-[34%] w-full"
        viewBox="0 0 1200 300"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 150 L120 110 L230 140 L360 80 L470 130 L600 95 L720 140 L840 90 L980 135 L1090 100 L1200 125 V300 H0Z" fill="#6d4a5e" opacity="0.75" />
        <path d="M0 200 L150 150 L260 185 L400 130 L520 180 L660 140 L780 190 L920 145 L1060 185 L1200 160 V300 H0Z" fill="#45304a" />
        <path d="M0 250 L180 210 L320 240 L470 200 L620 245 L780 215 L930 250 L1080 220 L1200 240 V300 H0Z" fill="#2a1e33" />
      </svg>
    </>
  );
}

/** The illustration behind the clock for themes that have one. */
export function ClockScene({ theme }: { theme: ClockTheme }) {
  if (!theme.scene) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {theme.scene === "night" ? <Night /> : <Dusk />}
    </div>
  );
}
