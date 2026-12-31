# Decisions and independent exploration

## Local architecture

React keeps a manual board separate from the trace. A plain SVG graph gives each road an editable weight. CSS Grid handles small discrete boards without a physics engine. This reduces dependencies but limits animated movement. A prebuilt Vite bundle removes Node from classroom setup. Version 2.0 also uses React state, SVG and local mission logic for responsive controls. FastAPI lets students use the same Python algorithms in benchmark scripts and in the browser. SQLite supports a single laptop with no database service. It does not authenticate profiles.

## Two investigations

1. [Playwright video and browser contexts](https://playwright.dev/python/docs/videos). Browser tests check controls, reload persistence and widths that Python tests cannot see. Recording requires closing the browser context. The system Chromium launcher had no binary, so the test environment used a separate headless Chromium executable. Browser testing costs extra setup and is not required to play.
2. [FastAPI TestClient](https://fastapi.tiangolo.com/tutorial/testing/). In-process HTTP tests cover all dispatch methods and invalid requests. They cannot show layout or real browser failures. The pinned stack prints a Starlette deprecation warning. Reassess the test transport on upgrade.

## Additional technique

The mastery model in frontend/learning.js uses a prior of 0.25, slip 0.1, guess 0.2 and learning transition 0.1. Apply Bayes for the observed result, then add 10% of remaining unlearned probability. The parameters are assumptions. The test contrasts a fixed next item with a missed later topic. It does not measure real learning. Anonymous profiles do not follow a learner between devices.

The [OSPilot reference](https://github.com/omerfarooq223/ospilot-agent) informed the problem, demonstration, setup, evidence and team sections. This project has independent code and uses classroom simulations only.
