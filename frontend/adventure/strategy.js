export const people = ["Mira", "Omar", "Leena", "Zaid"];
export const rooms = [
  "Study",
  "Laboratory",
  "Library",
  "Café",
  "Courtyard",
  "Security",
];
export const sites = [
  "Clock tower",
  "Greenhouse",
  "Old theatre",
  "East observatory",
];
export const cases = [
  ["The silent bell", [2, 0, 3, 1], 1, "a cracked brass bell"],
  ["Glass after midnight", [3, 2, 1, 0], 2, "a silver fern"],
  ["A curtain of smoke", [0, 3, 1, 2], 3, "a torn red curtain"],
];
export function mystery(level) {
  return {
    level,
    room: 0,
    found: [],
    spoken: [],
    person: null,
    site: null,
    left: 9 - level,
    log: "Professor Noor vanished at 8 pm. Find who guided her and where they went.",
  };
}
export function clues(level) {
  const [, loc, who, obj] = cases[level],
    where = loc[who],
    a = (who + 1) % 4,
    b = (who + 2) % 4,
    c = (who + 3) % 4;
  return [
    {
      item: "Diary",
      text:
        "“I am leaving with one guide. Each of my four assistants visits a different site tonight.” A sketch shows " +
        obj +
        ".",
      test: () => true,
    },
    {
      item: "Access log",
      text: people[a] + " signed into " + sites[loc[a]] + " at 8 pm, alone.",
      test: (p, i) => p[a] == loc[a] && i != a,
    },
    {
      item: "Map",
      text:
        "The guide took the professor to " +
        sites[where] +
        ". The marked tunnel is the only route.",
      test: (p, i) => p[i] == where,
    },
    {
      item: "Receipt",
      text:
        people[b] +
        " collected equipment for " +
        sites[loc[b]] +
        " and went straight there.",
      test: (p) => p[b] == loc[b],
    },
    {
      item: "Witness",
      text: people[c] + " was seen entering " + sites[loc[c]] + " at 8 pm.",
      test: (p) => p[c] == loc[c],
    },
    {
      item: "Camera",
      text:
        "A blurry image resembles " +
        people[who] +
        ". The face reader has a 70% true match rate and a 10% false match rate per other identity.",
      test: () => true,
    },
  ];
}
export function deductions(s) {
  const list = clues(s.level),
    hyp = [];
  function assign(p) {
    if (p.length < 4) {
      for (let i = 0; i < 4; i++) if (!p.includes(i)) assign([...p, i]);
      return;
    }
    for (let i = 0; i < 4; i++) {
      if (
        s.found.every((j) => list[j].test(p, i)) &&
        s.spoken.every((j) => i != j || i == cases[s.level][2])
      ) {
        const weight = s.found.includes(5)
          ? i == cases[s.level][2]
            ? 0.7
            : 0.1
          : 1;
        hyp.push({ who: i, place: p[i], weight });
      }
    }
  }
  assign([]);
  const total = hyp.reduce((t, x) => t + x.weight, 0);
  return {
    count: hyp.length,
    p: people.map(
      (_, i) =>
        hyp.reduce((t, x) => t + (x.who == i ? x.weight : 0), 0) / total,
    ),
    sites: [...new Set(hyp.map((h) => h.place))],
  };
}
export function investigate(s, action, i) {
  if (s.end) return s;
  const [, loc, guide] = cases[s.level];
  if (action == "solve") {
    if (s.person == null || s.site == null)
      return { ...s, log: "Select both a guide and a destination." };
    if (s.found.length < 2)
      return { ...s, log: "Find two pieces of evidence first." };
    const win = s.person == guide && s.site == loc[guide];
    return {
      ...s,
      end: win ? "won" : "lost",
      log:
        people[guide] +
        " led Professor Noor to " +
        sites[loc[guide]] +
        ". " +
        (win
          ? "She was protecting her research. You found her in time."
          : "Your team followed the wrong lead. Compare the map with the three location records."),
    };
  }
  if (!s.left)
    return { ...s, log: "No leads remaining. Submit your reconstruction." };
  if (action == "ask" && !s.spoken.includes(i))
    return {
      ...s,
      left: s.left - 1,
      spoken: [...s.spoken, i],
      log:
        people[i] +
        (i == guide
          ? " declined to answer. Silence alone proves nothing."
          : " provided a verified solo entry. Eliminate this guide."),
    };
  if (action == "search" && !s.found.includes(i))
    return {
      ...s,
      left: s.left - 1,
      found: [...s.found, i],
      log: clues(s.level)[i].text,
    };
  return s;
}
export const lanes = ["Pine pass", "River ford", "High ridge"];
export const orders = ["Advance", "Charge", "Fortify", "Mine"];
export const costs = [1, 3, 2, 0];
export function kingdom(level) {
  return {
    level,
    hp: [12, 8 + level],
    gold: [4, level + 2],
    front: [0, 0, 0],
    tower: [0, 0, 0],
    turn: 0,
    log: "Blue moves first. Push one lane beyond the red gate to damage their castle.",
  };
}
export function moves(s, t) {
  return [0, 1, 2]
    .flatMap((l) =>
      [0, 1, 2]
        .filter((o) => s.gold[t] >= costs[o] && (o != 2 || !s.tower[l]))
        .map((o) => [o, l]),
    )
    .concat([[3, 0]]);
}
export const describe = ([o, l]) =>
  orders[o] + (o == 3 ? "" : " · " + lanes[l]);
