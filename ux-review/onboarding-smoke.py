import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

preview = Path(sys.argv[1]).resolve().as_uri()
chromium = sys.argv[2]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=chromium, args=['--no-sandbox'])
    for width, profile in [(320, 'solo'), (390, 'adults'), (390, 'family')]:
        if len(sys.argv) > 3 and profile != sys.argv[3]:
            continue
        page = browser.new_page(viewport={'width': width, 'height': 820}, is_mobile=True, has_touch=True)
        page.set_default_timeout(16000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(preview)
        app = page.frame_locator('#app')
        sign_up = app.locator('#familyAuthForm')
        expect(app.get_by_role('heading', name='Your Christmas, all in one place.')).to_be_visible()
        expect(sign_up.locator('[required]')).to_have_count(2)
        sign_up.get_by_label('Email address').fill(profile + '@example.invalid')
        sign_up.get_by_label('Password', exact=True).fill('fictional-review-password')
        if profile != 'solo':
            sign_up.get_by_text('Add people (optional)', exact=True).click()
            sign_up.get_by_label('Adults', exact=True).fill('Avery\nJordan' if profile == 'adults' else 'Avery')
            if profile == 'family':
                sign_up.get_by_label('Children', exact=True).fill('Sam')
        sign_up.get_by_role('button', name='Create account').click()
        expect(app.get_by_role('heading', name='Welcome to Santa HQ')).to_be_visible()
        expect(app.locator('.hv-tagline')).to_be_visible()
        expect(app.locator('.hv-gate')).to_have_count(int(profile == 'family'))
        nav = app.locator('#mobileNav')
        nav.get_by_role('button', name='Plans', exact=True).click()
        plans = app.locator('#family-planner-host')
        plans.get_by_role('button', name='Our Calendar').click()
        expect(plans.locator('.calendar')).to_be_visible()
        plans.get_by_role('navigation', name='Christmas Plans').get_by_role('button', name='Make Plans').click()
        plans.get_by_role('button', name='Plan a Tradition').click()
        expect(plans.get_by_role('heading', name='Plan a Tradition')).to_be_visible()
        plans.get_by_role('navigation', name='Christmas Plans').get_by_role('button', name='Make Plans').click()
        plans.get_by_role('button', name='Plan a Day').click()
        tabs = plans.get_by_role('navigation', name='Plan a Day options')
        tabs.get_by_role('button', name='Activities').click()
        expect(plans.get_by_label('Search ideas')).to_be_visible()
        tabs.get_by_role('button', name='Events').click()
        plans.get_by_label('US ZIP').fill('52240')
        plans.get_by_role('button', name='Find events').click()
        expect(plans.get_by_role('button', name='Iowa City, IA · Change ZIP')).to_be_visible()
        tabs.get_by_role('button', name='My Own').click()
        plans.get_by_label('Plan name').fill('Cocoa walk')
        plans.get_by_role('button', name='Save plan').click()
        expect(plans.locator('.day-workspace-agenda').get_by_role('button', name='Cocoa walk')).to_be_visible()
        plans.get_by_role('button', name='Done').click()
        plans.get_by_role('button', name='Christmas Memories').click()
        expect(plans.get_by_role('dialog').or_(app.get_by_role('dialog', name='Santa’s Secret Workshop'))).to_be_visible()
        # Gifts use the same optional Surprise PIN as production.
        if app.locator('#familyAccessPrompt[open]').count():
            app.locator('#familyAccessPrompt [data-sw=close]').click()
        elif plans.get_by_role('dialog').count():
            plans.get_by_role('button', name='Close').click()
        nav.get_by_role('button', name='Gifts', exact=True).click()
        app.locator('#content').get_by_label('Choose a four-digit PIN').fill('1234')
        app.locator('#content').get_by_label('Confirm PIN').fill('1234')
        app.locator('#content').get_by_role('button', name='Save PIN').click()
        app.get_by_label('Gift name or product link').fill('Winter candle')
        if profile != 'solo':
            app.locator('#boardInlineAdd select[name=recipient]').select_option(label='Avery')
        app.get_by_role('button', name='Save idea').click()
        expect(app.get_by_role('button', name='Open Winter candle')).to_be_visible()
        if profile != 'solo':
            app.get_by_role('button', name='Open Winter candle').click()
            expect(app.get_by_text('Avery · Undecided', exact=False)).to_be_visible()
            app.get_by_role('button', name='Confirm Under the Tree & Add to Shopping List').click()
            nav.get_by_role('button', name='Shop', exact=True).click()
            expect(app.locator('.pp-shop-row').filter(has_text='Winter candle')).to_contain_text('Avery')
            nav.get_by_role('button', name='Gifts', exact=True).click()
        app.get_by_role('button', name='Other Gifts', exact=True).click()
        app.get_by_label('Recipient', exact=True).fill('Neighbor')
        app.get_by_role('button', name='Add recipient').click()
        expect(app.get_by_role('heading', name='Neighbor')).to_be_visible()
        nav.get_by_role('button', name='Plans', exact=True).click()
        plans.get_by_role('button', name='Christmas Memories').click()
        expect(app.get_by_role('heading', name='Christmas Memories')).to_be_visible()
        app.get_by_role('button', name='Close Christmas Memories').click()
        nav.get_by_role('button', name='Shop', exact=True).click()
        expect(app.get_by_role('heading', name='Shopping List')).to_be_visible()
        nav.get_by_role('button', name='Home', exact=True).click()
        app.get_by_role('button', name='Lights & Hunts', exact=False).first.click()
        expect(app.get_by_role('heading', name='Create a hunt', exact=True)).to_be_visible()
        nav.get_by_role('button', name='More', exact=True).click()
        app.get_by_role('button', name='Account settings').click()
        expected_adults = {'solo': [], 'adults': ['Avery', 'Jordan'], 'family': ['Avery']}[profile]
        adult_fields = app.locator('#householdAdults input')
        expect(adult_fields).to_have_count(len(expected_adults))
        for i, name in enumerate(expected_adults):
            expect(adult_fields.nth(i)).to_have_value(name)
        if profile == 'adults':
            adult_fields.first.fill('Avery Renamed')
            app.get_by_role('button', name='Save household settings').click()
            nav.get_by_role('button', name='Shop', exact=True).click()
            expect(app.locator('.pp-shop-row').filter(has_text='Winter candle')).to_contain_text('Avery Renamed')
        expect(app.locator('#familyChildCards [data-family-child]')).to_have_count(int(profile == 'family'))
        if profile == 'solo':
            app.get_by_role('button', name='Add an adult').click()
            adult_fields.first.fill('Morgan')
            app.get_by_role('button', name='Add a child profile').click()
            app.locator('#familyChildCards input[name=kidName-1]').fill('Robin')
            expect(adult_fields.first).to_have_value('Morgan')
            app.get_by_role('button', name='Save household settings').click()
            expect(app.get_by_role('button', name='Open Kids View')).to_be_visible()
            nav.get_by_role('button', name='Home', exact=True).click()
            expect(app.locator('.hv-gate')).to_be_visible()
        assert not errors, errors
        print(f'PASS {width}px {profile}: sign-up, planning, events, activities, memories entry, gifts, shopping, hunts and household setup', flush=True)
        page.close()
    browser.close()
