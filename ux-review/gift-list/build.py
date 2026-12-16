from pathlib import Path
import json,re,base64,mimetypes
here=Path(__file__).resolve().parent
root=here.parents[1]
def read(name):return (root/name).read_text()
def script(name):return re.sub('^import .*?;|^export ','',read(name),flags=re.M)
def uri(f):return 'data:'+mimetypes.guess_type(f)[0]+';base64,'+base64.b64encode(f.read_bytes()).decode()
images={'./'+str(f.relative_to(root)):uri(f) for f in (root/'thumbnail-art').glob('*.webp')}
css=re.sub(r"url\('\./(.*?)'\)",lambda m:'url('+uri(root/m[1])+')',read('family-guide.css'))
html=read('family.html')
guest=html[html.index('<div id="area"'):html.index('<script src=')].replace('</main>','')
receiver=html.split('type="module">')[1].split('</script>')[0].split("view.js';")[1].replace('localStorage','demoStore').replace('load().catch(error=>','window.openSample=()=>{selected="";availableOnly=false;load().catch(error=>')+'};'
owner=script('family-hq.js').replace('})();','})();')
owner=owner[:owner.rindex('})();')]+"""window.syncDemo=()=>{current.claims=report().claims;render()};})();"""
owner=owner.replace('${warning}${controls}', '${warning}').replace('<button class="secondary" data-action="nav" data-page="gifts">Gifts</button>','').replace('<button type="button" class="secondary" data-mf="copy">Copy live link</button>','<strong>Sample list</strong>').replace('Open live list','Open as family').replace("link?'Update list':'Create link'","link?'Try sharing':'Try sharing'").replace('List ready to share','Preview updated').replace('await crypto.subtle.digest(\'SHA-256\',new TextEncoder().encode(expected))','new Uint8Array()')
js=read('item-thumbnails.js')+'\n'+script('family-guide-data.js')+"""\n(()=>{\n"""+script('family-guide-view.js')+'\n'+(here/'sample.js').read_text()+'\n'+(here/'demo.js').read_text()+'\n'+owner+'\n;(()=>{'+receiver+'})();render();})();'
js="""const previewImages="""+json.dumps(images)+r""";
const inner=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
Object.defineProperty(Element.prototype,'innerHTML',{...inner,set(value){inner.set.call(this,String(value).replace(/src="(\.\/thumbnail-art\/[^"]+)"/g,(all,path)=>previewImages[path]?'src="'+previewImages[path]+'"':all))}});
"""+js
top="""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; form-action 'none'"><title>Santa HQ · Wish list preview</title><style>"""+css+"""
[hidden]{display:none!important}*{box-sizing:border-box}button,input,textarea,select{font:inherit}button{cursor:pointer}#content>.mf-wrap{padding:0}#content{max-width:660px;margin:auto}#content .mf-item-choice{display:flex;align-items:center;gap:9px}#content .mf-item-choice input{width:21px;height:21px;accent-color:#167158}#content .mf-item-choice small{display:block}#content .mf-items{grid-template-columns:1fr}button.primary,button.secondary,.mf-edit{min-height:44px;background:#f9e8ec;border:0;color:#911535;font-weight:700;padding:8px 13px;border-radius:18px}button.primary{background:#b2143b;color:white}button:disabled{opacity:.6}#demoTabs{display:flex;gap:8px;justify-content:center;margin:0 0 10px}#demoTabs button{font-size:14px}#demoToast:not(:empty){position:fixed;bottom:10px;left:50%;transform:translateX(-50%);background:#153e33;color:white;border-radius:16px;padding:12px;z-index:10}#demoEdit input,#demoEdit textarea,#demoEdit select{display:block;width:100%;margin:4px 0 14px}#demoEdit button{margin:4px}.fg-shell{padding-top:12px}#demoNote{text-align:center;font-size:13px;margin:4px auto 10px}.mf-link-row a{color:#921437}.mf-publish-bar{position:sticky;bottom:0;background:#fdfaf6;z-index:2}.mf-publish-bar>div{display:grid}.mf-link-row{padding:7px}
</style></head><body class="fg-public"><main class="fg-shell"><header class="fg-brand"><img src='"""+uri(root/'peppermint-art/santa-hq-wordmark.webp')+"""' alt="Santa HQ"></header><nav class="fg-tabs" id="demoTabs"><button id="make" aria-pressed="true">Prepare list</button><button id="see" aria-pressed="false">Family view</button></nav><p id="demoNote">Preview only · Sample gifts · Nothing is sent</p><section id="content"></section><section id="guest" hidden>"""+guest+"""</section><dialog id="demoEdit"></dialog><div id="demoToast" role="status"></div></main>"""
out=Path('/mnt/data/Santa-HQ-Wish-List-Preview.html')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(top+'<script>'+js.replace('</script','<\\/script')+'</script></body></html>')
