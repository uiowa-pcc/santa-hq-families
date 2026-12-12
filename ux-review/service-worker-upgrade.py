"""Check the release cache transition on a local origin, without production accounts."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import check_output
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path.cwd()
current = (root / 'public/sw.js').read_bytes()
previous = check_output(['git', 'show', '91d6ec3:sw.js'])


class PreviewHandler(SimpleHTTPRequestHandler):
    worker = previous

    def log_message(self, *args):
        pass

    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if path == '/sw.js':
            data, mime = self.worker, 'text/javascript'
        elif path.startswith('/api/'):
            data, mime = b'{}', 'application/json'
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


with ThreadingHTTPServer(('127.0.0.1', 0), partial(PreviewHandler, directory=root / 'public')) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=str(root.parent / 'review/chromium-dist/chromium'), args=['--no-sandbox'])
        context = browser.new_context(**pw.devices['iPhone 13'])
        context.route('**/*', lambda route: route.continue_() if route.request.url.startswith('http://127.0.0.1:') else route.abort())
        page = context.new_page()
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.wait_for_function("navigator.serviceWorker.ready.then(()=>caches.has('santa-hq-v174-hunt-print-friends'))")
        page.evaluate("localStorage.setItem('santa_hq_upgrade_test', 'fictional pending edit marker')")
        PreviewHandler.worker = current
        page.evaluate("navigator.serviceWorker.getRegistration().then(reg => reg.update())")
        page.wait_for_function("async () => !!(await navigator.serviceWorker.getRegistration()).waiting")
        page.close()
        page=context.new_page()
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.wait_for_function("async () => (await caches.has('santa-hq-v175-simplicity-review')) && !(await caches.has('santa-hq-v174-hunt-print-friends'))")
        assert page.evaluate("localStorage.getItem('santa_hq_upgrade_test')") == 'fictional pending edit marker'
        assert page.evaluate("async () => !(await caches.match('/api/auth/me'))")
        context.set_offline(True)
        page.reload()
        assert page.locator('#familyGate').is_visible()
        assert page.evaluate("async () => {try{await fetch('/api/auth/me');return false}catch{return true}}")
        print('PASS: previous worker upgrades, old shell retires, local storage remains, and private API does not replay offline.')
    server.shutdown()
