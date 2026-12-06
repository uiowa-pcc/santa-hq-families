"""Review touch-size playsets in the focused, fictional-data preview."""
from pathlib import Path
import re
from sys import argv
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=argv[2],args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':320,'height':720},is_mobile=True,has_touch=True)
    page.set_default_timeout(5500)
    page.on("pageerror", lambda error: print(error, flush=True))
    page.goto(Path(argv[1]).resolve().as_uri())
    kids=page.frame_locator('#kids-review')
    expect(kids.get_by_role('heading',name='Toy Workshop')).to_be_visible()
    for toy in ['horse','train','bear']:
        kids.locator(f'[data-toy="type-{toy}"]').tap()
        kids.locator('[data-tool=bow]').tap()
        kids.locator('[data-surface]').tap(position={'x':65,'y':85})
        kids.locator('[data-tool=star]').tap()
        kids.locator('[data-surface]').tap(position={'x':135,'y':135})
        pieces=kids.locator('[data-piece]')
        expect(pieces).to_have_count(2)
        positions=pieces.evaluate_all('(nodes)=>nodes.map(piece=>piece.getAttribute("style"))')
        kids.locator('[data-piece="0"]').press('ArrowLeft')
        assert pieces.evaluate_all('(nodes)=>nodes.map(piece=>piece.getAttribute("style"))')!=positions
        model=kids.locator('.workshop-room .toy-model > img')
        positions=pieces.evaluate_all('(nodes)=>nodes.map(piece=>piece.getAttribute("style"))')
        data_urls=set()
        for i,color in enumerate(['Mint','Cherry','Icy blue']):
            before=model.get_attribute('src')
            kids.get_by_role('button',name=color,exact=True).tap()
            expect(kids.get_by_role('button',name=color,exact=True)).to_have_attribute('aria-pressed','true')
            expect(model).to_have_attribute('src',re.compile('^data:image/png;'))
            expect(model).not_to_have_attribute('src',before) if i else None
            pixels=model.evaluate(r"""img=>{
              const c=document.createElement('canvas'); c.width=img.naturalWidth; c.height=img.naturalHeight;
              const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
              const [r,g,b]=[...document.querySelectorAll('.paint-pot')].find(btn=>btn.getAttribute('aria-pressed')==='true').style.getPropertyValue('--paint').match(/\w{2}/g).map(v=>parseInt(v,16));
              const data=ctx.getImageData(0,0,c.width,c.height).data;
              let matches=0;
              for(let p=0;p<data.length;p+=4){
                if(data[p+3]<230)continue;
                const delta=[data[p]-r,data[p+1]-g,data[p+2]-b];
                if(Math.max(...delta)-Math.min(...delta)<24&&Math.abs(delta[0])<72)matches++;
              }
              return matches;
            }""")
            assert pixels>350,(toy,color,pixels)
            data_urls.add(model.get_attribute('src'))
            assert pieces.evaluate_all('(nodes)=>nodes.map(piece=>piece.getAttribute("style"))')==positions
        assert len(data_urls)==3
    page.get_by_role('button',name='Reindeer Stables').tap()
    expect(kids.get_by_role('heading',name='Reindeer Stables')).to_be_visible()
    stage=kids.locator('.deer-stage')
    reindeer=kids.get_by_role('img',name='Reindeer',exact=True)
    expect(reindeer).to_be_visible()
    for label,action in [('Pet','pet'),('Carrot','carrot'),('Brush','brush'),('Bell','bell'),('Pet','pet'),('Pet','play')]:
        if label!='Pet':
            kids.get_by_role('button',name=label,exact=True).tap()
        elif kids.locator('[data-tool][aria-pressed=true]').count():
            kids.locator('[data-tool][aria-pressed=true]').tap()
        kids.locator('[data-surface]').tap()
        expect(stage).to_have_attribute('data-reaction',action)
        expect(reindeer).to_be_visible()
        assert reindeer.evaluate("(img)=>img.complete && img.naturalWidth>0")
        assert kids.locator('.stable-prompt').bounding_box()['y']<stage.bounding_box()['y']
    # Use real touch pointer capture, including a move into the coat.
    brush=kids.get_by_role('button',name='Brush',exact=True)
    brush.scroll_into_view_if_needed()
    source=brush.bounding_box()
    target=stage.bounding_box()
    start=(source['x']+source['width']/2,source['y']+source['height']/2)
    finish=(target['x']+target['width']*.46,target['y']+target['height']*.66)
    touch=page.context.new_cdp_session(page)
    touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':start[0],'y':start[1]}]})
    touch.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':finish[0],'y':finish[1]}]})
    expect(stage).to_have_class(re.compile('brushing'))
    touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    expect(stage).to_have_attribute('data-reaction','brush')
    if brush.get_attribute('aria-pressed')=='true':
        brush.tap()
    page.emulate_media(reduced_motion='reduce')
    kids.get_by_role('button',name='Brush',exact=True).tap()
    kids.locator('[data-surface]').tap()
    assert kids.locator('.deer-actor').evaluate("(el)=>getComputedStyle(el).animationName")== 'none'
    expect(kids.locator('.stable-feedback')).to_contain_text('relaxes')
    expect(reindeer).to_be_visible()
    print('PASS: 320px touch layout, nine toy palettes, preserved duplicate-capable decorations and movement, caretaking reactions and reduced motion.')
