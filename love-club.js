// February's family kindness club. No household data or network storage.
export const loveMissions=Object.freeze([
 {id:'secret-note',title:'A secret love note',category:'Kindness',time:'5–10 min',description:'Write or draw a little note to someone you love. Hide it in a lunchbox, beside their pillow, or on their mirror so they find it by surprise.',supplies:'Paper, crayons or the Love Note Studio'},
 {id:'doorstep-surprise',title:'A doorstep surprise',category:'Kindness',time:'15–30 min',description:'Make a paper bouquet, draw a flower, or choose a small gift. With a grown-up, surprise someone you know who would enjoy it.',supplies:'Paper flowers or a small thoughtful gift'},
 {id:'heart-cookies',title:'Heart-shaped treats',category:'Family fun',time:'30–45 min',description:'Bake or decorate heart-shaped treats together. Make an extra one to share with someone who can safely enjoy it.',supplies:'Ingredients, heart cookie cutter (optional), toppings'},
 {id:'family-date',title:'A family Valentine date',category:'Family fun',time:'30–60 min',description:'Let everyone choose a favorite snack, game or song. Set a special table and enjoy an evening of time together.',supplies:'Favorite snacks, a game or music, optional decorations'},
 {id:'kindness-mail',title:'Kindness mail delivery',category:'Kindness',time:'15–25 min',description:'Make a handmade Valentine for someone who might not receive many. Give it to a trusted friend, neighbor or family member with a grown-up.',supplies:'Paper, markers, envelope; optional postage'},
 {id:'thankful-hearts',title:'A tree full of love',category:'Kindness',time:'15–20 min',description:'Cut out paper hearts. On each one, write or draw something you appreciate about a person. Hang them together on a branch or tape them to a door.',supplies:'Paper, markers, tape or string, child-safe scissors'}
].map(Object.freeze));
export const loveTemplates=Object.freeze([
 {id:'lunch',name:'Lunchbox love',message:'Just a little reminder that you are loved more than you know. I hope your day is as wonderful as you are!'},
 {id:'proud',name:'Proud of you',message:'I love the way you keep trying, share your kindness, and make the world a little brighter. I am so proud of you.'},
 {id:'thanks',name:'Little acts of kindness',message:'Thank you for making everyday moments special. The world is a little sweeter with you in it.'},
 {id:'blank',name:'Write my own',message:''}
].map(Object.freeze));
const loveIds=new Set(loveMissions.map(a=>a.id));
export const loveKey=y=>'wonder-hq-love-club-v1:'+y;
export function loveYear(d=new Date()){return d.getFullYear()+(d.getMonth()>=2?1:0)}
export function loveBounds(y){return {min:y+'-02-01',max:y+'-02-'+new Date(y,2,0).getDate()}}
export function loveDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function validDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===value}
export function validLovePlan(y,d){const {min,max}=loveBounds(y);return validDate(d)&&d>=min&&d<=max}
export function normalizeLove(raw,y){const out={};if(!raw||typeof raw!=='object')return out;for(const id of loveIds){const e=raw[id];if(!e||typeof e!=='object')continue;const n={};if(validLovePlan(y,e.planDate))n.planDate=e.planDate;if(validDate(e.completedOn))n.completedOn=e.completedOn;if(Object.keys(n).length)out[id]=n}return out}
export function readLove(s,y){try{return normalizeLove(JSON.parse(s.getItem(loveKey(y))||'{}'),y)}catch{return {}}}
export function saveLove(s,y,p){try{s.setItem(loveKey(y),JSON.stringify(normalizeLove(p,y)));return true}catch{return false}}
export function updateLove(p,y,id,action,value){const out=normalizeLove(p,y);if(!loveIds.has(id))return out;const e={...(out[id]||{})};if(action==='plan'&&validLovePlan(y,value))e.planDate=value;if(action==='unplan')delete e.planDate;if(action==='complete'&&validDate(value))e.completedOn=value;if(action==='undo')delete e.completedOn;if(Object.keys(e).length)out[id]=e;else delete out[id];return out}
export function loveProgress(p){return loveMissions.filter(a=>p[a.id]?.completedOn).length}
export function loveFiltered(p,kind='all',status='all'){return loveMissions.filter(a=>(kind==='all'||a.category===kind)&&(status==='all'||(status==='done'?!!p[a.id]?.completedOn:!p[a.id]?.completedOn)))}
export function lovePlans(p){return loveMissions.filter(a=>p[a.id]?.planDate&&!p[a.id]?.completedOn).sort((a,b)=>p[a.id].planDate.localeCompare(p[b.id].planDate)||a.title.localeCompare(b.title))}
