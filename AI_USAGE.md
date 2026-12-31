# Development record

ChatGPT Work with Codex generated the implementation, tests, technical documentation and automated browser walkthrough. The image generation tool created the eight-panel artwork used by the cards. There is no hosted inference call during play.

Representative instructions from the supplied specification included “Implement core course algorithms from scratch in Python”, “Do not hardcode benchmark results” and “Test algorithms and gameplay with real inputs”. The build began with solver traces, followed by API integration, interactive boards, browser tests and evaluation.

The initial maze generator always left a cheap perimeter. Trial inspection exposed identical A* costs across seeds. The revised generator retains the weighted teaching case at seed 1 and carves varied corridors for the other seeds. The first Chromium wrapper pointed at a missing binary. The browser tests were executed with another Chromium executable. Type checking exposed a navigation union and missing CSS typing. A client configuration and navigation annotation corrected those errors.

Verification included solver equivalence, explicit examples, isolated SQLite inserts, production build, browser controls, terminal rounds, persistence and fixed-seed comparison. These checks do not certify individual student understanding. Team members should record their own review, subsequent prompts, corrections and evidence here.
