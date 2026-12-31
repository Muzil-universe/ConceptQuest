# Verification

The build environment used Linux, Python 3.12 and Node 24. A new Python virtual environment was populated with sh setup.sh. Python tests printed a Starlette TestClient deprecation warning. Vite printed a Lucide module directive warning. Neither caused a failed check.

| Command | Observed result |
|---|---|
| python -m pytest -q | 45 passed |
| npm test in frontend | 3 passed |
| npx tsc in frontend | Passed |
| npm run build in frontend | Passed |
| python -m benchmarks.run_all | Eight CSVs, ten seeds each |
| python tests/browser.py | 8 games × 2 widths, plus navigation and quiz smoke checks |
| python -m tests.complete | Eight terminal rounds, seven wins and one territory loss, XP persisted |

The automated completion script is a QA fixture with access to hidden answers. It is not evidence of a real learner’s performance. The walkthrough recording used a separate browser profile.

## Repeat the optional browser checks

Install playwright in the testing environment and run python -m playwright install chromium. Start the application with a disposable CQ_DB file. From the root run python -m tests.complete then python tests/browser.py. The optional CHROME environment variable selects a local Chromium executable. CQ_URL overrides the default URL. These scripts create synthetic results, so do not point them at personal profiles. Browser widths were 1366 and 390 CSS pixels.

Windows scripts were inspected but could not be executed on Linux. Touch hardware, every custom board, arbitrary malicious API clients and student learning outcomes were not tested.

## Version 2.0 verification

The original three web checks are included in 15 passing Node tests. All 45 Python checks passed. TypeScript and the production build succeeded. Run npm test in frontend. A clear-weather island run, a legal keycard route, a unique reconstruction and a winning battle sequence are checked for each mission level along with failure paths. The drone route unit test checks reachability without time ticks.

Run python -m tests.adventures against a disposable local profile. Browser checks exercised the first mission per world, controlled movement, pauses, manual outcomes, retry, mobile layout at 390 pixels and checkpoint resume. The browser round tests completed every original game and checked unchanged final times after a delay. Each mission was not manually played on every device.
