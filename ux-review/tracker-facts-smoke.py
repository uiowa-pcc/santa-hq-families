"""Exercise tracker sound and facts with mobile touch and native Web Audio."""
import sys
from playwright.sync_api import expect, sync_playwright

BASE, CHROMIUM = sys.argv[1:3]
AUDIO_PROBE = """() => {
  const playing = new Set();
  const probe = window.trackerProbe = {loops:0, cues:0, peakLoops:0, peakCues:0, started:0, speech:0, nonSilent:true};
  const originalStart = AudioBufferSourceNode.prototype.start;
  const originalStop = AudioBufferSourceNode.prototype.stop;
  const finished = node => {
    if (!playing.delete(node)) return;
    probe[node.loop ? 'loops' : 'cues']--;
  };
  AudioBufferSourceNode.prototype.start = function (...args) {
    originalStart.apply(this,args);
    playing.add(this);
    if (!this.buffer.getChannelData(0).some(x => x !== 0)) probe.nonSilent = false;
    probe[this.loop ? 'loops' : 'cues']++;
    probe.started++;
    probe.peakLoops = Math.max(probe.peakLoops, probe.loops);
    probe.peakCues = Math.max(probe.peakCues, probe.cues);
    this.addEventListener('ended', () => finished(this), {once:true});
  };
  AudioBufferSourceNode.prototype.stop = function (...args) {
    originalStop.apply(this,args);
    finished(this);
  };
  speechSynthesis.speak = () => probe.speech++;
}"""

with sync_playwright() as runtime:
    browser = runtime.webkit.launch() if CHROMIUM=='webkit' else runtime.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
    def open_tracker(motion='no-preference', time='2026-12-07T18:00:00Z'):
        context=browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True,
                                    timezone_id='America/Chicago', reduced_motion=motion, service_workers='block')
        page=context.new_page()
        page.set_default_timeout(6500)
        page.add_init_script('('+AUDIO_PROBE+')()')
        page.clock.install(time=time)
        page.route('**/api/kids/view*',lambda route:route.fulfill(json={
            'children':[{'id':'1','name':'Poppy','icon':'elf-mint'}], 'selected':'1','letters':[],
            'preferences':{'sound':True},'scope':'fixture'}))
        page.route('**/api/kids/preferences',lambda route:route.fulfill(json={'ok':True}))
        page.goto(BASE+'/kids.html')
        page.get_by_role('button',name='Santa Tracker',exact=True).tap()
        return page
    def button(page,name):
        return page.get_by_role('button',name=name,exact=True)

    page=open_tracker()
    page.wait_for_function('trackerProbe.loops===1')
    button(page,'Start Practice Flight').tap()
    expect(page.locator('#exploreNearby')).to_have_text('Visit North Pole')
    page.locator('#exploreNearby').tap()
    page.wait_for_function('trackerProbe.started>=2')
    expect(page.get_by_role('heading',name='North Pole',exact=True)).to_be_focused()
    expect(button(page,'Back to Santa')).to_be_visible()
    expect(page.locator('.map-window')).to_be_visible()
    expect(page.get_by_text('Hear the story',exact=False)).to_have_count(0)
    for city in ('North Pole','Sydney','Tokyo','London'):
        if city!='North Pole':
            button(page,city).tap()
        fact=page.locator('#cityFact')
        shown=[fact.inner_text()]
        for _ in range(5):
            button(page,'Another fun fact').tap()
            shown.append(fact.inner_text())
        assert len(set(shown))==6, (city,shown)
        button(page,'Another fun fact').tap()
        assert fact.inner_text()==shown[0]
    # Automatic changes do not post to the manual screen-reader status region.
    first=page.locator('#cityFact').inner_text()
    announcement=page.locator('#factAnnouncement').inner_text()
    page.clock.fast_forward(12500)
    assert page.locator('#cityFact').inner_text()!=first
    assert page.locator('#factAnnouncement').inner_text()==announcement
    button(page,'Pause rotation').tap()
    frozen=page.locator('#cityFact').inner_text()
    page.clock.fast_forward(13000)
    assert page.locator('#cityFact').inner_text()==frozen
    expect(page.locator('#practiceProgress')).not_to_have_attribute('value','0')
    page.context.set_offline(True)
    button(page,'Another fun fact').tap()
    assert page.locator('#cityFact').inner_text()!=frozen
    button(page,'Ring the Westminster bells').tap()
    expect(button(page,'Ring the Westminster bells')).to_have_attribute('aria-pressed','true')
    button(page,'Ring the Westminster bells').tap()
    assert page.evaluate('trackerProbe.peakCues')==1
    page.clock.fast_forward(75500)
    button(page,'Back to Santa').tap()
    expect(button(page,'Replay Flight')).to_be_visible()
    expect(page.get_by_text('Welcome home, Santa!',exact=False)).to_be_visible()
    assert page.evaluate('trackerProbe.peakLoops===1 && trackerProbe.nonSilent && trackerProbe.speech===0')
    button(page,'Turn sound off').tap()
    page.wait_for_function('trackerProbe.loops===0 && trackerProbe.cues===0')
    button(page,'Turn sound on').tap()
    page.wait_for_function('trackerProbe.loops===1')
    button(page,'‹ Village').tap()
    page.wait_for_function('trackerProbe.loops===0 && trackerProbe.cues===0')
    expect(page.get_by_role('heading',name='North Pole Village')).to_be_visible()
    page.close()

    reduced=open_tracker('reduce')
    button(reduced,'Start Practice Flight').tap()
    button(reduced,'Expand map').tap()
    reduced.get_by_role('combobox',name='Visit a stop').select_option(label='North Pole')
    expect(button(reduced,'Resume rotation')).to_be_visible()
    first=reduced.locator('#cityFact').inner_text()
    reduced.clock.fast_forward(13000)
    assert reduced.locator('#cityFact').inner_text()==first
    button(reduced,'Another fun fact').tap()
    assert reduced.locator('#cityFact').inner_text()!=first
    reduced.close()

    eve=open_tracker(time='2026-12-24T18:00:00Z')
    expect(eve.get_by_role('link',name='Track Santa Live!')).to_have_attribute('href','https://www.noradsanta.org/')
    expect(eve.locator('.map-window')).to_be_visible()
    print('Passed mobile Web Audio lifecycle, city landmark cues, 24 offline facts, rotation and reduced motion, uninterrupted practice flight, and Christmas Eve NORAD link.')
