from pathlib import Path
import re,json,base64,io
from PIL import Image
here=Path(__file__).resolve().parent
root=here.parents[1]
public=root/'public'
def read(f):return (public/f.split('?')[0]).read_text()
assets={}
for folder in ['village-art','hunt-images','peppermint-art','kid-art','sticker-art']:
 for f in (public/folder).glob('*'):
  if f.suffix not in ['.webp','.jpg','.png','.jpeg']:continue
  if folder=='kid-art' and ('tracker' in f.name or f.stat().st_size>300000):continue
  im=Image.open(f);im.thumbnail((220,220) if folder=='hunt-images' or f.name.startswith('find-') else (660,660))
  buf=io.BytesIO();im.save(buf,'WEBP',quality=82)
  assets['./'+folder+'/'+f.name]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
html=read('hunt.html')
html=re.sub(r'<link[^>]+href="https:[^>]+>','',html)
html=re.sub(r'<link[^>]+href="\./([^"]+\.css[^"]*)"[^>]*>',lambda m:'<style>'+read(m[1])+'</style>',html)
files=re.findall(r'<script src="\./(.*?)" defer></script>',html)
html=re.sub(r'<script src="\./(.*?)" defer></script>','',html)
html=re.sub(r'url\([\'"]?(\./[^)\'"]+)[\'"]?\)',lambda m:'url('+assets.get(m[1].split('?')[0],'data:,')+')',html)
html+="<style>#shareBtn,#teamAccess,#profilePanel,#quickLibrary{display:none!important}</style>"
js="""const previewAssets=ASSETS;
window.demoManifest=MANIFEST;
window.demoAsset=name=>previewAssets[name.split('?')[0]]||name;
function patchPics(){for(const source of document.querySelectorAll('source[srcset^="./"]'))source.srcset=demoAsset(source.getAttribute('srcset'));for(const img of document.querySelectorAll('img[src^="./"]')){const src=img.getAttribute('src');if(demoAsset(src)!==src)img.src=demoAsset(src)}}
new MutationObserver(patchPics).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});patchPics();
""".replace('ASSETS',json.dumps(assets)).replace('MANIFEST',read('hunt-images/manifest.json'))
js+='(()=>{'+readrules+'\n'+(here/'demo.js').read_text()+'})();' if (readrules:=(root/'mega-rules.js').read_text().replace('export ','')) else ''
for f in files:
 src=read(f).replace('localStorage','window.demoStore').replace("const frag=location.hash;","const frag='#room='+'a'.repeat(32);").replace('function sendHuntPhoto(url,form,report){','function sendHuntPhoto(url,form,report){return fetch(url,{body:form}).then(r=>r.json());')
 if f.startswith('hunt.js'):
  src=src.replace('window.MegaAwards.connect({room,state,resizeForHunt,refresh});','window.MegaAwards.connect({room,state,resizeForHunt,refresh});window.demoRefresh=async()=>{const data=await fetchRoom();state.photoMode=!!data.hunt.photoMode;applyRoomData(data);renderBoard();};')
 if f.startswith("hunt-capture-drafts"):src="window.huntCaptureDrafts={read:async()=>null,write:async()=>{},remove:async()=>{}};"
 js+='\n;'+src+'\n'
html=html.replace('<a id="quickLibrary"','<span hidden id="quickLibrary"></span><section style="width:100%;padding:12px;background:white;border-radius:16px"><strong>Preview only</strong><p>Fictional teams. Photos stay on this device. Reload to reset.</p><button class="btn white" data-demo="photo">Switch to Photo Hunt</button><button class="btn white" data-demo="end">Try finale</button><button class="btn white" data-demo="reset">Reset preview</button></section><a style="display:none" hidden')
html=html.replace('</body>','<script>'+js.replace('</script','<\\/script')+'</script></body>')
Path('/tmp/Calm-Hunt.html').write_text(html)
