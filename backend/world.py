from .search import neighbors, distance, maze
from random import Random
from itertools import permutations


def step(s, i, d):
    j = i + (-5, 1, 5, -1)[d % 4]
    return j if j in neighbors(i, 5) and s["a"][j] != 0 else i


def rescue(s, m):
    a = s["a"]
    p = s["p"]
    q = s["chance"] / 100
    goal = 4
    r = Random(s["seed"])
    frames = []
    v = [-100] * 25
    v[goal] = 0
    policies = []
    total = hits = 0
    route = [p]

    def reward(j):
        return 100 if j == goal else s["penalty"] if a[j] == 5 else -1

    for b in range(1, s["battery"] + 1):
        u = [0] * 25
        policy = [0] * 25
        for i in range(25):
            if not a[i] or i == goal:
                continue

            def expected(d):
                return sum(
                    prob * (reward(j) + 0.95 * v[j])
                    for prob, j in [
                        (q, step(s, i, d)),
                        ((1 - q) / 2, step(s, i, d - 1)),
                        ((1 - q) / 2, step(s, i, d + 1)),
                    ]
                )

            if m == "Value iteration":
                d = max(range(4), key=expected)
            elif m == "Random":
                d = Random(100 * b + i + s["seed"]).randrange(4)
            else:
                path = maze(dict(a=list(map(bool, a)), n=5, p=i, goal=4), "BFS")["path"]
                d = (-5, 1, 5, -1).index(path[1] - i) if path else 0
            policy[i] = d
            u[i] = expected(d)
        policies.append(policy)
        frames.append(
            dict(
                values=list(map(round, u)),
                policy=policy,
                why=f"{b} battery units · V({p}) = {u[p]:.2f} · largest change {max(abs(x-y) for x,y in zip(u,v)):.1f}",
                code="Σ P × (reward + 0.95 × V_previous)",
            )
        )
        v = u
    for policy in reversed(policies):
        d = policy[p]
        p = step(s, p, r.choices([d, d + 1, d - 1], [q, (1 - q) / 2, (1 - q) / 2])[0])
        route.append(p)
        total += reward(p)
        hits += a[p] == 5
        frames.append(
            dict(
                policy=policy,
                i=p,
                path=route.copy(),
                why=f'Command {"↑→↓←"[d]} · landed on {p} · reward {reward(p)}',
            )
        )
        if p == goal:
            break
    if p != goal:
        total -= 100
    frames[-1]["why"] += " · " + ("Rescued" if p == goal else "Battery empty −100")
    return dict(
        frames=frames,
        move=policies[-1][s["p"]],
        stats=dict(
            success=int(p == goal), reward=total, hazards=hits, steps=len(route) - 1
        ),
    )


def island(s, m):
    r = Random(s["seed"])
    p = s["p"]
    a = s["a"][:]
    memory = set()
    frames = []
    for turn in range(s["energy"]):
        opts = neighbors(p, 5)
        memory.add(p)

        def utility(j):
            gain = {2: 4, 3: 3, 5: -4, 1: 0, 4: 20}[a[j]]
            if m == "Reflex":
                return gain
            if m == "Memory":
                return gain - 6 * (j in memory)
            if m == "Goal":
                return -distance(j, 4, 5)
            return gain - 2 * distance(j, 4, 5) - 5 * (j in memory)

        j = r.choice(opts) if m == "Random" else max(opts, key=utility)
        state = island_step({**s, "a": a, "p": p}, j)
        s = {**s, **state}
        p = j
        a = s["a"]
        frames.append(
            dict(
                **state,
                i=p,
                why=f'{m} → {j}. Seen {sorted(memory)}. Food {s["food"]}, water {s["water"]}, energy {s["energy"]}. '
                + s["result"],
            )
        )
        if s["result"]:
            break
    return dict(
        frames=frames,
        move=frames[0]["i"],
        stats=dict(
            success=int(p == 4),
            steps=len(frames),
            energy=s["energy"],
            supplies=s["food"] + s["water"],
        ),
    )


def island_step(s, j):
    p = s["p"]
    a = s["a"][:]
    if j != p and j not in neighbors(p, 5):
        raise ValueError("Choose an adjacent tile.")
    rain = s["energy"] % 3 == 0
    food = s["food"] - 1 + 4 * (a[j] == 2)
    water = s["water"] - 1 + 4 * (a[j] == 3)
    energy = (
        s["energy"]
        - 1
        - 2 * (a[j] == 5)
        - int(rain and j != p and not s.get("shelter"))
    )
    if j != 4:
        a[j] = 1
    result = (
        "Lost"
        if min(food, water, energy) < 0
        else "Rescued" if j == 4 else "Lost" if min(food, water, energy) == 0 else ""
    )
    return dict(
        a=a, p=j, energy=energy, food=food, water=water, shelter=j == p, result=result
    )


def delivery(s, m):
    # Floyd-Warshall with explicit paths, then order the stops.
    w = s["roads"]
    n = len(w)
    d = [
        [c if c else 0 if i == j else 9999 for j, c in enumerate(row)]
        for i, row in enumerate(w)
    ]
    path = [[[i, j] for j in range(n)] for i in range(n)]
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
                    path[i][j] = path[i][k] + path[k][j][1:]
    start = s["p"]
    todo = s["todo"][:]
    order = []
    frames = []

    def cost(seq):
        return sum(d[i][j] for i, j in zip([start] + list(seq), seq))

    if m == "Exact":
        order = list(min(permutations(todo), key=cost))
    elif m == "Random":
        order = Random(s["seed"]).sample(todo, len(todo))
    else:
        while todo:
            j = min(todo, key=d[order[-1] if order else start].__getitem__)
            order.append(j)
            todo.remove(j)
        if m == "2-opt":
            while True:
                new = min(
                    [order]
                    + [
                        order[:i] + order[i:j][::-1] + order[j:]
                        for i in range(len(order))
                        for j in range(i + 2, len(order) + 1)
                    ],
                    key=cost,
                )
                if cost(new) >= cost(order):
                    break
                order = new
    route = [start]
    total = 0
    for stop in order:
        if d[route[-1]][stop] >= 9999:
            total = 9999
            break
        for j in path[route[-1]][stop][1:]:
            total += w[route[-1]][j]
            route.append(j)
            frames.append(
                dict(
                    path=route.copy(),
                    i=j,
                    why=f'{m} · drive to {j} · cumulative cost {total} · fuel left {s["fuel"]-total}',
                )
            )
    ok = total <= s["fuel"]
    frames.append(
        dict(
            path=route,
            why=(
                "Disconnected road network."
                if total == 9999
                else f"Visit {order} for {total} fuel. "
                + ("Feasible." if ok else "Insufficient fuel.")
            ),
        )
    )
    return dict(
        frames=frames,
        path=route,
        stats=dict(
            cost=total if total != 9999 else -1,
            feasible=int(ok),
            stops=len(set(route) & set(s["todo"])),
        ),
    )
