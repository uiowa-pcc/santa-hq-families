from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path.cwd()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=str(root.parent/'review/chromium-dist/chromium'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':900},has_touch=True)
 page.set_default_timeout(8000)
 errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root.parent/'Santa_HQ_Final_Usability_Preview.html').as_uri())
 frame=page.frame_locator('#app')
 frame.get_by_role('button',name='Lights & Hunts',exact=False).first.click()
 expect(frame.locator('#playerName')).to_be_visible()
 frame.locator('#playerName').fill('Snowdrop Scouts')
 frame.locator('#playerPin').fill('1234')
 frame.locator('#startBtn').click()
 expect(frame.locator('#huntBoard .find')).to_have_count(125,timeout=10000)
 for label in ['Find','Feed','Capture','Scores','More']:
  expect(frame.locator('#megaMenu').get_by_role('button',name=label,exact=True)).to_be_visible()
 frame.locator('#megaMenu').get_by_role('button',name='Feed').click()
 expect(frame.get_by_text('Our first lights walk of the season!',exact=True)).to_be_visible()
 assert not errors,errors
 print('PASS 125-clue Mega, five hunt actions and fictional Feed')
