// Public seasonal catalog. No household IDs, data migrations, or app-state writes.
export const worlds = Object.freeze([
  {id:'winter',title:'Winter Wonders',months:[1],season:'Dec 26 – Jan 31',mark:'❄',theme:'winter',ready:true,href:'./winter.html',description:'Winter fun, cozy adventures and joyful New Year traditions.',cta:'Enter Winter Wonders'},
  {id:'love',title:'Love & Kindness',months:[2],season:'February',mark:'♡',theme:'love',ready:true,href:'./love.html',cta:'Enter Love & Kindness',description:'Love notes, kindness missions and Valentine surprises.'},
  {id:'spring',title:'Spring Magic',months:[3,4],season:'March – April',mark:'✿',theme:'spring',ready:true,href:'./spring.html',cta:'Enter Spring Magic',description:'Egg hunts, garden discoveries and Easter Bunny magic.'},
  {id:'summer',title:'Summer Adventure Club',months:[5,6,7,8],season:'May – August',mark:'☀',theme:'summer',ready:false,description:'Outdoor quests, road trips and an adventure passport.'},
  {id:'autumn',title:'Autumn Adventures',months:[9],season:'September',mark:'✦',theme:'autumn',ready:false,description:'Apple orchards, changing leaves and cozy family outings.'},
  {id:'halloween',title:'Pumpkin Hollow',months:[10],season:'October',mark:'☾',theme:'halloween',ready:false,description:'Costumes, neighborhood decoration hunts and Halloween magic.'},
  {id:'gratitude',title:'Gratitude & Giving',months:[11],season:'November',mark:'✧',theme:'gratitude',ready:false,description:'Giving projects, thankful moments and family traditions.'},
  {id:'santa',title:'Santa HQ',months:[12],season:'Dec 1 – 25',mark:'✦',theme:'santa',ready:true,href:'./index.html',description:'Your Christmas plans, gifts, traditions, Santa adventures and lights hunts.',cta:'Enter Santa HQ'},
].map(w=>Object.freeze({...w,months:Object.freeze(w.months)})));

export function seasonalSpotlight(date = new Date()){
  if(date.getMonth()===11&&date.getDate()>=26)return worlds[0];
  return worlds.find(w=>w.months.includes(date.getMonth()+1)) || worlds.at(-1);
}
export const winterIdeas = Object.freeze([
  {name:'Make a snow-day café',kind:'At home',time:'20–30 minutes',description:'Set up a little cocoa station, make a menu together and let the kids take turns being the café host.'},
  {name:'Winter color hunt',kind:'Outdoors',time:'15–30 minutes',description:'Bundle up and spot something white, green, red, brown and sparkly. Take a family photo of your favorite find.'},
  {name:'Build a blanket reading nook',kind:'At home',time:'20 minutes',description:'Gather blankets and pillows, pick a stack of favorite books and read by flashlight.'},
  {name:'Library surprise outing',kind:'Going out',time:'30–60 minutes',description:'Let each family member choose a mystery book about winter, animals or a new adventure.'},
  {name:'Create a family winter postcard',kind:'At home',time:'15 minutes',description:'Draw a favorite winter memory, write a little note and mail it to someone you love.'},
  {name:'Celebrate Noon Year’s Eve',kind:'At home',time:'15–30 minutes',description:'Count down to noon, dance to a favorite song and toast the new year together.'},
  {name:'Make a family adventure wishlist',kind:'At home',time:'15–25 minutes',description:'Each person picks one adventure to look forward to in the new year.'}
].map(Object.freeze));
