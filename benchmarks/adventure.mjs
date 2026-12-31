// Run with Node 24 from the repository root.
import { writeFileSync } from "node:fs";
import {
  world,
  advice,
  travel,
  around,
  search,
} from "../frontend/adventure/worlds.js";
import {
  kingdom,
  plan,
  apply,
  moves,
  mystery,
  deductions,
  investigate,
} from "../frontend/adventure/strategy.js";
const results = [];
for (let level = 0; level < 3; level++) {
  const board = world(0, level),
    base = kingdom(level);
  const patrol = ["Greedy", "BFS", "A*"].map((method) => {
    const traces = board.bots.map((b) => search(board.a, b.i, board.p, method));
    return {
      method,
      expanded: traces.reduce((n, x) => n + x.seen.length, 0),
      steps: traces.reduce((n, x) => n + x.path.length - 1, 0),
    };
  });
  const states = moves(base, 0).map((a) => apply(base, 0, a));
  const battles = [false, true].map((prune) => {
    const decisions = states.map((s) => plan(s, level + 1, prune));
    return {
      prune,
      nodes: decisions.reduce((n, x) => n + x.nodes, 0),
      best: decisions.map((x) => x.choices[0].value),
    };
  });
  const survival = [true, false].map((guided) => {
    let wins = 0;
    for (let seed = 1; seed <= 100; seed++) {
      let rng = seed;
      const roll = () =>
        (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 2 ** 32;
      let s = world(1, level);
      for (let step = 0; step < 70 && !s.end; step++) {
        const neighbors = around(s.a, s.p);
        const random = neighbors[Math.floor(roll() * neighbors.length)];
        const j = guided ? advice(s)?.path[1] : random;
        if (j == null) break;
        s = travel(s, j, roll());
      }
      wins += Number(s.end === "won");
    }
    return { guided, wins };
  });
  let investigation = mystery(level);
  const counts = [deductions(investigation).count];
  for (let clue of [5, 2, 1, 3, 4]) {
    investigation = investigate(investigation, "search", clue);
    counts.push(deductions(investigation).count);
  }
  results.push({ level: level + 1, patrol, battles, survival, counts });
}
writeFileSync(
  new URL("adventure.json", import.meta.url),
  JSON.stringify(results, null, 2),
);
