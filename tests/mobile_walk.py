"""Run against the local production preview with Python Playwright installed."""
import argparse
from playwright.sync_api import sync_playwright, expect


def test_walk(browser, url, width, height):
    context = browser.new_context(viewport={"width": width, "height": height},
                                  device_scale_factor=2, is_mobile=True, has_touch=True)
    # Silence the automated session while still exercising playback controls.
    context.add_init_script("""new MutationObserver(() => {
        document.querySelectorAll('audio').forEach(track => { track.muted = true })
    }).observe(document, {childList: true, subtree: true})""")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(60000)
    page.goto(url)
    page.get_by_role("button", name="Enter the Celebrations").tap()
    expect(page.locator("section")).to_have_count(0)
    expect(page.locator(".stage.ready canvas")).to_be_visible()

    def settled(scene):
        page.wait_for_function("""scene => document.querySelector('main').classList.contains('c'+scene)
            && Number(document.querySelector('.copy').style.opacity) > .99""", arg=scene)

    def advance(scene):
        page.locator("footer .next").tap()
        settled(scene)
        print("scene", scene, flush=True)

    advance(1)
    page.locator("footer .next").tap()
    expect(page.locator(".delivery,.lite .scratch")).to_be_visible()
    if page.locator(".delivery").count():
        card = page.locator(".scratch").bounding_box()
        assert page.locator(".delivery").bounding_box()["y"] >= card["y"] + card["height"]
    # Exercise native document scrolling separately from the footer controls.
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight - innerHeight)")
    settled(10)
    page.locator("footer .next").tap()
    page.locator(".enter").tap()
    advance(1)
    advance(7)
    advance(8)
    photo = page.get_by_role("button", name="See the full photograph")
    photo.tap()
    expect(page.locator("dialog .portraitFull")).to_be_visible()
    page.get_by_role("button", name="Close", exact=True).tap()
    for scene in (2, 3, 4, 5, 6, 9, 10):
        advance(scene)
    page.set_viewport_size({"width": height, "height": width})
    settled(10)
    contact = page.get_by_role("button", name="Confirm attendance")
    bounds = contact.bounding_box()
    footer = page.locator("footer").bounding_box()
    assert bounds["y"] + bounds["height"] <= footer["y"], (bounds, footer)
    contact.tap()
    expect(page.locator("dialog.rsvp")).to_be_visible()
    page.get_by_role("button", name="Close", exact=True).tap()
    page.get_by_role("button", name="Go back to entrance").tap()
    expect(page.get_by_role("button", name="Enter the Celebrations")).to_be_visible()
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("engine", choices=["chrome", "webkit"])
    parser.add_argument("--url", default="http://127.0.0.1:4173/")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = (pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
                   if args.engine == "chrome" else pw.webkit.launch())
        test_walk(browser, args.url, 390 if args.engine == "webkit" else 360, 800)
        browser.close()
        print(args.engine, "walkthrough passed", flush=True)
