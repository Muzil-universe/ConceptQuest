import { Result, clock } from "./adventure/result";
import { Adventure, Showcase, adventures } from "./adventure/play";
import { masteryFor, suggest } from "./learning.js";
import React, { useEffect as effect, useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  Gamepad2,
  ArrowRight,
  ArrowUpRight,
  House,
  Layers,
  LayoutDashboard,
  Swords,
  BookOpen,
  GraduationCap,
  ChartNoAxesCombined,
  Trophy,
  Settings,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  BrainCircuit,
  Zap,
  Search,
  LockKeyhole,
  Star,
  Flag,
  UserRound,
  Shield,
  TreePalm,
  Apple,
  Droplets,
  Mountain,
  MapPin,
  Bot,
  Volume2,
  VolumeX,
  Maximize,
  Truck,
  Lightbulb,
  Medal,
  Compass,
  Menu,
  X,
} from "lucide-react";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import { games, subjects, plans, qs, slug } from "./data";
import "./style.css";
const path = location.pathname,
  k0 = games.findIndex((_, i) => slug(i) == path),
  param = new URLSearchParams(location.search);
const colors = [
  "#a388ff",
  "#ff7584",
  "#49deb9",
  "#ffc370",
  "#ff895d",
  "#cb93ff",
  "#59e3cf",
  "#f5c052",
];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const random = () => 1 + Math.floor(Math.random() * 999999);
const username = localStorage.cqName || "Guest";
async function api(action, data) {
  const r = await fetch(action == "profile" ? "/profile" : "/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const out = await r.json();
  if (!r.ok) throw Error(JSON.stringify(out.detail));
  return out;
}
function Art({ i }) {
  return (
    <div
      className="art"
      style={{
        backgroundPosition:
          (i % 2 ? "100%" : "0%") + " " + (Math.floor(i / 2) * 100) / 3 + "%",
      }}
    />
  );
}
function Stats({ data }) {
  return (
    <div className="stats">
      {Object.entries(data).map(([a, b]: any) => (
        <div key={a}>
          <small>{a}</small>
          <strong>{b}</strong>
        </div>
      ))}
    </div>
  );
}
function Table({ rows }) {
  if (!rows.length) return null;
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {Object.keys(rows[0]).map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {Object.values(r).map((v: any, j) => (
                <td key={j}>{typeof v == "number" ? +v.toFixed(4) : v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Lesson({ i }) {
  return (
    <details className="box">
      <summary>
        {games[i][0]} · {games[i][1]}
      </summary>
      {games[i].slice(3).map((x, j) => (
        <div key={j}>
          <h4>
            {
              [
                "How to play",
                "Concept",
                "Rule",
                "Example",
                "Pseudocode",
                "Costs & limits",
              ][j]
            }
          </h4>
          {j == 2 || j == 4 ? <code>{x}</code> : <p>{x}</p>}
        </div>
      ))}
      <a className="btn" href={slug(i)}>
        Play challenge <Play />
      </a>
    </details>
  );
}
function Cards({ ids, events }) {
  return (
    <div className="cards">
      {ids.map((i) => (
        <a
          className="card"
          key={i}
          href={slug(i)}
          style={{ "--accent": colors[i] } as any}
        >
          <Art i={i} />
          <div className="pad">
            <small>{games[i][1]}</small>
            <h3>
              {games[i][0]} <ArrowUpRight />
            </h3>
            <p>{games[i][2]}</p>
            <div className="row">
              <span>
                {events.some(
                  (e) => e.k == i && e.win && e.key.startsWith("game"),
                )
                  ? "Cleared ✓"
                  : i == 2 || i == 5
                    ? "Beginner"
                    : i == 4 || i == 7
                      ? "Advanced"
                      : "Intermediate"}
              </span>
              <span className="xp">
                <Zap />
                50 XP
              </span>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
function Arena({ fixed = null, initial = null }: any) {
  const [k, K] = state(fixed ?? 0),
    [seed, S] = state(initial?.seed || 1),
    [num, N] = state(1),
    [rows, R] = state([]),
    [busy, B] = state(false),
    [msg, M] = state("");
  async function run() {
    B(true);
    R([]);
    try {
      let results = [];
      for (let i = 0; i < num; i++) {
        M("Running " + (i + 1) + " / " + num);
        const o = await api("compare", { k, seed: seed + i, s: initial || {} });
        results.push(o);
      }
      R(
        Object.keys(results[0]).map((method) => {
          const row: any = { method };
          for (const key of Object.keys(results[0][method]))
            row[key] = results.reduce((a, x) => a + x[method][key], 0) / num;
          return row;
        }),
      );
      M(
        (num > 1 ? "Mean over " + num + " seeds. " : "") +
          [
            "Lower cost is better. −1 means unreachable.",
            "Against greedy. Win and draw are fractions. Time includes both sides.",
            "Fewer backtracks may cost extra checks.",
            "Correct is identification rate. Time covers the final inference.",
            "Compare success and reward across slips.",
            "Both directions should agree on proof.",
            "Compare survival and resources.",
            "Exact gives the minimum cost. −1 means disconnected.",
          ][k],
      );
    } catch (e) {
      M(String(e));
    } finally {
      B(false);
    }
  }
  return (
    <div className="box">
      <h3>
        <Swords /> Algorithm arena
      </h3>
      <div className="tools">
        {!initial && (
          <>
            <select
              disabled={busy}
              value={k}
              onChange={(e) => {
                K(+e.target.value);
                R([]);
                M("");
              }}
            >
              {games.map((g, i) => (
                <option key={i} value={i}>
                  {g[0]}
                </option>
              ))}
            </select>
            Seed{" "}
            <input
              type="number"
              value={seed}
              onChange={(e) => S(+e.target.value)}
            />
            <select value={num} onChange={(e) => N(+e.target.value)}>
              {[1, 10, 25, 50, 100].map((x) => (
                <option key={x} value={x}>
                  {x} trials
                </option>
              ))}
            </select>
          </>
        )}
        <button disabled={busy} onClick={run}>
          Compare strategies
        </button>
      </div>
      <p>{msg}</p>
      <Table rows={rows} />
      {!!rows.length && (
        <>
          <small>Computation · ms</small>
          {rows.map((r) => (
            <div key={r.method}>
              {r.method}
              <progress
                value={r.ms}
                max={Math.max(0.001, ...rows.map((x) => x.ms))}
              />
            </div>
          ))}
          <a
            className="btn"
            download="comparison.json"
            href={
              "data:application/json," +
              encodeURIComponent(
                JSON.stringify({ seed, num, k, initial, rows }, null, 2),
              )
            }
          >
            Export JSON
          </a>
        </>
      )}
    </div>
  );
}
const nav: any[][] = [
  ["/", "Home", House],
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/categories", "Subjects", Layers],
  ["/ai", "AI Learning Lab", Gamepad2],
  ["/adventures", "Adventures", Compass],
  ["/arena", "Battle arena", Swords],
  ["/learn", "Learning center", BookOpen],
  ["/progress", "My progress", ChartNoAxesCombined],
  ["/achievements", "Achievements", Medal],
  ["/leaderboard", "Leaderboard", Trophy],
  ["/teacher", "Teacher mode", GraduationCap],
  ["/benchmarks", "Benchmarks", Compass],
  ["/settings", "Settings", Settings],
];
function Hero() {
  const [trace, T] = state([]),
    [i, I] = state(0);
  effect(() => {
    api("new", { k: 0, level: 0 }).then(({ s }) =>
      api("solve", { k: 0, s, m: "A*" }).then((o) => T(o.path)),
    );
    const timer = setInterval(() => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        I((i) => i + 1);
    }, 240);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="hero">
      <Art i={0} />
      <div className="intro">
        <small>
          <span className="dot" /> AI LEARNING ARCADE
        </small>
        <h1>
          Stop memorizing.
          <br />
          <em>Start playing.</em>
        </h1>
        <p>
          Learn how AI makes decisions. Play a challenge, inspect each move and
          test your strategy.
        </p>
        <div className="tools">
          <a className="btn primary" href="/ai/maze-escape">
            <Play /> Play Maze Escape
          </a>
          <a className="btn" href="/categories">
            Subjects <ArrowRight />
          </a>
        </div>
      </div>
      <div className="mini" title="A* route on the beginner board">
        {range(49).map((x) => (
          <b
            key={x}
            className={
              trace.slice(0, 1 + (i % (trace.length + 3))).includes(x)
                ? "lit"
                : ""
            }
          />
        ))}
      </div>
    </section>
  );
}
function Quiz({ record }) {
  const [topic, K] = state(0),
    [num, N] = state(5),
    [answers, A] = state([]),
    [items, Q] = state([]);
  return (
    <section className="box">
      <h3>Exam mode</h3>
      <div className="tools">
        <select onChange={(e) => K(+e.target.value)}>
          {games.map((g, i) => (
            <option value={i} key={i}>
              {g[1]}
            </option>
          ))}
          <option value="8">Mixed</option>
        </select>
        <select onChange={(e) => N(+e.target.value)}>
          {[1, 3, 5, 10, 40].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <button
          onClick={() => {
            Q(
              qs
                .flatMap((a, k) =>
                  a.map((q, j) => ({
                    k,
                    j,
                    t: q.split("|"),
                    swap: Math.random() < 0.5,
                  })),
                )
                .filter((x) => topic == 8 || x.k == topic)
                .sort(() => Math.random() - 0.5)
                .slice(0, num),
            );
            A([]);
          }}
        >
          Start quiz
        </button>
      </div>
      {items.slice(0, answers.length + 1).map(({ t, k, j, swap }, i) => (
        <div key={i}>
          <h4>
            {i + 1}. {t[0]}
          </h4>
          {(swap ? [2, 1] : [1, 2]).map((x) => (
            <button
              key={x}
              disabled={answers.length > i}
              onClick={() => {
                A([...answers, x]);
                record(k, "quiz-" + k + "-" + j, x == 1, false, 0);
              }}
            >
              {t[x]}
            </button>
          ))}
          {answers[i] && (
            <p>
              {answers[i] == 1 ? "Correct" : "Answer · " + t[1]} — {games[k][4]}{" "}
              <a href={slug(k)}>Practice ↗</a>
            </p>
          )}
        </div>
      ))}
      {items.length > 0 && items.length == answers.length && (
        <h3>
          Score {answers.filter((x) => x == 1).length} / {items.length}
        </h3>
      )}
    </section>
  );
}
function App() {
  const [profile, P] = state({ events: [], rank: [] }),
    [q, Q] = state(param.get("q") || ""),
    [open, O] = state(false),
    [mute, U] = state(localStorage.sound != "yes"),
    [filter, F] = state("All"),
    [name, V] = state(username);
  const { events, rank } = profile;
  async function record(k, key, win, assisted, seconds) {
    P(await api("profile", { name: username, k, key, win, assisted, seconds }));
  }
  effect(() => {
    api("profile", { name: username }).then(P);
    document.onclick = () => {
      if (localStorage.sound == "yes") {
        const c = new AudioContext(),
          o = c.createOscillator(),
          g = c.createGain();
        g.gain.value = 0.025;
        o.frequency.value = 480;
        o.connect(g);
        g.connect(c.destination);
        o.start();
        o.stop(c.currentTime + 0.06);
        o.onended = () => c.close();
      }
    };
  }, []);
  const xp = events.filter((x) => x.win).length * 50,
    level = 1 + Math.floor(xp / 250);
  const mastery = games.map((g, k) => masteryFor(events, k));
  const rec = suggest(events);
  const week = range(7).map(
    (i) =>
      events.filter(
        (e) =>
          e.day ==
          new Date(Date.now() - i * 86400000).toISOString().slice(0, 10),
      ).length,
  );
  const adventure = adventures.findIndex((x) => x.url == path);
  const title = nav.find((x) => x[0] == path)?.[1];
  const done = (i) =>
    events.some((e) => e.k == i && e.win && e.key.startsWith("game"));
  const list = range(8).filter(
    (i) =>
      games[i].join(" ").toLowerCase().includes(q.toLowerCase()) &&
      (filter == "All" ||
        (filter == "Cleared"
          ? done(i)
          : filter == "New"
            ? !done(i)
            : filter ==
              (i == 2 || i == 5
                ? "Beginner"
                : i == 4 || i == 7
                  ? "Advanced"
                  : "Intermediate"))),
  );
  return (
    <>
      <aside className={open ? "open" : ""}>
        <a className="logo" href="/">
          <b>Q</b>Concept<span>Quest</span>
        </a>
        {nav.map(([url, text, Icon]: any, i) => (
          <React.Fragment key={url}>
            {[0, 6, 10].includes(i) && (
              <small>
                {i == 0 ? "Discover" : i == 6 ? "Learning" : "Tools"}
              </small>
            )}
            <a
              href={url}
              className={path == url || (k0 >= 0 && i == 3) ? "active" : ""}
            >
              <Icon />
              {text}
            </a>
          </React.Fragment>
        ))}
        <div className="sidefoot">
          Level {level} · {xp} XP
          <progress max="250" value={xp % 250} />
        </div>
      </aside>
      <main>
        <header>
          <button className="mobile" onClick={() => O(!open)}>
            {open ? <X /> : <Menu />}
          </button>
          <form action="/ai">
            <Search />
            <input
              aria-label="Search games"
              name="q"
              placeholder="Search games or concepts"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
          </form>
          <span className="xp">
            <Zap />
            {xp} XP
          </span>
          <button
            aria-label="Toggle sound"
            onClick={() => {
              localStorage.sound = mute ? "yes" : "no";
              U(!mute);
            }}
          >
            {mute ? <VolumeX /> : <Volume2 />}
          </button>
          <a href="/settings" className="avatar">
            {username[0].toUpperCase()}
          </a>
        </header>
        <article>
          {["/", "/adventures"].includes(path) && <Showcase events={events} />}
          {adventure >= 0 ? (
            <Adventure k={adventure} record={record} />
          ) : k0 >= 0 ? (
            <Game k={k0} record={record} />
          ) : !title ? (
            <h2>
              Page missing · <a href="/">Return home</a>
            </h2>
          ) : (
            path != "/" &&
            path != "/adventures" && (
              <>
                <small>ConceptQuest / {title}</small>
                <h1>{path == "/ai" ? "AI Learning Lab" : title}</h1>
              </>
            )
          )}
          {["/", "/ai", "/teacher"].includes(path) && (
            <>
              <div className="row">
                <h2>
                  {path == "/"
                    ? "AI Learning Lab"
                    : path == "/teacher"
                      ? "Choose a live demonstration"
                      : "Game library"}{" "}
                  <small>{list.length} games</small>
                </h2>
                <select value={filter} onChange={(e) => F(e.target.value)}>
                  {[
                    "All",
                    "Beginner",
                    "Intermediate",
                    "Advanced",
                    "New",
                    "Cleared",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              {path == "/teacher" && (
                <p>
                  Open any challenge and select Projector. Use seed 1 for a
                  repeatable example. Change the seed for a fresh input.
                </p>
              )}
              <Cards ids={list} events={events} />
              {!list.length && <a href="/ai">Clear search</a>}
            </>
          )}
          {path == "/categories" &&
            subjects.map((s, i) => (
              <details className="box" key={s} open={!i}>
                <summary>
                  {s} · {i ? "Coming soon" : "4 adventures + 8 labs"}
                </summary>
                {i ? (
                  <p>{plans[i]}</p>
                ) : (
                  <a href="/" className="btn primary">
                    Open arcade
                  </a>
                )}
              </details>
            ))}
          {["/dashboard", "/progress", "/achievements"].includes(path) && (
            <>
              <h2>Welcome, {username}</h2>
              <Stats
                data={{
                  XP: xp,
                  level,
                  cleared: range(8).filter(done).length,
                  attempts: events.length,
                  "streak (7d)": week.includes(0) ? week.indexOf(0) : 7,
                }}
              />
              <h3>QuestGuide recommends {games[rec][0]}</h3>
              <p>
                Lowest estimated mastery · {mastery[rec]}%. Practice without
                hints to update this estimate. New topics start at 25%.
              </p>
              <Cards
                ids={[
                  ...new Set([
                    rec,
                    ...events
                      .slice(-3)
                      .reverse()
                      .map((x) => x.k),
                  ]),
                ]}
                events={events}
              />
              <h3>Activity · last seven days</h3>
              <div className="tools">
                {week.reverse().map((x, i) => (
                  <div key={i}>
                    {i == 6 ? "Today" : 6 - i + "d ago"} · {x}
                    <progress value={x} max={Math.max(1, ...week)} />
                  </div>
                ))}
              </div>
              {games.map((g, i) => (
                <a className="box" key={i} href={slug(i)}>
                  <div className="row">
                    {done(i) ? <Medal /> : <LockKeyhole />}
                    {g[1]} · {done(i) ? "Badge earned" : "Win to unlock"}
                    <strong>{mastery[i]}%</strong>
                  </div>
                  <progress max="100" value={mastery[i]} />
                </a>
              ))}
              <Table rows={events.slice(-10)} />
            </>
          )}
          {path == "/leaderboard" && (
            <>
              <p>
                Local profiles · 50 XP per first successful challenge or quiz
                item.
              </p>
              <Table rows={rank} />
            </>
          )}
          {path == "/learn" && (
            <>
              <Quiz record={record} />
              {games.map((g, i) => (
                <Lesson i={i} key={i} />
              ))}
            </>
          )}
          {["/benchmarks", "/arena"].includes(path) && (
            <>
              <p>
                Compare every strategy on identical seeded inputs. Multiple
                trials advance the seed by one. Territory plays against greedy,
                alternating sides.
              </p>
              <Arena />
            </>
          )}
          {path == "/about" && (
            <>
              <h2>From move to model</h2>
              <p>
                Explore how AI works by predicting moves and replaying
                decisions. Built for the UMT Introduction to AI CCP.
              </p>
              <Table
                rows={games.map((g) => ({
                  game: g[0],
                  topic: g[1],
                  rule: g[5],
                }))}
              />
            </>
          )}
          {path == "/settings" && (
            <div className="box">
              <h3>Local player</h3>
              <input
                value={name}
                maxLength={30}
                onChange={(e) => V(e.target.value)}
              />
              <button
                onClick={() => {
                  localStorage.cqName = name.trim() || "Guest";
                  location.reload();
                }}
              >
                Switch profile
              </button>
              <button
                onClick={async () => {
                  if (confirm("Erase this profile’s progress?"))
                    P(await api("profile", { name: username, reset: true }));
                }}
              >
                Reset progress
              </button>
              <p>
                Profiles are shared on this computer. Use a nickname. A display
                name is not a password.
              </p>
            </div>
          )}
          <footer>
            ConceptQuest · Local arcade <a href="/about">About the project ↗</a>
          </footer>
        </article>
      </main>
    </>
  );
}
const adj = (i, j, n) =>
  Math.abs((i % n) - (j % n)) +
    Math.abs(Math.floor(i / n) - Math.floor(j / n)) ==
  1;
const can = (a, t) =>
  a.flatMap((v, i) =>
    !v && a.some((x, j) => x == t && adj(i, j, 5)) ? [i] : [],
  );
const score = (s, t) => s.a.reduce((z, x, i) => z + (x == t ? s.w[i] : 0), 0);
const roadXY = [
  [65, 95],
  [210, 52],
  [390, 60],
  [540, 160],
  [520, 308],
  [322, 221],
  [146, 196],
  [240, 340],
];
const cases = [
  "Missing trophy",
  "Lost prototype",
  "Lab keys",
  "Exhibition tablet",
  "Missing research notes",
];
const clues = [
  "Badge scan",
  "Camera match",
  "Locker log",
  "Witness report",
  "Printer record",
  "Transit log",
  "Lab roster",
];
const suspects = ["Ari", "Noor", "Sam", "Kim"];
function Game({ k, record }) {
  const g = games[k];
  const [race, raceSet] = state(null),
    [s, S] = state<any>(null),
    [seed, D] = state(1),
    [level, L] = state(k == 2 ? 0 : 1),
    [methods, H] = state([]),
    [m, M] = state(""),
    [out, R] = state<any>(null),
    [idx, I] = state(0),
    [play, P] = state(false),
    [speed, V] = state(250),
    [hint, T] = state(""),
    [busy, B] = state(false),
    [brush, W] = state("Move"),
    [cell, C] = state(0),
    [past, U] = state([]),
    [redo, Y] = state([]),
    [notes, N] = state(false),
    [project, J] = state(false),
    [started, A] = state(Date.now()),
    [assisted, Z] = state(false),
    [now, F] = state(Date.now()),
    [last, E] = state<any>(null);
  const [review, setReview] = state(false);
  const time = s?.duration ?? Math.max(0, Math.floor((now - started) / 1000));
  function close() {
    R(null);
    P(false);
    I(0);
  }
  async function load(seed, level) {
    setReview(false);
    raceSet(null);
    B(true);
    close();
    D(seed);
    L(level);
    T("");
    U([]);
    Y([]);
    E(null);
    Z(false);
    W("Move");
    try {
      const o = await api("new", { k, seed, level });
      S(o.s);
      C(Math.max(0, o.s.a?.indexOf(0) ?? 0));
      H(o.methods);
      M(o.methods[0]);
      A(Date.now());
    } catch (e) {
      T(String(e));
    } finally {
      B(false);
    }
  }
  effect(() => {
    load(seed, level);
  }, []);
  effect(() => {
    if (!s || s.end) return;
    let t = setInterval(() => F(Date.now()), 1000);
    return () => clearInterval(t);
  }, [started, s?.end]);
  effect(() => {
    if (!play || !out) return;
    if (idx >= out.frames.length - 1) {
      P(false);
      return;
    }
    let t = setTimeout(() => I(idx + 1), speed);
    return () => clearTimeout(t);
  }, [play, idx, out, speed]);
  effect(() => {
    const f = (e) => {
      if (
        !s ||
        busy ||
        out ||
        s.end ||
        ["INPUT", "SELECT"].includes(e.target.tagName)
      )
        return;
      if (k == 2 && /^[1-9]$/.test(e.key) && +e.key <= s.n) digit(+e.key);
      let d = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(
        e.key,
      );
      if (d >= 0 && [0, 4, 6].includes(k)) {
        e.preventDefault();
        click(s.p + [-s.n, 1, s.n, -1][d]);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });
  if (!s) return <p>{hint || "Preparing the board…"}</p>;
  const frame = out?.frames[idx],
    a = frame?.a || s.a,
    n = s.n,
    locked = busy || !!out || !!s.end;
  const pos = frame?.i ?? s.p;
  const candidates = (i) =>
    range(n)
      .map((x) => x + 1)
      .filter(
        (x) =>
          !s.a.some((v, j) => {
            let b = Math.sqrt(n);
            return (
              j != i &&
              v == x &&
              (i % n == j % n ||
                Math.floor(i / n) == Math.floor(j / n) ||
                (Math.floor(i / n / b) == Math.floor(j / n / b) &&
                  Math.floor((i % n) / b) == Math.floor((j % n) / b)))
            );
          }),
      );
  function update(patch, msg = "", win = null) {
    let next = { ...s, ...patch };
    T(msg);
    if (win !== null && !s.end) {
      next.duration = Math.max(0, Math.floor((Date.now() - started) / 1000));
      next.outcome = msg === "Draw" ? "draw" : win ? "won" : "lost";
      next.end = win ? "Victory!" : msg === "Draw" ? "Draw" : "Game over";
      record(
        k,
        "game-" + k + "-" + s.level + "-" + s.seed,
        win,
        assisted,
        next.duration,
      );
    }
    S(next);
  }
  function digit(x) {
    if (s.given[cell]) return T("Original clues are fixed.");
    let a = s.a.slice(),
      marks = { ...s.marks };
    if (notes && x) {
      const set = new Set(marks[cell] || []);
      set.has(x) ? set.delete(x) : set.add(x);
      marks[cell] = Array.from(set);
    } else {
      if (x && !candidates(cell).includes(x))
        return T(
          "Conflict in the row, column or box. Try " +
            candidates(cell).join(", "),
        );
      a[cell] = x;
      marks[cell] = [];
    }
    U([...past, s]);
    Y([]);
    update({ a, marks }, "", a.every(Boolean) ? true : null);
  }
  async function watch(onlyHint = false) {
    B(true);
    Z(true);
    try {
      let o = await api("solve", { k, s, m });
      if (onlyHint) {
        const next = [
          o.path?.[1],
          o.move,
          o.frames[0].i,
          o.move == null ? null : clues[o.move],
          ["↑", "→", "↓", "←"][o.move],
          o.frames[0].i == null ? null : o.frames[0].i + 1,
          o.move,
          o.path?.[1],
        ][k];
        T(
          (next != null ? "Try " + (k == 5 ? "rule " : "") + next + ". " : "") +
            (k == 2 || k == 5 || k == 6
              ? o.frames[0].why
              : o.frames.at(-1).why),
        );
      } else {
        R(o);
        I(0);
        P(true);
        T("");
      }
    } catch (e) {
      T(String(e));
    } finally {
      B(false);
    }
  }
  async function click(i) {
    if (locked) return;
    try {
      if (k == 0) {
        if (i < 0 || i >= a.length) return;
        if (brush != "Move") {
          if (brush == "Start" || brush == "Goal") {
            if (!a[i] || i == s.p || i == s.goal)
              return T("Choose a different open cell.");
            return update(
              brush == "Start"
                ? { p: i, path: [i], cost: 0 }
                : { goal: i, path: [s.p], cost: 0 },
            );
          }
          if (i == s.p || i == s.goal) return;
          let grid = a.slice();
          grid[i] = +brush;
          return update({ a: grid, path: [s.p], cost: 0 });
        }
        if (!adj(s.p, i, n) || !a[i])
          return T("Step onto a neighboring open tile.");
        update(
          { p: i, cost: s.cost + a[i], path: [...s.path, i] },
          i == s.goal && race
            ? "You spent " +
                (s.cost + a[i]) +
                " vs " +
                race.method +
                " at " +
                race.cost +
                ". " +
                (s.cost + a[i] <= race.cost
                  ? "Matched or beat the algorithm."
                  : "Try a lower-cost route.")
            : "Entry cost +" + a[i],
          i == s.goal ? true : null,
        );
      }
      if (k == 1) {
        if (!can(a, 1).includes(i))
          return T("Capture an empty tile next to blue.");
        let next = { ...s, a: a.slice(), turn: -1 };
        next.a[i] = 1;
        B(true);
        let response = "Red passes.";
        while (can(next.a, -1).length) {
          let o = await api("solve", { k, s: next, m });
          E(o);
          next.a[o.move] = -1;
          response = o.frames.at(-1).why;
          if (can(next.a, 1).length) break;
        }
        const end = !can(next.a, 1).length;
        update(
          { ...next, turn: 1 },
          end
            ? score(next, 1) == score(next, -1)
              ? "Draw"
              : "Final score " + score(next, 1) + " – " + score(next, -1)
            : response,
          end ? score(next, 1) > score(next, -1) : null,
        );
      }
      if (k == 2) C(i);
      if (k == 3) {
        if (s.used.includes(i) || s.used.length >= s.budget) return;
        B(true);
        let used = [...s.used, i];
        let o = await api("solve", { k, s: { ...s, used }, m });
        update({ p: o.p, used }, o.frames.at(-2).why);
      }
      if (k == 4) {
        if (!adj(s.p, i, 5) || !a[i])
          return T("Choose a clear adjacent square.");
        let d = [-5, 1, 5, -1].indexOf(i - s.p),
          r = Math.random() * 100;
        if (r >= s.chance) d = (d + (Math.random() < 0.5 ? 1 : 3)) % 4;
        let j = s.p + [-5, 1, 5, -1][d];
        if (!a[j] || !adj(s.p, j, 5)) j = s.p;
        let battery = s.battery - 1,
          delta = j == 4 ? 100 : a[j] == 5 ? s.penalty : -1;
        update(
          {
            p: j,
            battery,
            reward: s.reward + delta - (!battery && j != 4 ? 100 : 0),
          },
          (i == j ? "On course" : "Slipped") + " · reward " + delta,
          j == 4 ? true : battery ? null : false,
        );
      }
      if (k == 5) {
        let [req, y] = s.rules[i],
          missing = req.filter((x) => !s.facts.includes(x));
        if (missing.length) return T("Missing " + missing.join(" and "));
        if (!s.facts.includes(y))
          update(
            { facts: [...s.facts, y] },
            "Derived " + y,
            y == s.goal ? true : null,
          );
      }
      if (k == 6) {
        if (i != s.p && !adj(i, s.p, 5)) return T("Choose a neighbor.");
        B(true);
        const o = await api("step", { s, k, j: i });
        update(
          o,
          o.result || "Position " + i,
          o.result ? o.result == "Rescued" : null,
        );
      }
      if (k == 7) {
        if (brush == "Stops" && i != s.p)
          return update({
            todo: s.todo.includes(i)
              ? s.todo.filter((x) => x != i)
              : [...s.todo, i],
          });
        const c = s.roads[s.p][i];
        if (!c) return T("No open road from your current stop.");
        if (c > s.fuel)
          return T("Insufficient fuel. Restart or select a cheaper route.");
        const todo = s.todo.filter((j) => j != i),
          fuel = s.fuel - c;
        update(
          { p: i, fuel, todo, path: [...s.path, i] },
          "Road cost " + c,
          !todo.length
            ? true
            : !s.roads[i].some((x) => x && x <= fuel)
              ? false
              : null,
        );
      }
    } catch (e) {
      T(String(e));
    } finally {
      B(false);
    }
  }
  const stats = [
    () => ({ energy: s.cost, moves: s.path.length - 1, goal: s.goal }),
    () => ({ blue: score(s, 1), red: score(s, -1), depth: s.depth }),
    () => ({ blanks: a.filter((x) => !x).length, seconds: time }),
    () => ({ clues: s.budget - s.used.length, case: 1 + ((s.seed - 1) % 5) }),
    () => ({
      battery: s.battery,
      reward: s.reward,
      slip: 100 - s.chance + "%",
    }),
    () => ({ goal: s.goal, facts: (frame?.facts || s.facts).length }),
    () => ({
      food: frame?.food ?? s.food,
      water: frame?.water ?? s.water,
      energy: frame?.energy ?? s.energy,
      weather: s.energy % 3 ? "Clear" : "Storm",
    }),
    () => ({ fuel: s.fuel, remaining: s.todo.length }),
  ][k]();
  function tile(i) {
    const x = a[i];
    let name = "",
      body: any = x,
      style: any = {};
    if (k == 0) {
      name = "terrain" + x;
      body =
        i == s.p ? (
          <UserRound />
        ) : i == s.goal ? (
          <Flag />
        ) : x == 0 ? (
          ""
        ) : x == 1 ? (
          <small>{i}</small>
        ) : (
          x
        );
      if (frame?.seen?.includes(i)) name += " seen";
      if (frame?.front?.includes(i)) name += " front";
      if ((frame?.path || (!out && s.path) || []).includes(i)) name += " route";
    }
    if (k == 1) {
      name =
        x == 1
          ? "blue"
          : x == -1
            ? "red"
            : can(a, 1).includes(i)
              ? "legal"
              : "";
      body = (
        <>
          {x != 0 && <Shield />}
          {s.w[i]}
          <small>{i}</small>
        </>
      );
    }
    if (k == 2) {
      let b = Math.sqrt(n);
      name = s.given[i] ? "given" : "blank";
      if (!out && cell == i) name += " focus";
      body = x || <small>{s.marks?.[i]?.join(" ")}</small>;
      if (i % n && i % b == 0) style.borderLeft = "2px solid #9e94de";
      if (i >= n && Math.floor(i / n) % b == 0)
        style.borderTop = "2px solid #9e94de";
    }
    if (k == 4) {
      name = "terrain" + x;
      body =
        i == 4 ? (
          <Flag />
        ) : i == pos ? (
          <Bot />
        ) : !x ? (
          ""
        ) : frame?.policy ? (
          <>
            {"↑→↓←"[frame.policy[i]]}
            <small>{frame.values?.[i]}</small>
          </>
        ) : x == 5 ? (
          <span>{s.penalty}</span>
        ) : (
          <small>{i}</small>
        );
      if (frame?.values && x)
        style.background =
          "hsl(" +
          Math.max(0, Math.min(160, frame.values[i] + 60)) +
          " 50% 24%)";
      if (frame?.path?.includes(i)) name += " route";
    }
    if (k == 6) {
      const fog = i != 4 && i != pos && !adj(i, pos, 5);
      name = fog ? "fog" : "isle" + x;
      body = fog ? (
        "·"
      ) : i == pos ? (
        <UserRound />
      ) : (
        [null, <TreePalm />, <Apple />, <Droplets />, <Flag />, <Mountain />][x]
      );
    }
    return (
      <button
        key={i}
        disabled={locked}
        aria-label={"Cell " + i + " value " + x}
        title={"Cell " + i}
        style={style}
        className={name + (frame?.i == i ? " focus" : "")}
        onClick={() => click(i)}
      >
        {body}
      </button>
    );
  }
  function roads() {
    let path = frame?.path || s.path;
    return (
      <>
        <svg className="city" viewBox="0 0 600 390">
          {roadXY.map(([x, y], i) =>
            roadXY.map(
              ([u, v], j) =>
                i < j &&
                s.roads[i][j] > 0 && (
                  <g key={i + "-" + j}>
                    <line
                      x1={x}
                      y1={y}
                      x2={u}
                      y2={v}
                      stroke={
                        path.some(
                          (z, h) =>
                            (z == i && path[h + 1] == j) ||
                            (z == j && path[h + 1] == i),
                        )
                          ? "#41efcc"
                          : "#4e587a"
                      }
                      strokeWidth="6"
                    />
                    <text x={(x + u) / 2} y={(y + v) / 2}>
                      {s.roads[i][j]}
                    </text>
                  </g>
                ),
            ),
          )}
          {roadXY.map(([x, y], i) => (
            <g
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key == "Enter" && click(i)}
              aria-label={"Stop " + i}
              key={i}
              onClick={() => click(i)}
            >
              <circle
                cx={x}
                cy={y}
                r="23"
                fill={
                  i == pos
                    ? "#694cf0"
                    : (frame?.path?.includes(i) ? false : s.todo.includes(i))
                      ? "#eba532"
                      : "#33415e"
                }
              />
              <text x={x} y={y}>
                {i}
              </text>
            </g>
          ))}
        </svg>
        <p>Purple vehicle · gold stops · green route</p>
        {!locked && s.path.length == 1 && (
          <details>
            <summary>Edit roads and stops</summary>
            <button onClick={() => W(brush == "Move" ? "Stops" : "Move")}>
              {brush == "Move" ? "Toggle stops on map" : "Finish editing"}
            </button>
            <p>0 closes a road. Positive values set fuel cost.</p>
            <div className="tools">
              {s.roads.map((row, i) =>
                row.map(
                  (v, j) =>
                    i < j && (
                      <label key={i + "-" + j}>
                        {i}–{j}
                        <input
                          type="number"
                          value={v}
                          onChange={(e) => {
                            let w = structuredClone(s.roads);
                            w[i][j] = w[j][i] = Math.min(
                              99,
                              Math.max(0, Math.round(+e.target.value)),
                            );
                            update({ roads: w });
                          }}
                        />
                      </label>
                    ),
                ),
              )}
            </div>
          </details>
        )}
      </>
    );
  }
  return (
    <div
      className={"game g" + k + (project ? " projector" : "")}
      style={{ "--accent": colors[k] } as any}
    >
      <div className="row">
        <a href="/ai">← AI Learning Lab / {g[1]}</a>
        <time className="chrono">
          {s.end ? "Final time" : "Elapsed"} {clock(time)}
        </time>
        <button onClick={() => J(!project)}>
          <Maximize />
          {project ? "Exit" : "Projector"}
        </button>
      </div>
      <div className="gameTitle">
        <Art i={k} />
        <h1>{g[0]}</h1>
        <small>{g[1]}</small>
      </div>
      <p>{g[3]}</p>
      <div className="tools">
        <label>
          Seed{" "}
          <input
            type="number"
            min="1"
            max="999999"
            value={seed}
            onChange={(e) => D(+e.target.value)}
          />
        </label>
        <select
          disabled={busy}
          value={level}
          onChange={(e) => load(seed, +e.target.value)}
        >
          {(k == 2
            ? ["4×4", "9×9", "9×9 hard"]
            : ["Easy", "Medium", "Hard"]
          ).map((x, i) => (
            <option key={i} value={i}>
              {x}
            </option>
          ))}
        </select>
        <button disabled={busy} onClick={() => load(seed, level)}>
          <RotateCcw />
          Restart
        </button>
        <button disabled={busy} onClick={() => load(random(), level)}>
          New challenge
        </button>
      </div>
      <div className="layout">
        <section className="box board">
          <Stats data={stats} />
          {k == 0 && (
            <div className="tools">
              Brush{" "}
              <select
                disabled={locked || !!race}
                value={brush}
                onChange={(e) => W(e.target.value)}
              >
                {[
                  "Move",
                  "Start",
                  "Goal",
                  "Wall",
                  "Road 1",
                  "Sand 3",
                  "Water 5",
                  "Peak 8",
                ].map((x, i) => (
                  <option key={i} value={i < 3 ? x : [0, 1, 3, 5, 8][i - 3]}>
                    {x}
                  </option>
                ))}
              </select>
              <button
                disabled={locked || !!race}
                onClick={() =>
                  update({ a: a.map(() => 1), path: [s.p], cost: 0 })
                }
              >
                Clear walls & costs
              </button>
              {!s.cost && !race && (
                <button
                  disabled={locked}
                  onClick={async () => {
                    let o = await api("solve", { k, s, m });
                    if (!o.path.length) return T("No route available.");
                    W("Move");
                    raceSet({ method: m, cost: o.stats.cost });
                  }}
                >
                  Challenge {m}
                </button>
              )}
              {race && <code>Beat {race.method} on cost</code>}
            </div>
          )}
          {k == 4 && (
            <div className="tools">
              <label>
                Intended {s.chance}%
                <input
                  disabled={locked}
                  type="range"
                  value={s.chance}
                  onChange={(e) => update({ chance: +e.target.value })}
                />
              </label>
              <label>
                Hazard {s.penalty}
                <input
                  disabled={locked}
                  type="range"
                  min="-80"
                  max="-1"
                  value={s.penalty}
                  onChange={(e) => update({ penalty: +e.target.value })}
                />
              </label>
            </div>
          )}
          {a && (
            <div
              className="grid"
              style={{ gridTemplateColumns: "repeat(" + n + ",1fr)" }}
            >
              {range(n * n).map(tile)}
            </div>
          )}
          {k == 0 && (
            <p>
              Gray numbers are cell IDs · blue explored · violet frontier · mint
              route · yellow current
            </p>
          )}
          {k == 2 && (
            <>
              <div className="tools">
                {range(n + 1).map((x) => (
                  <button key={x} disabled={locked} onClick={() => digit(x)}>
                    {x || "Erase"}
                  </button>
                ))}
              </div>
              <div className="tools">
                <button onClick={() => N(!notes)}>
                  Notes {notes ? "on" : "off"}
                </button>
                <button
                  disabled={locked || !past.length}
                  onClick={() => {
                    Y([s, ...redo]);
                    S(past.at(-1));
                    U(past.slice(0, -1));
                  }}
                >
                  Undo
                </button>
                <button
                  disabled={locked || !redo.length}
                  onClick={() => {
                    U([...past, s]);
                    S(redo[0]);
                    Y(redo.slice(1));
                  }}
                >
                  Redo
                </button>
              </div>
              <p>
                Cell {cell} ·{" "}
                {s.given[cell]
                  ? "Fixed clue"
                  : "Allowed by row, column and box: " +
                    (candidates(cell).join(", ") || "none")}
              </p>
            </>
          )}
          {k == 3 && (
            <>
              <h3>{cases[(s.seed - 1) % 5]}</h3>
              <p>
                Which student checked out the item? Select evidence below. Click
                a name to accuse.
              </p>
              {suspects.map((x, i) => (
                <div className="row" key={x}>
                  <button
                    disabled={locked || !s.used.length}
                    onClick={() =>
                      update(
                        {},
                        "Actual checkout · " + suspects[s.truth],
                        i == s.truth,
                      )
                    }
                  >
                    {x}
                  </button>
                  <progress value={(frame?.p || s.p)[i]} max="1" />
                  {(100 * (frame?.p || s.p)[i]).toFixed(1)}%
                </div>
              ))}
              <div className="tools">
                {clues.map((x, i) => (
                  <button
                    key={x}
                    className={frame?.i == i ? "primary" : ""}
                    disabled={
                      locked || s.used.includes(i) || s.used.length >= s.budget
                    }
                    onClick={() => click(i)}
                  >
                    {i + 1} · {x}
                  </button>
                ))}
              </div>
              {s.used.map((i) => (
                <p key={i}>
                  {clues[i]} · {s.positive[i] ? "match" : "no match"} ·
                  likelihoods {s.likes[i].map((x) => x.toFixed(2)).join(" / ")}
                </p>
              ))}
            </>
          )}
          {k == 5 && (
            <>
              <h3>Known facts</h3>
              <div className="tools">
                {(frame?.facts || s.facts).map((x) => (
                  <code key={x}>{x}</code>
                ))}
              </div>
              <h3>Choose a rule</h3>
              {s.rules.map(([req, y], i) => (
                <button
                  className={"rule " + (frame?.i == i ? "primary" : "")}
                  key={i}
                  disabled={locked || s.facts.includes(y)}
                  onClick={() => click(i)}
                >
                  {i + 1}. {req.join(" + ")} <ArrowRight />
                  {y}
                </button>
              ))}
            </>
          )}
          {k == 6 && (
            <>
              <button disabled={locked} onClick={() => click(s.p)}>
                Build shelter / wait
              </button>
              <p>
                PEAS · survive to the flag / island / move or shelter / adjacent
                cells and supplies
              </p>
            </>
          )}
          {k == 7 && roads()}
          {s.end && (
            <>
              <h2>
                {s.end} · {clock(time)}
              </h2>
              {!review && (
                <Result
                  status={s.outcome}
                  seconds={time}
                  log={hint || g[0]}
                  back="/ai"
                  review={() => setReview(true)}
                  retry={() => load(s.seed, s.level)}
                  next={() => load(random(), s.level)}
                />
              )}
            </>
          )}
          <p role="status">{hint}</p>
        </section>
        <div>
          <div className="box guide">
            <h3>
              <BrainCircuit /> QuestGuide
            </h3>
            <p>{g[4]}</p>
            <code>{g[5]}</code>
            <div className="tools">
              <select
                aria-label="Strategy"
                value={m}
                disabled={busy || !!out}
                onChange={(e) => M(e.target.value)}
              >
                {methods.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              {!out && (
                <>
                  <button
                    className="primary"
                    disabled={locked}
                    onClick={() => watch()}
                  >
                    <Play />
                    Watch AI
                  </button>
                  <button disabled={locked} onClick={() => watch(true)}>
                    <Lightbulb />
                    Hint
                  </button>
                </>
              )}
              {last && (
                <button
                  onClick={() => {
                    R(last);
                    I(0);
                    P(true);
                  }}
                >
                  Inspect red
                </button>
              )}
            </div>
            {busy && <p>Computing…</p>}
            {out && frame && (
              <>
                <div className="tools">
                  <button
                    aria-label="Previous"
                    onClick={() => {
                      P(false);
                      I(Math.max(0, idx - 1));
                    }}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Play pause"
                    onClick={() => {
                      if (idx == out.frames.length - 1) I(0);
                      P(!play);
                    }}
                  >
                    {play ? <Pause /> : <Play />}
                  </button>
                  <button
                    aria-label="Next"
                    onClick={() => {
                      P(false);
                      I(Math.min(out.frames.length - 1, idx + 1));
                    }}
                  >
                    <ChevronRight />
                  </button>
                  <select value={speed} onChange={(e) => V(+e.target.value)}>
                    {[1000, 500, 250, 60].map((x) => (
                      <option key={x} value={x}>
                        {(1000 / x) | 0} fps
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  aria-label="Timeline"
                  type="range"
                  min="0"
                  max={out.frames.length - 1}
                  value={idx}
                  onChange={(e) => {
                    P(false);
                    I(+e.target.value);
                  }}
                />
                <small>
                  Step {idx + 1} / {out.frames.length}
                </small>
                <p>{frame.why}</p>
                <code>{frame.code || g[7]}</code>
                <Stats data={out.stats} />
                {k == 1 && (
                  <details>
                    <summary>Decision branches · top two plies</summary>
                    {out.frames.map(
                      (f, i) =>
                        f.code && (
                          <button
                            key={i}
                            style={{ marginLeft: f.depth ? 22 : 0 }}
                            onClick={() => {
                              P(false);
                              I(i);
                            }}
                          >
                            {f.code} {f.i} → {f.score}
                          </button>
                        ),
                    )}
                  </details>
                )}
                <button onClick={close}>Return to play</button>
              </>
            )}
          </div>
          <Lesson i={k} />
          <Arena
            key={JSON.stringify(s)}
            fixed={k}
            initial={s.end && k == 6 ? null : s}
          />
        </div>
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
