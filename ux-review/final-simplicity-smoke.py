"""Mobile interaction checks for the consolidated fictional review."""
from pathlib import Path
from sys import argv
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=argv[2], args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 375, 'height': 820}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    page.set_default_timeout(8500)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(Path(argv[1]).resolve().as_uri())
    app = page.frame_locator('#app')

    def nav(name):
        app.locator('#mobileNav').get_by_role('button', name=name, exact=True).click()

    def unlock():
        gate = app.locator('.sw-access-form:visible')
        if gate.count():
            stage=gate.get_attribute('data-stage')
            gate.locator('input').first.fill('1234')
            if stage!='unlock':
                gate.locator('button[type=submit]').click()
            expect(gate).to_be_hidden()

    nav('Gifts')
    unlock()
    board = app.locator('#boardInlineAdd')
    expect(board).to_be_visible()
    app.locator('[data-action=board-add]:visible').click()
    expect(board.locator('[name=giftName]')).to_be_focused()
    expect(app.locator('#recipientQuickForm')).to_have_count(0)
    board.locator('[name=giftName]').fill('Fictional mitten kit')
    app.get_by_role('button', name='Add photo or details', exact=True).click()
    expect(app.locator('#giftName')).to_have_value('Fictional mitten kit')
    app.locator('[data-action=close]:visible').first.click()
    app.get_by_role('button', name='Scan or paste list', exact=True).click()
    scanner = app.locator('#scanReview')
    expect(scanner).to_be_visible()
    scanner.locator('textarea').fill('Craft kit\nStory puzzles')
    scanner.locator('[data-review]').click()
    expect(scanner.locator('article')).to_have_count(2)
    scanner.locator('[data-close]').click()
    app.get_by_role('button', name='Compare', exact=True).click()
    expect(app.locator('.studio-compare')).to_be_visible()
    app.locator('[data-action=board-add]:visible').click()
    expect(app.locator('#recipientQuickForm')).to_be_visible()
    app.locator('[data-action=close]:visible').first.click()

    nav('Shop')
    expect(app.locator('#shoppingQuickAdd')).to_be_visible()
    expect(app.get_by_role('button', name='Scan list', exact=True)).to_be_visible()
    nav('Plans')
    tools = app.get_by_role('navigation', name='Planner tools')
    for name in ['Calendar', 'Traditions', 'Christmas Near You', 'Christmas To-Dos', 'Christmas Memories']:
        expect(tools.get_by_role('button', name=name, exact=True)).to_be_visible()
    app.locator('[data-to-calendar=""]').click()
    expect(app.get_by_role('button', name='Keep my calendar updated')).to_be_visible()
    app.locator('dialog:visible [data-close-modal]').first.click() if app.locator('dialog:visible [data-close-modal]').count() else page.keyboard.press('Escape')
    tools.get_by_role('button', name='Traditions', exact=True).click()
    app.locator('.tr-ideas [data-tradition-action=view]').first.click()
    expect(app.get_by_text('More tradition tools', exact=True)).to_be_visible()
    expect(app.locator('.tr-schedule-other-tools')).to_be_hidden()

    page.get_by_role('button',name='Family Home',exact=True).click()
    nav('More')
    app.get_by_role('button',name='Account settings',exact=True).click()
    unlock()
    expect(app.get_by_text('Backup or export gifts',exact=True)).to_be_visible()
    expect(app.get_by_role('button',name='Backup gifts',exact=True)).to_be_hidden()
    app.get_by_text('Backup or export gifts',exact=True).click()
    expect(app.get_by_role('button',name='Backup gifts',exact=True)).to_be_visible()
    expect(app.get_by_text('Change avatar',exact=True).first).to_be_visible()

    page.get_by_role('button', name='Kids View', exact=True).first.click()
    for label in ['Santa Tracker', 'North Pole Post', 'Toy Workshop', 'Reindeer Stables', 'Santa’s House']:
        expect(app.get_by_role('button', name=label, exact=True)).to_be_visible()
    app.get_by_role('button', name='North Pole Post', exact=True).click()
    for action,heading in [('write','Write to Santa'),('draw','Draw for Santa'),('talk','Talk to Santa'),('media','Send a Photo')]:
        app.locator(f'[data-compose={action}]').click()
        expect(app.get_by_role('heading', name=heading, exact=True)).to_be_visible()
        app.locator('button[data-go=post]').first.click()
    page.get_by_role('button', name='First use', exact=True).click()
    email = app.get_by_label('Email address', exact=True)
    expect(email).to_be_visible()
    optional = app.get_by_text('Family setup (optional)', exact=True)
    assert email.bounding_box()['y'] < optional.bounding_box()['y']
    expect(app.get_by_label('Family name (optional)')).to_be_hidden()

    assert not errors, errors
    print('PASS: Board entry, scanner review, detailed-entry handoff, Compare, Shop, Plans, calendar entry, tradition tools, Kids destinations and first-use form at 375px.')
