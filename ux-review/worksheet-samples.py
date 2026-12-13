"""Run via hunt-worker-integration.py with WORKSHEET_OUTPUT. Simulate counts without mutating saved data."""
from pathlib import Path
from os import environ
import json
out=Path(environ['WORKSHEET_OUTPUT']);out.mkdir(exist_ok=True,parents=True)
page.evaluate("()=>window.originalPrintSnapshot=window.huntPrintSnapshot")
job=page.evaluate("()=>window.huntPrintSnapshot()")
assert len(job['clues'])==125
(out/'clues.json').write_text(json.dumps(job))
for count in [1,6,12,24,37,125,0]:
    page.evaluate("""([job,n])=>{
      const all=job.clues, groups=[...new Set(all.map(c=>c.category))],sorted=[];
      for(const g of groups)sorted.push(all.find(c=>c.category===g&&c.rarity)||all.find(c=>c.category===g));
      const left=sorted.concat(all.filter(c=>!sorted.includes(c))).slice(0,n);
      all.forEach(c=>c.found=!left.includes(c));
      window.huntPrintSnapshot=async()=>job;
    }""",[job,count])
    page.locator('[data-hunt-print=remaining]:visible').first.click()
    d=page.locator('#huntPrintDialog')
    if count:
        for ink in (False,True):
            if ink:d.locator('[data-print-ink]').check()
            expect(d.locator('[data-print-save]')).to_be_enabled(timeout=45000)
            assert d.locator('li').count()==count
            with page.expect_download() as download:d.locator('[data-print-save]').click()
            name='Hunt-'+str(count)+('-Ink' if ink else '-Color')
            download.value.save_as(out/(name+'.pdf'))
            assert page.evaluate("""()=>{const f=document.querySelector('iframe[title="Printable Christmas clues"]');const doc=f.contentDocument;return doc.images.length>0&&[...doc.images].every(i=>i.complete&&i.naturalWidth===1836)&&!doc.querySelector('nav,button,dialog')}""")
            markup=page.evaluate("""()=>document.querySelector('iframe[title="Printable Christmas clues"]').contentDocument.documentElement.outerHTML""")
            printer=browser.new_page()
            printer.set_content(markup)
            printer.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
            printer.pdf(path=out/(name+'-browser.pdf'),prefer_css_page_size=True,print_background=False)
            printer.close()
            if count==6 and not ink:
                page.evaluate('''()=>{
                  Object.defineProperty(navigator,'canShare',{configurable:true,value:({files})=>files.length===1});
                  Object.defineProperty(navigator,'share',{configurable:true,value:async({files})=>{
                    const [file]=files;
                    const bytes=new Uint8Array(await file.arrayBuffer());
                    window.sharedWorksheet={name:file.name,type:file.type,bytes:Array.from(bytes)};
                  }});
                }''')
                d.locator('[data-print-share]').click()
                page.wait_for_function('window.sharedWorksheet')
                shared=page.evaluate('window.sharedWorksheet')
                assert shared['name']=='Santa-HQ-Lights-Hunt.pdf' and shared['type']=='application/pdf'
                assert bytes(shared['bytes'])==(out/(name+'.pdf')).read_bytes()
                page.evaluate("delete navigator.canShare; delete navigator.share")
                page.evaluate("Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false})")
                with page.expect_download() as fallback:
                    d.locator('[data-print-share]').click()
                assert fallback.value.suggested_filename=='Santa-HQ-Lights-Hunt.pdf'
                page.evaluate("delete navigator.canShare")
                page.evaluate("""()=>{const f=document.querySelector('iframe[title="Printable Christmas clues"]');f.contentWindow.print=()=>window.didPrint=true}""")
                d.locator('[data-print-run]').click()
                assert page.evaluate("window.didPrint")
            print('Downloaded',name,flush=True)
    else:
        expect(d.get_by_text('You found every clue',exact=False)).to_be_visible()
        assert d.locator('[data-print-save]').is_disabled()
    d.locator('[aria-label="Close print preview"]').click()
    assert score(route,second)=={0,1,3}

# Use the real saved progress again and exercise the category policy in the dialog.
page.evaluate("()=>window.huntPrintSnapshot=window.originalPrintSnapshot")
page.locator('[data-hunt-print=remaining]:visible').first.click()
d = page.locator('#huntPrintDialog')
d.locator('input[value=all]').check()
d.locator('[data-print-select=none]').click()
expect(d.locator('[data-print-save]')).to_be_disabled()
categories = d.locator('[data-print-category]')
chosen = [categories.nth(i) for i in range(2)]
expected = sum(int(box.locator('..').locator('small').inner_text().strip('()')) for box in chosen)
for box in chosen:
    box.check()
expect(d.locator('[data-print-save]')).to_be_enabled(timeout=45000)
expect(d.locator('li')).to_have_count(expected)
with page.expect_download() as download:
    d.locator('[data-print-save]').click()
download.value.save_as(out / 'Hunt-Two-Categories.pdf')
d.locator('[aria-label="Close print preview"]').click()
assert score(route,second)=={0,1,3}
