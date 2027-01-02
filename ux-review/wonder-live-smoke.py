"""Real Chromium mobile regression for the combined, built static release.
Uses a local HTTP origin with a signed-out stub only; no production data.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlsplit
import json, sys, time

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        path=urlsplit(self.path).path
        if path.startswith('/api/'):
            data=json.dumps({'authenticated':False} if path=='/api/auth/me' else {}).encode()
            self.send_response(200);self.send_header('Content-Type','application/json')
            self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(data)
        else: super().do_GET()

def wait_for_async(page, expression, timeout=35):
    deadline=time.monotonic()+timeout
    while time.monotonic()<deadline:
        if page.evaluate(expression): return
        page.wait_for_timeout(250)
    raise AssertionError("Timed out: "+expression)

class Server(ThreadingHTTPServer):
    request_queue_size=128

with Server(('127.0.0.1',0),partial(Handler,directory=Path.cwd()/'public')) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}'
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else '/usr/bin/chromium',args=['--no-sandbox'])
        for width in (int(sys.argv[2]),) if len(sys.argv)>2 else (390,):
            context=browser.new_context(viewport={'width':width,'height':850},is_mobile=True,has_touch=True,timezone_id='America/Chicago',reduced_motion='reduce')
            page=context.new_page();page.set_default_timeout(10000)
            errors=[];missing=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('response',lambda r:missing.append(r.url) if r.status>=400 and r.url.startswith(origin) and '/api/' not in r.url and 'favicon.ico' not in r.url else None)
            page.clock.set_fixed_time(__import__('datetime').datetime.fromisoformat('2027-01-01T18:00:00+00:00'))
            page.goto(origin+'/wonder.html')
            expect(page.locator('#home-season-title')).to_have_text('Winter Wonders')
            expect(page.locator('#wonder-account-state')).to_be_visible()
            page.locator('#home-add-today').click()
            page.locator('#home-plan-title').fill('Fictional live-test plan')
            page.locator('#home-plan-time').fill('10:30')
            page.locator('#home-save-plan').click()
            expect(page.locator('#home-today-plans')).to_contain_text('Fictional live-test plan')
            page.reload()
            expect(page.locator('#home-today-plans')).to_contain_text('Fictional live-test plan')
            page.locator('#home-season-action').click()
            expect(page.locator('#winter-stamps .winter-stamp')).to_have_count(13)
            page.locator('[data-topic="new-year"]').first.click()
            expect(page.locator('#winter-stamps .winter-stamp')).to_have_count(5)
            target=page.locator('#winter-stamps .winter-stamp').first
            title=target.locator('.winter-stamp-title').inner_text()
            target.click()
            page.locator('#winter-plan-date').fill('2027-01-01')
            page.locator('#winter-plan-form button[type=submit]').click()
            page.locator('#winter-collect').click()
            expect(page.locator('#winter-count')).to_have_text('1 / 13')
            page.goto(origin+'/wonder.html#calendar')
            expect(page.locator('#calendar-view')).to_be_visible()
            page.goto(origin+'/wonder.html')
            expect(page.locator('#home-today-plans')).to_contain_text(title)
            # Seasonal pages load with their original art and modules.
            for route,selector in [('/love.html','#love-cards'),('/spring.html','#spring-egg-grid')]:
                page.goto(origin+route);expect(page.locator(selector)).to_be_visible()
                assert page.locator(selector).locator('button').count()>0
                assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+2')
            page.goto(origin+'/wonder.html')
            page.locator('.wonder-account-santa').click()
            expect(page).to_have_title(__import__('re').compile('Santa HQ'))
            expect(page.locator('#familyGate')).to_be_visible()
            # Both versions coexist in the cache; none of the APIs is stored.
            page.evaluate("navigator.serviceWorker.register('/sw.js')")
            wait_for_async(page,"async()=>{let r=await navigator.serviceWorker.getRegistration(); return r?.active?.state==='activated'}")
            wait_for_async(page,"async()=>{let c=await caches.open('santa-hq-v221-wonder-family-sync');let u=(await c.keys()).map(r=>r.url);return ['/wonder.html','/santa-seasonal-tools.js?v=1','/tracker-destinations.js?v=christmas-world-2'].every(p=>u.some(r=>r.endsWith(p)))}")
            assert page.evaluate("async()=>{let c=await caches.open('santa-hq-v221-wonder-family-sync'); return !(await c.keys()).some(r=>r.url.includes('/api/'))}")
            wait_for_async(page,"async()=>{let r=await navigator.serviceWorker.getRegistration();return r?.active?.state==='activated'&&!r.installing&&!r.waiting}")
            assert not missing,missing
            assert not errors,errors
            print(f'PASS {width}px: January spotlight, dated plan persistence, New Year passport and calendar, February/spring, Santa link and combined safe cache.',flush=True)
            context.close()
        browser.close()
