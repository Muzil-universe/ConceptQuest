# Technical defense workbook

Run the example before explaining it. Everyone should be able to trace a request, alter a parameter and defend a limitation.

## Search · backend/search.py

1. **What is a state?** A cell index on a fixed grid. The route itself is reconstructed through a parent map.
2. **What is the frontier?** Discovered candidates waiting to be expanded. The display removes stale entries.
3. **What does BFS guarantee?** The fewest edges on this finite unweighted graph. Weighted energy can differ.
4. **How is DFS emulated?** Negative increasing insertion counters favor the newest heap entry.
5. **Why a priority queue?** The smallest priority can be removed without scanning the whole frontier.
6. **Why UCS?** Its priority is actual accumulated cost. Nonnegative costs make a settled distance permanent.
7. **Why Manhattan distance?** Four-directional steps change just one coordinate by one. Each costs at least one.
8. **What makes a heuristic admissible?** It never exceeds the true minimum remaining cost.
9. **Is consistency important?** Yes. Here h(u) ≤ cost(u,v) + h(v). Closing a node permanently is safe for this A*.
10. **What does Greedy ignore?** Accumulated cost. Low remaining distance can conceal an expensive road.
11. **What happens on failure?** The heap empties and the path is empty. The cost sentinel is −1.
12. **Why might graph search take longer than its textbook bound?** This implementation sorts the frontier and copies trace snapshots for teaching.

## Game trees

13. **What does MAX mean?** The side whose utility the root is trying to maximize.
14. **What does MIN model?** A reply that makes the candidate outcome as poor as possible for MAX.
15. **What is a ply?** One move by one side. A reply is another ply.
16. **What is the evaluation function?** Ten times the tile score difference plus relative mobility and accessible tile values.
17. **What are alpha and beta?** Bounds from alternatives already available to maximizing and minimizing ancestors.
18. **Why prune?** Once the interval closes, unexplored alternatives cannot improve the ancestor’s choice.
19. **Does pruning change depth?** No. Compare identical depths and evaluations. Fewer visits can make deeper search practical.
20. **How is a pass handled?** If only the current side is blocked, switch players. Stop if both are blocked.
21. **What is the horizon effect?** Threats just beyond the depth limit are invisible to the evaluation.

## Constraints · backend/puzzles.py

22. **What is a CSP?** Variables, their possible values and constraints on combinations.
23. **What is a peer?** A different cell sharing a row, column or box.
24. **Why MRV?** A small domain exposes failure early.
25. **What does forward checking test?** Whether assigning a value leaves each blank neighbor at least one candidate.
26. **How does backtracking work?** Try a candidate, recurse and restore zero on failure.
27. **How do we test uniqueness?** Count solutions up to two and keep a removed clue only when exactly one survives.
28. **Why can fewer calls take more time?** Computing domains for every unassigned variable costs work at every node.
29. **Is the propagation mode full arc consistency?** No. It checks neighbors and recomputes domains. It does not implement AC-3.

## Uncertainty and decisions

30. **What is the prior?** Before evidence, each of four suspects has probability one quarter.
31. **What is a likelihood?** The probability of an observation conditioned on a candidate.
32. **How does Bayes work?** Multiply each prior by its likelihood, then divide by the sum of the products.
33. **How is a negative clue used?** Use the complement of the positive likelihood.
34. **What does entropy measure?** Expected surprise in bits using base-two logarithms.
35. **What is information gain?** Current entropy minus expected entropy after observing the clue.
36. **What assumption matters?** The generator draws observations independently given the hidden suspect and sensor model.
37. **Why can a high posterior mislead?** Several suspects can produce the same evidence.
38. **What is an MDP?** States, actions, outcome probabilities, rewards and a discount.
39. **What is the rescue state?** Position and remaining battery under fixed terrain and parameters.
40. **What is a policy?** An action for each position and remaining charge.
41. **What is the Bellman update?** Evaluate expected immediate reward plus discounted next value for each action, then maximize.
42. **Why finite horizon?** Every command consumes one charge. At zero charge a failed rescue receives a terminal penalty.
43. **Why 0.95?** An illustrative discount favoring earlier reward, not a value fitted to rescue data.
44. **What happens on a wall collision?** The robot stays in place but still spends a step.

## Rules, agents and routing

45. **Forward vs backward?** Forward derives reachable facts. Backward asks which premises support a chosen goal.
46. **How are cycles handled?** Track the current proof stack or stop when the fact set stops growing.
47. **Does an unknown statement imply its negation?** No. Explicit negative literals are separate observations.
48. **What is an agent?** A system that observes an environment and chooses actions according to a policy.
49. **What does PEAS mean?** Performance, environment, actuators and sensors. Use the island panel to give an example of each.
50. **How does a reflex agent differ from memory?** Reflex uses current observations. Memory additionally penalizes revisits.
51. **How is utility used?** Subtract distance and revisit penalties from resource gain. A local maximum may be misleading.
52. **Why Floyd–Warshall?** It provides all-pairs distances for a small road graph before comparing stop orders.
53. **How does 2-opt improve a route?** Reverse a contiguous segment and keep a strict improvement until none remains.
54. **Why cap exact delivery?** Permuting k destinations grows as k factorial.

## Engineering and evidence

55. **What is a baseline?** A simpler solution evaluated on the same problem, such as random play against the same opponent.
56. **Why fix seeds?** Inputs can be recreated. Computation times still vary with machine load.
57. **Why FastAPI?** A typed HTTP boundary reuses the same Python functions as tests and benchmarks.
58. **Why SQLite?** A local file provides durable transactions without a separate service.
59. **How does feedback work?** QuestGuide uses actual trace explanations. Mastery uses scored unassisted observations with assumed parameters.
60. **How was generated code checked?** Inspect pytest examples, run the two browser scripts and reproduce the paired benchmarks. Explain one limitation rather than asserting an unmeasured learning benefit.

## Ten live modifications

| Change | File and target | Verification |
|---|---|---|
| Change water cost | backend/core.py fresh and solve, frontend/main.tsx Game brush | Compare A* and UCS |
| Set h to zero in A* | backend/search.py maze priority | Match UCS ordering |
| Change depth | backend/core.py fresh | Inspect territory nodes |
| Change mobility coefficient | backend/search.py territory.visit | Compare matched depth values |
| Change slip probability | backend/core.py fresh | Read rescue arrows |
| Adjust terminal reward | backend/world.py rescue.reward and frontend/main.tsx Game.click | Update single-step test |
| Add a prerequisite | backend/core.py fresh logic rules | Try backward proof |
| Change revisit penalty | backend/world.py island.utility | Compare with reflex |
| Change a clue model | backend/core.py fresh likelihoods | Check posteriors sum to one |
| Add a quiz item | frontend/data.ts qs | Rebuild and play mixed exam |

## Version 2.0 live questions

61. **Why do the drones not always know my location?** Detection uses a graph-distance limit. Cover breaks detection. Each drone remembers the last observed cell.
62. **Why can a short island route be poor?** Unprotected storm steps consume two units. A detour to a spring may prevent exhaustion.
63. **Why does the camera leave 96 possible worlds?** No likelihood is zero. It changes probability without excluding any world.
64. **Why is pruning more visible at level three?** Every top-level action is independently scored. Only deeper trees expose useful internal bounds.
65. **How does the clock stop?** A terminal state disables further moves and the effect disposes of the interval. Labs retain a specific duration instead of recomputing it from wall time.
