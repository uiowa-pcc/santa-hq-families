"""Exercise the calendar-first flow in the mobile review build."""
import re
from pathlib import Path
from sys import argv

from playwright.sync_api import expect, sync_playwright

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=argv[2], args=['--no-sandbox'])
    for width in ([int(value) for value in argv[3:]] or [320, 390]):
        page = browser.new_page(
            viewport={'width': width, 'height': 820},
            is_mobile=True, has_touch=True, reduced_motion='reduce',
            timezone_id='America/Chicago',
        )
        page.set_default_timeout(25000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(Path(argv[1]).resolve().as_uri(), wait_until='domcontentloaded')
        app = page.frame_locator('#app')
        app.locator('#mobileNav').get_by_role('button', name='Plans', exact=True).click()
        planner = app.locator('#family-planner-host')
        nav = planner.get_by_role('navigation', name='Christmas Plans')
        expect(nav.get_by_role('button')).to_have_count(2)
        expect(nav.get_by_role('button', name='Our Calendar')).to_have_attribute('aria-current', 'page')
        expect(planner.locator('.calendar [aria-current=date]')).to_have_attribute('data-date', '2026-12-13')
        expect(planner.get_by_role('heading', name='Today · Sunday, December 13')).to_be_visible()
        expect(planner.locator('.calendar [data-date="2026-12-14"]')).to_have_attribute('aria-label', re.compile(r'Monday, December 14, [1-9][0-9]* planned'))
        assert planner.locator('.calendar').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')

        def choose_day(day):
            planner.locator(f'.calendar [data-date="2026-12-{day:02}"]').click()

        def choose_plan(name):
            planner.locator('.day-panel').get_by_role('button', name='Make Plans').click()
            expect(planner.locator('.plan-choices button')).to_have_count(4)
            planner.get_by_role('button', name=name, exact=True).click()

        choose_day(14)
        expect(planner.locator('[data-date="2026-12-14"]')).to_be_focused()
        choose_plan('Find an Event')
        expect(planner.get_by_label('Event date')).to_have_value('2026-12-14')
        expect(planner.get_by_role('button', name='Sample library ornament workshop')).to_be_visible()
        expect(planner.get_by_role('button', name='Sample lantern walk')).to_have_count(0)
        planner.get_by_role('button', name='Free', exact=True).click()
        planner.get_by_label('Event date').fill('2026-12-15')
        expect(planner.get_by_role('button', name='Sample lantern walk')).to_be_visible()
        planner.evaluate('host => host.ownerDocument.defaultView.render()')
        expect(planner.get_by_role('button', name='Free', exact=True)).to_have_attribute('aria-pressed', 'true')
        expect(planner.get_by_label('Event date')).to_have_value('2026-12-15')
        expect(planner.get_by_role('button', name='Sample library ornament workshop')).to_have_count(0)
        planner.get_by_role('button', name='Add to calendar', exact=True).click()
        expect(planner.locator('#near-occurrence option:checked')).to_contain_text('December 15')
        planner.get_by_role('button', name='Confirm event date').click()
        expect(planner.locator('.day-panel').get_by_role('button', name='Sample lantern walk')).to_be_visible()
        expect(planner.locator('#selected-plans')).to_be_focused()
        planner.evaluate('host => host.ownerDocument.defaultView.render()')
        expect(planner.locator('#selected-plans')).to_be_focused()

        choose_day(16)
        choose_plan('Find an Event')
        expect(planner.get_by_role('button', name='At-home ideas')).to_be_visible()
        expect(planner.get_by_role('button', name='Monday, December 14')).to_be_visible()
        planner.get_by_role('button', name='At-home ideas').click()
        expect(planner.get_by_label('Activity filters').get_by_role('button', name='At Home')).to_have_attribute('aria-pressed', 'true')
        expect(planner.get_by_text('Wednesday, December 16', exact=True)).to_be_visible()
        planner.get_by_role('button', name='At Home', exact=True).click()
        expect(planner.get_by_text('Wednesday, December 16', exact=True)).to_be_visible()
        expect(planner.locator('.activity-picks article')).to_have_count(4)
        categories = planner.get_by_role('group', name='Popular activity categories')
        expect(categories.get_by_role('button')).to_have_count(7)
        categories.get_by_role('button', name='Movies', exact=True).click()
        expect(planner.get_by_role('heading', name='Movies', exact=True)).to_be_visible()
        expect(planner.locator('.activity-picks').get_by_role('button', name='A Charlie Brown Christmas', exact=True)).to_be_visible()
        categories.get_by_role('button', name='Movies', exact=True).click()
        expect(planner.locator('.activity-picks article')).to_have_count(4)
        planner.get_by_role('button', name='Show Me More Ideas').click()
        expect(planner.locator('.activity-picks article')).to_have_count(8)
        planner.get_by_role('button', name='Browse all activities').click()
        expect(planner.get_by_role('heading', name='Activity catalog')).to_be_visible()
        names = planner.locator('.activity-picks .text-title').all_text_contents()
        assert len(names) > 100
        assert len(names) == len({re.sub(r'[^a-z0-9]+', ' ', n.lower()).strip() for n in names})
        assert 'A secret skating surprise' not in names and 'Private stocking surprise' not in names
        planner.get_by_role('button', name='Back to suggestions').click()
        for idea in ['Make room for everyone', 'A Charlie Brown Christmas', 'The Snowy Day',
                     'Decorated sugar cookies', 'Our funniest Christmas moment']:
            planner.get_by_label('Search ideas').fill(idea)
            planner.get_by_role('button', name='Search', exact=True).click()
            expect(planner.locator('.activity-picks .text-title').filter(has_text=re.compile('^'+re.escape(idea)+'$'))).to_be_visible()
        planner.get_by_role('button', name='Clear', exact=True).click()
        planner.get_by_role('button', name='No Supplies Needed').click()
        planner.evaluate('host => host.ownerDocument.defaultView.render()')
        expect(planner.get_by_role('button', name='No Supplies Needed')).to_have_attribute('aria-pressed', 'true')
        activity = planner.locator('.picture-card').filter(has=app.get_by_role('button', name='Schedule', exact=True)).first
        name = activity.locator('.text-title').inner_text()
        activity.get_by_role('button', name='Schedule', exact=True).click()
        expect(planner.locator('#modalTitle')).to_contain_text(name)
        expect(planner.locator('#schedule input[name=day]')).to_have_value('2026-12-16')
        planner.get_by_role('button', name='Save to calendar', exact=True).click()
        planner.locator('.day-panel').locator('button.entry').filter(has_text=name).click()
        expect(planner.locator('#schedule')).to_be_visible()
        planner.locator('#schedule input[name=day]').fill('2026-12-17')
        planner.get_by_role('button', name='Move activity', exact=True).click()
        planner.locator('.day-panel').locator('button.entry').filter(has_text=name).click()
        planner.get_by_role('button', name='Mark complete', exact=True).click()
        planner.get_by_role('button', name='Close', exact=True).click()
        expect(planner.locator('.day-panel').locator('button.entry').filter(has_text=name)).to_contain_text('Completed')

        choose_plan('Find an Activity')
        planner.get_by_role('button', name='No Supplies Needed').click()
        planner.get_by_label('Search ideas').fill('Decorated sugar cookies')
        planner.get_by_role('button', name='Search', exact=True).click()
        planner.get_by_role('button', name='Decorated sugar cookies details').click()
        expect(planner.locator('#modal')).to_contain_text('All-purpose flour')
        expect(planner.locator('#modal')).to_contain_text('Chill 45 minutes')
        expect(planner.locator('#schedule input[name=day]')).to_have_value('2026-12-17')
        planner.locator('#schedule input[name=prep]').check()
        planner.locator('#schedule input[value="All-purpose flour"]').check()
        planner.get_by_role('button', name='Schedule activity').click()
        expect(planner.locator('.day-panel').get_by_role('button', name='Decorated sugar cookies')).to_be_visible()

        prior_series = page.evaluate("() => JSON.stringify(santaReview.session.profile?.holidayPlans.editorial.series)")
        choose_day(19)
        choose_plan('Find an Activity')
        recipe = planner.locator('.picture-card').filter(has_text='Decorated sugar cookies')
        recipe.get_by_role('button', name='Schedule again', exact=True).click()
        expect(planner.locator('#schedule input[name=day]')).to_have_value('2026-12-19')
        planner.locator('#schedule input[name=prep]').check()
        planner.locator('#schedule input[value="Powdered sugar"]').check()
        planner.get_by_role('button', name='Save to calendar', exact=True).click()
        recipe_entry = planner.locator('.day-panel').get_by_role('button', name='Decorated sugar cookies')
        expect(recipe_entry).to_be_visible()
        page.wait_for_function(
            """() => {
              const plans = santaReview.session.profile?.holidayPlans;
              const items = plans?.editorial.items || [];
              const repeat = items.find(row => row.activityKey === 'tradition-idea-recipe-sugar-cookies' && row.date === '2026-12-19');
              return repeat?.prep && items.some(row => row.key === repeat.activityKey && row.date === '2026-12-17') &&
                     plans.shoppingItems.some(row => row.activityKey === repeat.key && row.name === 'Powdered sugar');
            }"""
        )
        assert page.evaluate("() => JSON.stringify(santaReview.session.profile.holidayPlans.editorial.series)") == prior_series
        recipe_entry.click()
        expect(planner.locator('#modal')).to_contain_text('All-purpose flour')
        planner.locator('#schedule input[name=day]').fill('2026-12-20')
        planner.get_by_role('button', name='Move activity', exact=True).click()
        expect(planner.locator('#selected-plans')).to_contain_text('December 20')
        expect(recipe_entry).to_be_visible()
        choose_day(19)
        expect(recipe_entry).to_contain_text('Preparation')
        choose_day(17)
        expect(recipe_entry).to_be_visible()

        choose_plan('Add My Own Plan')
        expect(planner.locator('#familyEvent input[name=date]')).to_have_value('2026-12-17')
        planner.get_by_label('Plan name').fill('Family cookie swap')
        planner.get_by_role('button', name='Save plan', exact=True).click()
        expect(planner.locator('.day-panel').get_by_role('button', name='Family cookie swap')).to_be_visible()
        page.wait_for_function("() => window.santaReview.session.profile?.traditions.some(row => row.name === 'Family cookie swap' && row.date === '2026-12-17' && row.id)")

        choose_plan('Add My Own Plan')
        planner.get_by_role('button', name='Scan or paste').click()
        scan = app.locator('#scanReview')
        expect(scan.get_by_role('button', name='Take photo')).to_be_visible()
        scan.locator('textarea').fill('Dec 17 2026: Craft fair\nDec 18 2026: Choir concert')
        scan.get_by_role('button', name='Review list').click()
        expect(scan.locator('article')).to_have_count(2)
        scan.get_by_role('button', name='Add line').click()
        expect(scan.locator('article').last.locator('input[type=date]')).to_have_value('2026-12-17')
        scan.locator('article').last.locator('input[type=checkbox]').uncheck()
        scan.get_by_role('button', name='Save selected').click()
        expect(scan).to_be_hidden()
        expect(planner.locator('.day-panel').get_by_role('button', name='Craft fair')).to_be_visible()
        choose_day(18)
        expect(planner.locator('.day-panel').get_by_role('button', name='Choir concert')).to_be_visible()

        choose_plan('Plan a Tradition')
        expect(planner.locator('.tr-cover')).to_have_count(6)
        planner.locator('.tr-cover').filter(has_text='Kindness').click()
        expect(planner.locator('dialog[open]')).to_be_visible()
        planner.get_by_role('button', name='Close', exact=True).click()

        print(f'PASS {width}px date-specific discovery, recipe ingredients, scheduling and Smart Import')
        nav.get_by_role('button', name='Our Calendar').click()
        options = planner.get_by_text('Calendar options', exact=True)
        options.click()
        expect(planner.get_by_role('button', name='Connect My Calendar')).to_be_visible()
        planner.evaluate('host => host.ownerDocument.defaultView.render()')
        planner.get_by_role('button', name='Connect My Calendar').click()
        expect(planner.get_by_role('button', name='Keep my calendar updated')).to_be_visible()
        planner.get_by_role('button', name='Close', exact=True).click()
        choose_day(25)
        expect(planner.get_by_role('button', name='Christmas Morning plans')).to_be_visible()
        expect(planner.locator('button[data-tradition-action=annualAlbum]')).to_be_visible()
        assert not errors, errors
        page.close()
        print(f'PASS {width}px calendar, event dates/filters, schedule/move/complete, manual plan, Smart Import, traditions and calendar options')
    browser.close()
