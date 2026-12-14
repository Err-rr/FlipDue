/**
 * Clock appearance: themes repaint only the clock area (its background and the
 * flip cards); fonts change only the digits. Everything else works the same.
 * Choices are saved per device.
 */

type Vars = Record<`--${string}`, string>;

export type ClockTheme = {
  id: string;
  name: string;
  /** Light themes switch the clock area's text and controls to dark-on-light. */
  tone: "dark" | "light";
  /** CSS background of the clock area. */
  stage: string;
  /** Flip card variables (see flip-card.css) and any colour tokens to override. */
  vars: Vars;
  /** A quiet illustration behind the clock. */
  scene?: "night" | "dusk";
};

export const CLOCK_THEMES: ClockTheme[] = [
  { id: "graphite", name: "Graphite", tone: "dark", stage: "var(--bg)", vars: {} },
  {
    id: "paper",
    name: "Paper",
    tone: "light",
    stage: "#ebe9e4",
    vars: {
      "--flip-top-from": "#ffffff",
      "--flip-top-to": "#f8f7f4",
      "--flip-bottom-from": "#f3f2ee",
      "--flip-bottom-to": "#ecebe6",
      "--flip-digit": "#242421",
      "--flip-digit-lower": "#2c2c29",
      "--flip-hinge": "#ebe9e4",
      "--flip-label": "#8f8d85",
      "--flip-shadow": "0 2cqw 6cqw -2cqw rgb(60 50 30 / 0.22), 0 0 0 1px rgb(0 0 0 / 0.04)",
    },
  },
  {
    id: "sand",
    name: "Sand",
    tone: "light",
    stage: "#e7dbc5",
    vars: {
      "--flip-top-from": "#f6eddd",
      "--flip-top-to": "#f2e8d5",
      "--flip-bottom-from": "#ede2cd",
      "--flip-bottom-to": "#e7dbc4",
      "--flip-digit": "#3a2f26",
      "--flip-digit-lower": "#43372c",
      "--flip-hinge": "#e7dbc5",
      "--flip-label": "#9b8b72",
      "--flip-shadow": "0 2cqw 6cqw -2cqw rgb(80 55 20 / 0.25), 0 0 0 1px rgb(0 0 0 / 0.04)",
      "--accent": "#8a6d3b",
    },
  },
  {
    id: "ink",
    name: "Ink",
    tone: "dark",
    stage: "#0c1321",
    vars: {
      "--flip-top-from": "#1b2539",
      "--flip-top-to": "#172031",
      "--flip-bottom-from": "#151d2c",
      "--flip-bottom-to": "#111826",
      "--flip-digit": "#f0e5cc",
      "--flip-digit-lower": "#e5dac1",
      "--flip-hinge": "#0c1321",
      "--flip-label": "#7c89a2",
      "--surface": "#101929",
      "--line": "rgb(200 215 255 / 0.08)",
      "--line-strong": "rgb(200 215 255 / 0.16)",
    },
  },
  {
    id: "night",
    name: "Night",
    tone: "dark",
    stage: "linear-gradient(180deg, #060a14 0%, #0c1529 55%, #17233c 100%)",
    scene: "night",
    vars: {
      "--flip-backdrop": "blur(10px)",
      "--flip-top-from": "rgb(255 255 255 / 0.085)",
      "--flip-top-to": "rgb(255 255 255 / 0.07)",
      "--flip-bottom-from": "rgb(255 255 255 / 0.06)",
      "--flip-bottom-to": "rgb(255 255 255 / 0.045)",
      "--flip-flap-top": "linear-gradient(to bottom, #1c2232, #1b2234)",
      "--flip-flap-bottom": "linear-gradient(to bottom, #192133, #1a2338)",
      "--flip-digit": "#eef1f8",
      "--flip-digit-lower": "#e1e6f1",
      "--flip-hinge": "#0a1222",
      "--flip-label": "#8d9ab5",
      "--flip-shadow": "0 2cqw 8cqw -2cqw rgb(0 0 0 / 0.55), inset 0 0 0 1px rgb(255 255 255 / 0.06)",
      "--surface": "#0d1628",
    },
  },
  {
    id: "dusk",
    name: "Dusk",
    tone: "dark",
    stage: "linear-gradient(180deg, #221a31 0%, #4a3552 38%, #8f5f66 68%, #c98e78 100%)",
    scene: "dusk",
    vars: {
      "--flip-backdrop": "blur(10px)",
      "--flip-top-from": "rgb(34 24 44 / 0.62)",
      "--flip-top-to": "rgb(34 24 44 / 0.56)",
      "--flip-bottom-from": "rgb(28 20 36 / 0.6)",
      "--flip-bottom-to": "rgb(28 20 36 / 0.54)",
      "--flip-flap-top": "linear-gradient(to bottom, #34263a, #413042)",
      "--flip-flap-bottom": "linear-gradient(to bottom, #45313e, #533942)",
      "--flip-digit": "#f7e8d9",
      "--flip-digit-lower": "#eddccb",
      "--flip-hinge": "#2a1f36",
      "--flip-label": "#c7a9a3",
      "--flip-shadow": "0 2cqw 8cqw -2cqw rgb(20 10 25 / 0.5), inset 0 0 0 1px rgb(255 255 255 / 0.06)",
      "--surface": "#241a2f",
      "--accent": "#e3b98f",
    },
  },
];

