"""Interactive smoke checks. Launch against disposable profile data."""

from tests.browser import base
from playwright.sync_api import sync_playwright
import os

slugs = ["shadow-escape", "lost-island", "missing-professor", "kingdom-of-minds"]


def check(p):
    b = p.chromium.launch(executable_path=os.getenv("CHROME"))
    t = b.new_page(viewport={"width": 1366, "height": 830})
    t.set_default_timeout(3800)
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))

    def click(x):
        t.get_by_text(x, exact=True).first.click()

    def begin(i):
        t.goto(base + "/adventures/" + slugs[i])
        t.evaluate("localStorage.clear()")
        t.reload()
        click("Start mission")

    def verify(status):
        t.wait_for_selector(".result." + status)
        stamp = t.locator(".chrono").inner_text()
        t.wait_for_timeout(1300)
        assert t.locator(".chrono").inner_text() == stamp
        print(status, stamp, flush=True)

    for i in range(4):
        begin(i)
        click("AI vision")
        click("Pause")
        click("Resume")
        t.wait_for_timeout(1150)
        if i == 0:
            t.keyboard.press("Space")
            for c in "ssdssasswwdwwddddwwddddddd":
                t.keyboard.press(c)
        if i == 1:
            for j in range(30):
                if t.locator(".result").count():
                    break
                t.keyboard.press("d" if j % 2 == 0 else "a")
        if i == 2:
            for name in ["Study", "Laboratory", "Library", "Café", "Courtyard"]:
                t.locator(".rooms button").filter(has_text=name).click()
                t.locator(".inspect").click()
            t.locator(".suspects button").nth(1).click()
            t.locator(".ad select").select_option("0")
            click("Submit theory")
        if i == 3:
            for action in [1, 1, 0, 1]:
                t.locator(".orders button").nth(action).click()
        verify("lost" if i == 1 else "won")
        click("Try again" if i == 1 else "Play again")
        assert t.locator(".chrono").inner_text() == "00:00"
    t.set_viewport_size({"width": 390, "height": 820})
    for i in range(4):
        begin(i)
        assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"), slugs[i]
        click("Pause")
        t.reload()
        t.get_by_text("Continue ·", exact=False).first.click()
        t.wait_for_selector(".stage")
        print(slugs[i], "mobile and resume ok", flush=True)
    assert not errors, errors
    b.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        check(p)
