"""Integration against a running local Wrangler Worker, D1 and R2. No endpoint fixtures."""
import argparse
import base64
import re
from io import BytesIO
import json
from pathlib import Path
from time import monotonic, sleep
from uuid import uuid4

from PIL import Image
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('chromium')
parser.add_argument('screens', type=Path)
args = parser.parse_args()
args.screens.mkdir(parents=True, exist_ok=True)
URL = args.url.rstrip('/')
assert URL.startswith(('http://127.0.0.1:', 'http://localhost:'))
PASSWORD = 'local-fixture-christmas-2026'
PIN = '7241'

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    errors = []

    def mobile():
        context = browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=2,
                                      is_mobile=True, has_touch=True, timezone_id='America/Chicago')
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(URL)
        return page

    class BrowserResponse:
        def __init__(self,data):
            self.status=data['status']
            self.headers=data['headers']
            self.payload=base64.b64decode(data['body'])
        def body(self): return self.payload
        def text(self): return self.payload.decode()
        def json(self): return json.loads(self.payload)

    def api(page, path, payload=None, *, expected=200):
        data=page.evaluate("""async ([path, payload])=>{
          const options={credentials:'same-origin',cache:'no-store'};
          if(payload!==null)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
          const response=await fetch(path,options),bytes=new Uint8Array(await response.arrayBuffer());
          let body='';for(let i=0;i<bytes.length;i+=4096)body+=String.fromCharCode(...bytes.subarray(i,i+4096));
          return {status:response.status,headers:Object.fromEntries(response.headers),body:btoa(body)};
        }""",[path,payload])
        result=BrowserResponse(data)
        assert result.status == expected, (path, result.status, result.text()[:300])
        return result

    def state(page, scope=''):
        data = api(page,'/api/private/state'+scope).json()
        record = next(r['data'] for r in data['records'] if r['kind']=='profile')
        return data['revision'], record

    def editorial(record):
        return record.get('holidayPlans',{}).get('editorial',{})

    def rows(page):
        return editorial(state(page)[1]).get('series',[])

    def poll(check, timeout=12):
        end = monotonic()+timeout
        while monotonic()<end:
            if result:=check():
                return result
            sleep(.2)
        raise AssertionError('Condition did not become true on the local Worker.')

    def sync(page):
        page.wait_for_function("window.SantaFamilies?.queueCount()===0",timeout=15000)

    def button(page,name):
        page.get_by_role('button',name=name,exact=True).click()

    def nav(page,name):
        page.locator('#mobileNav').get_by_role('button',name=name,exact=True).click()

    def dlg(page):
        return page.locator('#family-planner-host dialog')

    def hit(page,name):
        dlg(page).get_by_role('button',name=name,exact=True).click()

    def ideas(page):
        nav(page,'Plans')
        button(page,'Ideas')

    def card(page,name):
        page.locator('.tr-ideas .tr-cover').filter(has_text=name).click()

    def template(page, kind, name, *, close=True, review=None):
        ideas(page)
        card(page,kind)
        expect(dlg(page).get_by_role('heading',name=name,exact=True)).to_be_visible()
        hit(page,'Review suggested plan')
        if review:
            review(page)
        hit(page,'Add baking plan to Calendar' if kind=='Christmas Baking Planner' else 'Add countdown to Calendar')
        expect(dlg(page).get_by_role('heading',name=name,exact=True)).to_be_visible()
        if close:
            hit(page,'Close')

    def register(name):
        page=mobile()
        email='traditions-'+uuid4().hex[:12]+'@example.invalid'
        page.locator("#familyAuthForm summary").click()
        page.get_by_label('Family name (optional)').fill(name)
        page.get_by_label('Email address').fill(email)
        page.get_by_label('Password',exact=True).fill(PASSWORD)
        button(page,'Create account')
        expect(page.locator('#mobileNav').get_by_role('button',name='Plans')).to_be_visible()
        return page,email

    def sign_in(email):
        page=mobile()
        button(page,'Sign in')
        page.get_by_label('Email address').fill(email)
        page.get_by_label('Password',exact=True).fill(PASSWORD)
        button(page,'Sign in')
        expect(page.locator('#mobileNav').get_by_role('button',name='Plans')).to_be_visible()
        return page

    def save_screen(page, name):
        assert page.locator('body').evaluate('(body)=>body.scrollWidth<=innerWidth+1')
        page.screenshot(path=str(args.screens/name),animations='disabled')

    a,email=register('Snowdrop Family')

    def customize_during_setup(page):
        assert rows(page)==[]
        dlg(page).get_by_text('Replace several activities',exact=True).click()
        dlg(page).get_by_label('Random replacement filter').select_option('home')
        titles=dlg(page).locator('.tr-review-name')
        prior=titles.all_text_contents()
        dlg(page).locator('[data-review-select]').nth(1).check()
        hit(page,'Replace selected at random')
        changed=titles.all_text_contents()
        assert prior[0]==changed[0] and prior[1]!=changed[1] and prior[2:]==changed[2:]
        dlg(page).get_by_text('Replace several activities',exact=True).click()
        first=dlg(page).locator('.tr-review-activity').first
        first.locator('summary').click()
        first.get_by_label('Filter activities').select_option('home')
        prior=first.locator('.tr-review-name').inner_text()
        first.get_by_role('button',name='Surprise me').click()
        assert first.locator('.tr-review-name').inner_text()!=prior
        expect(dlg(page).get_by_role('heading',name='Review your countdown')).to_be_visible()
        first.get_by_label('Activity name').fill('Share a cozy story')
        first.get_by_label('What will you do?').fill('Ask someone to read a story together.')
        expect(first.get_by_label('What will you do?')).to_be_focused()
        assert rows(page)==[]

    template(a,'Little Acts of Christmas Kindness','12 Days of Little Kindness',review=customize_during_setup,close=False)
    sync(a)
    assert [r['kind'] for r in rows(a)]==['kindness']
    assert rows(a)[0]['entries'][0]['title']=='Share a cozy story'
    print('Edited inline on review and confirmed the changes were saved only when added to Calendar.',flush=True)

    hit(a,'Settings & options')
    dlg(a).get_by_label('Show today’s kind act on shared Home').uncheck()
    hit(a,'Review schedule changes')
    hit(a,'Save schedule')
    sync(a)
    kindness=rows(a)[0]
    assert not kindness['reveal'] and kindness['entries'][0]['title']=='Share a cozy story'
    hit(a,'Print Calendar')
    with a.expect_popup() as printable:
        hit(a,'Open printable calendar')
    countdown=printable.value
    expect(countdown.locator('.print-candy')).to_be_visible()
    expect(countdown.get_by_text('Share a cozy story',exact=True)).to_be_visible()
    countdown.locator('.print-candy').evaluate('(image)=>image.decode()')
    countdown.emulate_media(media='print')
    expect(countdown.get_by_role('button',name='Print',exact=True)).to_be_hidden()
    countdown.pdf(path=str(args.screens/'Kindness-Letter-Countdown.pdf'),prefer_css_page_size=True,print_background=True)
    countdown.close()
    hit(a,'Close')
    b=sign_in(email)
    assert len(rows(b))==1
    a.context.set_offline(True)
    template(a,'Christmas Movie Countdown','Christmas Movie Weekends')
    a.wait_for_function("window.SantaFamilies.queueCount()>0")
    template(b,'Christmas Baking Planner','Our Christmas Cookie Day')
    sync(b)
    a.context.set_offline(False)
    sync(a)
    assert {r['kind'] for r in rows(b)}=={'kindness','movie','baking'}
    print('Two browser devices preserved independent writes across an offline queue.',flush=True)

    # Enroll and unlock on the real server. Set up a distinct private library title.
    api(a,'/api/access/verify',{'password':PASSWORD})
    api(a,'/api/access/pin',{'pin':PIN})
    if not api(a,'/api/access/status').json()['unlocked']:
        api(a,'/api/access/unlock',{'pin':PIN})
    a.reload()
    a.wait_for_function("window.Surprises?.unlocked()")
    revision, profile=state(a)
    e=profile['holidayPlans']['editorial']
    e.setdefault('seriesBooks',[]).append({'key':'library-frosted-moon','kind':'storybook','title':'Little Frosted Moon — family copy','author':'Snowdrop Family','minutes':4,'acquisition':'owned','visibility':'private'})
    source_image=Image.open(Path('thumbnail-art/cocoa.webp')).convert('RGBA')
    image=Image.new('RGB',source_image.size,'#f9eadb')
    image.paste(source_image,mask=source_image.getchannel('A'))
    output=BytesIO()
    image.save(output,format='JPEG',quality=78)
    jpeg=output.getvalue()
    old_row={'key':'old-family-memory','seriesKey':'old-calendar','entryId':'old-entry','date':'2025-12-25','prompt':'Christmas morning',
             'note':'Grandpa wore the paper crown at breakfast.','photo':'data:image/jpeg;base64,'+base64.b64encode(jpeg).decode(),'visibility':'private'}
    e.setdefault('seriesMemories',[]).append(old_row)
    api(a,'/api/private/write',{'kind':'profile','id':'main','revision':revision,'data':profile})
    a.reload()
    a.wait_for_function("window.Surprises?.unlocked()")

    def book_review(page):
        entries=dlg(page).locator('ol li')
        expect(entries.first).to_contain_text('Little Frosted Moon')
        assert 1 <= entries.count() <= 24
        expect(dlg(page).get_by_text(re.compile(r'^'+str(entries.count())+' reading nights? ·'))).to_be_visible()
        expect(entries.first).to_contain_text('On hand · gather this book')
        save_screen(page,'Santa-HQ-Mobile-Storybook-Quick-Start.png')
    template(a,'Christmas Storybook Countdown',re.compile(r'\d+ Cozy Christmas Stor(?:y|ies)$'),review=book_review,close=False)
    hit(a,'Print Calendar')
    with a.expect_popup() as printable:
        hit(a,'Open printable calendar')
    sheet=printable.value
    expect(sheet.get_by_text('Storybook night',exact=True).first).to_be_visible()
    expect(sheet.get_by_text('Little Frosted Moon',exact=False)).to_have_count(0)
    sheet.close()
    hit(a,'‹ Countdown')
    hit(a,'Prepare books')
    expect(dlg(a).get_by_text('On hand · gather this book',exact=False)).to_be_visible()
    hit(a,'Close')
    template(a,'December Memory Maker','A December to Remember',close=False)
    dlg(a).locator('[data-tradition-action="entry"]').first.click()
    hit(a,'Save a note or photo')
    dlg(a).get_by_label('What would you like to remember?').fill('We read by the tree with cocoa and warm blankets.')
    dlg(a).get_by_label('Private photo (optional)').set_input_files({
        'name':'cocoa-memory.jpg','mimeType':'image/jpeg','buffer':jpeg})
    hit(a,'Save memory')
    expect(dlg(a).get_by_role('heading',name='Christmas Memory Book',exact=False)).to_be_visible()
    sync(a)
    record=next(m for m in editorial(state(a)[1])['seriesMemories'] if m['key']!='old-family-memory')
    assert record['photoId'] and not record['photo']
    photo_path='/api/private/memory-photo/'+record['photoId']
    picture=api(a,photo_path)
    assert picture.headers['cache-control']=='private, no-store, max-age=0'
    assert picture.headers['content-type']=='image/jpeg' and picture.body().startswith(b'\xff\xd8')
    expect(dlg(a).get_by_role('img',name='Saved family memory')).to_be_visible()
    poll(lambda: dlg(a).get_by_role('img',name='Saved family memory').evaluate('(img)=>img.complete && img.naturalWidth>0'))
    expect(dlg(a).get_by_label('Year')).to_contain_text('2025')
    save_screen(a,'Santa-HQ-Mobile-Memory-Book.png')
    a_year=record['date'][:4]
    dlg(a).get_by_label('Year').select_option('2025')
    hit(a,'Show memories')
    expect(dlg(a).get_by_text(old_row['note'])).to_be_visible()
    assert next(m for m in editorial(state(a)[1])['seriesMemories'] if m['key']==old_row['key'])==old_row
    hit(a,'Close')
    template(a,'Build Your Own Advent','24 Days of Christmas Magic',close=False)
    dlg(a).locator('[data-tradition-action="entry"]').first.click()
    hit(a,'Swap activity')
    hit(a,'More activity choices')
    hit(a,'Link a planned tradition')
    dlg(a).locator('[data-tradition-action="reference"]').first.click()
    dlg(a).get_by_role('button',name='Linked family activity',exact=False).first.click()
    dlg(a).locator('[data-tradition-status]').check()
    hit(a,'Close')
    sync(a)
    source=next(row for row in rows(a) if row['kind']=='advent')
    assert len(rows(a))==6
    ref=next(entry['ref'] for entry in source['entries'] if entry.get('ref'))
    assert any(row['key']==ref['seriesKey'] and any(entry['id']==ref['entryId'] and entry['status']=='done' for entry in row['entries']) for row in rows(a))
    assert next(entry for entry in source['entries'] if entry.get('ref')).get('status','')==''
    print('Activated all six workflows, confirmed linked-source completion and persisted a private keepsake photo in local R2.',flush=True)

    ideas(a)
    card(a,'Christmas Baking Planner')
    hit(a,'Review baking day')
    hit(a,'Review combined ingredients')
    expect(dlg(a).get_by_text('All-purpose flour · 4 ¼ cups',exact=True)).to_be_visible()
    dlg(a).get_by_role('checkbox',name='Salt · ½ teaspoon',exact=True).uncheck()
    save_screen(a,'Santa-HQ-Mobile-Baking-Pantry.png')
    hit(a,'Add checked ingredients to Shopping')
    hit(a,'Review combined ingredients')
    dlg(a).get_by_role('checkbox',name='Salt · ½ teaspoon',exact=True).uncheck()
    hit(a,'Add checked ingredients to Shopping')
    hit(a,'Close')
    sync(a)
    shopping=state(b)[1]['holidayPlans']['shoppingItems']
    flour=[item for item in shopping if item['name']=='All-purpose flour']
    assert len(flour)==1 and len(flour[0]['ingredientRefs'])==2 and not any(item['name']=='Salt' for item in shopping)
    assert sum(ref['amount'] for ref in flour[0]['ingredientRefs'])==204
    print('Worker persisted deduplicated ingredient totals and respected pantry exclusions.',flush=True)

    # Narrow the authenticated write on an unlocked device to the queued shared view.
    rev, shared=state(a,'?view=shared')
    assert 'seriesMemories' not in editorial(shared)
    shared['holidayPlans']['todos'].append({'id':'older-client-to-do','name':'Find the ribbon','visibility':'family','done':False})
    shared['holidayPlans']['editorial']={'nearZip':''}
    api(a,'/api/private/write',{'kind':'profile','id':'main','scope':'shared','revision':rev,'data':shared})
    assert len(rows(a))==6 and len(editorial(state(a)[1])['seriesMemories'])==2
    # A stale revision must not overwrite either view.
    api(a,'/api/private/write',{'kind':'profile','id':'main','scope':'shared','revision':rev,'data':shared},expected=409)
    locked=api(b,'/api/private/state').text()
    assert 'Little Frosted Moon' not in locked and old_row['note'] not in locked and record['photoId'] not in locked
    assert 'Storybook night' in locked
    api(b,photo_path,expected=403)
    api(b,'/api/access/unlock',{'pin':PIN})
    assert api(b,photo_path).body()==picture.body()
    api(b,'/api/access/lock',{})
    c,_=register('Evergreen Family')
    api(c,'/api/access/verify',{'password':PASSWORD})
    api(c,'/api/access/pin',{'pin':PIN})
    if not api(c,'/api/access/status').json()['unlocked']:
        api(c,'/api/access/unlock',{'pin':PIN})
    api(c,photo_path,expected=404)
    rev, other=state(c)
    other.setdefault('holidayPlans',{}).setdefault('editorial',{})['seriesMemories']=[record]
    api(c,'/api/private/write',{'kind':'profile','id':'main','revision':rev,'data':other},expected=422)
    print('Verified locked projection, cross-household isolation, protected media references and legacy shared writes.',flush=True)

    ideas(a)
    card(a,'December Memory Maker')
    hit(a,'Annual keepsake')
    button(a,'View Memory Book')
    with a.expect_popup() as printable:
        button(a,'Print preview')
    popup=printable.value
    expect(popup.get_by_role('img',name=record['note'],exact=False)).to_be_visible()
    button(a,'Close Christmas Memories')
    hit(a,'Close')
    button(a,'Lock Surprises')
    sync(a)
    assert popup.is_closed(), 'Lock must close the open private print preview'
    a.evaluate("navigator.serviceWorker.ready")
    assert a.evaluate('''async ()=> {
      const names=await caches.keys();
      return names.some(n=>n.includes('v175-simplicity-review'))&&
        (await Promise.all(names.map(async name=>(await (await caches.open(name)).keys())
        .every(r=>!new URL(r.url).pathname.startsWith('/api/'))))).every(Boolean);
    }''')
    downloads=[]
    a.on('download',lambda download: downloads.append(download))
    a.evaluate('exportJSON()')
    assert not downloads
    a.reload()
    nav(a,'Home')
    expect(a.get_by_role('button',name='Today’s Traditions',exact=True)).to_be_visible()
    assert a.locator('.hv-notice button').count()<=3
    button(a,'Today’s Traditions')
    generic=dlg(a).locator('.tr-daily li').filter(has_text='Storybook night')
    expect(generic.get_by_role('button',name='Storybook · Storybook night')).to_be_visible()
    expect(generic.get_by_text('Surprise',exact=True)).to_be_visible()
    expect(generic.locator('[data-tradition-action="dailyDone"]')).to_have_count(0)
    targets=dlg(a).locator('.tr-daily [data-tradition-action="dailyDone"]')
    assert targets.count(), 'Expected an inline action for a family-visible tradition today'
    target=targets.first
    series_id=target.get_attribute('data-series')
    entry_id=target.get_attribute('data-entry')
    target.focus()
    a.keyboard.press('Enter')
    completed=dlg(a).locator(f'[data-tradition-action="dailyEntry"][data-entry="{entry_id}"]')
    expect(completed).to_be_focused()
    status=completed.locator('..').locator('.tr-daily-status')
    expect(status).to_have_text('✓ Completed')
    expect(status.locator('[aria-hidden="true"]')).to_have_text('✓')
    expect(completed.locator('..').locator('[data-tradition-action="dailyDone"]')).to_have_count(0)
    sync(a)
    assert any(r['key']==series_id and any(e['id']==entry_id and e['status']=='done' for e in r['entries']) for r in rows(b))
    print('Protected print closed on lock, private responses stayed outside service-worker caches and grouped completion persisted.',flush=True)
    expect(dlg(a).get_by_text('Little Frosted Moon',exact=False)).to_have_count(0)
    save_screen(a,'Santa-HQ-Mobile-Todays-Traditions-Locked.png')
    hit(a,'Close')
    ideas(a)
    card(a,'Little Acts of Christmas Kindness')
    hit(a,'Manage tradition')
    hit(a,'Reuse next Christmas')
    year=int(a_year)
    assert dlg(a).get_by_label('Starts').input_value().startswith(str(year+1))
    hit(a,'Suggest my countdown')
    hit(a,'Add countdown to Calendar')
    hit(a,'Close')
    sync(a)
    kinds=[row for row in rows(b) if row['kind']=='kindness']
    assert len(kinds)==2 and all(not e.get('status') for e in next(row for row in kinds if row['start'].startswith(str(year+1)))['entries'])
    print('Annual reuse created fresh occurrences; private finished and historical data stayed intact.',flush=True)

    c.reload()
    c.wait_for_function("window.Surprises?.unlocked()")
    ideas(c)
    card(c,'Christmas Storybook Countdown')
    dlg(c).get_by_text('Customize your tradition',exact=True).click()
    dlg(c).get_by_label('Starts').fill(a_year+'-12-22')
    dlg(c).get_by_label('Schedule length').select_option('eve')
    hit(c,'Plan reading nights')
    expect(dlg(c).locator('ol li')).to_have_count(3)
    expect(dlg(c).get_by_text('3 reading nights · Dec 22 to Dec 24',exact=True)).to_be_visible()
    expect(dlg(c).locator('ol li').last).to_contain_text('Dec 24')
    hit(c,'Add countdown to Calendar')
    hit(c,'Close')
    sync(c)
    assert len(rows(c))==1 and rows(c)[0]['entries'][-1]['date']==a_year+'-12-24'
    print('Late-December customization persisted a fixed Christmas Eve end date.',flush=True)

    rev, existing=state(c)
    today=c.evaluate("new Date().toLocaleDateString('en-CA')")
    existing.setdefault('traditions',[]).append({'id':'before-memory','name':'Cocoa after the light walk','date':today,'done':True,'visibility':'family'})
    api(c,'/api/private/write',{'kind':'profile','id':'main','revision':rev,'data':existing})
    c.reload()
    c.wait_for_function("window.Surprises?.unlocked()")
    nav(c,'Plans')
    button(c,'Calendar')
    button(c,'Day')
    c.locator('[data-detail="legacy-before-memory"]').first.click()
    hit(c,'Add a memory')
    album=c.locator('.christmas-memory-dialog')
    album.locator('#memory-pick-library').set_input_files({'name':'cocoa.jpg','mimeType':'image/jpeg','buffer':jpeg})
    album.get_by_label('Caption (optional)').fill('The first cup of cocoa warmed us up.')
    button(c,'Save to Christmas Memories')
    expect(album.get_by_role('button',name='Cocoa after the light walk',exact=False).first).to_be_visible()
    record=next(m for m in api(c,'/api/private/memory-entry').json()['memories'] if m['entryId']=='legacy-before-memory')
    assert record['note']=='The first cup of cocoa warmed us up.' and record['photoId']
    assert not any(t.get('entries') for t in editorial(state(c)[1]).get('series',[]) if t['kind']=='memory')
    print('A completed Calendar activity saved directly to the private Memory Book without a recurring plan.',flush=True)
    assert not errors, errors
