from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
from time import perf_counter
import mimetypes
root=Path.cwd()
base='http://santa-audit.test'
room='a'*32
profile={'familyName':'Snowdrop Family','children':[{'id':'1','name':'Poppy','budget':150},{'id':'2','name':'Jamie','budget':150}], 'traditions':[{'id':'cocoa','name':'Cocoa and carols','date':'2026-12-05'}], 'holidayPlans':{'shoppingItems':[{'id':'icing','name':'Cookie icing','source':'activity','done':False}]}}
records=[{'kind':'profile','id':'main','data':profile},{'kind':'gift','id':'g','data':{'id':'g','name':'Woodland puzzle','kid':'1','status':'Idea','giftPlacement':'undecided','price':18}}]
def fixture(r,signed):
 u=urlparse(r.request.url)
 if u.netloc!='santa-audit.test':return r.abort()
 path=u.path
 if path=='/api/auth/me':return r.fulfill(json={'authenticated':signed,'user':{'id':'demo'},'family':{'id':'fictional','name':'Snowdrop Family'}})
 if path=='/api/private/state':return r.fulfill(json={'records':records})
 if path=='/api/hunts/'+room:return r.fulfill(json={'hunt':{'title':'Snowdrop Lights','mode':'mega','seed':'mega-v4-2026','photoMode':True},'myProgress':{'found':[]},'leaders':[],'nights':[]})
 if path=='/api/hunts/'+room+'/join':return r.fulfill(json={'playerId':'fixture','playerToken':'fictional','nickname':'Snowdrop'})
 if path.startswith('/api/'):return r.fulfill(json={})
 f=root/(path.strip('/') or 'index.html')
 if not f.is_file() and not f.suffix:f=f.with_suffix('.html')
 if not f.is_file():return r.fulfill(status=404)
 r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(root.parent/'review/chromium-dist/chromium'),args=['--no-sandbox'])
 for width in (390,1440):
  for signed in (False,True):
   c=b.new_context(viewport={'width':width,'height':900},is_mobile=width==390,has_touch=width==390,service_workers='block',reduced_motion='reduce')
   c.route('**/*',lambda r:fixture(r,signed))
   page=c.new_page();page.clock.set_fixed_time(__import__('datetime').datetime.fromisoformat('2026-12-05T18:00:00+00:00'))
   for path in (['/','/?view=plans','/?view=gifts','/?view=shopping','/?view=lights-hunt','/?view=santa-mail','/kids.html','/hunt.html#room='+room,'/hunt-print.html?theme=disney'] if signed else ['/']):
    start=perf_counter(); page.goto(base+path,wait_until='load')
    page.wait_for_timeout(180)
    headings=page.locator('h1:visible,h2:visible').all_text_contents()[:12]
    small=page.locator('button:visible').evaluate_all('(buttons)=>buttons.filter(b=>b.getBoundingClientRect().height<44).length')
    print(width,signed,path if '#room' not in path else 'hunt invitation',round((perf_counter()-start)*1000),small,headings,flush=True)
    if signed and path=='/':
     nav=page.locator('#mobileNav' if width==390 else '#studioShell nav')
     actions=nav.get_by_role('button',name='Shop',exact=True)
     start=perf_counter();actions.click();page.get_by_role('heading',name='Shopping',exact=False).first.wait_for()
     print('baseline Home to Shop: 1 tap',round((perf_counter()-start)*1000),flush=True)
     start=perf_counter();nav.get_by_role('button',name='Gifts',exact=True).click();page.get_by_role('button',name='Compare',exact=True).click()
     page.get_by_text('Woodland puzzle',exact=True).first.wait_for()
     print('baseline Shop to Gift Compare: 2 taps',round((perf_counter()-start)*1000),flush=True)
    if not signed:
     for el in page.locator('#familyGate button:visible').all(): print('entry',el.inner_text(),flush=True)
    if 'hunt.html#room' in path:
     page.locator('#playerName').fill('Snowdrop');page.locator('#playerPin').fill('1234');page.locator('#startBtn').click();page.locator('#huntBoard .find').first.wait_for(state='attached')
     print('hunt',page.locator('#huntBoard .find').count(),page.locator('#megaMenu button:visible').all_text_contents(),flush=True)
   c.close()