export function apply(s, t, [o, l]) {
  const f = s.front.slice(),
    v = s.tower.slice(),
    g = s.gold.slice(),
    h = s.hp.slice(),
    sign = t ? -1 : 1;
  g[t] -= costs[o];
  if (o === 3) g[t] += 3;
  else if (o === 2) v[l] = sign;
  else {
    let d = o + 1;
    if (v[l] == -sign) {
      v[l] = 0;
      d--;
    }
    f[l] += sign * d;
    if (Math.abs(f[l]) > 2) {
      h[1 - t] = Math.max(0, h[1 - t] - (o == 1 ? 4 : 3));
      f[l] = 0;
      v[l] = 0;
    }
  }
  g[t] = Math.min(8, g[t] + (t ? 1 : 2));
  return { ...s, front: f, tower: v, gold: g, hp: h, turn: s.turn + 1 };
}
function evaluate(s) {
  if (!s.hp[0]) return 10000 - s.turn;
  if (!s.hp[1]) return -10000 + s.turn;
  return (
    25 * (s.hp[1] - s.hp[0]) +
    2 * (s.gold[1] - s.gold[0]) -
    s.front.reduce((z, x) => z + 4 * x + x * Math.abs(x), 0) -
    4 * s.tower.reduce((z, x) => z + x, 0)
  );
}
export function plan(s, depth = 1 + s.level, prune = true) {
  let nodes = 0,
    cuts = 0;
  function minimax(board, t, d, alpha, beta) {
    nodes++;
    if (!d || !board.hp[0] || !board.hp[1] || board.turn >= 40)
      return evaluate(board);
    let v = t ? -Infinity : Infinity;
    for (const a of moves(board, t)) {
      let score = minimax(apply(board, t, a), 1 - t, d - 1, alpha, beta);
      if (t) {
        v = Math.max(v, score);
        alpha = Math.max(alpha, v);
      } else {
        v = Math.min(v, score);
        beta = Math.min(beta, v);
      }
      if (prune && beta <= alpha) {
        cuts++;
        break;
      }
    }
    return v;
  }
  // Each root move gets a separate window so the inspector shows exact scores.
  const choices = moves(s, 1)
    .map((a) => ({
      a,
      value: minimax(apply(s, 1, a), 0, depth - 1, -Infinity, Infinity),
    }))
    .sort((a, b) => b.value - a.value);
  return { choices, nodes, cuts, depth };
}
export function fight(s, a) {
  if (s.end || !moves(s, 0).some((m) => m.join() == a.join())) return s;
  let t = apply(s, 0, a);
  if (t.hp[1]) {
    let ai = plan(t),
      reply = ai.choices[0].a;
    t = {
      ...apply(t, 1, reply),
      ai,
      reply,
      log: "Red chose " + describe(reply) + ".",
    };
  }
  if (t.turn >= 40 || !t.hp[0] || !t.hp[1]) {
    t.end = t.hp[0] > t.hp[1] ? "won" : t.hp[0] == t.hp[1] ? "draw" : "lost";
    t.log =
      "Final castle health · Blue " +
      t.hp[0] +
      " / Red " +
      t.hp[1] +
      ". " +
      (t.turn >= 40 ? "Round limit reached." : "The defenses fell.");
  }
  return t;
}
