# Experimental results

Linux-6.18.64-x86_64-with-glibc2.41
3.12.16 (main, Dec  8 2026, 22:30:23) [Clang 23.1.3 ]

Ten medium boards per game, seeds 1 through 10. Arithmetic means except for the final two timing columns. Time in milliseconds includes Python trace construction, excluding network and animation. Each territory match alternates the candidate side by seed against greedy, counting only candidate nodes but timing the entire match. Investigation time covers the final posterior only. Binary outcomes are fractions. Four clues per investigation.

## Maze Escape

method | cost | steps | expanded | peak | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | ---
A* | 16 | 16 | 39.9 | 16 | 0.2622 | 0.2384 | 0.0832
BFS | 48 | 16 | 69 | 8.3 | 0.3692 | 0.3564 | 0.0412
DFS | 62.4 | 35 | 44.2 | 22.6 | 0.3454 | 0.3692 | 0.0703
UCS | 16 | 16 | 60.3 | 11.4 | 0.3671 | 0.3751 | 0.0589
Greedy | 48 | 16 | 17 | 11.3 | 0.0809 | 0.0795 | 0.0044

## Territory Wars

method | win | draw | margin | nodes | cuts | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | --- | ---
Alpha-beta | 0.8 | 0 | 10.1 | 647 | 144 | 13.8644 | 13.6327 | 3.1682
Minimax | 0.8 | 0 | 10.1 | 1026.2 | 0 | 22.5876 | 21.8142 | 5.0543
Greedy | 0.6 | 0 | 3.3 | 11.1 | 0 | 0.3621 | 0.3193 | 0.1403
Random | 0.6 | 0 | -0.3 | 11.4 | 0 | 0.4035 | 0.3864 | 0.0347

## Sudoku Master

method | calls | assignments | backtracks | checks | solved | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | --- | ---
MRV + propagation | 35 | 34 | 0 | 818.7 | 1 | 1.1109 | 1.117 | 0.0593
MRV | 35 | 34 | 0 | 676 | 1 | 0.8735 | 0.848 | 0.0513
Forward | 36.6 | 40.1 | 6.1 | 243.2 | 1 | 0.4699 | 0.4319 | 0.1012
Naive | 58.4 | 57.4 | 23.4 | 104.4 | 1 | 0.3369 | 0.2797 | 0.1509

## AI Detective

method | bits | confidence | ms | correct | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | ---
Information gain | 0.6686 | 0.8387 | 0.0181 | 0.8 | 0.0176 | 0.0014
Fixed | 0.9504 | 0.7109 | 0.0184 | 0.6 | 0.0176 | 0.0023
Random | 1.0325 | 0.7124 | 0.0223 | 0.8 | 0.0222 | 0.0004

## Robot Rescue

method | success | reward | hazards | steps | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | ---
Value iteration | 1 | 76.6 | 0.5 | 9.9 | 4.58 | 4.2889 | 1.2599
Shortest | 1 | 70.6 | 0.7 | 10.1 | 16.8463 | 16.7527 | 3.2475
Random | 0 | -172 | 2 | 14 | 2.677 | 2.4156 | 0.8492

## Logic Mystery

method | checks | derived | proved | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | ---
Backward | 27.3 | 6.1 | 1 | 0.0246 | 0.0166 | 0.0198
Forward | 34.9 | 6.1 | 1 | 0.0305 | 0.0118 | 0.031

## Island Survival

method | success | steps | energy | supplies | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | ---
Utility | 1 | 8 | 2.8 | 21.2 | 0.1494 | 0.046 | 0.2956
Goal | 1 | 8 | 2.1 | 16.8 | 0.048 | 0.0422 | 0.0124
Memory | 0.6 | 9.1 | 1.1 | 23.4 | 0.0525 | 0.048 | 0.0202
Reflex | 0.2 | 9.6 | 0.6 | 17.6 | 0.0553 | 0.0473 | 0.0315
Random | 0 | 9.2 | -0.1 | 12.8 | 0.0532 | 0.0417 | 0.0356

## Smart Delivery

method | cost | feasible | stops | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | ---
Exact | 20.8 | 1 | 4 | 0.0621 | 0.0585 | 0.0084
2-opt | 21.3 | 1 | 4 | 0.0605 | 0.0536 | 0.0164
Greedy | 21.3 | 1 | 4 | 0.0454 | 0.0458 | 0.002
Random | 28.6 | 1 | 4 | 0.0529 | 0.0511 | 0.0072

## Interpretation

Read cost alongside expanded cells. Equal move counts can conceal expensive terrain. At equal depth pruning should preserve game scores. MRV can reduce assignments but adds domain checks. Information gain targets uncertainty, which does not guarantee a correct accusation. Rescue compares realized rewards under slippage. Island heuristics use local sensing. An exact order is practical only for small delivery sets. No student learning improvement is inferred from these simulations. The generator guarantees a cheap maze perimeter, so results do not represent arbitrary maps.