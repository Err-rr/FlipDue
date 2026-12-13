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
  it("goes side by side in a wide box", () => {
    expect(cardWidthFor({ width: 1000, height: 600 }, false)).toEqual({ stacked: false, width: 400 });
  });

  it("stacks in a tall box and is limited by height", () => {
    expect(cardWidthFor({ width: 400, height: 800 }, false)).toEqual({ stacked: true, width: 304 });
    expect(cardWidthFor({ width: 400, height: 800 }, true)).toEqual({ stacked: true, width: 208 });
  });

  it("never lets three cards overflow a short wide box", () => {
    const { width } = cardWidthFor({ width: 1600, height: 300 }, true);
    expect(width).toBe(186);
  });
});
