import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cloverLabel,
  frequencyToPoints,
  scoreAnswer,
} from "./scoring.ts";

describe("frequencyToPoints", () => {
  it("scores the floor as 100 and the ceiling as 0", () => {
    assert.equal(frequencyToPoints(2_000), 100);
    assert.equal(frequencyToPoints(5_000_000), 0);
  });

  it("gives rarer entities more points than common ones", () => {
    const rare = frequencyToPoints(8_000);
    const mid = frequencyToPoints(80_000);
    const common = frequencyToPoints(1_500_000);
    assert.ok(rare > mid);
    assert.ok(mid > common);
  });

  it("clamps outside the window", () => {
    assert.equal(frequencyToPoints(1), 100);
    assert.equal(frequencyToPoints(50_000_000), 0);
  });
});

describe("cloverLabel", () => {
  it("uses fixed buckets from rare to common", () => {
    assert.equal(cloverLabel(100), "Four-leaf");
    assert.equal(cloverLabel(75), "Four-leaf");
    assert.equal(cloverLabel(74), "Shamrock");
    assert.equal(cloverLabel(50), "Shamrock");
    assert.equal(cloverLabel(49), "Clover");
    assert.equal(cloverLabel(25), "Clover");
    assert.equal(cloverLabel(24), "Weed");
    assert.equal(cloverLabel(0), "Weed");
  });
});

describe("scoreAnswer", () => {
  it("scores invalid answers as 0 Weed regardless of frequency", () => {
    assert.deepEqual(scoreAnswer(false, 2_000), {
      points: 0,
      clover: "Weed",
    });
  });
});
