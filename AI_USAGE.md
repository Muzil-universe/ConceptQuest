# Development record

ChatGPT Work with Codex generated the implementation, tests, technical documentation and automated browser walkthrough. The image generation tool created the eight-panel artwork used by the cards. There is no hosted inference call during play.

Representative instructions from the supplied specification included “Implement core course algorithms from scratch in Python”, “Do not hardcode benchmark results” and “Test algorithms and gameplay with real inputs”. The build began with solver traces, followed by API integration, interactive boards, browser tests and evaluation.

The initial maze generator always left a cheap perimeter. Trial inspection exposed identical A* costs across seeds. The revised generator retains the weighted teaching case at seed 1 and carves varied corridors for the other seeds. The first Chromium wrapper pointed at a missing binary. The browser tests were executed with another Chromium executable. Type checking exposed a navigation union and missing CSS typing. A client configuration and navigation annotation corrected those errors.

Verification included solver equivalence, explicit examples, isolated SQLite inserts, production build, browser controls, terminal rounds, persistence and fixed-seed comparison. These checks do not certify individual student understanding. Team members should record their own review, subsequent prompts, corrections and evidence here.

## Version 2.0

The follow-up request was to add four adventure games and preserve eight labs with clear results and frozen timers. Codex added React scenes, SVG pieces, browser-side decision engines, tests and documentation. Two generated sheets provide cover art and fictional campus backgrounds. Algorithm traces, running characters and state changes are controlled by the application. Testing exposed a difficult island route with poor water access. Changes to supplies and placements were checked against fixed-seed trials. The browser script initially selected the interview button instead of the similarly named theory option. The final test addresses the theory panel explicitly.
