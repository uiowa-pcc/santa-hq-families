"""Package the approved app assets with a fictional, offline-only review fixture."""
import base64
import gzip
import json
import mimetypes
import re
import sys
from io import BytesIO
from PIL import Image
from pathlib import Path

public = Path('public')
assets = {}
for asset in public.rglob('*'):
    relative = asset.relative_to(public).as_posix()
    if asset.is_file() and asset.suffix in {'.webp', '.png', '.jpg', '.jpeg', '.svg', '.woff2', '.json'}:
        if relative.startswith('hunt-images/') and asset.suffix != '.json' and '--audit' not in sys.argv:
            continue
        mime = mimetypes.guess_type(asset)[0] or 'application/octet-stream'
        if asset.suffix == '.woff2':
            mime = 'font/woff2'
        data=asset.read_bytes()
        if asset.suffix in {'.webp','.png','.jpg','.jpeg'} and len(data)>22000:
            im=Image.open(asset)
            im.thumbnail((1100,900))
            reduced=BytesIO()
            im.save(reduced,format='WEBP',quality=78)
            if reduced.tell()<len(data):
                data=reduced.getvalue()
                mime='image/webp'
        assets[relative] = 'data:' + mime + ';base64,' + base64.b64encode(data).decode()

if '--enhancements' in sys.argv:
    for i, source in {1:'christmas-plans-art/activity-54.webp',4:'christmas-plans-art/activity-39.webp',
                      10:'christmas-plans-art/activity-45.webp',11:'planner-art/skates.webp'}.items():
        image = Image.open(public / source).convert('RGBA')
        width, height = image.size
        portrait_width = min(width, round(height * .71))
        left = (width - portrait_width) // 2
        portrait = image.crop((left, 0, left + portrait_width, height))
        portrait.thumbnail((680, 960))
        output = BytesIO()
        portrait.save(output, 'WEBP', quality=85)
        assets[f'sample-memories/{i}'] = 'data:image/webp;base64,' + base64.b64encode(output.getvalue()).decode()

if '--audit' not in sys.argv:
    assets['hunt-images/manifest.json'] = 'data:application/json;base64,e30='

def css(text, markers=False):
    def replace(match):
        url = match[2].removeprefix('./')
        return 'url("' + ('@@'+url+'@@' if markers else assets[url]) + '")' if url in assets else match[0]
    return re.sub(r"""url\((["']?)([^)"']+)\1\)""", replace, text)

local_font = '@font-face{font-family:Outfit;src:url(@@guide-fonts/outfit-latin-wght-normal.woff2@@);font-weight:100 900}@font-face{font-family:"DM Sans";src:url(@@guide-fonts/dm-sans-latin-wght-normal.woff2@@);font-weight:100 900}'
for asset in public.glob('*.css'):
    assets[asset.name] = 'data:text/css;base64,' + base64.b64encode(css(asset.read_text()).encode()).decode()

def js(text):
    return (text.replace("location.replace('./kids.html')", "window.santaPreviewNavigate('kids')")
                .replace("location.replace('./')", "window.santaPreviewNavigate('index')")
                .replace("location.assign(holidayHuntLink(hunts[0].id))", "window.santaPreviewNavigate('hunt')")
                .replace("location.assign(link);return}if(navigator.clipboard", "window.santaPreviewNavigate('hunt');return}if(navigator.clipboard")
                .replace('const frag=location.hash;', "const frag='#room='+parent.santaReview.room;")
                .replace('</script', '<\\/script'))

def module_imports(script):
    def resolve(dependency):
        module=module_imports((public/dependency[1]).read_text()).encode()
        return "from 'data:text/javascript;base64,"+base64.b64encode(module).decode()+"'"
    return re.sub(r"from '\./([^']+)'",resolve,script)

def inline_script(match):
    attributes, name = match.groups()
    script = js((public/name).read_text())
    if 'type="module"' in attributes:
        script = module_imports(script)
    return '<script'+attributes+'>'+script+'</script>'

