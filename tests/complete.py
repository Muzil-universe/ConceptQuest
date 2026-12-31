"""Drive one complete round per title. Browser must use a disposable profile."""

import os
from playwright.sync_api import sync_playwright
from backend.core import fresh, solve
from backend.search import legal
from tests.browser import base, paths

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROME"))
    page = b.new_page(viewport={"width": 1366, "height": 768})
    page.set_default_timeout(5000)

    def cell(i):
        page.locator(".grid button").nth(i).click()

    def click(text):
        page.get_by_text(text, exact=True).first.click()

    for k, slug in enumerate(paths):
        page.goto(base + "/ai/" + slug)
        page.wait_for_selector(".board")
        s = fresh(k, 1, 0 if k == 2 else 1)
        if k == 0:
            click("Challenge A*")
            for i in solve(k, s, "A*")["path"][1:]:
                cell(i)
        if k == 1:
            for i in range(24):
                page.wait_for_function(
                    "!document.body.innerText.includes('Computing…')"
                )
                if page.locator(".board h2").count():
                    break
                page.locator(".legal").first.click()
        if k == 2:
            for i, x in enumerate(solve(k, s, "MRV")["frames"][-1]["a"]):
                if not s["a"][i]:
                    cell(i)
                    page.keyboard.press(str(x))
        if k == 3:
            click("1 · Badge scan")
            click(["Ari", "Noor", "Sam", "Kim"][s["truth"]])
        if k == 4:
            page.locator(".board input").first.press("End")
            for i in [15, 10, 5, 0, 1, 2, 3, 4]:
                cell(i)
        if k == 5:
            for f in solve(k, s, "Backward")["frames"][:-1]:
                page.locator(".rule").nth(f["i"]).click()
        if k == 6:
            for f in solve(k, s, "Utility")["frames"]:
                cell(f["i"])
        if k == 7:
            for i in solve(k, s, "Exact")["path"][1:]:
                page.locator('[aria-label="Stop ' + str(i) + '"]').click()
        page.wait_for_selector(".result")
        stamp = page.locator(".chrono").inner_text()
        page.wait_for_timeout(1200)
        assert stamp == page.locator(".chrono").inner_text()
        print(slug, page.locator(".result h2").inner_text(), flush=True)
    page.reload()
    page.wait_for_selector("header .xp")
    page.wait_for_function(
        "parseInt(document.querySelector('header .xp').innerText)>=350"
    )
    b.close()
