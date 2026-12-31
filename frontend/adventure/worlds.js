export const maps = [
  [
    "###############",
    "#P...#....K..E#",
    "#.##.#.###.#..#",
    "#..H...#...#.D#",
    "##.###.#.#.#..#",
    "#..#...H.#....#",
    "#.##.#.#####..#",
    "#K...#...D...B#",
    "###############",
  ],
  [
    "###############",
    "#K....D#...K.E#",
    "#.###..#.###..#",
    "#..H#....D.#..#",
    "##..###.##.#..#",
    "#..B...H.#....#",
    "#.###.##.###..#",
    "#P..D..#..B..K#",
    "###############",
  ],
  [
    "###############",
    "#P.#..K..D.#.E#",
    "#..#.###.#.#..#",
    "#.H..D.#.H..D.#",
    "##.###.#.###..#",
    "#K...#...#...B#",
    "#.##.#.#...##.#",
    "#B..D..#..K...#",
    "###############",
  ],
  [
    "~~~~~~~~~~~~~~~",
    "~~~..T..F..~~~~",
    "~~..R..~.R..~~~",
    "~.P..W.~..T..~~",
    "~...R..B...R.S~",
    "~~.T..F..R...~~",
    "~~~...W..T..~~~",
    "~~~~..~~...~~~~",
    "~~~~~~~~~~~~~~~",
  ],
  [
    "~~~~~~~~~~~~~~~",
    "~~~~...T..F..~~",
    "~~..T.R~~.R..S~",
    "~.P.R..W.WF.R.~",
    "~~...~~..RR.T.~",
    "~..F.WT.B..W.~~",
    "~~..R...R..T..~",
    "~~~..W..~...~~~",
    "~~~~~~~~~~~~~~~",
  ],
  [
    "~~~~~~~~~~~~~~~",
    "~~..T..R...~~~~",
    "~..R...~.W..T.~",
    "~P...W.~..RR..~",
    "~~.R.W..F.W.B.~",
    "~..F.RR.FR~~..~",
    "~~T...W..T...S~",
    "~~~...~~~...~~~",
    "~~~~~~~~~~~~~~~",
  ],
];
export const w = 15,
  dirs = [-15, 1, 15, -1],
  dist = (i, j) =>
    Math.abs((i % w) - (j % w)) +
    Math.abs(Math.floor(i / w) - Math.floor(j / w));
export const around = (a, i) =>
  dirs
    .map((d) => i + d)
    .filter((j) => a[j] && !"#~R".includes(a[j]) && dist(i, j) == 1);
