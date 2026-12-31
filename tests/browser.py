"""Run against a clean local demo server. Use a disposable database."""

import os
from playwright.sync_api import sync_playwright

base = os.getenv("CQ_URL", "http://127.0.0.1:8000")
paths = "maze-escape territory-wars sudoku-master ai-detective robot-rescue logic-mystery island-survival smart-delivery".split()


def check(p):
    b = p.chromium.launch(executable_path=os.getenv("CHROME"))
    page = b.new_page(viewport={"width": 1366, "height": 768})
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)

    def click(t):
        page.get_by_text(t, exact=True).first.click()

    for width in [1366, 390]:
        page.set_viewport_size({"width": width, "height": 800})
        for k, slug in enumerate(paths):
            page.goto(base + "/ai/" + slug)
            page.wait_for_selector(".board")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                slug,
                width,
            )
            click("Watch AI")
            page.wait_for_selector('[aria-label="Timeline"]')
            page.locator('[aria-label="Timeline"]').press("End")
            click("Return to play")
            click("Hint")
            page.wait_for_function(
                "document.querySelector('[role=status]').textContent.length>0"
            )
            click("Compare strategies")
            page.wait_for_selector("table")
            if k in (0, 1, 4, 6):
                page.locator(".grid button").nth([1, 1, 0, 0, 15, 0, 21, 0][k]).click()
            if k == 2:
                page.locator(".grid .blank").first.click()
                page.keyboard.press("1")
            if k == 3:
                click("1 · Badge scan")
                click("Ari")
            if k == 5:
                page.locator(".rule").filter(has_text="Power + Badge").first.click()
            if k == 7:
                page.locator('[aria-label="Stop 1"]').click()
            if page.locator(".result").count():
                click("Review board")
            click("Restart")
            page.wait_for_selector(".board")
            print(width, slug, "ok", flush=True)
    for slug in [
        "",
        "ai",
        "categories",
        "dashboard",
        "progress",
        "settings",
        "learn",
        "teacher",
        "about",
        "arena",
        "achievements",
        "benchmarks",
        "leaderboard",
    ]:
        page.goto(base + "/" + slug)
        page.wait_for_selector("footer")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), slug
    page.goto(base + "/learn")
    click("Start quiz")
    page.locator(".box button").nth(1).click()
    assert not errors, errors
    b.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        check(p)
