import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addDays, lastCompleteMonth, todayET } from "./dates.ts";

describe("todayET", () => {
  it("returns YYYY-MM-DD for a known UTC instant", () => {
    // 2026-12-31 04:30 UTC is still 2026-12-30 23:30 in America/New_York.
    assert.equal(todayET(new Date("2026-12-31T04:30:00Z")), "2026-12-30");
    // 2026-12-31 05:30 UTC is 2026-12-31 00:30 ET.
    assert.equal(todayET(new Date("2026-12-31T05:30:00Z")), "2026-12-31");
  });
});

describe("addDays", () => {
  it("crosses month boundaries", () => {
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(addDays("2026-12-17", 13), "2026-12-30");
  });
});

describe("lastCompleteMonth", () => {
  it("uses the previous calendar month in ET", () => {
    const month = lastCompleteMonth(new Date("2026-12-30T18:00:00Z"));
    assert.equal(month.year, 2026);
    assert.equal(month.month, 11);
    assert.equal(month.start, "2026110100");
    assert.equal(month.end, "2026113000");
  });
});
