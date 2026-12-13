"""Exercise the real Worker against local Wrangler D1/R2 bindings only."""
import argparse
import io
import uuid
from http.cookies import SimpleCookie
from urllib.parse import urlsplit

import json
from types import SimpleNamespace
from urllib.request import build_opener, ProxyHandler, Request
from urllib.error import HTTPError
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('origin')
parser.add_argument('--chromium')
args = parser.parse_args()
origin = args.origin.rstrip('/')
url = urlsplit(origin)
assert url.scheme == 'http' and url.hostname in ('127.0.0.1', 'localhost') and url.port
client = build_opener(ProxyHandler({}))

def call(path, body=None, token=None, photo=None, status=200, cookie=None):
    headers = {'Origin': origin}
    if cookie:
        headers['Cookie'] = cookie
    if token:
        headers['Authorization'] = 'Bearer ' + token
    payload = None
    if photo:
        boundary = uuid.uuid4().hex
        headers['Content-Type'] = 'multipart/form-data; boundary=' + boundary
        fields = [f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode()
                  for key, value in body.items()]
        field, (name, content, mime) = next(iter(photo.items()))
        fields.extend([f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="{name}"\r\nContent-Type: {mime}\r\n\r\n'.encode(), content, f'\r\n--{boundary}--\r\n'.encode()])
        payload = b''.join(fields)
    elif body is not None:
        headers['Content-Type'] = 'application/json'
        payload = json.dumps(body).encode()
    try:
        response = client.open(Request(origin + path, data=payload, headers=headers), timeout=12)
    except HTTPError as error:
        response = error
    with response:
        content = response.read()
        assert response.status == status, (path, response.status, content[:300])
        return SimpleNamespace(content=content, headers=response.headers, json=lambda: json.loads(content))

jpeg = io.BytesIO()
Image.new('RGB', (48, 48), (22, 99, 72)).save(jpeg, format='JPEG')
files = {'photo': ('fictional-light.jpg', jpeg.getvalue(), 'image/jpeg')}
registration = call('/api/auth/register',{'email': 'hunt-'+uuid.uuid4().hex+'@example.invalid',
                    'password': 'local-fixture-hunt-2026', 'familyName':'Fictional Snowdrop Family'}, status=201)
cookies = SimpleCookie()
for header in registration.headers.get_all('Set-Cookie'):
    cookies.load(header)
cookie = '; '.join(f'{name}={value.value}' for name,value in cookies.items() if value.value)
assert cookie
base = '/api/hunts'
main = call(base, {'mode': 'mega', 'title': 'Isolated Snowdrop Lights', 'photoMode': True}, cookie=cookie).json()['hunt']
route = base + '/' + main['id']

def enter(path, verb, name):
    return call(path + '/' + verb, {'nickname': name, 'pin': '7582'}).json()['playerToken']

team = enter(route, 'join', 'Snowdrop Scouts')
second = enter(route, 'resume', 'Snowdrop Scouts')
other = enter(route, 'join', 'Peppermint Pals')

def upload(path, token, **body):
    return call(path + '/photos/upload', body, token, files).json()

def photos(path, token):
    return call(path + '/photos', token=token).json()['photos']

def score(path, token):
    return set(call(path, token=token).json()['myProgress']['found'])

# Old app payload and new scorer use the same durable scoring primitives.
legacy = {'uploadId': uuid.uuid4().hex, 'clueIndex': '0', 'shared': '0'}
old = upload(route, team, **legacy)
assert upload(route, second, **legacy) == old
capture = {'uploadId': uuid.uuid4().hex, 'shared': '1', 'caption': 'Two lights, one photo',
           'associations': '[{"index":1,"nightId":""},{"index":3,"nightId":""}]'}
saved = upload(route, team, **capture)
assert upload(route, second, **capture) == saved
call(route + '/photos/upload', {**capture, 'caption': 'Changed on retry'}, team, files, 409)
assert score(route, second) == {0, 1, 3}
visible = [row for row in photos(route, other) if row.get('caption') == capture['caption']]
assert len(visible) == 2 and len({row['captureId'] for row in visible}) == 1
assert call(route + '/photos/file/' + saved['photoId'], token=other).content == jpeg.getvalue()

private = {'uploadId': uuid.uuid4().hex, 'privateMoment': '1', 'caption': 'Our private cocoa stop'}
moment = upload(route, team, **private)
assert not moment['shared']
assert upload(route, second, **private) == moment
assert score(route, second) == {0, 1, 3}
assert sum(row.get('caption') == private['caption'] for row in photos(route, second)) == 1
assert all(row.get('caption') != private['caption'] for row in photos(route, other))
media = route + '/photos/file/' + moment['photoId']
assert call(media, token=second).headers['Cache-Control'] == 'private, no-store'
call(media, token=other, status=404)
call(media, status=401)
call(route + '/photos/visibility/' + moment['photoId'], {'shared': True}, other, status=403)
call(route + '/photos/upload', {**private, 'shared': '1'}, team, files, 400)
call(route + '/photos/upload', {'privateMoment': '1'}, team, files, 400)

# The unified Friends stream reuses old team photos without copying their media.
old_team_photo=call(route + '/photos/upload', {'teamPhoto':'1'}, team, files).json()
old_post='legacy:'+old_team_photo['photoId']
call(route + '/moments/react', {'post':old_post,'reaction':'heart','active':True}, other)
call(route + '/moments/comment', {'post':old_post,'text':'Love these lights!'}, other)
social=call(route+'/moments', token=second).json()
assert any(row['post_key']==old_post for row in social['reactions'])
assert any(row['post_key']==old_post for row in social['comments'])
call(route + '/moments/comment', {'post':'legacy:'+moment['photoId'],'text':'Private target'}, other, status=404)
# A previously shared capture stops appearing in Friends when the owner makes it private.
general=upload(route, team, uploadId=uuid.uuid4().hex, teamPhoto='1', caption='Older team photo')
general_post='legacy:'+general['photoId']
call(route+'/moments/comment', {'post':general_post,'text':'Nice photo!'}, other)
call(route+'/photos/visibility/'+general['photoId'], {'shared':False}, second)
assert all(row['post_key']!=general_post for row in call(route+'/moments', token=other).json()['comments'])
call(route+'/moments/react', {'post':general_post,'reaction':'heart','active':True}, other, status=404)

for mode in ('easy', 'family'):
    original = call(base, {'mode':mode, 'title':'Isolated '+mode, 'photoMode':True}, cookie=cookie).json()['hunt']
    original_route = base + '/' + original['id']
    original_team = enter(original_route,'join','Legacy Scout')
    assert original['clueCount'] == (9 if mode=='easy' else 16)
    upload(original_route,original_team,uploadId=uuid.uuid4().hex,clueIndex='0',shared='0')
    assert score(original_route,enter(original_route,'resume','Legacy Scout'))=={0}
theme = call(route+'/nights', {'theme':'neighborhood'}, cookie=cookie).json()['night']
mapped = next((index,clue['megaIndex']) for index,clue in enumerate(theme['clues'])
              if isinstance(clue.get('megaIndex'),int) and clue['megaIndex'] not in {0,1,3,5})
call(route+'/nights/'+theme['id']+'/progress', {'playerToken':team,'add':[mapped[0]],'remove':[]}, team)
assert score(route,second)=={0,1,3,mapped[1]}
call(route+'/nights/'+theme['id']+'/progress', {'playerToken':team,'add':[],'remove':[mapped[0]]}, team)
assert score(route,second)=={0,1,3}

small = call(base, {'mode': 'standalone', 'theme': 'colors', 'title': 'Color Quest', 'photoMode': True, 'playMode': 'solo'}, cookie=cookie).json()['hunt']
small_route = base + '/' + small['id']
solo = enter(small_route, 'join', 'Color Scout')
call(small_route + '/photos', token=team, status=401)
upload(small_route, solo, **{**private, 'uploadId': uuid.uuid4().hex})
assert score(small_route, solo) == set()
upload(small_route, solo, uploadId=uuid.uuid4().hex, clueIndex='0', caption='A color find', shared='0')
assert score(small_route, solo) == {0}
assert score(route, team) == {0, 1, 3}
print('PASS: isolated D1/R2, older capture payload and retry, score deduplication, shared caption, private unscored photo, two device tokens, authorization, unified legacy social posts, linked challenges, older easy/family modes, and independent solo scoring.')

if args.chromium:
    from playwright.sync_api import sync_playwright, expect
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
        handheld = browser.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True,
                                       reduced_motion='reduce', service_workers='block')
        page = handheld.new_page()
        page.set_default_timeout(8000)
        page.goto(origin + '/hunt.html#room=' + main['id'])
        page.locator('#quickJoinModes [data-join-mode=resume]').click()
        page.locator('#playerName').fill('Snowdrop Scouts')
        page.locator('#playerPin').fill('7582')
        page.locator('#resumeBtn').click()
        expect(page.locator('#quickProgress')).to_contain_text('3 found')
        def check_print(page, found, total):
            button=page.locator('[data-hunt-print=remaining]:visible').first
            button.click()
            dialog=page.get_by_role('dialog',name='Print your hunt')
            pages=dialog.locator('.hunt-print-page')
            expect(dialog.get_by_role('status')).to_contain_text(str(total-found)+' clues')
            expect(pages.locator('li')).to_have_count(total-found)
            expect(pages.first).to_contain_text(f'{found} of {total} found')
            expect(dialog.locator('[data-print-run]')).to_be_enabled(timeout=20000)
            illustrations=pages.locator('li img').evaluate_all('(imgs)=>imgs.map(img=>img.getAttribute("src"))')
            assert all(src.startswith(('./hunt-images/','./village-art/find-')) for src in illustrations)
            assert len(set(illustrations))==len(illustrations)
            assert not pages.locator('img[src^="/api/"],[src^="blob:"]').count()
            dialog.get_by_role('button',name='Close print preview').click()

        check_print(page, 3, main['clueCount'])
        if __import__("os").getenv("WORKSHEET_OUTPUT"):
            exec(open("ux-review/worksheet-samples.py").read())
            raise SystemExit(0)
        assert score(route, second)=={0,1,3}
        page.locator('#quickAll').click()
        tile = page.locator('[data-quick-find="5"]')
        tile.locator('xpath=ancestor::details').evaluate('(category)=>category.open=true')
        expect(tile.locator('.sticker-camera')).to_be_visible()
        handheld.set_offline(True)
        tile.press('Enter')
        with page.expect_file_chooser() as camera:
            page.locator('#captureCameraButton').click()
        assert camera.value.element.get_attribute('id') == 'captureCamera'
        expect(page.locator('#captureClueSummary li')).to_have_count(1)
        expect(page.locator('#quickProgress')).to_contain_text('3 found')
        page.locator('#photoCancel').click()
        assert score(route, second) == {0, 1, 3}
        tile.click()
        page.locator('#captureMarkWithoutPhoto').click()
        expect(page.locator('#quickProgress')).to_contain_text('4 found')
        assert score(route, second) == {0, 1, 3}
        handheld.set_offline(False)
        from time import sleep
        for _ in range(30):
            if score(route, second) == {0, 1, 3, 5}:
                break
            sleep(.1)
        assert score(route, second) == {0, 1, 3, 5}
        page.locator('#huntCaptureShortcut').click()
        with page.expect_file_chooser() as selection:
            page.locator('#captureCameraButton').click()
        selection.value.set_files({'name':'fictional.jpg','mimeType':'image/jpeg','buffer':jpeg.getvalue()})
        expect(page.locator('#photoPreview')).to_be_visible()
        page.locator('#captureCaptionLabel summary').click()
        page.locator('#captureCaption').fill('Restored draft')
        page.locator('#photoCancel').click()
        expect(page.locator('#photoActionStatus')).to_contain_text('Photo draft ready')
        page.reload()
        expect(page.locator('#photoActionStatus')).to_contain_text('Photo draft ready')
        page.locator('#huntCaptureAgain').click()
        expect(page.locator('#captureCaption')).to_have_value('Restored draft')
        page.locator('#photoSave').click()
        expect(page.locator('#photoActionStatus')).to_contain_text('Moment saved privately')
        assert any(row.get('caption') == 'Restored draft' for row in photos(route, second))
        assert all(row.get('caption') != 'Restored draft' for row in photos(route, other))
        assert score(route, second) == {0, 1, 3, 5}
        print('PASS: real mobile browser sign-in, keyboard collection while offline, reconnection sync, private photo draft across reload, and a second device token.')

        page.locator("#quickAll").click()
        tile = page.locator('[data-quick-find="6"]')
        tile.locator('xpath=ancestor::details').evaluate('(category)=>category.open=true')
        clue_name = tile.locator('strong').inner_text()
        tile.click()
        with page.expect_file_chooser() as library:
            page.locator('#captureLibraryButton').click()
        assert library.value.element.get_attribute('id') == 'photoCapture'
        library.value.set_files({'name':'clue.jpg','mimeType':'image/jpeg','buffer':jpeg.getvalue()})
        expect(page.locator('#captureClueSummary li')).to_have_text(clue_name)
        page.locator('#photoSave').click()
        expect(page.locator('#photoActionStatus')).to_contain_text('Find and photo saved privately')
        expect(tile).to_have_accessible_name(clue_name + ', collected')
        assert score(route, second) == {0, 1, 3, 5, 6}
        tile.click()
        with page.expect_file_chooser() as added:
            page.locator('#captureCameraButton').click()
        added.value.set_files({'name':'another.jpg','mimeType':'image/jpeg','buffer':jpeg.getvalue()})
        page.locator('#captureShareAction').click()
        expect(page.locator('#photoActionStatus')).to_contain_text('Find shared!')
        assert score(route, second) == {0, 1, 3, 5, 6}
        print('PASS: equal camera and library entry points, cancellation, manual fallback, library, private scoring, and another shared photo with no extra score.')

        classic = call(base, {'mode':'standalone','theme':'colors','title':'Classic Colors','photoMode':False}, cookie=cookie).json()['hunt']
        classic_page = handheld.new_page()
        classic_page.goto(origin + '/hunt.html#room=' + classic['id'])
        classic_page.locator('#playerName').fill('Classic Lights')
        classic_page.locator('#playerPin').fill('7582')
        classic_page.locator('#startBtn').click()
        suggested = classic_page.locator('[data-quick-find]')
        expect(suggested.first).to_be_visible()
        expect(suggested.first.locator('.sticker-camera')).to_have_count(0)
        initial_slots = suggested.evaluate_all('(tiles)=>tiles.map(tile=>tile.dataset.quickFind)')
        suggested.first.click()
        expect(classic_page.locator('#quickProgress')).to_contain_text('1 found')
        check_print(classic_page, 1, classic['clueCount'])
        stable_slots = suggested.evaluate_all('(tiles)=>[...tiles[0].closest("ul").children].map(slot=>slot.querySelector("button")?.dataset.quickFind)')
        assert stable_slots[1:] == initial_slots[1:], (stable_slots, initial_slots)
        expect(classic_page.locator('[data-quick-find="'+initial_slots[0]+'"]')).to_have_count(0)
        classic_page.locator('#quickUndo').click()
        expect(classic_page.locator('#quickProgress')).to_contain_text('0 found')
        classic_page.locator('#quickAlbum').click()
        album_tile = classic_page.locator('[data-play-sticker]').first
        album_name = album_tile.locator('strong').inner_text()
        album_tile.click()
        expect(classic_page.locator('#quickStatus')).to_contain_text(album_name + ' collected')
        classic_page.locator('#quickUndo').click()
        expect(classic_page.get_by_role('button',name=album_name + ', collect')).to_be_visible()
        print('PASS: standalone Classic collection, stable uncollected suggestions, collector’s album and Undo.')

        def moment_post(token, caption):
            return call(route+'/moments/create', {'caption':caption,'uploadId':uuid.uuid4().hex}, token,
                        {'photos':('fixture.jpg',jpeg.getvalue(),'image/jpeg')}, 201).json()['id']

        for i in range(5):
            moment_post(other, 'Earlier post '+str(i))
        page.locator('[data-mega-view=photos]').click()
        page.evaluate('window.huntMoments.refresh(true)')
        expect(page.get_by_text('Earlier post 4',exact=True)).to_be_visible()
        page.locator('.moments-compose button').click()
        page.locator('#momentsForm textarea').fill('Immediately visible own post')
        anchor=page.get_by_text('Earlier post 1',exact=True).locator('xpath=ancestor::article')
        top=lambda:anchor.evaluate('(el)=>el.getBoundingClientRect().top')
        anchor.evaluate('(el)=>el.scrollIntoView({block:"start"})')
        initial_top=top()
        incoming=moment_post(other,'Deferred incoming post')
        page.locator('#momentsForm button[type=submit]').click()
        expect(page.get_by_text('Immediately visible own post',exact=True)).to_be_visible()
        expect(page.get_by_text('Immediately visible own post',exact=True)).to_have_count(1)
        expect(page.locator('#momentsNewActivity')).to_be_visible()
        assert abs(top()-initial_top)<4,(initial_top,top())
        expect(page.locator('[data-mom-post="'+incoming+'"]')).to_have_count(0)
        page.locator('#momentsNewActivity').click()
        expect(page.get_by_text('Deferred incoming post',exact=True)).to_be_visible()
        print('PASS: own Friends post appears immediately, the visible post stays anchored, and other teams remain behind See new activity.')

        page.locator('[data-mega-view=play]').click()
        search = page.locator('#quickSearch')
        search.fill('baby yoda')
        search.press('End')
        expect(page.locator('[data-quick-find]:visible').first).to_be_visible()
        page.evaluate("""() => {
          window.searchNode = document.querySelector('#quickSearch');
          window.searchTile = document.querySelector('[data-quick-find]');
        }""")
        poll = lambda response: response.url == origin+route and response.request.method == 'GET'
        for _ in range(2):
            with page.expect_response(poll, timeout=11000):
                search.press('End')
            assert page.evaluate("""() => document.activeElement === searchNode &&
                searchNode.value === 'baby yoda' && searchNode.selectionStart === 9 &&
                searchTile === document.querySelector('[data-quick-find]')""")
            search.press('Backspace')
            search.press('a')
        search.fill('')
        if page.locator('#quickAll').inner_text() == 'View All by Category':
            page.locator('#quickAll').click()
        tile = page.locator('[data-quick-find="7"]')
        tile.locator('xpath=ancestor::details').evaluate('(chapter)=>chapter.open=true')
        tile.scroll_into_view_if_needed()
        page.evaluate("""() => {
          window.heldTile=document.querySelector('[data-quick-find="7"]');
          window.heldScroll=scrollY;
        }""")
        box=tile.bounding_box()
        page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        page.mouse.down()
        call(route+'/progress',{'playerToken':second,'add':[7],'remove':[]})
        with page.expect_response(poll,timeout=11000):
            pass
        assert page.evaluate("""() => heldTile.isConnected && heldTile.closest('details').open &&
           !heldTile.closest('li').classList.contains('is-found') && Math.abs(scrollY-heldScroll)<3""")
        page.evaluate("""() => document.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true}))""")
        page.mouse.move(1,1)
        page.mouse.up()
        expect(tile).to_have_accessible_name(tile.locator('strong').inner_text()+', collected')
        assert page.evaluate("heldTile === document.querySelector('[data-quick-find=\"7\"]')")
        tile.click()
        with page.expect_file_chooser() as incoming_library:
            page.locator('#captureLibraryButton').click()
        incoming_library.value.set_files({'name':'poll.jpg','mimeType':'image/jpeg','buffer':jpeg.getvalue()})
        page.locator('#captureCaptionLabel summary').click()
        field=page.locator('#captureCaption')
        field.fill('Keep this draft')
        incoming=moment_post(other,'Arrived while drafting')
        with page.expect_response(poll,timeout=11000):
            field.press('End')
        expect(field).to_have_value('Keep this draft')
        expect(field).to_be_focused()
        expect(page.locator('#photoPreview')).to_be_visible()
        page.locator('#photoCancel').click()
        page.locator('[data-mega-view=scores]').click()
        expect(page.locator('#leaderPanel')).to_be_visible()
        page.locator('[data-mega-view=play]').click()
        page.locator('#quickAlbum').click()
        expect(page.locator('#albumIndexTitle')).to_be_visible()
        print('PASS: four real eight-second polls preserve search, keyboard focus, a held sticker, open category, scroll and an unsaved photo caption. Second device finds appear on release.')
