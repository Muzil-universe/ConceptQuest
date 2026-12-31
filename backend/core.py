from .search import maze, territory, legal
from .puzzles import sudoku, puzzle, detective, logic
from .world import island, rescue, delivery
from random import Random
from time import perf_counter

engines = [maze, territory, sudoku, detective, rescue, logic, island, delivery]
methods = [
    ["A*", "BFS", "DFS", "UCS", "Greedy"],
    ["Alpha-beta", "Minimax", "Greedy", "Random"],
    ["MRV + propagation", "MRV", "Forward", "Naive"],
    ["Information gain", "Fixed", "Random"],
    ["Value iteration", "Shortest", "Random"],
    ["Backward", "Forward"],
    ["Utility", "Goal", "Memory", "Reflex", "Random"],
    ["Exact", "2-opt", "Greedy", "Random"],
]


def fresh(k, seed=1, level=1):
    r = Random(seed)
    n = 5
    s = dict(seed=seed, level=level, n=n, p=0)
    if k == 0:
        n = [7, 9, 13][level]
        a = r.choices([0, 1, 3, 5, 8], [22, 56, 9, 8, 5], k=n * n)
        for i in range(n):
            a[i] = a[i * n] = a[n * n - i - 1] = 1
        for i in range(1, n):
            a[n * i - 1] = 5
        # Seed one is the classroom cost counterexample. Other boards
        # reserve a random walk that reaches the goal through mixed terrain.
        if seed != 1:
            a = r.choices([0, 1, 3, 5, 8], [24, 51, 11, 9, 5], k=n * n)
            route = [1] * (n - 1) + [n] * (n - 1)
            r.shuffle(route)
            i = 0
            a[i] = 1
            for stride in route:
                i += stride
                a[i] = a[i] or 1
        s.update(a=a, n=n, goal=n * n - 1, path=[0], cost=0)
    if k == 1:
        s.update(
            a=[1] + [0] * 23 + [-1],
            turn=1,
            w=[r.randint(1, 5) for _ in range(25)],
            depth=level + 2,
        )
    if k == 2:
        n = 4 if not level else 9
        a = puzzle(n, seed, level == 2)
        s.update(a=a, n=n, given=a)
    if k == 3:
        truth = r.randrange(4)
        likes = []
        positive = []
        for i in range(7):
            row = [r.choice([0.1, 0.25, 0.55, 0.85, 0.95]) for _ in range(4)]
            yes = r.random() < row[truth]
            positive.append(yes)
            likes.append(row if yes else [1 - x for x in row])
        s.update(
            truth=truth,
            likes=likes,
            positive=positive,
            used=[],
            p=[0.25] * 4,
            budget=5 - level,
        )
    if k == 4:
        a = [1] * 25
        for i in r.sample([6, 7, 8, 11, 12, 13, 16, 17, 18], 7):
            a[i] = r.choice([0, 5, 5])
        a[2] = 5
        s.update(a=a, p=20, battery=16 - 2 * level, chance=80, penalty=-30, reward=0)
    if k == 5:
        names = [
            "Relay",
            "Lens",
            "Cipher",
            "Valve",
            "Motor",
            "Shield",
            "Antenna",
            "Portal",
        ]
        facts = ["Power", "Badge", "!Alarm"]
        rules = [
            (["Power", "Badge"], "Relay"),
            (["Power", "Key"], "Override"),
            (["Relay", "!Alarm"], "Lens"),
        ]
        for i in range(2, 3 + min(7, seed % 6 + level)):
            rules.append(
                (
                    [names[(i - 1) % 8] if i < 9 else "Core", "Badge"],
                    (names + ["Core", "Gate"])[i],
                )
            )
        goal = rules[-1][1]
        r.shuffle(rules)
        s.update(facts=facts, rules=rules, goal=goal)
    if k == 6:
        a = r.choices([1, 2, 3, 5], [5, 2, 2, 1], k=25)
        a[4] = 4
        a[20] = 1
        a[21] = 2
        a[22] = 3
        s.update(a=a, p=20, energy=15, food=10 - level, water=10 - level, shelter=False)
    if k == 7:
        w = [[0] * 8 for _ in range(8)]
        for i, j in [(i, (i + 1) % 8) for i in range(8)] + [
            (0, 6),
            (1, 6),
            (1, 5),
            (2, 5),
            (3, 5),
            (3, 7),
            (5, 7),
        ]:
            w[i][j] = w[j][i] = r.randint(2, 9)
        s.update(roads=w, todo=r.sample(range(1, 8), 3 + level), fuel=40, path=[0])
    return s


