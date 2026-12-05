from pathlib import Path
import sys
from time import perf_counter
from playwright.sync_api import sync_playwright, expect
root=Path.cwd()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(root.parent/'review/chromium-dist/chromium'),args=['--no-sandbox'])
 for width in [320,390,1440]:
  page=b.new_page(viewport={'width':width,'height':900},has_touch=width<500)
  errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
  page.goto(Path(sys.argv[1]).resolve().as_uri())
  button=lambda name:page.get_by_role('button',name=name,exact=True).first
  press=lambda name:button(name).click()
  nav=lambda name:page.get_by_role('navigation',name='Main navigation').get_by_role('button',name=name,exact=True).click()
  def measure(name,fn):
   start=perf_counter();fn();print(width,name,round((perf_counter()-start)*1000),flush=True)
  def gift():
   nav('Gifts');expect(page.get_by_text('Woodland puzzle',exact=True)).to_have_count(0)
   press('Unlock surprises');page.get_by_label('Four-digit PIN').fill('1234');press('Unlock')
   for i in range(5):
    page.get_by_label('Gift name or product link').fill('Test idea '+str(i));press('Save idea')
   expect(page.get_by_text('Test idea 4',exact=True)).to_be_visible();press('Compare')
   expect(page.get_by_text('Woodland puzzle',exact=True)).to_be_visible();press('Choose gift')
   press('Lock surprises');expect(page.get_by_text('Woodland puzzle',exact=True)).to_have_count(0)
  def shopping():
   nav('Shop');expect(page.get_by_text('Elf ribbon',exact=True)).to_have_count(0)
   page.get_by_role('checkbox',name='Check off: Cookie icing').click();press('Undo');expect(page.get_by_text('Cookie icing',exact=True)).to_be_visible()
  def plans():
   nav('Plans');press('Ideas');press('Something easy');press('Schedule')
   page.get_by_role('checkbox',name='Pick a Christmas book').check();page.get_by_role('checkbox',name='Add Cocoa to Shopping').check()
   press('Save plan');press('Get ready');press('Close')
   nav('Shop');expect(page.get_by_text('Cocoa',exact=True)).to_be_visible()
  def hunt():
   press('Preview scenarios');press('Competition invitation')
   page.get_by_label('Team name').fill('Snowdrop');page.get_by_label('Team PIN').fill('1234');press('Join hunt')
   press('Capture a find');press('Use sample photo');press('Save find')
   press('Feed');expect(page.get_by_text('Found Christmas tree',exact=True)).to_have_count(0)
   press('Capture a find');press('Use sample photo');page.get_by_role('checkbox',name='Share with this competition').check();press('Save find')
   expect(page.get_by_text('Found Christmas tree',exact=True)).to_be_visible()
   press('Find');expect(page.get_by_text('1 found · Goal: 100 of 125',exact=True)).to_be_visible()
   press('Feed');press('Like');page.get_by_label('Comment').fill('Love this!');press('Post')
   expect(page.get_by_text('Love this!',exact=True)).to_be_visible()
  def kid():
   press('Preview scenarios');press('Christmas Eve');press('Kids View');press('Santa Tracker');press('Follow Santa');press('North Pole Village');press('Family Home')
   expect(page.get_by_role('heading',name='It’s Christmas Eve!')).to_be_visible()
  def signup():
   press('Preview scenarios');press('First-time parent');page.get_by_label('Email').fill('synthetic@example.invalid');page.get_by_label('Password').fill('fictional123');press('Continue to demo family')
   expect(page.get_by_role('heading',name='Welcome to Santa HQ')).to_be_visible()
  for name,flow in [('gifts',gift),('shopping',shopping),('plans',plans),('hunt',hunt),('kids',kid),('new-parent',signup)]:measure(name,flow)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  assert not errors,errors
  page.close()
