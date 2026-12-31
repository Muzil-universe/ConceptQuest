# Specification

A student chooses one of eight AI challenges, a seed and difficulty. The student edits the problem where supported or takes legal actions, observes feedback and chooses a strategy. An instructor needs fresh inputs and repeatable comparisons on a single laptop.

## Acceptance conditions

- Every game admits a playable round, computer reasoning, outcome and same-input comparisons. Browser tests cover round completion and replay separately.
- A weighted path must match UCS cost under A*. Disconnected inputs return an explanation. Equal-depth minimax and pruning agree.
- Generated Sudoku puzzles admit exactly one solution. Bayesian probabilities sum to one. A one-step guaranteed rescue is worth 100. A fact cycle alone proves nothing.
- Repeated results do not increase XP twice. The app needs no cloud model. Local storage must exclude credentials.
- Complexity bounds include at most 13×13 maze cells, depth four for game trees, 30,000 Sudoku search calls, 25 battery levels and seven delivery stops.
