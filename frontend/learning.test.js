import test from "node:test";
import assert from "node:assert/strict";
import { masteryFor, suggest } from "./learning.js";
test("assistance does not count as independent mastery", () =>
  assert.equal(masteryFor([{ k: 0, win: true, assisted: true }], 0), 25));
test("success raises mastery and failure lowers it", () => {
  assert.ok(masteryFor([{ k: 0, win: true }], 0) > 25);
  assert.ok(masteryFor([{ k: 0, win: false }], 0) < 25);
});
test("fixed next topic is 1 but a missed topic 5 takes priority", () => {
  assert.equal(
    suggest([
      { k: 0, win: true },
      { k: 5, win: false },
    ]),
    5,
  );
});
