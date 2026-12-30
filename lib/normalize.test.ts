import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeAnswer } from "./normalize.ts";

describe("normalizeAnswer", () => {
  it("strips articles, punctuation, and case", () => {
    assert.equal(normalizeAnswer("  The Dark Knight! "), "dark knight");
    assert.equal(normalizeAnswer("St. Paul"), "st paul");
  });
});
