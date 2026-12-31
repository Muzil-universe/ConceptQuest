# Course mapping

| Game | Topic and function | Input → evidence | Baseline and test in tests/test_core.py |
|---|---|---|---|
| Maze Escape | Search · search.maze | Terrain → path, frontier, g/h/f | BFS vs UCS and A* · test_search |
| Territory Wars | Adversarial · search.territory | Ownership and weights → backed-up move | Greedy, minimax, pruning · test_minimax |
| Sudoku Master | CSP · puzzles.sudoku | Clues → assignments and reversals | Naive vs MRV · test_unique |
| AI Detective | Probability · puzzles.detective | Binary clues → posterior, information gain | Fixed vs random vs gain · test_bayes |
| Robot Rescue | MDP · world.rescue | Charge, slips, reward → policies | Shortest route vs value iteration · test_bellman |
| Logic Mystery | Knowledge · puzzles.logic | Positive facts and explicit ! literals → proof | Forward vs backward · test_rules |
| Island Survival | Agents · world.island | Visible neighbors and beacon → actions | Random vs utility · test_island |
| Smart Delivery | Search and optimization · world.delivery | Road costs and stops → route | Greedy vs exact · test_delivery |

All modules above live under backend. See backend/core.py for the seeded comparisons. The search variants form one course topic. Seven distinct families are covered. The lecture-scale scenarios demonstrate algorithms, not predictions about actual rescue or investigations.

## Worked examples

- Seed 1, medium maze. At cell 0 the target is 8 columns and 8 rows away. Priority is 0 + 16. Entering the first cell to the right spends one and leaves 15.
- A candidate node whose parent can guarantee 8 cannot improve that bound if MIN can force 3. Inspect red after a move. Only two plies appear in the branch inspector. The counters cover the full search.
- The Bayes test uses uniform priors and likelihoods 0.2, 0.3, 0.4 and 0.1. Their weighted sum is 0.25 and the third posterior is 0.4.
- The island agent maximizes rescue success with diminishing supplies. Its sensors expose neighbors, own resources and the beacon. Actions move or wait. Agent policies choose moves only. Weather costs energy every third charge level.

The four additional games integrate multiple concepts per world. See [adventure guide](docs/ADVENTURES.md) for module names, decision rules, outcomes and comparisons. The executable checks live in frontend/adventure/campaign.test.js and tests/adventures.py.
