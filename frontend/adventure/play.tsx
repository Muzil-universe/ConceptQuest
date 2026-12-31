import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Play,
  Pause,
  Eye,
  Shield,
  Heart,
  KeyRound,
  Ship,
  CloudRain,
  Sun,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRightCircle,
  MapPin,
  Search,
  Swords,
  Castle,
  Crown,
  Compass,
  TreePalm,
  Lightbulb,
  Scan,
  Backpack,
  BatteryCharging,
  LockKeyhole,
  RotateCcw,
  Coins,
  Map,
  BookOpen,
  Footprints,
  Target,
  ScrollText,
  Check,
} from "lucide-react";
import { clock, Result } from "./result";
import {
  world,
  tick,
  travel,
  advice,
  weather,
  w,
  dist,
  around,
  search,
} from "./worlds.js";
import {
  people,
  cases,
  sites,
  rooms,
  clues,
  deductions,
  investigate,
  mystery,
  kingdom,
  moves,
  fight,
  orders,
  lanes,
  costs,
  describe,
} from "./strategy.js";
import "./play.css";
export const adventures = [
  {
    name: "Shadow Escape",
    url: "/adventures/shadow-escape",
    genre: "Stealth",
    concept: "Pathfinding & memory",
    intro: "Steal the keycards. Dodge the patrol. Reach the green gate.",
    help: "Move with WASD, arrows or the pad. Your suit takes three hits. Striped tiles hide you. Space activates a six-second shield. Press V to reveal drone paths.",
    levels: ["First breach", "Crossfire", "Blackout"],
    lab: 0,
  },
  {
    name: "Lost Island",
    url: "/adventures/lost-island",
    genre: "Survival",
    concept: "Utility & storm risk",
    intro:
      "Salvage timber and rope to repair your boat before supplies run dry.",
    help: "Walk over logs and rope to collect them. Fruit and springs refill supplies. Each step costs one food and water, or two in a storm. Reach the sailboat with your repair kit.",
    levels: ["Sunrise cay", "Broken reef", "Wild coast"],
    lab: 6,
  },
  {
    name: "The Missing Professor",
    url: "/adventures/missing-professor",
    genre: "Mystery",
    concept: "Bayes & constraints",
    intro: "Reconstruct a disappearance across six rooms on campus.",
    help: "Choose a location and inspect the glowing marker. Each search or interview costs one lead. Find the guide and destination, then submit a single reconstruction. The camera can be wrong.",
    levels: cases.map((c) => String(c[0])),
    lab: 3,
  },
  {
    name: "Kingdom of Minds",
    url: "/adventures/kingdom-of-minds",
    genre: "Strategy",
    concept: "Minimax & pruning",
    intro:
      "Command the blue army. Break the red gates before your castle falls.",
    help: "Pick a lane and order a move. Advance 1 or charge 2 spaces. Crossing a gate deals 3 or 4 damage and resets the lane. Fortify blocks one enemy step. Highest health after 20 rounds wins.",
    levels: ["The outpost", "Iron keep", "Crown siege"],
    lab: 1,
  },
];
const heroIcons = [Scan, TreePalm, Search, Crown];
const serial = (i) => String(i + 1).padStart(2, "0");
function Cover({ k }) {
  return (
    <div
      className="cover"
      style={{
        backgroundPosition:
          (k % 2 ? "99.7%" : "0.3%") + " " + (k > 1 ? "99.7%" : "0.3%"),
      }}
    />
  );
}
function slot(k, level) {
  return "quest2/" + (localStorage.cqName || "Guest") + "/" + k + "/" + level;
}
function read(k, l) {
  try {
    return JSON.parse(localStorage.getItem(slot(k, l)) || "null");
  } catch {
    return null;
  }
}
export function Showcase({ events }) {
  const [active, A] = useState(0),
    g = adventures[active];
  return (
    <div className="show">
      <section className="billboard">
        <Cover k={active} />
        <div className="lead">
          <small>CONCEPTQUEST &nbsp; / &nbsp; ADVENTURE {serial(active)}</small>
          <h1>{g.name}</h1>
          <p>{g.intro}</p>
          <div className="tools">
            <a href={g.url} className="btn primary">
              <Play /> Play now
            </a>
            <a className="btn" href="/ai">
              <BookOpen /> AI Learning Lab
            </a>
          </div>
        </div>
        <div className="pips">
          {adventures.map((a, i) => (
            <button
              key={i}
              aria-label={"Feature " + a.name}
              className={i === active ? "sel" : ""}
              onClick={() => A(i)}
            />
          ))}
        </div>
      </section>
      <div className="row">
        <h2>Choose your adventure</h2>
        <small>4 worlds · 12 missions</small>
      </div>
      <div className="cards">
        {adventures.map((a, i) => {
          const Icon = heroIcons[i],
            completed = a.levels.filter((l, j) =>
              events.some((e) => e.key == "adv-" + i + "-" + j && e.win),
            ).length;
          return (
            <a key={i} className={"card adventure ac" + i} href={a.url}>
              <Cover k={i} />
              <div className="pad">
                <small>
                  <Icon /> {a.genre}
                </small>
                <h3>{a.name}</h3>
                <p>{a.concept}</p>
                <div className="row">
                  <span>{completed} / 3 cleared</span>
                  <ArrowRightCircle />
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
const start = (k, l): any =>
  k < 2 ? world(k, l) : k == 2 ? mystery(l) : kingdom(l);
export function Adventure({ k, record }) {
  const g = adventures[k],
    [level, L] = useState(0),
    [mode, M] = useState("intro"),
    [s, S] = useState<any>(() => start(k, 0)),
    [sec, F] = useState(0),
    [lens, V] = useState(false),
    [lane, G] = useState(1);
  const live = mode == "live" && !s.end,
    save = read(k, level);
  function begin(l, resume = false) {
    const prev = resume ? read(k, l) : null;
    window.scrollTo(0, 0);
    L(l);
    S(prev?.s || start(k, l));
    F(prev?.sec || 0);
    M("live");
    V(false);
    G(1);
  }
  useEffect(() => {
    if (mode == "intro") return;
    if (!s.end) {
      localStorage.setItem(slot(k, level), JSON.stringify({ s, sec }));
      return;
    }
    localStorage.removeItem(slot(k, level));
    if (s.end == "won")
      record(g.lab, "adv-" + k + "-" + level, true, true, sec);
  }, [s, sec, mode]);
  useEffect(() => {
    if (!live) return;
    const interval = setInterval(() => {
      F((x) => x + 1);
      if (!k) S(tick);
    }, 1000);
    function visibility() {
      if (document.hidden) M("pause");
    }
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [live, k, level]);
  function move(d) {
    if (live) S((x) => travel(x, typeof d == "string" ? d : x.p + d));
  }
  useEffect(() => {
    function key(e) {
      if (
        ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName) ||
        e.altKey ||
        e.ctrlKey
      )
        return;
      const code = e.key.toLowerCase();
      if (code === "escape" && !s.end && mode != "intro") {
        M(live ? "pause" : "live");
        return;
      }
      if (!live) return;
      if (code == "v") {
        V((x) => !x);
        return;
      }
      if (k > 1) return;
      const d = {
        w: -15,
        s: 15,
        a: -1,
        d: 1,
        arrowup: -15,
        arrowdown: 15,
        arrowleft: -1,
        arrowright: 1,
        " ": k ? "camp" : "shield",
      }[code];
      if (d !== undefined) {
        e.preventDefault();
        if (!e.repeat || (typeof d == "number" && !k)) move(d);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  if (mode == "intro")
    return (
      <section className={"ad intro2 ac" + k}>
        <a href="/adventures">← Adventures</a>
        <div className="introScene">
          <Cover k={k} />
          <div>
            <small>
              {g.genre} / {g.concept}
            </small>
            <h1>{g.name}</h1>
            <p>{g.intro}</p>
          </div>
        </div>
        <h2>Select a mission</h2>
        <div className="missions">
          {g.levels.map((l, i) => (
            <button
              key={i}
              onClick={() => L(i)}
              className={level == i ? "chosen" : ""}
            >
              <span>{serial(i)}</span>
              {l}
              {read(k, i) && <small>Saved</small>}
            </button>
          ))}
        </div>
        <section className="box">
          <h3>How to play</h3>
          <p>{g.help}</p>
          <div className="tools">
            {save && (
              <button className="primary" onClick={() => begin(level, true)}>
                Continue · {clock(save.sec)}
              </button>
            )}
            <button
              className={save ? "" : "primary"}
              onClick={() => begin(level)}
            >
              <Play />
              {save ? "Start over" : "Start mission"}
            </button>
            <span>Esc pauses · V reveals AI reasoning</span>
          </div>
        </section>
      </section>
    );
  return (
    <section className={"ad ac" + k + " " + (live ? "playing" : "stopped")}>
      <div className="row gamebar">
        <div>
          <small>
            {g.name} / {serial(level)}
          </small>
          <h2>{g.levels[level]}</h2>
        </div>
        <div className="tools">
          <time className="chrono">{clock(sec)}</time>
          <button onClick={() => V(!lens)} className={lens ? "chosen" : ""}>
            <Eye />
            AI vision
          </button>
          <button onClick={() => M("pause")}>
            <Pause />
            Pause
          </button>
        </div>
      </div>
      {k < 2 ? (
        <Explore {...{ s, S, lens, move }} />
      ) : k === 2 ? (
        <Detective {...{ s, S, lens }} />
      ) : (
        <War {...{ s, S, lens, lane, G }} />
      )}
      {mode == "pause" && (
        <div className="veil">
          <section>
            <small>{clock(sec)} · Checkpoint saved</small>
            <h2>Paused</h2>
            <p>{g.help}</p>
            <div className="tools">
              <button className="primary" onClick={() => M("live")}>
                Resume
              </button>
              <button onClick={() => begin(level)}>Restart</button>
              <button onClick={() => M("intro")}>Missions</button>
              <a className="btn" href="/adventures">
                Leave
              </a>
            </div>
          </section>
        </div>
      )}
      {s.end && (
        <Result
          status={s.end}
          seconds={sec}
          log={s.log}
          retry={() => begin(level)}
          next={level < 2 ? () => begin(level + 1) : null}
          back="/adventures"
        />
      )}
    </section>
  );
}
function Sprite({ type }) {
  return (
    <svg className="sprite" viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="41" rx="15" ry="4" fill="#06142d" opacity=".32" />
      {type === "runner" ? (
        <g className="bob">
          <path d="M16 27L5 36l11-2-6 6 14-6" fill="#ff7138" />
          <rect x="15" y="30" width="7" height="11" rx="3" fill="#425699" />
          <rect x="26" y="30" width="7" height="11" rx="3" fill="#425699" />
          <rect x="13" y="21" width="22" height="15" rx="6" fill="#eeeaff" />
          <path d="M8 20 Q9 2 24 3Q39 3 40 20L36 26H12Z" fill="#f6fcff" />
          <rect x="12" y="12" width="24" height="12" rx="6" fill="#162745" />
          <path stroke="#44fafa" strokeWidth="4" d="M19 16v5m10-5v5" />
          <path d="M12 25h24l-5 6H16Z" fill="#ff7335" />
        </g>
      ) : type === "explorer" ? (
        <g className="bob">
          <rect x="15" y="29" width="18" height="13" rx="4" fill="#333353" />
          <rect x="12" y="23" width="24" height="13" rx="5" fill="#ee6739" />
          <circle cx="24" cy="18" r="12" fill="#ffcf95" />
          <path d="M6 17L12 5Q24 0 36 5L42 17Z" fill="#ffbf43" />
          <rect x="4" y="12" width="40" height="6" rx="3" fill="#ffe599" />
          <path stroke="#32213c" strokeWidth="3" d="M19 19v5m10-5v5" />
        </g>
      ) : type === "drone" ? (
        <g className="hoverbot">
          <path
            d="M4 12L17 19H32L44 12V28L34 34H14L4 28Z"
            fill="#a94674"
            stroke="#fa658b"
            strokeWidth="2"
          />
          <path d="M14 10H34L41 24L30 35H18L7 24Z" fill="#2b203d" />
          <circle cx="24" cy="22" r="9" fill="#ff305f" />
          <circle cx="24" cy="22" r="5" fill="#fff2bb" />
          <path d="M4 8H17M31 8H44" stroke="#e2daff" strokeWidth="3" />
        </g>
      ) : type === "T" ? (
        <g transform="rotate(-27 24 24)">
          <rect x="8" y="12" width="33" height="15" rx="5" fill="#85462e" />
          <rect x="5" y="21" width="34" height="16" rx="4" fill="#ce7338" />
          <circle
            cx="35"
            cy="29"
            r="8"
            fill="#ffe29a"
            stroke="#b9683d"
            strokeWidth="3"
          />
          <path stroke="#ffd587" strokeWidth="3" d="M8 25h16M12 16h15" />
        </g>
      ) : type === "R" ? (
        <path
          d="M4 34L12 14L26 9L40 18L45 34L32 40H14Z"
          fill="#5c7081"
          stroke="#394c5a"
          strokeWidth="2"
        />
      ) : type === "palm" ? (
        <g>
          <path stroke="#a46032" strokeWidth="6" d="M26 41Q20 33 26 15" />
          <path
            d="M25 17Q2 -2 3 23L21 17Q3 18 8 36L25 20Q35 23 38 35Q44 18 27 17L46 20Q41 3 27 14Q26 1 18 2Z"
            fill="#0b835c"
            stroke="#78d458"
            strokeWidth="2"
          />
        </g>
      ) : type === "K" ? (
        <g transform="rotate(-25 24 24)">
          <rect
            x="7"
            y="11"
            width="34"
            height="26"
            rx="5"
            fill="#ffcb47"
            stroke="#fff6af"
            strokeWidth="2"
          />
          <path fill="#74392e" d="M7 16h34v6H7zM13 27h11v5H13z" />
        </g>
      ) : type === "S" ? (
        <g>
          <path d="M4 29H44L35 40H12Z" fill="#9c502a" />
          <path d="M21 2V27H5Z" fill="#fff8ce" />
          <path d="M25 4V27H43Z" fill="#ff6048" />
        </g>
      ) : null}
    </svg>
  );
}
const itemNames = {
  T: "Timber",
  F: "Fruit",
  W: "Water",
  B: "Rope",
  S: "Boat",
  K: "Keycard",
  E: "Exit",
  H: "Hide",
};
function Explore({ s, S, lens, move }) {
  const is = s.k === 1,
    tip = is ? advice(s) : null,
    ready = s.keys == s.need;
  const [route, R] = useState(false);
  const guide = is
    ? tip?.path
    : s.a
        .flatMap((x, i) =>
          x == (ready ? "E" : "K") ? [search(s.a, s.p, i).path] : [],
        )
        .sort((a, b) => a.length - b.length)[0];
  const score = is
    ? [
        "Timber " + s.wood + "/" + s.need,
        s.rope ? "Rope ✓" : "Find rope",
        "Food " + s.food,
        "Water " + s.water,
      ]
    : [
        "Lives " + s.hp,
        "Keys " + s.keys + "/" + s.need,
        "Shields " + s.battery,
        s.time + "s left",
      ];
  return (
    <div className="stage">
      <div>
        <div className="meter">
          {score.map((x, i) => (
            <strong key={i}>{x}</strong>
          ))}
        </div>
        <div
          className={
            "terrain " + (is ? "sea" : "lab") + (s.storm ? " rainfall" : "")
          }
        >
          {s.a.map((x, i) => {
            const near = dist(i, s.p) == 1,
              land = is && x != "~";
            const label = itemNames[x] || "floor";
            return (
              <button
                aria-label={"Tile " + i + " " + label}
                key={i}
                className={
                  "square t" +
                  x +
                  (land ? " land" : "") +
                  (near ? " near" : "") +
                  (guide?.includes(i) && route ? " guidepath" : "") +
                  (lens && s.bots.some((b) => b.trace?.path.includes(i))
                    ? " trail"
                    : "")
                }
                onClick={() => move(i - s.p)}
                disabled={!near || "R~#".includes(x)}
              >
                {is ? (
                  "TRS".includes(x) ? (
                    <Sprite type={x} />
                  ) : x == "W" ? (
                    <DropletsIcon />
                  ) : x == "F" ? (
                    <span className="fruit" />
                  ) : x == "B" ? (
                    <span className="coil" />
                  ) : x == "." && i % 7 == 0 ? (
                    <Sprite type="palm" />
                  ) : null
                ) : x == "K" ? (
                  <Sprite type="K" />
                ) : x == "B" ? (
                  <BatteryCharging />
                ) : x == "H" ? (
                  <Shield />
                ) : x == "E" ? (
                  ready ? (
                    <ArrowRightCircle />
                  ) : (
                    <LockKeyhole />
                  )
                ) : null}
              </button>
            );
          })}
          {s.bots.map((b, i) => (
            <div
              key={i}
              style={at(b.i)}
              className={"actor enemy " + (b.sees ? "alert" : "")}
            >
              <Sprite type="drone" />
              {lens && <small>{b.m}</small>}
            </div>
          ))}
          <div
            style={at(s.p)}
            className={
              "actor " +
              (s.shield || s.cover ? "protected" : "") +
              (s.a[s.p] == "H" ? " hiding" : "")
            }
          >
            <Sprite type={is ? "explorer" : "runner"} />
          </div>
        </div>
        <div className="brief" aria-live="polite">
          {s.log}
        </div>
        <div className="controls">
          <div className="arrows">
            {[ArrowUp, ArrowLeft, ArrowDown, ArrowRight].map((Icon, i) => (
              <button
                key={i}
                aria-label={["Up", "Left", "Down", "Right"][i]}
                onClick={() => move([-w, -1, w, 1][i])}
              >
                <Icon />
              </button>
            ))}
          </div>
          <div>
            <button
              className="primary"
              onClick={() => move(is ? "camp" : "shield")}
            >
              <Shield />
              {is ? "Build shelter" : "Use shield"}
              {s.shield
                ? " · " + s.shield + "s"
                : s.cover
                  ? " · " + s.cover
                  : ""}
            </button>
            <p>WASD / arrows · Space for action</p>
          </div>
        </div>
      </div>
      <div>
        <section className="pane">
          <small>{is ? "Companion · Pip" : "Mission control"}</small>
          <h3>
            {is
              ? tip
                ? "Seek " + itemNames[tip.x].toLowerCase()
                : "Find the boat"
              : ready
                ? "Reach the exit"
                : "Find " +
                  (s.need - s.keys) +
                  " keycard" +
                  (s.need - s.keys == 1 ? "" : "s")}
          </h3>
          <p>
            {is
              ? "Storm chance next turn " +
                Math.round(weather(s) * 100) +
                "%. Gather " +
                s.need +
                " timber and the rope coil."
              : "Collect gold cards. Stay on striped pads to hide. Blue batteries recharge your shield."}
          </p>
          <button className={route ? "chosen" : ""} onClick={() => R(!route)}>
            <Map />
            {route ? "Hide route" : "Show route"}
          </button>
          {is && (
            <div className="legend">
              <span className="fruit" /> +16 food <DropletsIcon /> +16 water{" "}
              <span className="coil" /> Rope
            </div>
          )}
        </section>
        <section className="pane">
          <h3>
            <Eye /> {lens ? "AI vision" : "Field notes"}
          </h3>
          {lens ? (
            is ? (
              <p>
                Utility subtracts 1.5 × expected supply cost and a shortage
                penalty. A* finds the routes. Next storm probability depends on
                the current weather.
                {tip &&
                  " Best score " +
                    tip.score.toFixed(1) +
                    " · expected cost " +
                    tip.cost.toFixed(1)}
              </p>
            ) : (
              s.bots.map((b, i) => (
                <p key={i}>
                  {b.m} ·{" "}
                  {b.sees
                    ? "Chasing"
                    : b.memory != null
                      ? "Last sighting"
                      : "Patrolling"}{" "}
                  · {b.trace?.seen.length || 0} cells explored
                </p>
              ))
            )
          ) : (
            <p>
              {is
                ? "Watch your supplies. A storm doubles the cost of a step. Spare timber buys five sheltered turns."
                : "Drones move once a second. They remember where you disappeared. Press V to see their planned paths."}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
function DropletsIcon() {
  return (
    <svg viewBox="0 0 32 36" className="drop">
      <path
        fill="#25bcff"
        stroke="white"
        strokeWidth="2"
        d="M16 2Q-7 33 16 33Q38 33 16 2Z"
      />
      <path stroke="white" strokeWidth="3" d="M10 21q0 5 4 6" />
    </svg>
  );
}
function at(i) {
  return {
    left: ((i % 15) * 100) / 15 + "%",
    top: (Math.floor(i / 15) * 100) / 9 + "%",
  };
}
const points = [
  [38, 70],
  [65, 57],
  [32, 60],
  [54, 68],
  [67, 48],
  [43, 57],
];
function Detective({ s, S, lens }) {
  const list = clues(s.level),
    d = deductions(s),
    i = s.room;

  const go = (a, j = 0) => S((x) => investigate(x, a, j));
  return (
    <div className="stage">
      <div>
        <div className="meter">
          <strong>{s.left} leads left</strong>
          <strong>{s.found.length} / 6 clues</strong>
          <strong>{s.spoken.length} interviews</strong>
        </div>
        <div className="rooms">
          {rooms.map((r, j) => (
            <button
              key={j}
              onClick={() => S({ ...s, room: j })}
              className={i == j ? "chosen" : ""}
            >
              {s.found.includes(j) && <Check />}
              {r}
            </button>
          ))}
        </div>
        <div
          key={i}
          className="scene"
          style={{
            backgroundPosition: (i % 3) * 50 + "% " + (i < 3 ? 0 : 100) + "%",
          }}
        >
          <div className="roomname">{rooms[i]}</div>
          {!s.found.includes(i) && (
            <button
              disabled={!s.left}
              aria-label="Inspect clue"
              className="inspect"
              style={{ left: points[i][0] + "%", top: points[i][1] + "%" }}
              onClick={() => go("search", i)}
            >
              <Search />
            </button>
          )}
          <div className="clue">
            {s.found.includes(i)
              ? list[i].text
              : s.left
                ? "Inspect the marker · 1 lead"
                : "No leads left. Make your deduction."}
          </div>
        </div>
        <div className="brief">{s.log}</div>
        <section className="pane">
          <h3>Interview assistants</h3>
          <p>Verify who travelled alone. Each interview costs one lead.</p>
          <div className="tools">
            {people.map((x, j) => (
              <button
                key={j}
                disabled={!s.left || s.spoken.includes(j)}
                onClick={() => go("ask", j)}
              >
                {x} {s.spoken.includes(j) && <Check />}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div>
        <section className="pane">
          <small>Reconstruct the evening</small>
          <h3>Who guided Professor Noor?</h3>
          <p>Collect two clues or more. You have one attempt.</p>
          <div className="suspects">
            {people.map((p, j) => (
              <button
                key={j}
                onClick={() => S({ ...s, person: j })}
                className={s.person == j ? "chosen" : ""}
              >
                {p}
                {lens && " " + Math.round(100 * d.p[j]) + "%"}
              </button>
            ))}
          </div>
          <h4>Where did they go?</h4>
          <select
            aria-label="Destination"
            value={s.site ?? ""}
            onChange={(e) => S({ ...s, site: +e.target.value })}
          >
            <option value="" disabled>
              Choose a destination
            </option>
            {sites.map((x, j) => (
              <option value={j} key={j}>
                {x}
              </option>
            ))}
          </select>
          <button
            className="primary submit"
            disabled={s.found.length < 2 || s.site == null || s.person == null}
            onClick={() => go("solve")}
          >
            Submit theory <ArrowRight />
          </button>
          {lens && (
            <p>
              {d.count} / 96 possible timelines remain. Each person occupies one
              unique site. Verified facts eliminate assignments. Camera
              likelihoods weight the rest, then normalize to 100%.
            </p>
          )}
        </section>
        <section className="pane">
          <small>Evidence board</small>
          {s.found.length == 0 && (
            <p>
              Start with a room. The map and verified timestamps carry more
              weight than the camera.
            </p>
          )}
          {s.found.map((j) => (
            <details key={j}>
              <summary>
                {rooms[j]} · {list[j].item}
              </summary>
              <p>{list[j].text}</p>
            </details>
          ))}
          {s.spoken.map((j) => (
            <p key={j}>
              {people[j]} · {d.p[j] === 0 ? "Ruled out" : "No verified alibi"}
            </p>
          ))}
        </section>
      </div>
    </div>
  );
}
function Squad({ red, front, atk }) {
  return (
    <div
      style={{ left: 50 + front * 15 + (red ? 8 : -8) + "%" }}
      className={"army " + (red ? "foe" : "ally") + (atk ? " atk" : "")}
    >
      {[0, 1].map((x) => (
        <svg className="knight" viewBox="0 0 24 32" key={x}>
          <path d="M4 30L5 12H16L17 30H13L10 24L8 30Z" fill="#151e3e" />
          <path d="M3 14V6L7 2H14L18 7V14Z" fill="#cbdcff" />
          <path d="M7 8H18V12H8Z" fill="#131c3b" />
          <path d="M6 4L11 0L17 4ZM1 14H13V23L7 27L1 23Z" fill="currentColor" />
          <path
            d="M19 21L22 5M17 16L23 17M4 19H10M7 16V23"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
      ))}
    </div>
  );
}
function War({ s, S, lens, lane, G }) {
  const valid = moves(s, 0);
  return (
    <div className="stage">
      <div>
        <div className="meter">
          <strong>Blue · {s.hp[0]} HP</strong>
          <strong>Round {1 + Math.floor(s.turn / 2)} / 20</strong>
          <strong>Red · {s.hp[1]} HP</strong>
        </div>
        <div className="field">
          <div className="skyline">
            <Cover k={3} />
            <div>
              <Castle /> <span>YOUR KEEP</span>
            </div>
            <div>
              <span>ENEMY KEEP</span> <Castle />
            </div>
          </div>
          {lanes.map((name, j) => (
            <button
              key={j}
              className={"lane " + (lane === j ? "selected" : "")}
              onClick={() => G(j)}
            >
              <small>
                {name}{" "}
                {s.tower[j]
                  ? s.tower[j] > 0
                    ? "· BLUE WALL"
                    : "· RED WALL"
                  : ""}
              </small>
              <div className="track">
                <Castle />
                {[-2, -1, 0, 1, 2].map((x) => (
                  <b key={x} />
                ))}
                <Castle />
                <Squad
                  key={"a" + s.turn}
                  red={false}
                  front={s.front[j]}
                  atk={s.turn > 0 && lane == j}
                />
                <Squad
                  key={"r" + s.turn}
                  red={true}
                  front={s.front[j]}
                  atk={s.reply?.[1] == j && s.reply?.[0] != 3}
                />
                <div
                  className="banner"
                  style={{ left: 50 + s.front[j] * 15 + "%" }}
                >
                  <Swords />
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="brief" key={s.turn}>
          {s.log}
        </div>
        <div className="row">
          <h3>{lanes[lane]}</h3>
          <b className="gold">
            <Coins /> {s.gold[0]} gold
          </b>
        </div>
        <div className="orders">
          {orders.map((n, i) => (
            <button
              key={i}
              disabled={
                !valid.some(([o, l]) => o == i && (i == 3 || l == lane))
              }
              onClick={() => S(fight(s, [i, i == 3 ? 0 : lane]))}
            >
              {n}
              <span>{i == 3 ? "+3" : costs[i] + " gold"}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="pane">
          <small>War council</small>
          <h3>Break the red gate</h3>
          <p>
            Choose a lane. Advance one space or charge two. Push past the last
            dot to hit the enemy keep for 3 or 4 HP.
          </p>
          <p>
            Fortify absorbs one step in that lane. Blue receives 2 gold per
            turn, red 1. Both can store 8.
          </p>
          <code>Red treasury · {s.gold[1]} gold</code>
        </div>
        <div className="pane">
          <h3>Enemy mind</h3>
          {s.ai ? (
            <>
              <p>
                Depth {s.ai.depth} · {s.ai.nodes} nodes · {s.ai.cuts} cutoffs
              </p>
              {lens ? (
                s.ai.choices.map(({ a, value }, i) => (
                  <div key={i} className="row eval">
                    {describe(a)}
                    <strong>{value}</strong>
                  </div>
                ))
              ) : (
                <p>
                  Press V to see red’s evaluation of each legal reply. Higher is
                  better for red.
                </p>
              )}
            </>
          ) : (
            <p>Make the first move to inspect the opponent’s search.</p>
          )}
        </div>
      </div>
    </div>
  );
}
