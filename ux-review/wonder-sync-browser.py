"""Two independent browser devices, real local API, fictional households only."""
import subprocess,sys,datetime,tempfile,pathlib
from playwright.sync_api import sync_playwright,expect
certdir=tempfile.TemporaryDirectory();key=str(pathlib.Path(certdir.name)/'key.pem');cert=str(pathlib.Path(certdir.name)/'cert.pem')
subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
s=subprocess.Popen(['node','ux-review/wonder-sync-fixture.mjs',key,cert],stdout=subprocess.PIPE,text=True)
try:
    origin=s.stdout.readline().strip()
    assert origin.startswith('https://127.0.0.1:')
    with sync_playwright() as p:
        seed=p.request.new_context(extra_http_headers={'Origin':origin},ignore_https_errors=True)
        for name in ('wonder-test','separate-test'):
            r=seed.post(origin+'/api/auth/register',data={'email':name+'@example.org','password':'fictional-secure-password','familyName':name,'deferSurprisesSetup':True})
            assert r.status==201,r.text()
        seed.dispose()
        browsers=[p.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox','--ignore-certificate-errors']) for _ in range(2)]
        contexts=[b.new_context(viewport={'width':390,'height':850},is_mobile=True,has_touch=True,timezone_id='America/Chicago',ignore_https_errors=True) for b in browsers]
        pages=[c.new_page() for c in contexts]
        errors=[]
        for page in pages:
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-01T18:00:00+00:00'))
            page.goto(origin+'/wonder.html')
            expect(page.locator('#wonder-account-state')).to_contain_text('On this device')
        a,b=pages
        a.locator('#home-add-today').click()
        a.locator('#home-plan-title').fill('Guest-only activity')
        a.locator('#home-save-plan').click()
        def login(page,name):
            page.locator('#wonder-account-signin').click()
            page.locator('#wonder-auth-form input[name=email]').fill(name+'@example.org')
            page.locator('#wonder-auth-form input[name=password]').fill('fictional-secure-password')
            page.locator('#wonder-auth-form button[type=submit]').click()
            expect(page.locator('#wonder-account-name')).to_have_text(name,timeout=12000)
            expect(page.locator('#wonder-account-state')).to_have_text('Synced with your family')
        login(a,'wonder-test');login(b,'wonder-test')
        assert 'Guest-only activity' not in a.locator('#home-today-plans').inner_text()
        a.locator('#home-add-today').click()
        a.locator('#home-plan-title').fill('Family cocoa afternoon')
        a.locator('#home-plan-time').fill('14:15')
        a.locator('#home-save-plan').click()
        expect(a.locator('#wonder-account-state')).to_have_text('Synced with your family')
        b.locator('#wonder-account-sync').click()
        expect(b.locator('#home-today-plans')).to_contain_text('Family cocoa afternoon')
        b.locator('#home-today-plans button.home-plan-main').click()
        b.locator('#home-plan-title').fill('Family library afternoon')
        b.locator('#home-save-plan').click()
        expect(b.locator('#wonder-account-state')).to_have_text('Synced with your family')
        a.locator('#wonder-account-sync').click()
        expect(a.locator('#home-today-plans')).to_contain_text('Family library afternoon')
        a.goto(origin+'/winter.html')
        expect(a.locator('#wonder-account-state')).to_have_text('Synced with your family')
        target=a.locator('#winter-stamps .winter-stamp').first
        title=target.locator('.winter-stamp-title').inner_text()
        target.click();a.locator('#winter-plan-date').fill('2027-01-01')
        a.locator('#winter-plan-form button[type=submit]').click();a.locator('#winter-collect').click()
        expect(a.locator('#wonder-account-state')).to_have_text('Synced with your family')
        b.reload()
        expect(b.locator('#home-today-plans')).to_contain_text(title)
        b.locator('#wonder-account-logout').click()
        expect(b.locator('#wonder-account-state')).to_contain_text('On this device')
        assert 'Family library afternoon' not in b.locator('#home-today-plans').inner_text()
        login(b,'separate-test');assert 'Family library afternoon' not in b.locator('#home-today-plans').inner_text()
        assert not errors,errors
        print('PASS: mobile sign-in, guest isolation, two-device plan creation and editing, Winter-to-calendar sync, sign-out and different household isolation.')
        for br in browsers:br.close()
finally:s.terminate();s.wait(timeout=10);certdir.cleanup()
