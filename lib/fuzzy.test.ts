import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  closestAccepted,
  damerauLevenshtein,
  levenshtein,
} from "./fuzzy.ts";

describe("levenshtein", () => {
  it("counts substitutions", () => {
    assert.equal(levenshtein("bismth", "bismuth"), 1);
    assert.equal(levenshtein("tallahasee", "tallahassee"), 1);
  });
});

describe("damerauLevenshtein", () => {
  it("counts an adjacent transposition as one edit", () => {
    assert.equal(damerauLevenshtein("egpyt", "egypt"), 1);
    assert.equal(damerauLevenshtein("hamelt", "hamlet"), 1);
  });
});

describe("closestAccepted", () => {
  const names = [
    { name: "Bismuth" },
    { name: "Beryllium" },
    { name: "Boron" },
    { name: "Tallahassee" },
    { name: "Atlanta" },
    { name: "Kenya" },
    { name: "Hamlet" },
    { name: "Florida" },
  ];

  it("returns the single nearest accepted word for a typo", () => {
    assert.equal(closestAccepted("bismth", names), "Bismuth");
    assert.equal(closestAccepted("kanya", names), "Kenya");
    assert.equal(closestAccepted("hamelt", names), "Hamlet");
    assert.equal(closestAccepted("flordia", names), "Florida");
    assert.equal(closestAccepted("tallahasee", names), "Tallahassee");
  });

  it("returns null for an exact accepted spelling", () => {
    assert.equal(closestAccepted("Kenya", names), null);
  });

  it("does not offer a prefix list while typing a short stub", () => {
    assert.equal(closestAccepted("bi", names), null);
    assert.equal(closestAccepted("ken", names), null);
    assert.equal(closestAccepted("b", names), null);
  });

  it("returns null when nothing is close", () => {
    assert.equal(closestAccepted("paris", names), null);
    assert.equal(closestAccepted("zzzzzz", names), null);
  });

  it("returns null when two accepted words are equally close", () => {
    assert.equal(
      closestAccepted("colr", [{ name: "Color" }, { name: "Cola" }]),
      null,
    );
  });

  it("suggests the canonical name for an alias typo", () => {
    assert.equal(
      closestAccepted("nwe york knicks", [
        { name: "New York Knicks", labels: ["NY Knicks", "Knicks"] },
      ]),
      "New York Knicks",
    );
  });
});
