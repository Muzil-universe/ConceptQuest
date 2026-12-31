from backend.core import methods, measure, fresh
from pathlib import Path
import csv, statistics, sys, platform, json

names = [
    "Maze Escape",
    "Territory Wars",
    "Sudoku Master",
    "AI Detective",
    "Robot Rescue",
    "Logic Mystery",
    "Island Survival",
    "Smart Delivery",
]
root = Path(__file__).resolve().parent
report = [
    "# Experimental results",
    "",
    platform.platform(),
    sys.version,
    "",
    "Ten medium boards per game, seeds 1 through 10. Arithmetic means except for the final two timing columns. Time in milliseconds includes Python trace construction, excluding network and animation. Each territory match alternates the candidate side by seed against greedy, counting only candidate nodes but timing the entire match. Investigation time covers the final posterior only. Binary outcomes are fractions. Investigations use three or four?".replace(
        "Investigations use three or four?", "Four clues per investigation."
    ),
]
for k, name in enumerate(names):
    rows = []
    table = []
    for seed in range(1, 11):
        board = fresh(k, seed)
        for m in methods[k]:
            rows.append(dict(seed=seed, method=m, **measure(k, board, m)))
    with (root / f"{k}.csv").open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=rows[0])
        w.writeheader()
        w.writerows(rows)
    for m in methods[k]:
        group = [x for x in rows if x["method"] == m]
        times = [r["ms"] for r in group]
        table.append(
            dict(
                method=m,
                **{
                    x: round(statistics.mean(r[x] for r in group), 4)
                    for x in list(rows[0])[2:]
                },
                median_ms=round(statistics.median(times), 4),
                sd_ms=round(statistics.stdev(times), 4),
            )
        )
    report += [
        "",
        "## " + name,
        "",
        " | ".join(table[0]),
        " | ".join(["---"] * len(table[0])),
    ] + [" | ".join(map(str, row.values())) for row in table]
report += [
    "",
    "## Interpretation",
    "",
    "Read cost alongside expanded cells. Equal move counts can conceal expensive terrain. At equal depth pruning should preserve game scores. MRV can reduce assignments but adds domain checks. Information gain targets uncertainty, which does not guarantee a correct accusation. Rescue compares realized rewards under slippage. Island heuristics use local sensing. An exact order is practical only for small delivery sets. No student learning improvement is inferred from these simulations. The generator guarantees a cheap maze perimeter, so results do not represent arbitrary maps.",
]
(root.parent / "EVALUATION.md").write_text("\n".join(report), encoding="utf8")
