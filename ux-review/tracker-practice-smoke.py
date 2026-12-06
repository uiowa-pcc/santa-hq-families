"""Run a complete real-time practice flight using the fictional mobile preview."""
from pathlib import Path
from sys import argv
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=argv[2], args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 320, 'height': 720}, has_touch=True, is_mobile=True)
    page = context.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(Path(argv[1]).resolve().as_uri())
    page.get_by_role('button', name='Santa Tracker', exact=True).tap()
    kids = page.frame_locator('#kids-review')
    kids.get_by_role('button', name='Start Practice Flight', exact=True).tap()
    sleigh = kids.locator('#sleigh')
    meter = kids.locator('#practiceProgress')
    expect(sleigh).to_be_visible()
    assert sleigh.evaluate('(el)=>el.getBoundingClientRect().top<innerHeight')
    expect(kids.locator('#practiceCurrent')).to_have_text('North Pole')
    start = sleigh.evaluate('(el)=>el.style.left')
    expect(meter).not_to_have_attribute('value', '0')
    assert sleigh.evaluate('(el)=>el.style.left') != start
    kids.get_by_role('button', name='Pause', exact=True).tap()
    paused = meter.get_attribute('value')
    kids.get_by_role('button', name='Expand map', exact=True).tap()
    expect(kids.locator('#mapImmersive')).to_have_class('map-immersive practice-running practice-paused expanded')
    assert meter.get_attribute('value') == paused
    kids.get_by_role('button', name='Close expanded map', exact=True).tap()
    kids.get_by_role('button', name='Resume', exact=True).tap()
    kids.get_by_role('button', name='Next map stop', exact=True).tap()
    kids.locator('[data-tracker=practice-landmark]').tap()
    expect(kids.locator('#tracker-dialog')).to_be_visible()
    expect(meter).not_to_have_attribute('value', paused)
    kids.get_by_role('button',name='Close dialog',exact=True).tap()
    kids.get_by_role('button', name='Visit Reindeer', exact=True).tap()
    expect(kids.get_by_role('heading', name='Reindeer Stables')).to_be_visible()
    readiness = kids.get_by_role('progressbar', name='Christmas Readiness')
    for i, tool in enumerate([None, 'Carrot', 'Water bucket', 'Brush', 'Bell'], start=1):
        if tool:
            kids.get_by_role('button', name=tool, exact=True).tap()
        kids.locator('[data-surface]').tap()
        expect(readiness).to_have_attribute('value', str(i))
        expect(kids.get_by_role('img', name='Reindeer', exact=True)).to_be_visible()
    expect(kids.get_by_text('Ready to Fly!', exact=True)).to_be_visible()
    assert 'ready-to-fly' in kids.locator('.deer-stage').get_attribute('class')
    kids.get_by_role('button', name='Visit Santa Tracker', exact=True).tap()
    expect(kids.get_by_text('Reindeer ready to fly', exact=False)).to_be_visible()
    expect(meter).not_to_have_attribute('value', paused)
    context.set_offline(True)
    expect(kids.locator('#practiceHome')).to_be_visible(timeout=79000)
    expect(kids.locator('#practiceCurrent')).to_have_text('North Pole')
    expect(meter).to_have_attribute('value', '100')
    kids.get_by_role('button', name='Replay Practice Flight', exact=True).tap()
    expect(meter).not_to_have_attribute('value', '100')
    context.set_offline(False)
    kids.get_by_role('button', name='Visit Reindeer', exact=True).tap()
    expect(readiness).to_have_attribute('value', '5')
    kids.locator('#child-switch summary').tap()
    kids.get_by_role('button', name='Jamie', exact=True).tap()
    for label, heading in [('North Pole Post','North Pole Post'),('Santa’s House','Santa’s House'),
                           ('Toy Workshop','Toy Workshop'),('Reindeer Stables','Reindeer Stables')]:
        kids.get_by_role('button', name=label, exact=True).tap()
        expect(kids.get_by_role('heading', name=heading, exact=True)).to_be_visible()
        if label=='Reindeer Stables':
            expect(readiness).to_have_attribute('value','0')
        kids.get_by_role('button',name='‹ Village',exact=True).tap()
    kids.locator('#child-switch summary').tap()
    kids.get_by_role('button', name='Poppy', exact=True).tap()
    kids.get_by_role('button', name='Reindeer Stables', exact=True).tap()
    expect(readiness).to_have_attribute('value', '5')
    assert not errors, errors
    print('PASS: 75-second flight and return offline, moving sleigh, map controls, landmarks, pause, resume, replay, tracker/stables round trip, complete care, sibling isolation and room navigation.')