export function search(a, start, goal, m = "A*") {
  let open = [start],
    seen = [],
    g = { [start]: 0 },
    parent = {};
  while (open.length) {
    const score = (i) =>
      (m == "Greedy" ? 0 : g[i]) + (m == "BFS" ? 0 : dist(i, goal));
    open.sort((i, j) => score(i) - score(j));
    let i = open.shift();
    seen.push(i);
    if (i == goal) {
      let path = [i];
      while (i != start) {
        i = parent[i];
        path.unshift(i);
      }
      return { path, seen };
    }
    for (const j of around(a, i)) {
      if (seen.includes(j) || g[j] <= g[i] + 1) continue;
      parent[j] = i;
      g[j] = g[i] + 1;
      if (!open.includes(j)) open.push(j);
    }
  }
  return { path: [], seen };
}
export function world(k, level) {
  let a = maps[level + 3 * k].join("").split("");
  let bots = a.flatMap((v, i) =>
    v == "D"
      ? [
          {
            i,
            home: i,
            m: ["BFS", "A*", "Greedy", "A*"][
              a.slice(0, i).filter((x) => x == "D").length
            ],
          },
        ]
      : [],
  );
  let p = a.indexOf("P");
  return {
    level,
    k,
    a: a.map((x) => ("PD".includes(x) ? "." : x)),
    p,
    start: p,
    bots,
    turn: 0,
    hp: 3,
    shield: 0,
    keys: 0,
    need: k ? 2 + (level % 2) : a.filter((x) => x == "K").length,
    battery: 1,
    time: 90 - level * 15,
    wood: 0,
    food: 26,
    water: 26,
    rope: false,
    storm: false,
    cover: 0,
    log: k
      ? "Collect timber and a coil of rope, then board the sailboat."
      : "Follow the gold keycards. Hide on striped pads to break pursuit.",
  };
}
export const weather = (s) => (s.storm ? 0.55 : 0.18 + 0.06 * s.level);
export function tick(s) {
  if (s.end) return s;
  let t = { ...s, time: s.time - 1, shield: Math.max(0, s.shield - 1) };
  if (!t.time)
    return {
      ...t,
      end: "lost",
      log: "The lab sealed its exits. Try the nearest key first.",
    };
  t.bots = s.bots.map((b) => {
    const sight = search(s.a, b.i, s.p, b.m);
    const sees =
      s.a[s.p] != "H" &&
      sight.path.length > 0 &&
      sight.path.length <= 6 + s.level;
    const memory = sees ? s.p : b.memory;
    let target = memory ?? (b.i === b.home ? around(s.a, b.i)[0] : b.home);
    const trace = search(s.a, b.i, target, b.m);
    const i = trace.path[1] ?? b.i;
    return {
      ...b,
      i,
      memory: i === memory ? undefined : memory,
      target,
      trace,
      sees,
    };
  });
  return caught(t);
}
function caught(t) {
  if (t.shield || t.a[t.p] == "H" || !t.bots.some((b) => b.i == t.p)) return t;
  return {
    ...t,
    p: t.start,
    hp: t.hp - 1,
    shield: 4,
    end: t.hp == 1 ? "lost" : null,
    log:
      t.hp == 1
        ? "Your suit ran out of power. Use cover or activate a shield."
        : "Drone hit! Back at entry with four seconds of protection. Keys kept.",
  };
}
// The two-state Markov model makes a storm more likely after rain.
export function travel(s, j, roll = Math.random()) {
  if (s.end) return s;
  if (!s.k && j == "shield")
    return s.battery
      ? {
          ...s,
          battery: s.battery - 1,
          shield: 6,
          log: "Shield live for 6 seconds. Cross the patrol route now.",
        }
      : { ...s, log: "No charges left. Look for a blue battery." };
  const wait = j === "camp";
  if (!wait && !around(s.a, s.p).includes(j))
    return { ...s, log: "Choose an adjacent open tile." };
  if (wait && (!s.k || !s.wood))
    return { ...s, log: "Pick up timber before building shelter." };
  if (wait) j = s.p;
  const t = { ...s, a: [...s.a], p: j, turn: s.turn + 1 },
    x = t.a[j];
  if (!s.k) {
    if (x == "K") {
      t.keys++;
      t.a[j] = ".";
      t.log =
        t.keys === t.need
          ? "All keycards secured! Head to the green exit."
          : "Keycard secured. Keep moving.";
    }
    if (x == "B") {
      t.battery++;
      t.a[j] = ".";
      t.log = "Shield charge recovered.";
    }
    if (x == "H") t.log = "Hidden. Drones search your last known position.";
    if (x == "E") {
      if (t.keys == t.need)
        return {
          ...t,
          end: "won",
          log: "Every lock is open. You slipped past the patrol.",
        };
      t.log = "Exit locked. Collect the remaining keys.";
    }
    return caught(t);
  }
  t.storm = roll < weather(s);
  t.cover = wait ? 5 : Math.max(0, t.cover - 1);
  if (wait && t.wood + t.a.filter((x) => x == "T").length <= t.need)
    return { ...s, log: "Save your last timber for the boat." };
  if (wait) t.wood--;
  const drain = t.storm && !t.cover ? 2 : 1;
  t.food -= drain;
  t.water -= drain;
  t.log = wait
    ? "Shelter built. Five protected turns."
    : drain == 2
      ? "A squall cost two food and water."
      : "You used one food and one water.";
  if ("TFWB".includes(x)) {
    if (x == "T") {
      t.wood++;
      t.log = "Timber collected.";
    }
    if (x == "F") {
      t.food += 16;
      t.log = "Fruit restored 16 food.";
    }
    if (x == "W") {
      t.water += 16;
      t.log = "Fresh spring restored 16 water.";
    }
    if (x == "B") {
      t.rope = true;
      t.log = "Salvaged rope from the wreck.";
    }
    t.a[j] = ".";
  }
  if (x == "S" && t.wood >= t.need && t.rope && Math.min(t.water, t.food) >= 0)
    return {
      ...t,
      end: "won",
      log: "You repaired the sailboat and sailed home.",
    };
  if (x == "S") t.log = "Repair requires rope and " + t.need + " timber.";
  if (Math.min(t.water, t.food) <= 0)
    return {
      ...t,
      end: "lost",
      log:
        "Out of " +
        (t.water <= 0 ? "water" : "food") +
        ". Detour to a spring or fruit palm before the next storm.",
    };
  return t;
}
export function advice(s) {
  let options = [];
  for (let j = 0; j < s.a.length; j++) {
    const x = s.a[j],
      ready = s.wood >= s.need && s.rope;
    let value =
      x == "S" && ready
        ? 45
        : x == "T" && s.wood < s.need
          ? 21
          : x == "B" && !s.rope
            ? 22
            : x == "W"
              ? 30 - s.water * 1.8
              : x == "F"
                ? 30 - s.food * 1.8
                : -100;
    if (
      value <= 0 ||
      ((x == "W" || x == "F") && ready && Math.min(s.food, s.water) > 12)
    )
      continue;
    const route = search(s.a, s.p, j);
    if (!route.path.length) continue;
    let cost = 0,
      p = weather(s);
    for (let i = 1; i < route.path.length; i++) {
      cost += 1 + (i < s.cover ? 0 : p);
      p = p * 0.55 + (1 - p) * (0.18 + 0.06 * s.level);
    }
    let danger =
      (cost >= s.food && x != "F") || (cost >= s.water && x != "W") ? 30 : 0;
    options.push({
      ...route,
      x,
      j,
      cost,
      value,
      score: value - cost * 1.5 - danger,
    });
  }
  return options.sort((a, b) => b.score - a.score)[0];
}
