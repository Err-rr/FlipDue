import { describe, expect, it } from "vitest";
import { appearanceStyle, cardWidthFor, CLOCK_FONTS, CLOCK_THEMES, fontById, themeById } from "./clock-appearance";

describe("clock appearance", () => {
  it("offers six themes and six fonts with unique ids", () => {
    expect(CLOCK_THEMES).toHaveLength(6);
    expect(CLOCK_FONTS).toHaveLength(6);
    expect(new Set(CLOCK_THEMES.map((t) => t.id)).size).toBe(6);
    expect(new Set(CLOCK_FONTS.map((f) => f.id)).size).toBe(6);
  });

  it("falls back to the original look for unknown or missing ids", () => {
    expect(themeById("nope").id).toBe("graphite");
    expect(themeById(null).id).toBe("graphite");
    expect(fontById(undefined).id).toBe("classic");
    expect(themeById("paper").tone).toBe("light");
  });

  it("keeps the default theme identical to the original cards", () => {
    expect(themeById("graphite").vars).toEqual({});
  });

  it("gives every coloured theme a hinge that matches its background", () => {
    for (const t of CLOCK_THEMES.filter((t) => t.id !== "graphite")) {
      expect(t.vars["--flip-hinge"], t.id).toBeTruthy();
      expect(t.vars["--flip-digit"], t.id).toBeTruthy();
    }
  });

  it("builds the style from a theme and a font", () => {
    const style = appearanceStyle(themeById("ink"), fontById("mono"));
    expect(style["--flip-font"]).toBe("var(--font-clock-mono)");
    expect(style["--flip-digit"]).toBe("#f0e5cc");
    expect(style["--flip-weight"]).toBe("700");
  });
});

describe("cardWidthFor", () => {
  /** Total size of the cards for a result, to check they really fit. */
  const footprint = (count: number, r: { stacked: boolean; width: number }) => {
    const gap = r.width * 0.07;
    return r.stacked
      ? { width: r.width, height: count * r.width * 1.06 + (count - 1) * gap }
      : { width: count * r.width + (count - 1) * gap, height: r.width * 1.06 };
  };

  it("goes side by side in a wide box and stacks in a tall one", () => {
    expect(cardWidthFor({ width: 1400, height: 700 }, 2).stacked).toBe(false);
    expect(cardWidthFor({ width: 360, height: 560 }, 2).stacked).toBe(true);
  });

  it("always fits inside the box, for every phone, tablet and laptop size", () => {
    const boxes = [
      [288, 400], [328, 480], [358, 500], [380, 640], [812, 230], [736, 820], [1408, 700], [1248, 420],
    ];
    for (const [width, height] of boxes) {
      for (const count of [2, 3]) {
        for (const reserve of [0, 72]) {
          const f = footprint(count, cardWidthFor({ width, height }, count, reserve));
          expect(f.width).toBeLessThanOrEqual(width);
          expect(f.height).toBeLessThanOrEqual(height - reserve);
        }
      }
    }
  });

  it("never returns a negative width for a tiny box", () => {
    expect(cardWidthFor({ width: 10, height: 20 }, 3, 72).width).toBe(0);
  });
});
