"""Exercise tracker sound and facts with mobile touch and native Web Audio."""
import sys
from playwright.sync_api import expect, sync_playwright

BASE, CHROMIUM = sys.argv[1:3]
AUDIO_PROBE = """() => {
  const playing = new Set();
  const probe = window.trackerProbe = {loops:0, cues:0, peakLoops:0, peakCues:0, started:0, offsets:[], durations:[], cueLengths:[], speech:0, nonSilent:true};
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
    if (this.loop) { probe.offsets.push(args[1]); probe.durations.push(this.buffer.duration); }
    else probe.cueLengths.push(this.buffer.duration);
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
    def open_tracker(motion='no-preference', time='2026-12-07T18:00:00Z', service_workers='block'):
        context=browser.new_context(viewport={'width':320,'height':720}, is_mobile=True, has_touch=True,
                                    timezone_id='America/Chicago', reduced_motion=motion, service_workers=service_workers)
        page=context.new_page()
        page.set_default_timeout(6500)
        page.add_init_script('('+AUDIO_PROBE+')()')
        page.clock.install(time=time)
        # WebKit does not consistently deliver intercepted API requests after a worker
        # takes control. Stub only the fictional household; assets use the real worker.
        page.add_init_script('''(() => {
          const fetchNetwork=window.fetch.bind(window);
          window.fetch=(resource,options) => {
            const path=new URL(String(resource),location.href).pathname;
            if(path==='/api/kids/view')return Promise.resolve(Response.json({
              children:[{id:'1',name:'Poppy',icon:'elf-mint'}],selected:'1',letters:[],
              preferences:{sound:true},scope:'fixture'
            }));
            if(path==='/api/kids/preferences')return Promise.resolve(Response.json({ok:true}));
            return fetchNetwork(resource,options);
          };
        })()''')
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
    cities={'North Pole':'Arctic Ocean','Auckland':'New Zealand','Sydney':'Australia',
            'Tokyo':'Japan','Manila':'Philippines','Singapore':'Singapore','Agra':'India',
            'Dubai':'United Arab Emirates','Giza':'Egypt','Cape Town':'South Africa','Rome':'Italy',
            'Paris':'France','Rio de Janeiro':'Brazil','New York City':'United States',
            'Chicago':'United States','London':'United Kingdom'}
    pictures=set()
    for city,country in cities.items():
        if city!='North Pole':
            button(page,'Expand map').tap()
            expect(page.locator('#mapCity option')).to_have_count(17)
            page.get_by_role('combobox',name='Visit a stop').select_option(label=city)
        expect(page.get_by_role('heading',name=city,exact=True)).to_be_focused()
        expect(page.locator('#cityCountry')).to_have_text(country)
        picture=page.locator('#cityArt img')
        expect(picture).to_have_js_property('complete',True)
        assert picture.evaluate('(img)=>img.naturalWidth')>=680
        pictures.add(picture.get_attribute('src'))
        hotspot=page.locator('.city-landmark')
        hotspot.tap()
        expect(hotspot).to_have_attribute('aria-pressed','true')
        hotspot.tap()
        expect(hotspot).to_have_attribute('aria-pressed','false')
        fact=page.locator('#cityFact')
        shown=[fact.inner_text()]
        count=page.evaluate("trackerDestinations[document.querySelector('#cityScene').dataset.landmark].facts.length")
        assert count>=10
        for _ in range(count-1):
            button(page,'Another fun fact').tap()
            shown.append(fact.inner_text())
        assert len(set(shown))==count, (city,shown)
        button(page,'Another fun fact').tap()
        assert fact.inner_text()==shown[0]
    assert len(pictures)==16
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
    expect(page.get_by_role('heading',name='London')).to_be_visible()
    expect(page.locator('#practiceProgress')).to_have_attribute('value','100')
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
    page.context.set_offline(False)
    button(page,'Santa Tracker').tap()
    page.wait_for_function('trackerProbe.loops===1')
    assert page.evaluate('trackerProbe.offsets.at(-1)>20 && trackerProbe.durations[0]>55')
    button(page,'‹ Village').tap()
    button(page,'Santa Tracker').tap()
    page.wait_for_function('trackerProbe.loops===1')
    assert page.evaluate('trackerProbe.offsets.at(-1)>trackerProbe.offsets.at(-2)')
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

    offline=open_tracker(service_workers='allow')
    offline.evaluate('() => navigator.serviceWorker.ready.then(() => true)')
    assert offline.evaluate('''async () => {
      const scenes=Object.values(trackerDestinations);
      const responses=await Promise.all(scenes.map(scene=>caches.match(scene.image)));
      return responses.length===16 && responses.every(response=>response?.ok);
    }''')
    offline.reload()
    offline.wait_for_function('!!navigator.serviceWorker.controller')
    button(offline,'Santa Tracker').tap()
    offline.context.set_offline(True)
    button(offline,'Start Practice Flight').tap()
    button(offline,'Expand map').tap()
    offline.get_by_role('combobox',name='Visit a stop').select_option(label='Cape Town')
    offline.wait_for_function('document.querySelector("#cityArt img")?.naturalWidth >= 680')
    assert 'summer' in offline.locator('#cityFact').inner_text()
    offline.close()

    eve=open_tracker(time='2026-12-24T18:00:00Z')
    expect(eve.get_by_role('link',name='Track Santa Live!')).to_have_attribute('href','https://www.noradsanta.org/')
    expect(eve.locator('.map-window')).to_be_visible()
    print('Passed mobile Web Audio lifecycle, city landmark cues, expanded country facts, 16 illustrated landmarks and rotating carol openings, rotation and reduced motion, uninterrupted practice flight, and Christmas Eve NORAD link.')
