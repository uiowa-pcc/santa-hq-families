/* Recurrence and ingredient calculations are shared by all tradition planners. */
(() => {
'use strict';
const prompts=[
 'Our funniest Christmas moment','Something magical we noticed','A favorite decoration','A cozy moment together',
 'Something kind someone did','A favorite Christmas story','A new tradition we tried','Something we want to remember next year',
 'A sound that made it feel like Christmas','Something little that turned out to be special','A moment we want to tell someone about',
 'Christmas through someone else’s eyes'
];
const recipeRows=[
 ['sugar-cookies','Decorated sugar cookies','Cookies',18,'cookies',
  [['All-purpose flour',2,'cup'],['Unsalted butter',.5,'cup'],['Granulated sugar',.75,'cup'],['Egg',1,'each'],['Vanilla extract',1,'tsp'],['Baking powder',.5,'tsp'],['Salt',.25,'tsp'],['Powdered sugar',1,'cup']],
  'Cream softened butter and sugar, then beat in egg and vanilla. Stir in flour, baking powder and salt. Chill 45 minutes. Roll ¼ inch thick, cut and bake at 350°F for 8–11 minutes. Cool completely. Mix powdered sugar with a little water for a simple glaze.',
  'Chill the dough overnight or freeze unbaked cutouts. Let kids choose shapes and decorate cooled cookies.'],
 ['gingerbread','Gingerbread stars','Gingerbread',20,'cookies',
  [['All-purpose flour',2.25,'cup'],['Unsalted butter',.5,'cup'],['Brown sugar',.5,'cup'],['Molasses',.33,'cup'],['Egg',1,'each'],['Ground ginger',1.5,'tsp'],['Cinnamon',1,'tsp'],['Baking soda',.5,'tsp'],['Salt',.25,'tsp']],
  'Cream butter and brown sugar. Beat in molasses and egg. Stir in the dry ingredients. Chill at least an hour. Roll ¼ inch thick, cut stars and bake at 350°F for 8–11 minutes, until set.',
  'Freeze rolled cutouts flat before bagging. Decorate only once cool.'],
 ['ginger-house','Graham cracker gingerbread houses','Gingerbread',4,'houses',
  [['Graham crackers',12,'each'],['Powdered sugar',2,'cup'],['Decorating candy',1,'cup']],
  'Help children arrange crackers for walls and rooftops. Stir water into powdered sugar a teaspoon at a time to make thick icing. Let walls set before adding roofs and decorations.',
  'Count the crackers and set out small bowls before decorating. Choose age-appropriate toppings and supervise.'],
 ['chocolate-bark','Chocolate pretzel bark','Chocolate',16,'pieces',
  [['Chocolate chips',2,'cup'],['Pretzels',1,'cup'],['Sprinkles',2,'tbsp']],
  'Have an adult gently melt the chocolate. Spread it on parchment, add broken pretzels and sprinkles, and cool until firm before breaking into pieces.',
  'Line the tray before melting. Let young helpers choose decorations.'],
 ['peppermint-bites','Peppermint chocolate clusters','Candy',16,'clusters',
  [['Chocolate chips',1.5,'cup'],['Crisp rice cereal',2,'cup'],['Candy canes',2,'each']],
  'An adult melts the chocolate and crushes the candy canes. Stir in cereal, spoon onto parchment and top with a little peppermint. Chill until set.',
  'Pack cooled clusters in paper cups. Omit hard candy for very young children.'],
 ['orange-loaf','Cranberry orange loaf','Holiday breads',1,'loaf',
  [['All-purpose flour',2,'cup'],['Baking powder',2,'tsp'],['Salt',.5,'tsp'],['Granulated sugar',.75,'cup'],['Egg',1,'each'],['Orange juice',.75,'cup'],['Neutral oil',.33,'cup'],['Cranberries',1,'cup'],['Orange',1,'each']],
  'Whisk flour, baking powder and salt. Separately whisk sugar, egg, juice, oil and orange zest. Combine just until mixed and fold in cranberries. Bake in a greased 9 × 5 inch loaf pan at 350°F for 45–55 minutes, until a tester comes out clean.',
  'Cool fully before slicing or freezing. Wrap cooled loaves for gifting.'],
 ['snowballs','No-bake cocoa oat snowballs','No-bake',14,'bites',
  [['Rolled oats',1,'cup'],['Sunflower seed butter',.5,'cup'],['Maple syrup',.25,'cup'],['Unsweetened cocoa powder',2,'tbsp'],['Shredded coconut',.25,'cup']],
  'Stir oats, seed butter, maple syrup and cocoa. Chill briefly, roll into small balls and coat in coconut. Keep refrigerated.',
  'Set up a rolling station. Review ingredient labels and adapt texture and portion size for young children.'],
 ['jam-thumbprints','Jam thumbprints for gifting','Cookies',18,'cookies',
  [['All-purpose flour',1.5,'cup'],['Unsalted butter',.75,'cup'],['Granulated sugar',.5,'cup'],['Vanilla extract',1,'tsp'],['Salt',.25,'tsp'],['Jam',.33,'cup']],
  'Cream butter and sugar; add vanilla. Mix in flour and salt. Roll into balls and press a shallow well in each. Add a little jam. Bake on parchment at 350°F for 12–15 minutes, until the edges are lightly golden.',
  'Chill shaped dough ahead. Let cookies cool fully before packing and include ingredient information with gifts.'],
 ['shortbread','Chocolate-dipped shortbread','Cookies',20,'cookies',
  [['All-purpose flour',1.5,'cup'],['Unsalted butter',.75,'cup'],['Powdered sugar',.5,'cup'],['Salt',.25,'tsp'],['Chocolate chips',.75,'cup']],
  'Cream butter and powdered sugar. Stir in flour and salt. Press into an 8-inch square pan and bake at 325°F for 28–35 minutes until lightly golden. Cut while warm, cool fully and dip in melted chocolate.',
  'Plain shortbread keeps well in a sealed tin. Dip and package close to gifting.'],
 ['brownie-bites','Snow-dusted brownie bites','Chocolate',16,'squares',
  [['Unsalted butter',.5,'cup'],['Granulated sugar',1,'cup'],['Egg',2,'each'],['Vanilla extract',1,'tsp'],['Unsweetened cocoa powder',.33,'cup'],['All-purpose flour',.5,'cup'],['Salt',.25,'tsp'],['Powdered sugar',2,'tbsp']],
  'Whisk melted butter and sugar, then beat in eggs and vanilla. Add the cocoa, flour and salt. Spread into a lined 8-inch square pan. Bake at 350°F for 21–27 minutes, until set with moist crumbs on a tester. Cool fully, cut and dust.',
  'Bake a day ahead. Add powdered sugar right before serving.'],
 ['orange-shortbread','Orange butter shortbread','Cookie gifting',16,'bars',
  [['All-purpose flour',1.5,'cup'],['Unsalted butter',.75,'cup'],['Powdered sugar',.5,'cup'],['Orange',1,'each'],['Salt',.25,'tsp']],
  'Cream softened butter with the sugar and orange zest. Mix in flour and salt. Press into a lined 8-inch square pan, prick with a fork and bake at 325°F for 26–34 minutes, until the edges are pale gold. Score while warm and cool before separating.',
  'Let small helpers prick the dough. Cool completely before stacking in a tin.'],
 ['cinnamon-roll-ups','Cinnamon pastry roll-ups','Easy baking',12,'roll-ups',
  [['Puff pastry sheet',1,'each'],['Brown sugar',.25,'cup'],['Cinnamon',1,'tsp']],
  'Thaw the pastry according to its box. Spread the sugar and cinnamon over it, roll into a log and slice into 12 pieces. Bake cut-side-up on parchment at 400°F for 14–19 minutes, until puffed and golden.',
  'Children can sprinkle the cinnamon sugar. An adult slices and handles the oven.'],
 ['pretzel-snowflakes','Chocolate pretzel snowflakes','Decorating',12,'snowflakes',
  [['Pretzel sticks',48,'each'],['White chocolate chips',1,'cup'],['Sprinkles',2,'tbsp']],
  'Lay four short pretzel sticks per snowflake on parchment. An adult melts the chocolate. Use a spoonful to join each center, then decorate and leave on the paper until set.',
  'Draw paper patterns under the parchment. Use child-appropriate toppings and supervise.'],
 ['cranberry-drops','Cranberry cereal drops','No-bake',14,'drops',
  [['White chocolate chips',1.25,'cup'],['Crisp rice cereal',1.5,'cup'],['Dried cranberries',.5,'cup']],
  'Have an adult melt the white chocolate. Stir in cereal and cranberries. Scoop onto parchment and let the drops set before moving them.',
  'Measure add-ins before melting. Divide by spoonfuls into paper cups for a gift tin.'],
 ['snowcap-crackers','Chocolate snowcap crackers','No-bake',18,'crackers',
  [['Round butter crackers',18,'each'],['Chocolate chips',1,'cup'],['Shredded coconut',.25,'cup']],
  'Have an adult melt the chocolate. Dip half of each cracker and set it on parchment. Sprinkle the dipped edge with coconut before it sets.',
  'Dip ahead and store in an airtight tin after the coating hardens.'],
 ['applesauce-muffins','Spiced applesauce mini muffins','Easy baking',24,'mini muffins',
  [['All-purpose flour',1.5,'cup'],['Baking powder',1.5,'tsp'],['Cinnamon',1,'tsp'],['Salt',.25,'tsp'],['Unsweetened applesauce',.75,'cup'],['Egg',1,'each'],['Brown sugar',.5,'cup'],['Neutral oil',.25,'cup']],
  'Whisk the flour, baking powder, cinnamon and salt. Separately stir the applesauce, egg, brown sugar and oil. Combine just until the flour disappears, divide among greased mini cups and bake at 350°F for 11–15 minutes, until a tester comes out clean.',
  'A grown-up scoops; children can place liners. Cool first if freezing or packaging.'],
 ['jam-pastries','Jam pastry pockets','Easy baking',9,'pockets',
  [['Puff pastry sheet',1,'each'],['Jam',3,'tbsp'],['Milk',1,'tbsp'],['Powdered sugar',2,'tbsp']],
  'Thaw the pastry as directed and cut nine rectangles. Place a teaspoon of jam off center on each, fold, seal with a fork and brush with milk. Bake at 400°F for 14–19 minutes, until golden. Cool before dusting.',
  'Let children help seal the edges. The filling stays very hot after baking.'],
 ['cocoa-cookie-mix','Cocoa shortbread gift mix','Make ahead',1,'gift jar',
  [['All-purpose flour',1.25,'cup'],['Unsweetened cocoa powder',.25,'cup'],['Powdered sugar',.5,'cup'],['Salt',.25,'tsp']],
  'Whisk the dry ingredients and pack in a clean, dry jar. Include a card asking the recipient to mix in ¾ cup softened unsalted butter, press the dough into a lined 8-inch pan, and bake at 325°F for 25–33 minutes, until set at the edges. Cool before cutting.',
  'Write the ingredient list and preparation instructions on the tag. The jar holds the dry mix only.'],
 ['holiday-popcorn','Cranberry chocolate popcorn bags','Cookie gifting',6,'bags',
  [['Plain popped popcorn',6,'cup'],['Chocolate chips',.75,'cup'],['Dried cranberries',.5,'cup']],
  'Pick out unpopped kernels and spread the popcorn on a tray. An adult melts and drizzles the chocolate. Scatter cranberries, let the coating set and divide into bags.',
  'Package once fully set. Choose a different treat for young children who cannot safely eat popcorn.'],
 ['snowman-kit','Snowman cookie decorating kit','Decorating',8,'cookies',
  [['Plain sugar cookies',8,'each'],['Powdered sugar',1,'cup'],['Sprinkles',2,'tbsp'],['Mini chocolate chips',2,'tbsp']],
  'Set out baked cookies, toppings and a bowl of powdered sugar. Stir water into the sugar a teaspoon at a time for a thick glaze. Spread on cooled cookies and add faces.',
  'For gifting, bag the dry toppings and sugar separately and include simple directions.']
];
const recipes=recipeRows.map(([id,title,theme,yieldCount,yieldUnit,rows,steps,prep])=>({
 id:'recipe-'+id,title,theme,yieldCount,yieldUnit,sourceName:'Santa HQ recipe',ingredients:rows.map(([name,amount,unit])=>({name,amount,unit})),steps,prep
}));
const units={cup:['volume',48],tbsp:['volume',3],tsp:['volume',1],ml:['metric volume',1],l:['metric volume',1000],g:['metric weight',1],kg:['metric weight',1000],oz:['weight',1],lb:['weight',16],each:['count',1]};
const fold=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
const day=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&+s.slice(0,4)>=2000&&+s.slice(0,4)<=2099&&new Date(s+'T12:00:00Z').toJSON()?.slice(0,10)===s;
function shift(date,n){
 const t=new Date(date+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);
}
function dateList({start,mode='count',count=12,end,frequency='daily',weekdays=[]}){
 if(!day(start))return [];
 const allowed={
  daily:[0,1,2,3,4,5,6],weekday:[1,2,3,4,5],weekend:[0,6],weekly:[new Date(start+'T12:00:00Z').getUTCDay()],
  custom:[...new Set(weekdays.filter(n=>Number.isInteger(n)&&n>=0&&n<=6))]
 }[frequency];
 if(!allowed?.length)return [];
 const year=+start.slice(0,4),month=+start.slice(5,7);
 if(mode==='month')end=start.slice(0,7)+'-'+new Date(Date.UTC(year,month,0)).getUTCDate();
 if(mode==='eve'||mode==='christmas')end=year+'-12-'+(mode==='eve'?'24':'25');
 if(mode==='count'&&(!Number.isInteger(count)||count<1||count>31))return [];
 if(mode!=='count'&&(!day(end)||end<start||end>shift(start,366)))return [];
 const result=[];
 for(let next=start,steps=0;day(next)&&steps<=366&&(mode==='count'||next<=end);next=shift(next,1),steps++){
  if(allowed.includes(new Date(next+'T12:00:00Z').getUTCDay()))result.push(next);
  if(mode==='count'&&result.length===count)break;
 }
 return mode==='count'&&result.length!==count||result.length>31?[]:result;
}
function inYear(date,year){
 const month=+date.slice(5,7),number=Math.min(+date.slice(8,10),new Date(Date.UTC(year,month,0)).getUTCDate());
 return year+date.slice(4,8)+String(number).padStart(2,'0');
}
function ingredientRows(text){
 return String(text||'').split('\n').map(line=>{
  const [name,amount,unit]=line.split('|').map(v=>v.trim());
  if(!name||!Number.isFinite(+amount)||+amount<=0||+amount>10000||!Object.hasOwn(units,unit))return null;
  return {name:name.slice(0,100),amount:+amount,unit};
 }).filter(Boolean).slice(0,30);
}
function ingredients(batches){
 const found=new Map();
 for(const {ingredient,entryId,multiplier=1} of batches){
  const {name,amount,unit}=ingredient;
  if(!Object.hasOwn(units,unit)||!name||!Number.isFinite(amount)||amount<=0||!Number.isFinite(multiplier)||multiplier<=0)continue;
  const [dimension,factor]=units[unit],key=fold(name)+'|'+dimension;
  const row=found.get(key)||{key,name,unit,contributions:[]};
  const value=amount*multiplier*factor;
  const ref=row.contributions.find(ref=>ref.entryId===entryId);
  if(ref)ref.amount+=value;
  else row.contributions.push({entryId,amount:value});
  found.set(key,row);
 }
 return [...found.values()];
}
function displayAmount(unit,amount){
 if(!Object.hasOwn(units,unit))return '';
 const value=amount/units[unit][1], whole=Math.floor(value);
 const metric=units[unit][0].startsWith('metric');
 const fractions=[[0,''],[1/8,'⅛'],[1/4,'¼'],[1/3,'⅓'],[3/8,'⅜'],[1/2,'½'],[5/8,'⅝'],[2/3,'⅔'],[3/4,'¾'],[7/8,'⅞'],[1,'']];
 const fraction=!metric&&fractions.find(([part])=>Math.abs(value-whole-part)<0.004);
 const number=fraction&&(whole||fraction[0])?
  (fraction[0]===1?String(whole+1):[whole||'',fraction[1]].filter(Boolean).join(' ')):String(+value.toFixed(3));
 const word={cup:'cup',tbsp:'tablespoon',tsp:'teaspoon',oz:'ounce',lb:'pound'}[unit];
 const shownValue=fraction?whole+fraction[0]:Number(number);
 const label=word?word+(shownValue>1?'s':''):({ml:'mL',l:'L'}[unit]||unit);
 return number+' '+label;
}
const shoppingKey=(item,key=fold)=>item.ingredientKey||key(item.name);
const displayShopping=item=>item.ingredientKey&&item.ingredientUnit&&item.ingredientRefs?.length?
 displayAmount(item.ingredientUnit,item.ingredientRefs.reduce((n,ref)=>n+ref.amount,0)):'';
const api={prompts,recipes,fold,day,dateList,inYear,ingredientRows,ingredients,displayAmount,shoppingKey,displayShopping};
if(typeof window!=='undefined')window.SantaTraditionTools=api;
globalThis.SantaTraditionTools=api;
})();
