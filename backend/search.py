from heapq import heappush, heappop
from math import inf


def neighbors(i, n):
    return [
        j
        for j in (i + 1, i + n, i - 1, i - n)
        if 0 <= j < n * n and distance(i, j, n) == 1
    ]


def distance(a, b, n):
    return abs(a % n - b % n) + abs(a // n - b // n)


def maze(s, m):
    a, n, start, end = (s[k] for k in ("a", "n", "p", "goal"))
    q = [(0, 0, start, 0)]
    parent = {start: None}
    cost = {start: 0}
    closed = []
    frames = []
    count = 0
    peak = 1
    while q:
        _, _, i, g = heappop(q)
        if i in closed or g != cost[i]:
            continue
        closed.append(i)
        if i != end:
            for j in neighbors(i, n):
                if not a[j] or j in closed:
                    continue
                ng = g + a[j]
                if j in cost and (m not in ("A*", "UCS") or cost[j] <= ng):
                    continue
                count += 1
                cost[j] = ng
                parent[j] = i
                h = distance(j, end, n)
                priority = {
                    "BFS": count,
                    "DFS": -count,
                    "UCS": ng,
                    "Greedy": h,
                    "A*": ng + h,
                }[m]
                heappush(q, (priority, count, j, ng))
        peak = max(peak, len(q))
        h = distance(i, end, n)
        front = list(
            dict.fromkeys(
                j for _, _, j, d in sorted(q) if j not in closed and d == cost[j]
            )
        )
        frames.append(
            dict(
                i=i,
                seen=closed.copy(),
                front=front,
                why=f"Expand {i} from {parent[i]}. g = {g}, h = {h}, f = {g+h}. Next frontier cells {front[:6]}",
                code={
                    "BFS": "pop oldest",
                    "DFS": "pop newest",
                    "UCS": "pop min(g)",
                    "A*": "pop min(g + h)",
                    "Greedy": "pop min(h)",
                }[m],
            )
        )
        if i == end:
            break
    path = []
    if end in closed:
        j = end
        while j != None:
            path.insert(0, j)
            j = parent[j]
    frames[-1].update(
        path=path,
        why=(
            f"Goal reached in {len(path)-1} moves for {cost[end]} energy."
            if path
            else "No route. The frontier is empty."
        ),
    )
    return dict(
        frames=frames,
        path=path,
        stats=dict(
            cost=cost[end] if path else -1,
            steps=max(0, len(path) - 1),
            expanded=len(closed),
            peak=peak,
        ),
    )


def legal(a, t):
    return [
        i for i, x in enumerate(a) if not x and any(a[j] == t for j in neighbors(i, 5))
    ]


def territory(s, m):
    a = s["a"][:]
    w = s["w"]
    t = s["turn"]
    nodes = cuts = 0
    frames = []
    moves = legal(a, t)
    if not moves:
        return dict(
            frames=[dict(why="No move. Pass to opponent.")],
            move=None,
            stats=dict(nodes=0, cuts=0),
        )
    if m in ["Random", "Greedy"]:
        import random

        j = (
            random.Random(s["seed"] + sum(bool(x) for x in a)).choice(moves)
            if m == "Random"
            else max(moves, key=w.__getitem__)
        )
        return dict(
            move=j,
            frames=[dict(i=j, why=f"{m} picks cell {j} worth {w[j]} points.")],
            stats=dict(nodes=1, cuts=0),
        )

    def visit(player, d, lo, hi, depth):
        nonlocal nodes, cuts
        nodes += 1
        actions = legal(a, player)
        other = legal(a, -player)
        if not d or not (actions or other):
            score = sum(x * y for x, y in zip(a, w)) * t
            us, them = (actions, other) if player == t else (other, actions)
            return (
                10 * score
                + len(us)
                - len(them)
                + sum(w[j] for j in us)
                - sum(w[j] for j in them),
                None,
            )
        if not actions:
            return visit(-player, d, lo, hi, depth)
        best = -inf if player == t else inf
        choice = None
        for k, i in enumerate(actions):
            a[i] = player
            v, _ = visit(-player, d - 1, lo, hi, depth + 1)
            if v > best if player == t else v < best:
                best = v
                choice = i
            if player == t:
                lo = max(lo, best)
            else:
                hi = min(hi, best)
            prune = m == "Alpha-beta" and hi <= lo
            if prune:
                cuts += len(actions) - k - 1
            if depth < 2:
                frames.append(
                    dict(
                        i=i,
                        a=a.copy(),
                        depth=depth,
                        score=v,
                        code="MAX" if player == t else "MIN",
                        why=f"Cell {i} → {v}. Best {best}, α {lo}, β {hi}. "
                        + (f"Skip {len(actions)-k-1} branches." if prune else ""),
                    )
                )
            a[i] = 0
            if prune:
                break
        return best, choice

    val, j = visit(t, s["depth"], -inf, inf, 0)
    frames.append(
        dict(
            i=j,
            a=a,
            why=f"Choose {j} with backed-up value {val}. Score difference counts ×10, plus mobility and available tile advantage.",
        )
    )
    return dict(move=j, frames=frames, stats=dict(nodes=nodes, cuts=cuts, value=val))
