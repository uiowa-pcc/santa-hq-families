from pathlib import Path
import base64,json
root=Path(__file__).resolve().parents[1]/'public'
def read(f):return (root/f).read_text()
def image(n):return 'data:image/webp;base64,'+base64.b64encode((root/(n+'.webp')).read_bytes()).decode()
images={k:image('village-art/'+k) for k in ['find-giant-christmas-light-bulbs','find-bonus-camera','cup','pennant','rosette','castle','bakery','bandstand','cover','empty-shelf','find-snowman','find-gingerbread-person','find-giant-ornament','find-christmas-tree','find-candy-cane','find-santa-sleigh','find-glowing-star','find-light-up-snow-globe','find-light-up-bell']}
images['history']='data:image/png;base64,'+base64.b64encode((root/'hunt-images/christmas-ball-cluster.png').read_bytes()).decode()
images['wordmark']=image('peppermint-art/santa-hq-wordmark')
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Santa HQ · Mega Hunt preview</title>
<style>
CSS
*{box-sizing:border-box}body{margin:0;background:linear-gradient(#ffebf0,#fffaf3 420px);color:#124838;font:600 15px/1.4 system-ui;min-height:100vh}
main{max-width:530px;margin:auto;padding:14px 14px 54px}
header,nav,.line{display:flex;gap:6px;align-items:center;justify-content:space-between}header img{width:116px}header small{color:#8c2842}button,select{border:0;padding:10px 12px;background:white;color:#9d193e;font:inherit;min-height:44px;border-radius:16px;cursor:pointer}button:hover{box-shadow:0 2px 8px #70143424}
h1,h2,h3{font-family:Georgia,serif;margin:8px 0;color:#114938}h1{font-size:clamp(24px,7vw,32px);line-height:1.08}
.hero{padding:8px 0 12px;display:flex;align-items:center;gap:12px}.hero img{width:28%}.hero p{margin:4px 0}nav{background:#ffe0e7;padding:4px;border-radius:20px}nav button{background:transparent;flex:1;padding:7px 4px;font-size:14px}nav [aria-pressed=true],.red{background:#ad1940;color:white}
section.card{background:#fffffff2;margin:12px 0;padding:14px;border-radius:22px;box-shadow:0 5px 15px #8214380c}
.line{flex-wrap:wrap}.line button{flex:1;background:#fff0f3;font-size:14px}.line .red{background:#ad1940;color:white}.line select{border:1px solid #e0c7cf;max-width:100%}
#page .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;text-align:center;font-size:13px}#page img{width:100%;height:102px;object-fit:contain}#page .mf-bonus img{width:72px;height:72px}
#page .mf-entry{margin:12px 0}#page .mf-bonus{width:100%;flex-basis:100%}
small{font-size:13px}footer{font-weight:400;color:#53675d;padding:6px;text-align:center}#page .post img{height:200px;border-radius:18px;background:#ffeff3}#page .post{margin:14px 0}#page .post p{margin:4px 0}#page .post small{color:#a7193f}#page .mf-shelf img{height:90px}
</style><main><header><img alt="Santa HQ" id="logo"><small>iPHONE CHECK</small><button id="reset">Reset</button></header>
<div class="hero"><img id="cover" alt=""><div><h1>Mega Lights Hunt</h1><p>Twinkle Trail · 3 teams</p><small id="count"></small></div></div>
<nav><button data-tab="play">Hunt</button><button data-tab="friends">Friends &amp; Photos</button><button data-tab="shelf">Trophy Shelf</button></nav>
<section class="card" id="page"></section>
<section class="card"><div class="line"><label for="team">Play as</label><select id="team"></select></div><h3>Host controls</h3><p id="styleLabel"></p><div class="line"><button data-finale-host="demo" id="manage">Hunt Settings</button><button id="end" class="red">End hunt</button></div></section>
<footer>Fictional teams · Sample illustrations<br>Photos stay in this preview. Reset clears this session.</footer></main>
<script>
const images=IMAGES;document.querySelector('#logo').src=images.wordmark;document.querySelector('#cover').src=images.cover;
RULES
RESIZE
UI
const $=id=>document.getElementById(id);
const clean=s=>s.replace(/[&<>]/g,c=>'&#'+c.charCodeAt(0)+';');
let teams,s,ended,me,tab,rev;
function reset(){
 teams=['Cocoa Crew','Snow Sparks','Peppermint Pals'].map((name,i)=>({id:'t'+i,name,total:[91,101,101][i],rare:[11,14,9][i],variety:[7,8,8][i],late:[7,16,2][i],days:[10,7,8][i],streak:[6,3,2][i],pictures:[6,19,9][i],peak:[15,26,24][i],minis:[1,1,4][i],cheer:[2,1,1][i],photos:[{id:'p'+i,url:images[['bakery','castle','bandstand'][i]],caption:['A gingerbread storefront','An entire candy castle','A glowing gazebo'][i]}]}));
 s=fresh(MegaAwards.recommended());s.nominations={t1:'p1',t2:'p2'};me='t0';ended=false;tab='play';rev=1;
 $('team').innerHTML=teams.map(t=>`<option value="${t.id}">${t.name}</option>`).join('');
 draw();
}
function draw(){
 const t=teams.find(t=>t.id===me);
 $('count').textContent=ended?'Hunt ended · '+(s.phase==='open'?'Voting open':'Scores locked'):t.total+' found · Goal 100 of 125';
 $('manage').textContent=ended?'Manage finale':'Hunt Settings';
 $('end').hidden=ended;
 $('styleLabel').textContent=({classic:'Classic Awards',surprise:'Surprise Awards',custom:'Custom Awards'})[s.mode]+(s.items[3].on?' · Most Unique Find':'');
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 const f={...s,nominated:s.nominations[me],resolved:!!s.results.unique};
 const entry=MegaAwards.entry(f,ended,'',tab==='friends');
 $('page').innerHTML=tab==='play'?`<h2>${t.name}</h2><div class="tiles">${[['giant-christmas-light-bulbs','Giant Christmas Light Bulbs'],['snowman','Snowman'],['gingerbread-person','Gingerbread person']].map(([k,n])=>`<div><img src="${images['find-'+k]}" alt="">${n}</div>`).join('')}</div>${entry}<small>${ended?'Open the finale to manage votes and see results.':'Try the bonus sticker, then end the hunt to open voting.'}</small>`:
 tab==='friends'?`<h2>Friends & Photos</h2>${entry}<article class="post"><h3>Earlier find · Cocoa Crew</h3><img src="${images.history}" alt="Christmas Ball Cluster"><p>Christmas Ball Cluster · Collected</p></article>${teams.map(t=>t.photos.map(p=>`<article class="post"><h3>${t.name}</h3><img src="${p.url}" alt="Holiday display"><p>${clean(p.caption)}</p>${s.nominations[t.id]===p.id&&s.items[3].on?'<small>★ Current nomination</small>':''}</article>`).join('')).join('')}`:
 (ended?MegaAwards.shelf(s.items,Object.values(s.results)):'<h2>Trophy Shelf</h2><p>End the hunt to lock scores and start voting.</p>')+'<button data-finale-open class="red">Awards & voting</button>';
}
MegaAwards.connect({room:'demo',sample:async()=>await(await fetch(images['find-giant-ornament'])).blob(),resizeForHunt,refresh:draw,simulate:async b=>{
 if(b instanceof FormData){
  const id='p'+(++rev+10);teams.find(t=>t.id===me).photos.unshift({id,url:URL.createObjectURL(b.get('photos')),caption:b.get('caption')});return {id,mediaId:id};
 }
 if(b){change(s,b,{host:true,ended,teams,me});rev++}
 return {teams,photoMode:true,s:visible(s,me),me,host:true,ended,revision:rev};
}});
$('team').onchange=e=>{me=e.target.value;draw()};
$('end').onclick=()=>{ended=true;settle(s,teams,'auto');tab='shelf';draw();$('manage').click()};
$('reset').onclick=()=>location.reload();
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
reset();
</script></html>"""
hunt=read('hunt.js')
html=html.replace('RESIZE',hunt[hunt.index('async function resizeForHunt'):hunt.index('function sendHuntPhoto')])
html=html.replace('CSS',read('mega-finale.css')).replace('IMAGES',json.dumps(images)).replace('RULES',(root.parent/'mega-rules.js').read_text().replace('export ','')).replace('UI\n',read('mega-ui.js')+'\n').replace("'./village-art/'+n+'.webp'","images[n]")
(root.parent.parent/'Santa-HQ-Mega-iPhone-Check.html').write_text(html)