def solve(k, s, m):
    if m not in methods[k]:
        raise ValueError("Unknown strategy")
    if k in [0, 1, 2, 4, 6]:
        if (
            s["n"] not in ({0: [7, 9, 13], 2: [4, 9]}.get(k, [5]))
            or len(s["a"]) != s["n"] ** 2
        ):
            raise ValueError("Invalid board")
    if k == 0 and (
        not set(s["a"]) <= {0, 1, 3, 5, 8}
        or not all(0 <= i < len(s["a"]) and s["a"][i] for i in [s["p"], s["goal"]])
    ):
        raise ValueError("Invalid terrain")
    if k == 1 and not 1 <= s["depth"] <= 4:
        raise ValueError("Depth must be 1–4")
    if k == 2 and any(not 0 <= x <= s["n"] for x in s["a"]):
        raise ValueError("Invalid digit")
    if k == 3 and (
        len(set(s["used"])) != len(s["used"])
        or any(not 0 < x < 1 for row in s["likes"] for x in row)
    ):
        raise ValueError("Invalid evidence")
    if k == 4 and not (1 <= s["battery"] <= 25 and 0 <= s["chance"] <= 100):
        raise ValueError("Invalid MDP")
    if k == 5 and len(s["rules"]) > 16:
        raise ValueError("Too many rules")
    if k == 6 and not 1 <= s["energy"] <= 25:
        raise ValueError("Invalid energy")
    if k == 7 and (
        len(s["todo"]) > 7
        or len(s["roads"]) != 8
        or any(len(row) != 8 or min(row) < 0 for row in s["roads"])
    ):
        raise ValueError("Invalid road network")
    if k == 4 and (not 0 <= s["p"] < 25 or not s["a"][s["p"]] or not s["a"][4]):
        raise ValueError("Invalid start or goal")
    if k == 5 and any(
        "!" + term in s["facts"] + [rule[1] for rule in s["rules"]]
        for term in s["facts"] + [rule[1] for rule in s["rules"]]
    ):
        raise ValueError("Conflicting rule vocabulary")
    if k == 7 and (
        any(x < 0 or x > 7 for x in s["todo"] + [s["p"]])
        or len(set(s["todo"])) != len(s["todo"])
    ):
        raise ValueError("Invalid stops")
    t = perf_counter()
    out = engines[k](s, m)
    out["stats"]["ms"] = round((perf_counter() - t) * 1000, 4)
    return out


def measure(k, s, m):
    if k == 1:
        player = 1 if s["seed"] % 2 else -1
        nodes = cuts = moves = 0
        t = perf_counter()
        s = {**s, "a": s["a"][:]}
        for _ in range(48):
            me = player == s["turn"]
            out = solve(k, s, m if me else "Greedy")
            if out["move"] != None:
                s["a"][out["move"]] = s["turn"]
                if me:
                    nodes += out["stats"]["nodes"]
                    cuts += out["stats"]["cuts"]
                    moves += 1
            elif not legal(s["a"], -s["turn"]):
                break
            s["turn"] *= -1
        score = player * sum(a * b for a, b in zip(s["a"], s["w"]))
        return dict(
            win=int(score > 0),
            draw=int(score == 0),
            margin=score,
            nodes=nodes,
            cuts=cuts,
            ms=(perf_counter() - t) * 1000,
        )
    if k == 3:
        s = {**s, "used": s["used"][:]}
        while len(s["used"]) < s["budget"]:
            s["used"].append(solve(k, s, m)["move"])
        o = solve(k, s, m)
        o["stats"]["correct"] = int(o["p"].index(max(o["p"])) == s["truth"])
    else:
        o = solve(k, s, m)
    return o["stats"]
