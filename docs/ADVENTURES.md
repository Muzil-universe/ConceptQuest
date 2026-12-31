# ConceptQuest 2.0 · adventure guide

Open Adventures and select a mission. All missions are available from the start for classroom use. A completed adventure grants 50 XP once per mission and nickname. An assisted adventure does not change the independent mastery estimate. Critical controls work with a mouse or touch. Press V for AI vision and Escape to pause. The two movement games also support arrow keys and WASD. The compass route is advice, not invulnerability.

| Mission series | Play | Inspect | Failure |
|---|---|---|---|
| Shadow Escape | Take every yellow card to the green lock. Space spends a shield. Striped pads hide the runner. | V reveals planned drone paths, approach methods and expanded nodes. | Third collision or expired countdown |
| Lost Island | Walk over logs, rope, water and fruit, then reach the sailboat. Space uses spare wood to shelter. | Show route, then V to see expected cost and utility. Storms increase consumption. | Food or water depleted |
| The Missing Professor | Inspect room markers. Cross-check the map with verified locations. Select guide and site. | The camera is uncertain. Interviews and location clues eliminate inconsistent assignments. V shows the remaining hypotheses. | Incorrect final theory |
| Kingdom of Minds | Choose a lane then advance, charge, fortify or mine. The blue side receives more income. | V shows each red action's backed-up score. Inspect cutoff counts at level 3. | Castle falls or less health at the round limit. Equal health draws. |

## Decision models

The adventure source lives in frontend/adventure. The lab continues to use backend modules. The two layers share navigation and the result service.

- worlds.js search ranks by distance traveled for BFS, by Manhattan distance for Greedy and by the sum for A*. The implementation sorts a small frontier. Drones detect the runner by graph distance. Hidden players leave a last-known target. At one AI tick per second this is an arcade model, not a continuous physics simulation.
- worlds.js advice projects weather probability forward. If current rain probability is p, the next is 0.55p plus (1−p) times the clear-to-storm probability. Expected resource cost is one plus storm probability per unprotected step. A* routes to individual targets. The companion scores their gain against cost and shortage risk. It does not solve an entire resource-constrained MDP. Use Robot Rescue in the Lab for Bellman updates.
- strategy.js deductions enumerates 24 permutations of four sites and four candidate guides. Hard evidence filters assignments. The noisy face match weights consistent worlds by 0.7 or 0.1 before normalization. This is an authored puzzle, not a real identification model. Three cases share the same mechanics. The solution is present in local source.
- strategy.js plan applies minimax with alpha-beta cutoffs at depths 1 through 3. Each root action gets a fresh window for exact score comparisons. The heuristic favors red castle health, gold, defenses and position. Both sides can mine. The blue side’s larger initial health and income are deliberate balancing choices.
- play.tsx runs the interface and stores unfinished adventures in browser local storage by profile, mission and level. Resume in the same browser on the same local address. Clearing browser data erases those checkpoints. Completed wins use the existing SQLite event service. In-progress lab boards reset on refresh.
- result.tsx renders the outcome and final elapsed time. The Lab samples duration at the terminal move and clears the repeating timer. Adventures pause on tab hiding and stop on terminal state. The seconds counter is a gameplay timer, not a precision stopwatch. Viewing a solver trace alone is not a completed round.

## Reproducible evaluation

Run `node benchmarks/adventure.mjs` using Node 24 at the root. Inspect benchmarks/adventure.json.

| Mission level | Utility wins / 100 | Random wins / 100 | Minimax nodes | Pruned search nodes |
|---|---:|---:|---:|---:|
| 1 | 98 | 0 | 67 | 67 |
| 2 | 73 | 0 | 1019 | 1019 |
| 3 | 70 | 0 | 8748 | 4552 |

Island uses paired seeds 1–100 with the same random weather stream and a 70-action cap. Random walking is a weak baseline. The results describe simulated policies, not student performance. Kingdom sums nodes after each possible opening blue action. Independent root windows mean shallow searches see no saving. The deepest setting saved 4,196 visits. The mystery trace goes from 96 to 96, 24, 6, 2 and 1 possible worlds after camera, map, laboratory, café and courtyard. The camera only reweights. Drone comparisons measure initial routes from spawn points to the starting player, not pursuit success.
