from math import isqrt, log2
from random import Random
from functools import lru_cache


@lru_cache
def peers(n, i):
    b = isqrt(n)
    return {
        j
        for j in range(n * n)
        if j != i
        and (
            i % n == j % n
            or i // n == j // n
            or (i % n // b, i // n // b) == (j % n // b, j // n // b)
        )
    }


def sudoku(s, m, limit=1):
    n = s["n"]
    a = s["a"][:]
    frames = []
    solutions = []
    stats = dict(calls=0, assignments=0, backtracks=0, checks=0)

    def domain(i):
        stats["checks"] += 1
        return sorted(set(range(1, n + 1)) - {a[j] for j in peers(n, i)})

    def visit():
        stats["calls"] += 1
        if stats["calls"] > 30000:
            raise ValueError("Search limit reached. Try MRV or add clues.")
        blank = [i for i, v in enumerate(a) if not v]
        if not blank:
            solutions.append(a.copy())
            return
        i = (
            min(blank, key=lambda j: len(domain(j)))
            if m.startswith("MRV")
            else blank[0]
        )
        d = domain(i)
        for x in d:
            a[i] = x
            stats["assignments"] += 1
            if len(frames) < 350 and limit == 1:
                frames.append(
                    dict(
                        a=a.copy(),
                        i=i,
                        why=f"Cell {i} allows {d}. Try {x}.",
                        code="assign(variable, value)",
                    )
                )
            if m not in ["Forward", "MRV + propagation"] or all(
                a[j] or domain(j) for j in peers(n, i)
            ):
                visit()
            if len(solutions) >= limit:
                return
            stats["backtracks"] += 1
            a[i] = 0
            if len(frames) < 350 and limit == 1:
                frames.append(
                    dict(
                        a=a.copy(),
                        i=i,
                        why=f"Undo {x} at {i}. No completion survived.",
                        code="backtrack()",
                    )
                )

    if all(not x or x in domain(i) for i, x in enumerate(a)):
        visit()
    frames.append(
        dict(
            a=solutions[0] if solutions else s["a"],
            why=("Valid completion." if solutions else "No solution. Undo a placement.")
            + (" Middle trace omitted." if len(frames) >= 350 else ""),
        )
    )
    return dict(
        frames=frames,
        count=len(solutions),
        stats={**stats, "solved": int(bool(solutions))},
    )


def puzzle(n, seed, hard):
    r = Random(seed)
    b = isqrt(n)
    digits = r.sample(range(1, n + 1), n)
    a = [digits[(i // n * b + i // n // b + i % n) % n] for i in range(n * n)]
    for i in r.sample(range(n * n), n * n):
        x = a[i]
        a[i] = 0
        if sudoku(dict(n=n, a=a), "MRV", 2)["count"] != 1:
            a[i] = x
        if a.count(0) >= (9 if n == 4 else 46 if hard else 34):
            break
    return a


def entropy(p):
    return -sum(x * log2(x) for x in p if x)


def detective(s, m):
    p = [0.25] * 4
    frames = []
    for i in s["used"]:
        l = s["likes"][i]
        z = sum(x * y for x, y in zip(p, l))
        j = max(range(4), key=l.__getitem__)
        old = p[j]
        p = [x * y / z for x, y in zip(p, l)]
        frames.append(
            dict(
                p=p,
                i=i,
                why=f"Suspect {j+1}: {old:.3f} × {l[j]:.2f} ÷ {z:.3f} = {p[j]:.3f}",
                code="posterior = prior × likelihood / evidence",
            )
        )
    gains = {}
    for i, l in enumerate(s["likes"]):
        if i in s["used"]:
            continue
        gain = entropy(p)
        for row in [l, [1 - x for x in l]]:
            v = [x * y for x, y in zip(p, row)]
            t = sum(v)
            gain -= t * entropy([x / t for x in v])
        gains[i] = gain
    j = (
        (
            Random(s["seed"] + len(frames)).choice(list(gains))
            if m == "Random"
            else min(gains) if m == "Fixed" else max(gains, key=gains.get)
        )
        if gains
        else None
    )
    frames.append(
        dict(
            p=p,
            i=j,
            why=(
                f"Clue {j+1} offers {gains[j]:.3f} expected bits of information."
                if j != None
                else "Evidence exhausted. Compare the posteriors."
            ),
        )
    )
    return dict(
        frames=frames,
        p=p,
        move=j,
        stats=dict(bits=round(entropy(p), 4), confidence=round(max(p), 4)),
    )


def logic(s, m):
    facts = set(s["facts"])
    rules = s["rules"]
    frames = []
    count = 0

    def fire(i):
        x, y = rules[i]
        if set(x) <= facts and y not in facts:
            facts.add(y)
            frames.append(
                dict(
                    facts=sorted(facts),
                    i=i,
                    why=" + ".join(x) + " ⇒ " + y,
                    code="facts.add(conclusion)",
                )
            )

    def prove(y, stack):
        nonlocal count
        if y in facts:
            return True
        if y in stack:
            return False
        for i, (req, out) in enumerate(rules):
            count += 1
            if out == y and all(prove(x, stack | {y}) for x in req):
                fire(i)
                return True
        return False

    if any("!" + x in facts for x in facts):
        raise ValueError("Contradictory observations")
    if m == "Backward":
        prove(s["goal"], set())
    else:
        size = -1
        while size != len(facts):
            size = len(facts)
            for i in range(len(rules)):
                count += 1
                fire(i)
    ok = s["goal"] in facts
    frames.append(
        dict(
            facts=sorted(facts),
            why="Goal proved." if ok else "Unknown. No proof follows from these facts.",
        )
    )
    return dict(
        frames=frames, stats=dict(checks=count, derived=len(frames) - 1, proved=int(ok))
    )
