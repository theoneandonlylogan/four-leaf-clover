import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { levenshtein, rankSuggestions, suggestionScore } from "./fuzzy.ts";

describe("levenshtein", () => {
  it("counts substitutions", () => {
    assert.equal(levenshtein("bismth", "bismuth"), 1);
    assert.equal(levenshtein("tallahasee", "tallahassee"), 1);
  });
});

describe("rankSuggestions", () => {
  const names = ["Bismuth", "Beryllium", "Boron", "Tallahassee", "Atlanta"];

  it("prefixes beat fuzzy misses", () => {
    assert.equal(rankSuggestions("bi", names)[0], "Bismuth");
    assert.equal(rankSuggestions("ber", names)[0], "Beryllium");
  });

  it("fixes a one-letter typo", () => {
    const ranked = rankSuggestions("bismth", names);
    assert.equal(ranked[0], "Bismuth");
  });

  it("ignores one-letter queries", () => {
    assert.deepEqual(rankSuggestions("b", names), []);
  });
});

describe("suggestionScore", () => {
  it("does not match unrelated words", () => {
    assert.equal(suggestionScore("paris", "Tallahassee"), 0);
  });
});
