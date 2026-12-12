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
    password_setup(parent)
    unlocked = api(parent, '/api/private/state')
    profile = next(r['data'] for r in unlocked['records'] if r['kind'] == 'profile')
    profile['children'] = [{'id': '1', 'name': 'Poppy', 'icon': 'elf-mint'}]
    today = parent.evaluate("new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(new Date())")
    profile.setdefault('holidayPlans',{}).setdefault('editorial',{})['series'] = [{
        'key':'test-kindness','kind':'kindness','name':'Our kindness countdown','start':today,
        'visibility':'family','lifecycle':'active','favorites':[],'custom':[],
        'entries':[{'id':'kind-one','date':today,'title':'Share a cozy story','type':'kindness','status':'done'}]}]
    api(parent, '/api/private/write', {'kind':'profile','id':'main','data':profile,'revision':unlocked['revision']})
    parent.reload()
    parent.wait_for_function('window.Surprises?.unlocked()')
    api(parent, '/api/kids/enter', {})
    parent.goto(base+'/kids.html')
    press(parent,'North Pole Post')
    press(parent,'Talk')
    press(parent,'Start recording')
    expect(parent.get_by_role('button',name='Stop recording')).to_be_enabled()
    expect(parent.locator('.voice-recording time')).to_have_text('0:01',timeout=2800)
    expect(parent.locator('#voice-instructions')).to_contain_text('tap Stop recording')
    shot(parent,'01-voice-recording')
    parent.wait_for_timeout(1100)
    press(parent,'Stop recording')
    expect(parent.locator('audio')).to_be_visible()
    parent.wait_for_function("document.querySelector('audio').readyState>=1")
    # Rerecord replaces the draft only when new audio was captured.
    press(parent,'Record again')
    expect(parent.get_by_role('button',name='Stop recording')).to_be_enabled()
    parent.wait_for_timeout(1100)
    press(parent,'Stop recording')
    expect(parent.get_by_role('button',name='Send to Santa')).to_be_enabled()
    parent.route('**/api/kids/voice-message',lambda route:route.abort())
    press(parent,'Send to Santa')
    expect(parent.get_by_text('Your recording is still here.',exact=False)).to_be_visible()
    expect(parent.locator('audio')).to_be_visible()
    parent.unroute('**/api/kids/voice-message')
    parent.reload()
    press(parent,'North Pole Post')
    press(parent,'Talk')
    expect(parent.get_by_role('button',name='Send to Santa')).to_be_enabled()
    parent.route('**/api/kids/voice-message',lambda route:(route.fetch(),route.abort()))
    press(parent,'Send to Santa')
    expect(parent.get_by_text('Your recording is still here.',exact=False)).to_be_visible()
    parent.unroute('**/api/kids/voice-message')
    press(parent,'Send to Santa')
    expect(parent.get_by_role('heading',name='Your message was saved.')).to_be_visible()
    shot(parent,'02-voice-delivery')
    press(parent,'Back to village')
    press(parent,'Reindeer Stables')
    initial=api(parent,'/api/kids/view')
    child_id=initial['selected']
    scope=initial['scope']
    def apply_care(tool):
        parent.locator('[data-tool='+tool+']').tap()
        parent.locator('[data-surface]').tap()
        expect(parent.locator('.deer-stage')).to_have_attribute('data-reaction',tool)

    apply_care('carrot')
    expect(parent.get_by_role('progressbar',name='Christmas Readiness')).to_have_attribute('value','1')
    shot(parent,'03-reindeer-care')
    for name in ('Find carrots','Practice jumps','Catch snowflakes'):
        expect(parent.get_by_role('button',name=name,exact=True)).to_have_count(0)
    parent.wait_for_function("""async ()=>(await (await fetch('/api/kids/view')).json()).preferences.careLevels?.feed===1""")
    parent.reload()
    press(parent,'Reindeer Stables')
    expect(parent.get_by_role('progressbar',name='Christmas Readiness')).to_have_attribute('value','1')
    for _ in range(2):
        apply_care('carrot')
    for tool in ('water','brush','bell'):
        for _ in range(3):
            apply_care(tool)
    for _ in range(3):
        parent.locator('[data-surface]').tap()
    expect(parent.get_by_text('Ready to Fly!',exact=True)).to_be_visible()

    apply_care('bow')
    bow=parent.get_by_role('button',name='Remove bow',exact=True)
    expect(bow).to_be_visible()
    bow.press('ArrowLeft')
    parent.wait_for_function("""async ()=>(await (await fetch('/api/kids/view')).json()).preferences.stableBow?.[0]<.60""")
    # An older preferences client does not drop the new progress or the bow.
    api(parent,'/api/kids/preferences',{'child':child_id,'sound':False,'feed':False})
    api(parent,'/api/kids/preferences',{'child':child_id,'scope':scope,'careOnly':True,'careLevels':{'feed':1}})
    saved=api(parent,'/api/kids/view')['preferences']
    assert saved['feed'] is True and saved['careLevels']['feed']==3 and saved['stableBow'][0]<.60
    bow.tap()
    expect(bow).to_be_hidden()
    parent.wait_for_function("""async ()=>(await (await fetch('/api/kids/view')).json()).preferences.stableBow===null""")

    other=sign_in()
    api(other,'/api/private/memory-entry',status=403)
    api(other,'/api/access/unlock',{'pin':pin})
    other.reload()
    other.wait_for_function('window.Surprises?.unlocked()')
    data=api(other,'/api/private/state')
    voice,=[row['data'] for row in data['records'] if row['kind']=='mail' and row['data']['format']=='audio']
    assert str(voice['kid'])=='1'
    other.goto(base+'/?view=santa-mail')
    other.locator('[data-mail-row] summary').filter(has_text='Poppy').tap()
    grownup_audio=other.locator('[data-mail-row] audio')
    expect(grownup_audio).to_be_visible()
    grownup_audio.evaluate('audio=>audio.play()')
    other.wait_for_function("document.querySelector('[data-mail-row] audio').currentTime>0")
    assert other.evaluate("""async id => {
     const r=await fetch('/api/private/media/'+id,{headers:{Range:'bytes=0-15'}});
     return [200,206].includes(r.status)&&r.headers.get('Content-Type').startsWith('audio/')&&(await r.arrayBuffer()).byteLength>0;
    }""", voice['mediaId'])
    other.locator('#mobileNav').get_by_role('button',name='Plans',exact=True).tap()
    press(other,'Ideas')
    other.locator('.tr-ideas .tr-cover').filter(has_text='Little Acts of Christmas Kindness').tap()
    other.locator('[data-tradition-action=entry]').filter(has_text='Share a cozy story').first.tap()
    press(other,'Add a memory')
    album=other.locator('.christmas-memory-dialog')
    album.locator('#memory-pick-library').set_input_files([sample_file,sample_file])
    expect(album.locator('.christmas-memory-picks img')).to_have_count(2)
    album.get_by_label('Caption (optional)').fill('We read a story together after decorating our gingerbread house.')
    shot(other,'05-memory-from-tradition')
    other.route('**/api/private/memory-entry',lambda route:route.abort() if route.request.method=='POST' else route.continue_())
    press(other,'Save to Christmas Memories')
    expect(album.get_by_text('Saved on this device.',exact=False)).to_be_visible()
    other.unroute('**/api/private/memory-entry')
    other.evaluate('window.dispatchEvent(new Event("online"))')
    other.wait_for_function("""async ()=>(await (
        await fetch('/api/private/memory-entry')).json()).memories?.length===2""")
    press(other,'Close Christmas Memories')
    other.locator('#family-planner-host dialog').get_by_role('button',name='Close',exact=True).tap()
    press(other,'Calendar')
    other.locator('[data-tradition-action=annualAlbum]').tap()
    expect(album.get_by_role('button',name='Share a cozy story',exact=False).first).to_be_visible()
    album.get_by_role('button',name='Share a cozy story',exact=False).first.tap()
    expect(album.locator('.christmas-memory-full')).to_be_visible()
    expect(album.get_by_text('We read a story together',exact=False)).to_be_visible()
    press(other,'Back to album')
    shot(other,'06-annual-christmas-memories')
    press(other,'View Memory Book')
    expect(album.get_by_role('heading',name='Christmas Memory Book ·',exact=False)).to_be_visible()
    expect(album.locator('.christmas-book-preview img')).to_have_count(2)
    shot(other,'07-christmas-memory-book')
    with other.expect_popup() as printable:
        press(other,'Print preview')
    print_view=printable.value
    expect(print_view.get_by_text('Print or Save as PDF')).to_be_visible()
    expect(print_view.get_by_role('img',name='Share a cozy story',exact=False)).to_be_visible()
    print_view.locator('img').last.evaluate('(img)=>img.decode()')
    print_view.emulate_media(media='print')
    expect(print_view.get_by_text('Print or Save as PDF')).to_be_hidden()
    print_view.close()
    for label,name in [('Download PDF','sample-memory-book.pdf'),('Download photos and captions','sample-memories.zip')]:
        with other.expect_download() as saving:
            press(other,label)
        saving.value.save_as(str(screens/name))
    hunt=api(other,'/api/hunts',{'mode':'mega','title':'Snowdrop Christmas lights','photoMode':True})['hunt']
    team={'nickname':'Snowdrops','pin':str(1000+randbelow(9000))}
    api(other,'/api/hunts/'+hunt['id']+'/join',team)
    other.goto(base+'/hunt.html#room='+hunt['id'])
    other.locator('#quickJoinModes [data-join-mode=resume]').tap()
    other.locator('#playerName').fill(team['nickname'])
    other.locator('#playerPin').fill(team['pin'])
    other.locator('#resumeBtn').tap()
    other.locator('#huntCaptureShortcut').tap()
    other.locator('#photoCapture').set_input_files(sample_file)
    expect(other.locator('#huntMemoryChoice')).to_be_visible()
    other.locator('#huntMemory').check()
    other.locator('#captureCaptionLabel summary').tap()
    other.locator('#captureCaption').fill('Cocoa after our lights walk')
    other.locator('#photoSave').tap()
    expect(other.locator('#photoActionStatus')).to_contain_text('Added to Christmas Memories')
    other.locator('[data-mega-view=photos]').tap()
    other.locator('[data-mom-compose]').first.tap()
    other.locator('#momentsForm [name=photos]').set_input_files(sample_file)
    expect(other.locator('#momentsMemoryChoice')).to_be_visible()
    other.locator('#momentsMemoryChoice input').check()
    other.locator('#momentsForm [name=caption]').fill('We stopped for gingerbread')
    other.locator('#momentsForm [type=submit]').tap()
    expect(other.locator('#momentsStatus')).to_contain_text('Added to Christmas Memories')
    final_album=api(other,'/api/private/memory-entry')['memories']
    assert {row['note'] for row in final_album} >= {'Cocoa after our lights walk','We stopped for gingerbread'}
    api(other,'/api/access/lock',{})
    api(other,'/api/private/memory-entry',status=403)
    other.goto(base)
    api(other,'/api/kids/enter',{})
    other.goto(base+'/kids.html')
    press(other,'Reindeer Stables')
    expect(other.get_by_role('progressbar',name='Christmas Readiness')).to_have_attribute('value','15')
    expect(other.get_by_role('button',name='Remove bow',exact=True)).to_have_count(0)
    assert not errors, errors
    print('Passed browser recording/re-record with simulated microphone input, failed upload recovery, D1/R2 voice playback on device two, stable care and absence of mini-games, completed-activity photo recovery, album locking, both exports, and Hunt and Moments opt-ins.')
