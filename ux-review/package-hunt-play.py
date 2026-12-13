"""Package the current and proposed hunt with offline fictional competition data."""
from pathlib import Path
import base64
import gzip
import json
import re
import subprocess
import sys
from io import BytesIO
from PIL import Image

baseline = '5a82a17a878f2f4e9e004746fb2875ec470b7e99'
public = Path('public')
fixture = Path('ux-review/hunt-play-fixture.js').read_text()
assets = {}
for asset in public.rglob('*'):
    rel = asset.relative_to(public).as_posix()
    if not asset.is_file() or asset.suffix not in {'.webp', '.woff2', '.svg', '.png', '.jpg', '.jpeg'}:
        continue
    content = asset.read_bytes()
    mime = {'.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg'}[asset.suffix]
    clue_art=rel.startswith('hunt-images/')
    if clue_art or asset.suffix == '.webp' and len(content) > 22000:
        im = Image.open(asset)
        im.thumbnail((350, 350) if clue_art else (900, 700))
        buf = BytesIO()
        im.save(buf, format='WEBP', quality=77)
        if len(buf.getvalue()) < len(content):
            content, mime = buf.getvalue(), 'image/webp'
    assets[rel] = 'data:'+mime+';base64,'+base64.b64encode(content).decode()
assets['hunt-images/manifest.json'] = 'data:application/json;base64,'+base64.b64encode((public/'hunt-images/manifest.json').read_bytes()).decode()

def content(name, current=False):
    if current and name in ('hunt.html', 'hunt.js', 'hunt-moments.js'):
        return subprocess.check_output(['git', 'show', f'{baseline}:{name}'], text=True)
    return (public / name).read_text()

def css_urls(css):
    return re.sub(r"""url\((["']?)\./([^)"']+)\1\)""", lambda m:'url("'+assets.get(m[2],m[2])+'")', css)

for asset in public.glob('*.css'):
    assets[asset.name] = 'data:text/css;base64,'+base64.b64encode(css_urls(asset.read_text()).encode()).decode()

security = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob: data:; style-src 'unsafe-inline' data:; img-src data: blob:; font-src data:; media-src data: blob:; connect-src data: blob:; form-action 'none'">"""
fonts = """<style>@font-face{font-family:Outfit;src:url(@@guide-fonts/outfit-latin-wght-normal.woff2@@);font-weight:100 900}@font-face{font-family:'DM Sans';src:url(@@guide-fonts/dm-sans-latin-wght-normal.woff2@@);font-weight:100 900}</style>"""
def make_page(current):
    html = content('hunt.html',current)
    html = re.sub(r'<link\b[^>]+https?://[^>]+>', '', html, flags=re.I)
    html = re.sub(r'<link\b[^>]*rel="(?:manifest|icon|apple-touch-icon)"[^>]*>', '', html, flags=re.I)
    html = re.sub(r'(<link\b[^>]*href=")\./([^"?]+\.css)(?:\?[^"]*)?(")', lambda m:m[1]+'@@'+m[2]+'@@'+m[3], html)
    html = re.sub(r'<style>(.*?)</style>', lambda m:'<style>'+css_urls(m[1])+'</style>', html, flags=re.S)
    def inline(m):
        script=content(m[2],current).replace('const frag=location.hash;', "const frag='#room='+parent.santaReview.room;").replace("history.replaceState(null,'',location.pathname+location.search+'#room='+room+(id?'&night='+id:''));", 'void id;')
        if current and m[2]=='hunt.js':
            script=script.replace('function sendHuntPhoto(url,form,report){', 'function sendHuntPhoto(url,form,report){ return fetch(url,{method:"POST",body:form,headers:photoAuth()}).then(res=>res.json());')
        return '<script'+m[1]+'>'+script.replace('</script','<\\/script')+'</script>'
    html = re.sub(r'<script([^>]*)\bsrc="\./([^"?]+)(?:\?[^"]*)?"[^>]*>\s*</script>',inline,html)
    html = re.sub(r'\b(src|srcset|href)="\./([^"?]+)"',lambda m:m[1]+'="'+('@@'+m[2]+'@@' if m[2] in assets else './'+m[2])+'"',html)
    return html.replace('<head>','<head>'+security+fonts+'<script>'+fixture+'</script>',1)

def kids_page():
    html = content('kids.html')
    html = re.sub(r'<link\b[^>]*rel="manifest"[^>]*>', '', html)
    html = re.sub(r'(<link\b[^>]*href=")\./([^"?]+\.css)(?:\?[^"]*)?(")',
                  lambda match: match[1]+'@@'+match[2]+'@@'+match[3], html)
    def inline(match):
        script = content(match[2])
        script = re.sub(r'\./((?:kid-art|thumbnail-art|peppermint-art|village-art)/[a-z0-9_.-]+)',
                        lambda asset:'@@'+asset[1]+'@@' if asset[1] in assets else asset[0], script)
        if match[2] == 'kid-village.js':
            script = script.replace("if(travelers.length)go('village');", "if(travelers.length)go(window.frameElement.reviewRoom);")
        return '<script'+match[1]+'>'+script.replace('</script','<\\/script')+'</script>'
    html = re.sub(r'<script([^>]*)\bsrc="\./([^"?]+)(?:\?[^"]*)?"[^>]*>\s*</script>',inline,html)
    html = re.sub(r'(src|srcset|href)="\./([^"?]+)"',lambda match:match[1]+'="@@'+match[2]+'@@"' if match[2] in assets else match[0],html)
    kid_fixture = """<script>
    const savedCare={};
    window.fetch=async (path,options)=>{
      const selected=new URL(String(path),'https://preview.invalid').searchParams.get('child')||'poppy';
      if(String(path).includes('/preferences')){
        const body=JSON.parse(options.body);
        savedCare[body.child]={...savedCare[body.child],...body};
      }
      const payload=String(path).includes('/view')?{familyExit:false,children:[{id:'poppy',name:'Poppy',icon:'star'},{id:'jamie',name:'Jamie',icon:'heart'}],selected,letters:[],scope:'demo',preferences:savedCare[selected]||{}}:{ok:true};
      return Response.json(payload);
    };
    </script>"""
    return html.replace('<head>','<head>'+security+fonts+kid_fixture,1)

print_review = '--hunt-print' in sys.argv
focused = print_review or '--usability' in sys.argv
pages = {'assets':assets,'proposed':make_page(False)}
if focused:
    pages['kids'] = kids_page()
else:
    pages['current'] = make_page(True)
data = json.dumps(pages,ensure_ascii=False)
encoded=base64.b64encode(gzip.compress(data.encode(),mtime=0)).decode()
shell=Path('ux-review/'+('usability-preview-shell.html' if focused else 'hunt-play-preview-shell.html')).read_text()
if print_review:
    shell=shell.replace("allow-modals","allow-modals allow-downloads")
    shell = shell.replace("Santa HQ preview · Fictional family and hunts","Santa HQ · Hunt printing and Friends &amp; Photos preview")
    shell = shell.replace("document.querySelector('#incoming').onclick", "document.querySelector('[data-room=hunt]').click();\n document.querySelector('#incoming').onclick")
Path(sys.argv[1]).write_text(shell.replace('PACKED_PREVIEW',encoded))
