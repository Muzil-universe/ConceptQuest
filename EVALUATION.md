# Experimental results

Linux-6.18.64-x86_64-with-glibc2.41
3.12.16 (main, Dec  8 2026, 22:30:23) [Clang 23.1.3 ]

Ten medium boards per game, seeds 1 through 10. Arithmetic means except for the final two timing columns. Time in milliseconds includes Python trace construction, excluding network and animation. Each territory match alternates the candidate side by seed against greedy, counting only candidate nodes but timing the entire match. Investigation time covers the final posterior only. Binary outcomes are fractions. Four clues per investigation.

## Maze Escape

method | cost | steps | expanded | peak | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | ---
A* | 18.9 | 16 | 36.4 | 15.1 | 0.2628 | 0.2565 | 0.0994
BFS | 31.8 | 16 | 62.5 | 7.9 | 0.3387 | 0.343 | 0.0712
DFS | 57.4 | 28.6 | 45.9 | 18.2 | 0.3479 | 0.355 | 0.1104
UCS | 18.9 | 16 | 56.8 | 11.7 | 0.3391 | 0.365 | 0.0786
Greedy | 32.7 | 16.2 | 19.9 | 13 | 0.107 | 0.1033 | 0.0207

## Territory Wars

method | win | draw | margin | nodes | cuts | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | --- | ---
Alpha-beta | 0.8 | 0 | 10.1 | 647 | 144 | 14.1232 | 14.057 | 3.3791
Minimax | 0.8 | 0 | 10.1 | 1026.2 | 0 | 21.9915 | 21.5108 | 5.3953
Greedy | 0.6 | 0 | 3.3 | 11.1 | 0 | 0.3297 | 0.3217 | 0.0296
Random | 0.6 | 0 | -0.3 | 11.4 | 0 | 0.396 | 0.3859 | 0.0262

## Sudoku Master

method | calls | assignments | backtracks | checks | solved | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | --- | ---
MRV + propagation | 35 | 34 | 0 | 818.7 | 1 | 1.1041 | 1.0543 | 0.1168
MRV | 35 | 34 | 0 | 676 | 1 | 0.8847 | 0.8645 | 0.0729
Forward | 36.6 | 40.1 | 6.1 | 243.2 | 1 | 0.4578 | 0.4151 | 0.081
Naive | 58.4 | 57.4 | 23.4 | 104.4 | 1 | 0.3387 | 0.2765 | 0.1722

## AI Detective

method | bits | confidence | ms | correct | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | ---
Information gain | 0.6686 | 0.8387 | 0.0178 | 0.8 | 0.0177 | 0.0003
Fixed | 0.9504 | 0.7109 | 0.0175 | 0.6 | 0.0172 | 0.0006
Random | 1.0325 | 0.7124 | 0.0223 | 0.8 | 0.0223 | 0.0002

## Robot Rescue

method | success | reward | hazards | steps | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | ---
Value iteration | 1 | 76.6 | 0.5 | 9.9 | 4.2114 | 4.1525 | 0.3202
Shortest | 1 | 70.6 | 0.7 | 10.1 | 16.7243 | 15.9869 | 3.4935
Random | 0 | -172 | 2 | 14 | 2.4947 | 2.5036 | 0.1249

## Logic Mystery

method | checks | derived | proved | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | ---
Backward | 28.9 | 6.5 | 1 | 0.0173 | 0.0163 | 0.0073
Forward | 37.5 | 6.5 | 1 | 0.013 | 0.0136 | 0.0043

## Island Survival

method | success | steps | energy | supplies | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | --- | ---
Utility | 1 | 8 | 2.8 | 21.2 | 0.0514 | 0.0458 | 0.011
Goal | 1 | 8 | 2.1 | 16.8 | 0.0425 | 0.042 | 0.002
Memory | 0.6 | 9.1 | 1.1 | 23.4 | 0.0466 | 0.048 | 0.0056
Reflex | 0.2 | 9.6 | 0.6 | 17.6 | 0.0516 | 0.0469 | 0.0141
Random | 0 | 9.2 | -0.1 | 12.8 | 0.0838 | 0.0436 | 0.1165

## Smart Delivery

method | cost | feasible | stops | ms | median_ms | sd_ms
--- | --- | --- | --- | --- | --- | ---
Exact | 20.8 | 1 | 4 | 0.0662 | 0.0576 | 0.0197
2-opt | 21.3 | 1 | 4 | 0.0544 | 0.0519 | 0.0072
Greedy | 21.3 | 1 | 4 | 0.0525 | 0.0439 | 0.0147
Random | 28.6 | 1 | 4 | 0.0498 | 0.0495 | 0.0021

## Interpretation

Read cost alongside expanded cells. Equal move counts can conceal expensive terrain. At equal depth pruning should preserve game scores. MRV can reduce assignments but adds domain checks. Information gain targets uncertainty, which does not guarantee a correct accusation. Rescue compares realized rewards under slippage. Island heuristics use local sensing. An exact order is practical only for small delivery sets. No student learning improvement is inferred from these simulations. Seed one guarantees a cheap maze perimeter, so results do not represent arbitrary maps.