access = Path('family-access.js').read_text()
access = re.sub(r'^export ', '', access, flags=re.M)
fixture = 'window.santaReviewAccess = (() => {\n' + access + '\nreturn {projectFamilyProfile,mergeFamilyProfile,projectKidsTraditions};})();\n' + Path('ux-review/fixture.js').read_text()
pages = {}
for name in ['index', 'hunt', 'kids', 'hunt-print']:
    html = (public / (name+'.html')).read_text()
    html = re.sub(r'<link\b[^>]+https?://[^>]+>', '', html, flags=re.I)
    html = re.sub(r'<link\b[^>]*rel="manifest"[^>]*>', '', html, flags=re.I)
    html = re.sub(r'(<link\b[^>]*href=")\./([^"?]+\.css)(?:\?[^"]*)?(")', lambda m:m[1]+'@@'+m[2]+'@@'+m[3], html)
    html = re.sub(r'<style>(.*?)</style>', lambda m:'<style>'+css(m[1], markers=True)+'</style>', html, flags=re.S)
    html = re.sub(r'<script([^>]*)\bsrc="\./([^"?]+)(?:\?[^"]*)?"[^>]*>\s*</script>',inline_script,html)
    html = re.sub(r'(<(?:img|source)\b[^>]*\bsrc=")\./([^"?]+)(")',lambda m:m[1]+('@@'+m[2]+'@@' if m[2] in assets else './'+m[2])+m[3],html)
    security = '''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob: data:; style-src 'unsafe-inline' data:; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'">'''
    if '--simple' in sys.argv and name=='index':
        security=security.replace("connect-src 'none'", "connect-src blob: data:; worker-src blob:;").replace("script-src 'unsafe-inline'", "script-src 'unsafe-inline' 'wasm-unsafe-eval'")
        security+='''<script>
        const urls={};
        for(const n of ['tesseract.min.js','tesseract-core-lstm.wasm.js','worker.min.js']){
         const prefix=n==='worker.min.js'?atob(parent.santaReview.assets['scan/tesseract-core-lstm.wasm.js'])+';self.fetch=()=>Promise.resolve(new Response(Uint8Array.from(atob("'+parent.santaReview.assets["scan/eng.traineddata.gz"]+'"),c=>c.charCodeAt(0))));':'';
         urls[n]=URL.createObjectURL(new Blob([prefix,atob(parent.santaReview.assets["scan/"+n])],{type:'text/javascript'}));
        }
        window.previewOCR=urls;
        </script>'''
    html = re.sub(r'<head>',lambda _: '<head>'+security+'<style>'+local_font+'</style><script>'+fixture+'</script>',html,count=1,flags=re.I)
    pages[name]=html
# Embedding JSON in a script requires escaping '<' to keep HTML terminators inert.
def payload(obj):
    return json.dumps(obj,ensure_ascii=False).replace('<','\\u003c')

