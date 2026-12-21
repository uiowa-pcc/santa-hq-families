"""Anonymous public wish-list usability check with fictional data.
Run from the repository root: python ux-review/public-wishlist-mobile.py /path/to/chromium
No real accounts, published lists or gift claims are used.
"""
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4
import sys
from playwright.sync_api import sync_playwright, expect

fixture = {
    "children": [{"id":"1","name":"Poppy","icon":"elf-lilac-girl"},
                 {"id":"2","name":"Finn","icon":"elf-green-boy"}],
    "profiles": [{"id":"1","guideInterests":[{"label":"Skating"}],
                  "guideColors":[{"label":"Lavender"}],"clothingSize":"6"}],
    "ideas": [{"id":"paint","recipient":"1","name":"Watercolors","link":"https://example.org/gift","price":18},
              {"id":"book","recipient":"1","name":"Storybook"},
              {"id":"blocks","recipient":"2","name":"Blocks"}],
    "bag": [{"id":"pajamas","recipient":"1","name":"Holiday pajamas"}]
}

def run(browser, width):
    claims = {}
    errs = []
    def serve(route):
        url = urlsplit(route.request.url)
        if url.hostname != "santa.test":
            return route.abort()
        if url.path == "/api/public/list":
            return route.fulfill(json={"list":fixture,"claims":[{"gift_id":g} for g in claims],
                                       "versions":{g:v["version"] for g,v in claims.items()}})
        if url.path == "/api/public/claim":
            gift = route.request.post_data_json["giftId"]
            if gift in claims:
                return route.fulfill(status=409,json={"error":"Already claimed"})
            claims[gift] = {"version":uuid4().hex,"token":uuid4().hex}
            return route.fulfill(json=claims[gift])
        if url.path == "/api/public/unclaim":
            payload = route.request.post_data_json
            gift = payload["giftId"]
            if not gift in claims or payload["token"] != claims[gift]["token"]:
                return route.fulfill(status=403,json={"error":"This claim is not yours"})
            claims.pop(gift)
            return route.fulfill(json={"ok":True})
        file = Path(url.path.lstrip("/") or "family.html")
        return route.fulfill(path=file) if file.is_file() else route.abort()
    def page():
        c = browser.new_context(viewport={"width":width,"height":740},is_mobile=True,has_touch=True,service_workers="block")
        c.route("**/*",serve)
        p = c.new_page()
        p.on("pageerror",lambda err:errs.append(str(err)))
        p.goto("https://santa.test/family.html#list=fictional-review")
        p.wait_for_selector("[data-guide-recipient='2']")
        return p
    first=page()
    expect(first.locator("[data-guide-recipient]")).to_have_count(2)
    expect(first.locator("[data-guide-claim='paint']")).to_have_count(1)
    expect(first.locator("[data-guide-claim='blocks']")).to_have_count(1)
    assert first.evaluate("document.documentElement.scrollWidth<=innerWidth")
    first.locator("[data-guide-child='2']").click()
    assert first.evaluate("location.hash")== "#list=fictional-review"
    expect(first.locator("[data-guide-claim='blocks']")).to_be_visible()
    first.locator("[data-guide-child='1']").click()
    first.locator("[data-guide-claim='paint']").click()
    first.locator("#claim-dialog input").fill("Guest")
    first.locator("#claim-dialog .fg-shop").click()
    expect(first.locator("[data-guide-undo='paint']")).to_be_visible()
    expect(first.locator(".fg-my-claims [data-guide-gift-id='paint']")).to_be_visible()
    second=page()
    expect(second.locator("[data-guide-claim='paint']")).to_have_count(0)
    expect(second.locator("[data-guide-undo='paint']")).to_have_count(0)
    second.locator("[data-guide-recipient='1'] .fg-already-covered summary").click()
    expect(second.locator(".fg-already-covered [data-guide-gift-id='paint']")).to_be_visible()
    expect(second.locator(".fg-already-covered [data-guide-gift-id='pajamas']")).to_be_visible()
    first.reload()
    expect(first.locator("[data-guide-undo='paint']")).to_be_visible()
    first.locator("[data-guide-undo='paint']").click()
    expect(first.locator("[data-guide-claim='paint']")).to_be_visible()
    first.locator("[data-guide-recipient='1'] .fg-about summary").click()
    expect(first.locator(".fg-interests")).to_contain_text("Skating")
    assert first.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errs, errs
    first.context.close()
    second.context.close()
    print(f"PASS: external wish list {width}px, jump, anonymous claim, other visitor covered, scoped undo, profile details")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=sys.argv[1],args=["--no-sandbox"])
    for width in [320,390]: run(browser,width)
    browser.close()
