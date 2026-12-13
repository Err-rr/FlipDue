import { describe, expect, it } from "vitest";
import { clockParts, dateLabels, durationParts } from "./time";

const at = (h: number, m: number, s = 0) => new Date(2026, 0, 1, h, m, s);

describe("clockParts", () => {
  it("pads 24h time", () => {
    expect(clockParts(at(7, 5, 9), "24h")).toEqual({
      hours: "07",
      minutes: "05",
      seconds: "09",
      meridiem: null,
    });
  });

  it("shows midnight as 12 AM in 12h mode", () => {
    expect(clockParts(at(0, 30), "12h")).toMatchObject({ hours: "12", meridiem: "AM" });
  });

  it("shows noon as 12 PM in 12h mode", () => {
    expect(clockParts(at(12, 0), "12h")).toMatchObject({ hours: "12", meridiem: "PM" });
  });

  it("converts evening hours in 12h mode", () => {
    expect(clockParts(at(18, 55), "12h")).toMatchObject({
      hours: "6",
      minutes: "55",
      meridiem: "PM",
    });
  });
});

describe("durationParts", () => {
  it("splits into hours, minutes and seconds", () => {
    expect(durationParts((1 * 3600 + 2 * 60 + 3) * 1000)).toEqual({
      hours: "01",
      minutes: "02",
      seconds: "03",
      negative: false,
    });
  });

  it("rounds up for countdowns", () => {
    expect(durationParts(59_001, "up").seconds).toBe("00");
    expect(durationParts(59_001, "up").minutes).toBe("01");
    expect(durationParts(400, "up").seconds).toBe("01");
  });

  it("rounds down by default", () => {
    expect(durationParts(1_999).seconds).toBe("01");
  });

  it("flags negative durations", () => {
    expect(durationParts(-5_000).negative).toBe(true);
    expect(durationParts(-5_000).seconds).toBe("05");
  });
});

describe("dateLabels", () => {
  it("gives a short weekday and month-day in capitals", () => {
    // Sunday 13 December 2026, local time.
    expect(dateLabels(new Date(2026, 11, 13, 9, 5))).toEqual({ weekday: "SUN", date: "DEC 13" });
  });

  it("does not pad single-digit days", () => {
    expect(dateLabels(new Date(2026, 0, 5)).date).toBe("JAN 5");
  });
});
