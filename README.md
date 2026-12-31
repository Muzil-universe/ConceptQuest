# ConceptQuest 2.0 · Adventures and AI Learning Lab

Students can memorize a search formula without seeing how it changes a decision. In this local teaching lab, play a board, make a prediction, inspect the solver trace and compare competing strategies on identical inputs.

![Arcade home](docs/home.png)

## Start in under three steps

Extract the whole ZIP first. Use Python 3.12 with pip and internet for the first setup. After installation the arcade runs offline. The compiled web client is included.

- Windows — double-click **setup.bat**, then **start.bat**. If the browser does not open, visit http://127.0.0.1:8000. Keep the console open. Ctrl+C stops the server.
- macOS or Linux — run `sh setup.sh` and `sh start.sh` in this folder.
- Manual fallback — run `python -m pip install -r requirements.txt` in an activated environment, then `python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000`. Use another port if occupied.

## Play version 2.0

Select an adventure on Home. Choose a mission, then Start mission. Press V to inspect AI decisions. Escape pauses an adventure. Open AI Learning Lab in the sidebar for the original eight challenges. Every finished manual round shows its outcome and stops its timer. See [game guide and measurements](docs/ADVENTURES.md).

If updating a local checkout, preserve your existing .git directory and local contributions. Read UPDATE.md before importing files.

## Try the AI Learning Lab

1. Open Maze Escape with seed 1 and medium difficulty. Move along the upper edge with the arrow keys. Restart to reset your position.
2. Choose Watch AI. Pause the timeline on any node. Explain why f equals g plus h. Return to play and compare strategies. BFS takes 16 moves for 48 energy. A* spends 16.
3. Set the brush to Wall. Block the cells immediately right and below the starting cell. Watch AI again. An empty frontier proves the goal is unreachable.
4. Open Battle arena and run ten Territory Wars trials. Check the win rate alongside node count. The two searches agree on evaluation at equal depth.
5. Use Learning center to answer a short quiz. Completed results survive a refresh. Settings switches local profiles. Only the first recorded result per quiz item or game/level/seed counts, including losses. Start a new seed to earn more XP.

The six other subjects are previews. Games use a mouse or touch. Maze, Sudoku and the two survival boards also accept keyboard input. Projector hides navigation. The classes are fictional and all game data are synthetic.

## Inspect or modify

- React + TypeScript source and production build live in frontend. The UI uses CSS, Lucide icons, SVG and bundled fonts. For development use Node 24, run `npm ci` in frontend, then `npm run dev` with the API running. Rebuild with `npx tsc` and `npm run build`.
- Python engines and FastAPI live in backend. Visit /docs for API exploration while online. GET /api/health checks startup. POST /api/new with {"k":0,"seed":1,"level":1}. Send the returned s with k and m to POST /api/solve. For example m can be "A*".
- Run `python -m pytest -q` and `python -m benchmarks.run_all` from this root after activating the environment. The latter replaces the experimental CSVs and summary. See [tests](TEST_REPORT.md).
- SQLite stores only local nicknames and recorded outcomes in progress.sqlite. Do not expose the server publicly. Client state is trusted for classroom play. No real accounts, academic grades or sensitive records belong here. Set CQ_DB in your shell to use another file.
- Read [workflow](FLOW.md), [course mapping](AI_CONCEPT_MAPPING.md), [measurements](EVALUATION.md), [decisions](DECISIONS.md), [AI record](AI_USAGE.md), [viva](VIVA_PREPARATION.md) and [submission checks](CCP_CHECKLIST.md). Third-party notices are under docs.

The team must complete CONTRIBUTING.md and verify the remote repository and the assessment evidence. A ZIP alone does not establish individual authorship.
