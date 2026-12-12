import { describe, expect, it } from "vitest";
import { cleanWeekdays, repeatLabel } from "./repeat";

const due = "2026-12-05T04:30:00Z"; // Saturday 5 Dec, 10:00 in India
const label = (repeat: Parameters<typeof repeatLabel>[0]["repeat"], days: number[] | null = null, at = due) =>
  repeatLabel({ repeat, repeat_weekdays: days, due_at: at }, "Asia/Kolkata");

describe("cleanWeekdays", () => {
  it("sorts Monday first and drops junk", () => {
    expect(cleanWeekdays([0, 5, 1, 1, 9])).toEqual([1, 5, 0]);
  });
});

describe("repeatLabel", () => {
  it("is empty when it doesn't repeat", () => {
    expect(label(null)).toBe("");
  });

  it("names daily and weekly rules", () => {
    expect(label("daily")).toBe("daily");
    expect(label("weekly", [4])).toBe("every Thu");
    expect(label("weekly", [5, 1, 3])).toBe("every Mon, Wed, Fri");
    expect(label("weekly", [0, 6])).toBe("weekends");
    expect(label("weekly", [1, 2, 3, 4, 5])).toBe("weekdays");
    expect(label("weekly", [0, 1, 2, 3, 4, 5, 6])).toBe("daily");
  });

  it("uses the day in the person's time zone for monthly and yearly", () => {
    expect(label("monthly")).toBe("monthly on the 5th");
    expect(label("monthly", null, "2026-12-01T20:00:00Z")).toBe("monthly on the 2nd"); // 1:30 on the 2nd in India
    expect(label("monthly", null, "2026-12-11T04:30:00Z")).toBe("monthly on the 11th");
    expect(label("monthly", null, "2026-12-23T04:30:00Z")).toBe("monthly on the 23rd");
    expect(label("yearly", null, "2028-02-29T04:30:00Z")).toBe("yearly on 29 Feb");
  });
});