shell='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Santa HQ · Christmas Tradition Planners</title><style>
*{box-sizing:border-box}body{margin:0;background:#f7f4ef;color:#183f34;font:14px/1.35 system-ui;height:100dvh;display:flex;flex-direction:column}header{z-index:1;display:flex;align-items:center;flex-wrap:wrap;gap:.35rem .55rem;padding:.35rem .6rem;background:#fff9f5;border-bottom:1px solid #d6ded7}header p{margin:0}button{font:inherit;font-weight:700;color:#183f34;background:white;border:1px solid #abc4b8;border-radius:10px;min-height:44px;padding:5px 9px}button[aria-pressed=true]{color:#8c143e;background:#fbe2ea;border-color:#ca849c}button:focus-visible{outline:3px solid #135f4a;outline-offset:2px}iframe{border:0;width:100%;min-height:0;flex:1}small{font-size:.8rem} </style></head><body>
<header aria-label="Preview controls"><p><strong>Tradition Planners preview</strong><br><small>Fictional data · PIN 1234</small></p><button data-scenario="populated" aria-pressed="true">Populated family</button><button data-scenario="collection" aria-pressed="false">Six traditions</button><button data-scenario="late" aria-pressed="false">Late December</button><button data-scenario="empty" aria-pressed="false">New family</button></header>
<iframe id="app" title="Santa HQ interactive application preview" sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"></iframe>
<script>
(async()=>{
const packed=Uint8Array.from(atob('PAYLOAD'),char=>char.charCodeAt(0));
const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
const {assets,pages}=await new Response(stream).json();
const readAsset=fetch.bind(window);
window.santaReview={assets,readAsset,scenario:'populated',room:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',session:{},open(name){const html=pages[name];if(html)document.getElementById('app').srcdoc=html.replace(/@@([a-z0-9_./-]+)@@/gi,(token,path)=>assets[path]||token);}};
document.querySelector('header').addEventListener('click',event=>{
 const button=event.target.closest('[data-scenario]');
 if(!button)return;
 document.querySelectorAll('[data-scenario]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 santaReview.scenario=button.dataset.scenario;santaReview.session={};santaReview.open('index');
});
santaReview.open('index');
})().catch(()=>{document.getElementById('app').srcdoc='<p>This preview needs a recent browser with gzip stream support.</p>';});
</script></body></html>'''
if '--enhancements' in sys.argv:
    shell=shell.replace('allow-modals allow-popups"','allow-modals allow-popups allow-downloads"')
    shell=shell.replace('Tradition Planners preview','Voice, stables & Christmas Memories preview')
    shell=shell.replace('Fictional data · PIN 1234','Fictional family · Sample audio · PIN 1234')
    shell=shell.replace('<button data-scenario="populated" aria-pressed="true">Populated family</button><button data-scenario="collection" aria-pressed="false">Six traditions</button><button data-scenario="late" aria-pressed="false">Late December</button><button data-scenario="empty" aria-pressed="false">New family</button>', '<button data-view="index">Family Home</button><button data-view="kids">Kids View</button>')
    shell=shell.replace("scenario:'populated'", "scenario:'enhancements'")
    shell=shell.replace("const button=event.target.closest('[data-scenario]');", "const direct=event.target.closest('[data-view]');if(direct){santaReview.open(direct.dataset.view);return;}const button=event.target.closest('[data-scenario]');")
if '--reindeer' in sys.argv:
    shell=shell.replace('Tradition Planners preview','Reindeer Stables preview')
    shell=shell.replace('Fictional data · PIN 1234','Use a care tool or pet the reindeer')
    shell=shell.replace('<button data-scenario="populated" aria-pressed="true">Populated family</button><button data-scenario="collection" aria-pressed="false">Six traditions</button><button data-scenario="late" aria-pressed="false">Late December</button><button data-scenario="empty" aria-pressed="false">New family</button>','')
    shell=shell.replace("santaReview.open('index');","santaReview.open('kids');")
if '--simple' in sys.argv:
    for name in ('tesseract.min.js','worker.min.js','eng.traineddata.gz','tesseract-core-lstm.wasm.js'):
        assets['scan/'+name]=base64.b64encode((public/'scan'/name).read_bytes()).decode()
    shell=shell.replace('Voice, stables & Christmas Memories preview','Santa HQ · Family preview').replace('Fictional family · Sample audio','Fictional family').replace('Christmas Tradition Planners','Family preview')
if '--audit' in sys.argv:
    shell=shell.replace('Santa HQ · Family preview','Santa HQ · Simplicity review')
    shell=shell.replace('Fictional family · PIN 1234','Fictional family · PIN 1234 · Calendar links simulated')
    shell=shell.replace('<button data-view="kids">Kids View</button>', '<button data-view="kids">Kids View</button><button data-view="hunt">Lights &amp; Hunts</button><button data-scenario="empty">First use</button><button data-scenario="enhancements">Demo family</button>')
if '--calendar-first' in sys.argv:
    shell=shell.replace('Santa HQ · Family preview','Santa HQ · Christmas Plans')
    shell=shell.replace('Fictional family · PIN 1234','Demo starts December 13 · Sample events · PIN 1234')
    shell=shell.replace("scenario:'enhancements'", "scenario:'calendar-first'")
    shell=shell.replace('<button data-view="index">Family Home</button><button data-view="kids">Kids View</button>','')
if '--onboarding' in sys.argv:
    shell=shell.replace('Santa HQ · Christmas Plans','Santa HQ · First-use preview')
    shell=shell.replace('Demo starts December 13 · Sample events · PIN 1234','Fictional accounts · Use PIN 1234 for protected features')
    shell=shell.replace("scenario:'calendar-first'", "scenario:'onboarding'")
    shell=shell.replace('</header>','<button data-scenario="onboarding">Start over</button></header>',1)
compressed=base64.b64encode(gzip.compress(payload({'assets':assets,'pages':pages}).encode(),mtime=0)).decode()
Path(sys.argv[1]).write_text(shell.replace('PAYLOAD',compressed,1))
