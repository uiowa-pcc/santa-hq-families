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
    crew = kids.get_by_role('img', name='Santa and two reindeer flying together')
    expect(crew).to_be_visible()
    expect(sleigh.locator('img')).to_be_visible()
    assert crew.evaluate('(img)=>img.complete&&img.naturalWidth>0')
    hero=kids.locator('.story-stage').bounding_box()
    world=kids.locator('.map-window').bounding_box()
    assert hero['height']>world['height'] and hero['y']<world['y']
    assert world['y']+world['height']<720, (hero,world)
    expect(kids.locator('#practiceCurrent')).to_have_text('North Pole')
    expect(kids.get_by_role('heading',level=1,name='Practice Flight')).to_be_visible()
    expect(kids.get_by_role('heading',name='Santa’s Sleigh Hangar')).to_be_hidden()
    start = sleigh.evaluate('(el)=>el.style.left')
    expect(meter).not_to_have_attribute('value', '0')
    assert sleigh.evaluate('(el)=>el.style.left') != start
    kids.get_by_role('button', name='Pause', exact=True).tap()
    paused = meter.get_attribute('value')
    kids.get_by_role('button', name='Expand map', exact=True).tap()
    expect(kids.locator('#mapImmersive')).to_have_class('map-immersive story-map expanded')
    assert meter.get_attribute('value') == paused
    kids.get_by_role('combobox', name='Visit a stop').select_option(label='London')
    expect(kids.get_by_role('heading',name='London',exact=True)).to_be_visible()
    expect(sleigh.locator('img')).to_be_visible()
    kids.get_by_role('button',name='Resume',exact=True).tap()
    kids.get_by_role('button',name='Ring the Westminster bells',exact=True).tap()
    expect(kids.locator('#cityScene')).to_have_class('story-city city-lit')
    expect(meter).not_to_have_attribute('value', paused)
    expect(kids.get_by_role('heading',name='London',exact=True)).to_be_visible()
    kids.get_by_role('button',name='Back to Santa',exact=True).tap()
    expect(crew).to_be_visible()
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
    expect(kids.locator('.story-extras').get_by_text('Reindeer ready to fly', exact=False)).to_be_visible()
    expect(meter).not_to_have_attribute('value', paused)
    context.set_offline(True)
    kids.get_by_role('button',name='Tokyo',exact=True).tap()
    expect(kids.get_by_role('heading',name='Tokyo',exact=True)).to_be_visible()
    kids.get_by_role('button',name='Send a star up Tokyo Tower',exact=True).tap()
    expect(kids.locator('#cityScene')).to_have_class('story-city city-lit')
    expect(meter).to_have_attribute('value','100',timeout=79000)
    expect(kids.get_by_role('heading',name='Tokyo',exact=True)).to_be_visible()
    kids.get_by_role('button',name='Back to Santa',exact=True).tap()
    expect(kids.get_by_text('✦ Welcome home, Santa!',exact=True)).to_be_visible()
    expect(kids.locator('#practiceCurrent')).to_have_text('North Pole')
    expect(kids.locator('.landing-stars')).to_be_visible()
    expect(crew).to_be_visible()
    expect(meter).to_have_attribute('value', '100')
    pole=sleigh.evaluate('(el)=>[parseFloat(el.style.left),parseFloat(el.style.top)]')
    assert abs(pole[0]-50)<.01 and abs(pole[1]-(3/165*100))<.01,pole
    kids.get_by_role('button', name='Replay Flight', exact=True).tap()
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

    timing = browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    timed = timing.new_page()
    timed.clock.install()
    timed.goto(Path(argv[1]).resolve().as_uri())
    timed.get_by_role('button',name='Santa Tracker',exact=True).tap()
    view=timed.frame_locator('#kids-review')
    view.get_by_role('button',name='Start Practice Flight',exact=True).tap()
    cue=view.locator('#exploreNearby')
    expect(cue).to_have_text('Visit North Pole')
    assert cue.evaluate('(el)=>getComputedStyle(el).animationName')=='none'
    # North Pole gives way to Auckland, then Sydney.
    timed.clock.fast_forward(4900)
    expect(cue).to_have_text('Visit Auckland')
    timed.clock.fast_forward(5800)
    expect(cue).to_have_text('Visit Sydney')
    expect(cue).to_be_visible()
    cue.press('Enter')
    expect(view.get_by_role('heading',name='Sydney',exact=True)).to_be_focused()
    landmark=view.get_by_role('button',name='Light the Opera House sails',exact=True)
    landmark.press('Space')
    expect(landmark).to_have_attribute('aria-pressed','true')
    timed.clock.fast_forward(12000)
    expect(view.get_by_role('heading',name='Sydney',exact=True)).to_be_visible()
    view.get_by_role('button',name='Back to Santa',exact=True).press('Enter')
    expect(cue).not_to_have_text('Visit Sydney')
    expect(view.get_by_role('heading',name='Practice Flight',exact=True)).to_be_focused()
    view.get_by_role('button',name='Sydney',exact=True).tap()
    expect(view.get_by_role('heading',name='Sydney',exact=True)).to_be_visible()
    print('PASS: nearby invitations expire, a visited city remains on the map, and keyboard interaction respects reduced motion.')

    geometry=browser.new_context(viewport={'width':320,'height':720},has_touch=True,is_mobile=True)
    flight=geometry.new_page()
    flight.clock.install()
    flight.goto(Path(argv[1]).resolve().as_uri())
    flight.get_by_role('button',name='Santa Tracker',exact=True).tap()
    mapview=flight.frame_locator('#kids-review')
    startbutton=mapview.get_by_role('button',name='Start Practice Flight',exact=True)
    expect(startbutton).to_be_visible()
    flight.clock.pause_at(flight.evaluate('Date.now()')+100)
    startbutton.evaluate('(button)=>button.click()')
    marker=mapview.locator('#sleigh')
    assert marker.evaluate("(el)=>getComputedStyle(el).transitionProperty")=='none'
    left=lambda:marker.evaluate('(el)=>parseFloat(el.style.left)')
    flight.clock.run_for(5950)
    assert 0<left()<3, left()
    expect(mapview.locator('#practiceWrap')).not_to_have_attribute('hidden','')
    wrap=mapview.locator('#practiceWrap').evaluate('(el)=>parseFloat(el.style.left)')
    assert abs(wrap-left()-100)<.25,(wrap,left())
    flight.clock.run_for(1100)
    assert 96<left()<100,left()
    wrap=mapview.locator('#practiceWrap').evaluate('(el)=>parseFloat(el.style.left)')
    assert abs(wrap-left()+100)<.25,(wrap,left())
    print('PASS: the date-line crossing continues at the opposite edge and the marker has no position tween.')

    # Verify the new route legs in travel order, with each cue near its actual city.
    elapsed=7050
    for city,at,lon,lat in [
        ('Auckland',7500,174.76,-36.85),
        ('Agra',30000,78.01,27.18),
        ('Giza',36750,31.13,29.98),
        ('Paris',48375,2.35,48.86),
        ('Chicago',64125,-87.63,41.88),
        ('North Pole',75000,0,87),
    ]:
        flight.clock.fast_forward(at+30-elapsed)
        elapsed=at+30
        expect(mapview.locator('#practiceCurrent')).to_have_text(city)
        if city!='North Pole':
            expect(mapview.locator('#exploreNearby')).to_have_text(f'Visit {city}')
        actual=marker.evaluate('(el)=>[parseFloat(el.style.left),parseFloat(el.style.top)]')
        expected=((lon+180)/360*100,(90-lat)/165*100)
        assert all(abs(a-b)<1 for a,b in zip(actual,expected)),(city,actual,expected)
    print('PASS: route positions and invitations match Auckland, Agra, Giza, Paris and Chicago; landing returns to the North Pole.')
