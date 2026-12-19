"""Run after node prepare-assets.mjs with Python Playwright and Chromium."""
import subprocess, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit

# Run the same isolated Worker SQLite harness used by the repository tests.
source=Path('worker.test.mjs').read_text().split('for(const [name,adults,children]')[0]
sample=Path(__file__).with_name('sample.js').read_text()
worker=subprocess.Popen(['node','--input-type=module','-e',source+sample+"""
Object.assign(gifts[0],{giftPlacement:'tree',lockedIn:true,status:'To buy'});
Object.assign(gifts[1],{planLane:'1-gifts',status:'To buy'});
const user=await api('/api/auth/register',{email:'review@example.org',password:'local-demo-password',familyName:settings.familyName,child1:'Poppy',child2:'Finn'});
for(const record of [{kind:'profile',id:'main',data:settings},...gifts.map(g=>({kind:'gift',id:g.id,data:g}))]){
 const r=await api('/api/private/write',{...record,deleted:false},user.token);assert.equal(r.status,200);
}
const rl=(await import('node:readline')).createInterface({input:process.stdin});
for await(const line of rl){
 const {route,body,owner}=JSON.parse(line);
 const {status,data}=await api(route,body,owner?user.token:null);
 console.log(JSON.stringify({status,data}));
}
"""],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def api(route,owner=False,body=None):
    worker.stdin.write(json.dumps(dict(route=route,owner=owner,**({} if body is None else {'body':body})))+'\n')
    worker.stdin.flush()
    return json.loads(worker.stdout.readline())
def serve(r,owner):
    url=urlsplit(r.request.url)
    if url.netloc!='santa.test':return r.abort()
    if url.path.startswith('/api/'):
        result=api(url.path+('?'+url.query if url.query else ''),owner and not url.path.startswith('/api/public/'),r.request.post_data_json if r.request.post_data else None)
        return r.fulfill(status=result['status'],json=result['data'])
    f=Path('public',url.path.lstrip('/') or 'index.html')
    return r.fulfill(path=f) if f.is_file() else r.abort()
errors=[]
def mobile(width,owner=False):
    c=b.new_context(viewport=dict(width=width,height=740),is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
    c.route('**/*',lambda r:serve(r,owner))
    p=c.new_page()
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(5000)
    return p
def publish():
    p.click('[data-mf=preview]')
    p.wait_for_selector("#mf-live-guide [data-guide-child]")
    assert p.locator('#mf-live-guide [data-guide-child]').count()==2
    p.click('[data-mf=publish]')
    p.wait_for_selector('[data-mf=share]')
    for sel in ['[data-mf=share]','[data-mf=copy]','.mf-link-row a']:
        box=p.locator(sel).bounding_box()
        assert 0<=box['y']<660 and box['height']>=44 and box['x']+box['width']<=321,box
    return p.locator('.mf-link-row a').get_attribute('href')
def claim(page,gift,expected,name=None):
    page.click('[data-guide-claim='+gift+']')
    assert page.input_value('#claim-dialog input')==expected
    if name:page.fill('#claim-dialog input',name)
    page.click('#claim-dialog .fg-shop')
    page.wait_for_selector('[data-guide-undo='+gift+']')
try:
 with sync_playwright() as w:
    b=w.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox'])
    p=mobile(320,True)
    p.goto('https://santa.test/?view=gifts')
    p.click('.studio-heading [data-page=family]')
    p.click('[data-mf=recipient][data-id="2"]')
    for g in ['g0','g1','g3']:p.click('[data-mf-id='+g+']')
    p.locator('.wish-extra').filter(has=p.locator('[data-mf-id=g6]')).locator('summary').click()
    p.click('[data-mf-id=g6]')
    p.locator('.wish-extra').filter(has=p.locator('#mf-share-prices')).locator('summary').click()
    p.check('#mf-share-prices')
    url=publish()
    print('Published',flush=True)
    p.screenshot(path='/tmp/list-controls.png')
    p.evaluate("Object.defineProperty(navigator,'share',{value:async data=>window.shared=data.url})")
    p.click('[data-mf=share]')
    assert p.evaluate('window.shared')==url
    p.context.grant_permissions(['clipboard-read','clipboard-write'])
    p.click('[data-mf=copy]')
    assert p.evaluate('navigator.clipboard.readText()')==url
    with p.expect_popup() as new:
        p.click('.mf-link-row a')
    assert new.value.url==url
    new.value.close()
    a=mobile(360);other=mobile(390)
    for page in [a,other]:
        page.goto(url)
        page.wait_for_selector('[data-guide-claim=g0]')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not a.locator('.fg-covered').count()
    assert 'In Santa’s Bag' not in a.inner_text('.fg-wishes')
    claim(a,'g0','','Jo')
    assert 'Under the tree' not in a.inner_text('.fg-claimed')
    board=mobile(360,True)
    board.goto('https://santa.test/?view=gifts')
    tree='[data-placement=tree] [data-id=g1]'
    claimed='[data-placement=claimed] [data-id=g0]'
    board.wait_for_selector(claimed)
    assert not board.locator('[data-placement=tree] [data-id=g0]').count()
    assert board.locator(tree).count()>0
    assert 'Watercolor paint set' not in board.evaluate('holidayShoppingPage()')
    assert 'Winter storybook' in board.evaluate('holidayShoppingPage()')
    board.click('[data-view=compare]')
    board.wait_for_selector('.studio-compare-section:has-text("Claimed by relatives") [data-id=g0]')
    assert not board.locator('.studio-compare-section:has-text("Under the Tree") [data-id=g0]').count()
    board.click('[data-view=ideas]')
    other.click('[data-guide-claim=g0]');other.fill('#claim-dialog input','Sam')
    other.click('#claim-dialog .fg-shop');other.wait_for_selector('.fg-claimed')
    assert not other.locator('[data-guide-undo]').count()
    other.click('[data-guide-claim=g1]');assert other.input_value('#claim-dialog input')==''
    other.click('[data-cancel-claim]')
    a.reload();a.click('[data-guide-child="2"]')
    claim(a,'g3','Jo','Lee')
    a.click('[data-guide-child="1"]')
    claim(a,'g1','Lee')
    board.evaluate('SantaFamilies.refresh()')
    board.wait_for_selector('[data-placement=claimed] [data-id=g1]')
    a.click('[data-guide-undo=g1]');a.wait_for_selector('[data-guide-claim=g1]')
    board.evaluate('SantaFamilies.refresh()')
    board.wait_for_selector(tree)
    assert board.locator(claimed).count()>0
    assert api('/api/private/state?view=shared',True)['data']['claimedGiftIds']==[]
    before=api('/api/family/list',True)['data']['claims']
    assert {c['gift_id']:c['name'] for c in before}=={'g0':'Jo','g3':'Lee'}
    p.click('[data-mf-id=g2]')
    p.click('[data-mf=preview]')
    assert 'Claimed' in p.inner_text('#mf-live-guide .fg-covered')
    assert 'In Santa’s Bag' not in p.inner_text('#mf-live-guide .fg-wishes')
    p.click('[data-mf=preview]')
    assert publish()==url
    assert api('/api/family/list',True)['data']['claims']==before
    a.reload();a.wait_for_selector('[data-guide-claim=g2]');a.wait_for_selector('[data-guide-undo=g0]')
    other.reload();other.wait_for_selector('[data-guide-claim=g2]')
    assert not other.locator('[data-guide-undo]').count()
    for page,width in [(a,360),(other,390),(mobile(320),320)]:
        if width==320:page.goto(url)
        page.wait_for_selector('.fg-covered')
        assert page.inner_text('.fg-covered').strip().endswith('You claimed this' if page==a else 'Claimed')
        assert 'In Santa’s Bag' not in page.inner_text('.fg-wishes')
        assert 'In Santa’s Bag' in page.inner_text('.fg-bag summary')
        assert 'Watercolor paint set' not in page.inner_text('.fg-bag')
        assert page.locator('[data-guide-claim=g1]').count()==1
        assert page.locator('.fg-bag [data-guide-gift-id]').count()==1
        assert 'Holiday pajamas' in page.inner_text('.fg-bag')
        assert 'Undecided' not in page.inner_text('.fg-bag')
        assert page.locator('.fg-bag[open]').count()==1
        assert page.locator('.fg-claimed [data-guide-claim]').count()==0
        assert page.locator('.fg-claimed a').get_attribute('href')=='https://example.org/gift/0'
        assert '$18.00' in page.inner_text('.fg-claimed')
        assert page.locator('.fg-avatar[data-elf="elf-lilac-girl"]').count()==1
        page.evaluate('scrollTo(0,0)')
        page.wait_for_function('Array.from(document.querySelectorAll(".fg-bag-icon")).every(i=>i.naturalWidth>0)')
        page.screenshot(path=f'/tmp/wishes-{width}.png',full_page=True)
        page.click('.fg-about summary')
        assert page.locator('.fg-interests li').all_text_contents()==['Ice skating','Art supplies','Books','Unicorns']
        assert not page.locator('.fg-interests img').count()
        assert 'Lavender' in page.inner_text('.fg-colors') and '6' in page.inner_text('.fg-sizes')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/tmp/favorites-{width}.png')
    # A legacy duplicate bag row must not override an available or claimed wish.
    assert a.evaluate('''async()=>{
        const {guideMarkup}=await import('./family-guide-view.js');
        const wish={name:'Whale',id:'x',recipient:'1'};
        const list={children:[{name:'Sam',id:'1'}],ideas:[wish],bag:[wish]};
        const root=document.createElement('div');
        root.innerHTML=guideMarkup(list,new Set(),'1');
        if(root.querySelector('.fg-bag')||!root.querySelector('[data-guide-claim]'))return false;
        root.innerHTML=guideMarkup(list,new Set(['x']),'1');
        return !root.querySelector('.fg-bag,[data-guide-claim]')&&!!root.querySelector('.fg-claimed');
    }''')
    board.locator(claimed).first.click()
    assert 'Under the Tree' not in board.inner_text('#overlay')
    board.click('#overlay [data-page=family]')
    board.wait_for_selector('.mf-claims')
    board.click('[data-mf=release][data-id=g0]')
    board.wait_for_selector('[data-mf=release][data-id=g0]',state='detached')
    board.click('.wish-bar [data-page=gifts]')
    board.wait_for_selector('[data-placement=tree] [data-id=g0]')
    assert 'Watercolor paint set' in board.evaluate('holidayShoppingPage()')
    assert not errors,errors
    print('PASS published, share payload, clipboard, view, anonymous tabs, multiple claims, name edit, stale duplicate, scoped undo, update and retained claims.')
finally:
 worker.terminate()
