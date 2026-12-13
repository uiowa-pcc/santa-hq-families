"""Exercise the three enhancements on an isolated local Worker, D1 and R2."""
from io import BytesIO
from pathlib import Path
from secrets import randbelow, token_urlsafe
from sys import argv
from uuid import uuid4

from PIL import Image
from playwright.sync_api import expect, sync_playwright

base, executable, output = argv[1:4]
assert base.startswith('http://127.0.0.1:'), 'Use a disposable, local Worker'
screens = Path(output)
screens.mkdir(exist_ok=True, parents=True)
password = token_urlsafe(24)
pin = str(1000+randbelow(9000))
email = 'snowdrop-' + uuid4().hex[:12] + '@example.invalid'
photo = BytesIO()
Image.open('christmas-plans-art/activity-65.webp').convert('RGB').save(photo, 'JPEG', quality=80)
sample_file = {'name': 'gingerbread.jpg', 'mimeType': 'image/jpeg', 'buffer': photo.getvalue()}

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=executable, args=[
        '--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    errors = []

    def mobile(motion='no-preference'):
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
                                  has_touch=True, device_scale_factor=2, accept_downloads=True,
                                  reduced_motion=motion, timezone_id='America/Chicago')
        ctx.grant_permissions(['microphone'], origin=base)
        p = ctx.new_page()
        p.on('pageerror', lambda error: errors.append(str(error)))
        p.set_default_timeout(10000)
        p.goto(base)
        return p

    def api(page, path, data=None, status=200):
        result = page.evaluate("""async ([path,data])=>{
          const opts=data===null?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};
          const r=await fetch(path,{...opts,cache:'no-store'});return {status:r.status,data:await r.json().catch(()=>null)};
        }""", [path, data])
        assert result['status'] == status, (path, result)
        return result['data']

    def press(page, label):
        page.get_by_role('button', name=label, exact=True).first.tap()

    def shot(page, name):
        assert page.locator('body').evaluate('(body)=>body.scrollWidth<=innerWidth+2')
        page.wait_for_timeout(300)
        page.screenshot(path=str(screens / (name + '.png')), animations='disabled')

    def password_setup(page):
        api(page, '/api/access/verify', {'password': password})
        api(page, '/api/access/pin', {'pin': pin})
        if not api(page, '/api/access/status')['unlocked']:
            api(page, '/api/access/unlock', {'pin': pin})

    def sign_in():
        page = mobile('reduce')
        press(page, 'Sign in')
        page.get_by_label('Email address').fill(email)
        page.get_by_label('Password', exact=True).fill(password)
        press(page, 'Sign in')
        expect(page.locator('#mobileNav')).to_be_visible()
        return page

    parent = mobile()
    parent.locator("#familyAuthForm summary").click()
    parent.get_by_label('Family name (optional)').fill('Snowdrop Family')
    parent.get_by_label('Email address').fill(email)
    parent.get_by_label('Password', exact=True).fill(password)
    press(parent, 'Create account')
    expect(parent.locator('#mobileNav')).to_be_visible()
    import re,time
    from PIL import ImageDraw,ImageFont
    api(parent,'/api/calendar',{'action':'preview'},403)
    password_setup(parent)
    parent.reload()
    parent.wait_for_function('window.Surprises?.unlocked()')
    def nav(name):
        parent.locator('#mobileNav').get_by_role('button',name=name,exact=True).click()
    def tap(selector):
        parent.locator(selector+':visible').first.click()
    def paste(msg):
        parent.locator('#scanReview textarea').fill(msg)
        tap('#scanReview [data-review]')
        tap('#scanReview button[type=submit]')
    nav('Plans')
    tap('[data-event-new]')
    tap('[data-scan-events]')
    dialog = parent.locator('#scanReview')
    dialog.locator('textarea').fill('Concert December 18, 2026 6 pm @ Hall\nLights December 23, 2026 8 pm')
    tap('#scanReview [data-review]')
    row = dialog.locator('article').first
    expect(row.locator('[data-fields]')).to_be_hidden()
    row.locator('[data-edit]').click()
    row.locator('[data-field=location]').fill('School Hall')
    tap('#scanReview [data-close]')
    expect(dialog).to_have_count(0)
    tap('[data-scan-events]')
    expect(dialog.get_by_role('status')).to_contain_text('Draft restored')
    expect(dialog.locator('article')).to_have_count(2)
    expect(dialog.locator('[data-field=location]').first).to_have_value('School Hall')
    parent.reload()
    nav('Plans')
    tap('[data-event-new]')
    tap('[data-scan-events]')
    expect(dialog.get_by_role('status')).to_contain_text('Draft restored')
    expect(dialog.locator('[data-field=location]').first).to_have_value('School Hall')
    tap('#scanReview button[type=submit]')
    expect(parent.get_by_text('Concert',exact=True).first).to_be_visible()
    parent.wait_for_timeout(1300)
    data=api(parent,'/api/calendar',{'action':'preview','zone':'America/Chicago'})
    print('Shared events',data)
    assert len(data['all'])==2
    tap('[data-to-calendar]')
    tap('[data-act=subscription]')
    expect(parent.get_by_text('Read-only.',exact=False).first).to_be_visible()
    tap('[data-group]')
    tap('[data-act=save]')
    box=parent.locator('[data-result] input')
    expect(box).to_be_visible()
    url=box.input_value()
    assert url.startswith(base+'/api/calendar/')
    client=runtime.request.new_context()
    response=client.get(url)
    assert response.ok and response.text().count('BEGIN:VEVENT')==2 and 'T000000Z' in response.text()
    parent.once('dialog',lambda d:d.accept())
    tap('[data-act=disconnect]')
    expect(parent.locator('[data-cal-status]')).to_contain_text('disconnected')
    assert client.get(url).status==404
    print('PASS: grown-up verified feed, anonymous token access, disconnect')
    parent.reload()
    nav('Plans')
    expect(parent.get_by_text('Concert',exact=True).first).to_be_visible()
    nav('Shop')
    tap('[data-action=holiday-scan-shop]')
    im=Image.new('RGB',(900,250),'white')
    ImageDraw.Draw(im).multiline_text((30,30),'2 cups flour\n3 apples\nCinnamon',font=ImageFont.truetype('DejaVuSans.ttf',46),fill='black')
    buf=BytesIO();im.save(buf,'PNG')
    parent.locator('#scanReview input[type=file]').last.set_input_files({'name':'list.png','mimeType':'image/png','buffer':buf.getvalue()})
    expect(parent.locator('#scanReview article')).to_have_count(3,timeout=30000)
    assert 'flour' in parent.locator('#scanReview textarea').input_value().lower()
    tap('#scanReview button[type=submit]')
    expect(parent.locator('#content').get_by_text('2 cups flour',exact=True)).to_be_visible()
    print('PASS: local photo recognition and shopping')
    nav('Gifts')
    tap('[data-action=board-add]')
    tap('[data-action=scan-gifts]')
    def fail_gift_sync(route):
        if (route.request.post_data_json or {}).get('kind')=='gift':
            route.fulfill(status=503,json={'error':'Fictional temporary sync outage'})
        else:
            route.continue_()
    parent.route('**/api/private/write',fail_gift_sync)
    dialog.locator('textarea').fill('2x Puzzles $4.99\nSnow boots size 3')
    tap('#scanReview [data-review]')
    gift_ids=dialog.locator('article').evaluate_all('(rows)=>rows.map(row=>row.dataset.rowId)')
    tap('#scanReview button[type=submit]')
    expect(dialog.get_by_role('status')).to_contain_text('Retry to confirm family sync')
    expect(dialog.locator('article')).to_have_count(2)
    parent.unroute('**/api/private/write',fail_gift_sync)
    tap('#scanReview button[type=submit]')
    expect(dialog).to_have_count(0)
    print('PASS: failed cloud write preserves both draft rows, and retry confirms server sync')
    records=api(parent,'/api/private/state')['records']
    gifts=[r['data'] for r in records if r['kind']=='gift']
    print('Saved gifts',[(g['name'],g['qty'],g['price']) for g in gifts])
    assert len(gifts)==2 and set(gift_ids)=={g['id'] for g in gifts} and not errors,errors
    print('PASS: batch gift persistence')

    parent.evaluate("""()=>{
      window.scanAttempted=[];
      window.openInterruptedScan=()=>SantaScan.show({kind:'events',save(rows,_choice,_image,done){
        window.scanAttempted.push(...rows.map(row=>row.importId));
        done(0);
        if(rows.length>1)throw Error('Simulated interrupted save');
      }});
      window.openInterruptedScan();
    }""")
    dialog.locator('textarea').fill('Baking day\nMovie December 21, 2026 6 pm')
    tap('#scanReview [data-review]')
    expect(dialog.locator('article').first.locator('[data-field=date]')).to_be_visible()
    dialog.locator('article').first.locator('[data-field=date]').fill('2026-12-20')
    row_ids=dialog.locator('article').evaluate_all('(rows)=>rows.map(row=>row.dataset.rowId)')
    tap('#scanReview button[type=submit]')
    expect(dialog.get_by_role('status')).to_have_text('Simulated interrupted save')
    tap('#scanReview [data-close]')
    expect(dialog).to_have_count(0)
    parent.evaluate('window.openInterruptedScan()')
    expect(dialog.locator('article')).to_have_count(1)
    expect(dialog.locator('article')).to_have_attribute('data-row-id',row_ids[1])
    tap('#scanReview button[type=submit]')
    assert parent.evaluate('window.scanAttempted')==[*row_ids,row_ids[1]]
    print('PASS: missing-field expansion, partial-save draft recovery and stable retry ID')