export type ClockFont = {
  id: string;
  name: string;
  /** The CSS variable next/font defines for it. */
  family: string;
  weight: number;
  tracking: string;
  /** Digit size relative to the card, tuned so every font fills it similarly. */
  size: string;
};

export const CLOCK_FONTS: ClockFont[] = [
  { id: "classic", name: "Classic", family: "var(--font-inter-tight)", weight: 700, tracking: "-0.02em", size: "66cqw" },
  { id: "condensed", name: "Condensed", family: "var(--font-clock-oswald)", weight: 600, tracking: "0em", size: "72cqw" },
  { id: "slab", name: "Slab", family: "var(--font-clock-slab)", weight: 700, tracking: "-0.01em", size: "62cqw" },
  { id: "rounded", name: "Rounded", family: "var(--font-clock-nunito)", weight: 800, tracking: "-0.01em", size: "66cqw" },
  { id: "mono", name: "Mono", family: "var(--font-clock-mono)", weight: 700, tracking: "-0.05em", size: "58cqw" },
  { id: "marker", name: "Marker", family: "var(--font-clock-marker)", weight: 400, tracking: "0em", size: "60cqw" },
];

export const DEFAULT_THEME = CLOCK_THEMES[0];
export const DEFAULT_FONT = CLOCK_FONTS[0];

export const themeById = (id: string | null | undefined) => CLOCK_THEMES.find((t) => t.id === id) ?? DEFAULT_THEME;
export const fontById = (id: string | null | undefined) => CLOCK_FONTS.find((f) => f.id === id) ?? DEFAULT_FONT;

/** The inline style for an element that should wear a theme and font. */
export function appearanceStyle(theme: ClockTheme, font: ClockFont): Vars {
  return {
    ...theme.vars,
    "--flip-font": font.family,
    "--flip-weight": String(font.weight),
    "--flip-tracking": font.tracking,
    "--flip-size": font.size,
  };
}

/**
 * The largest card width (px) that fits `count` flip cards inside a box,
 * side by side or stacked, whichever gives bigger cards. `reserve` is height
 * kept free for something else in the box (e.g. the next-due line).
 * Cards are 1.06 times as tall as they are wide, with a gap of 7% of a card.
 */
export function cardWidthFor(box: { width: number; height: number }, count: number, reserve = 0) {
  const gap = 0.07;
  const height = Math.max(0, box.height - reserve);
  const side = Math.min((box.width * 0.94) / (count + gap * (count - 1)), height / 1.06);
  const stack = Math.min(box.width * 0.8, height / (count * 1.06 + gap * (count - 1)));
  const stacked = stack > side;
  // A little breathing room so the cards never touch the edges.
  return { stacked, width: Math.max(0, Math.floor((stacked ? stack : side) * 0.94)) };
}
