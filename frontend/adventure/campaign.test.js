import test from "node:test";
import assert from "node:assert/strict";
import { world, maps, tick, travel, advice, search } from "./worlds.js";
import {
  kingdom,
  plan,
  moves,
  fight,
  mystery,
  investigate,
  deductions,
  cases,
} from "./strategy.js";
for (let level = 0; level < 3; level++) {
  test("Shadow Escape route and timeout " + level, () => {
    let s = travel(world(0, level), "shield");
    assert.ok(maps[level].every((x) => x.length === 15));
    let patrol = tick(s);
    assert.ok(patrol.bots.every((x) => x.trace.path.length));
    assert.equal(tick({ ...s, time: 1 }).end, "lost");
    for (let c of [
      "ssdssasswwdwwddddwwddddddd",
      "ddddwwdddssdddddwwwwwwaaaaassaawwaaaaadddddssddwwddddd",
      "dssddddssddsddswaawaawwaaaassadwwddwwddddddssddwwd",
    ][level]) {
      s = travel(s, s.p + { a: -1, d: 1, s: 15, w: -15 }[c]);
    }
    assert.equal(s.end, "won");
    assert.equal(tick(s), s);
  });
  test("Island clear-weather policy and exhaustion " + level, () => {
    let s = world(1, level);
    for (let i = 0; i < 60 && !s.end; i++) s = travel(s, advice(s).path[1], 1);
    assert.equal(s.end, "won");
    assert.equal(travel(s, s.p + 1), s);
    let f = world(1, level);
    assert.equal(travel({ ...f, water: 1 }, f.p + 1, 0).end, "lost");
  });
  test("Investigation unique assignment " + level, () => {
    let s = mystery(level);
    assert.equal(deductions(s).count, 96);
    for (let i of [5, 2, 1, 3, 4]) s = investigate(s, "search", i);
    const [, loc, person] = cases[level],
      site = loc[person];
    assert.equal(deductions(s).count, 1);
    assert.equal(deductions(s).p[person], 1);
    assert.equal(investigate({ ...s, person, site }, "solve").end, "won");
    assert.equal(
      investigate({ ...s, person, site: (site + 1) % 4 }, "solve").end,
      "lost",
    );
  });
  test("Red minimax equivalence and both terminal outcomes " + level, () => {
    let s = kingdom(level);
    const p = plan(s),
      full = plan(s, p.depth, false);
    assert.deepEqual(p.choices, full.choices);
    assert.ok(p.nodes <= full.nodes);
    for (let i = 0; i < 20 && !s.end; i++)
      s = fight(s, [s.gold[0] >= 3 ? 1 : 0, 1]);
    assert.equal(s.end, "won");
    s = kingdom(level);
    for (let i = 0; i < 20 && !s.end; i++) s = fight(s, [3, 0]);
    assert.equal(s.end, "lost");
  });
}
