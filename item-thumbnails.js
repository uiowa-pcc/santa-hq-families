/* Fallback artwork stays separate from uploaded photos and retailer image URLs. */
const thumbnailLibrary = [
 ['cocoa','Hot cocoa',/\b(cocoa|hot chocolate|marshmallows?)\b/],
 ['wrapping','Gift wrapping',/\b(wrapp?ing|gift wrap|gift tags?|tissue paper|ribbons?|bows?)\b/],
 ['building','Building sets',/\b(legos?|duplo|magnatiles|magna tiles|building (sets?|blocks?|bricks?)|magnetic tiles|brick building|block building|building (?:dollhouses?|models?|forts?|robots?)|model (?:kits?|building)|construction (?:sets?|toys?)|woodworking|lincoln logs)\b/],
 ['plush','Stuffed animals',/\b(plush\w*|stuffed (animals?|toys?)|teddy|squishmallows?)\b/],
 ['dolls','Dolls',/\b(dolls?|dollhouses?|barbie|american girl)\b/],
 ['crafts','Arts & crafts',/\b(crafts?|art supplies|paints?|painting|markers?|crayons?|watercolou?rs?|sketchbooks?|pens?|beads?|stickers?|coloring|knitting|crochet(?:ing)?|sewing|drawing|origami|scrapbooking|perler beads|friendship bracelets?|bracelet making|making bracelets?|jewel(?:ry|lery)(?: making)?|beading|loom bands|clay sculpting|resin art)\b/],
 ['games','Games & puzzles',/\b(board games?|card games?|puzzles?|jigsaws?|game night|dice)\b/],
 ['electronics','Electronics',/\b(electronics?|video games?|headphones?|earbuds?|speakers?|tablets?|laptops?|cameras?|chargers?|switch console|playstation|xbox)\b/],
 ['decorations','Decorations',/\b(decorat\w*|ornaments?|garland|wreaths?|tinsel|christmas trees?|string lights|stockings?)\b/],
 ['baking','Baking',/\b(bak\w*|cookies?|gingerbread|flour|icing|cinnamon|sprinkles?)\b/],
 ['books','Books',/\b(books?|novels?|stories|storybooks?|reading|comics?|journals?)\b/],
 ['clothing','Clothing',/\b(clothing|pajamas?|pyjamas?|sweaters?|shirts?|socks?|shoes?|boots?|mittens?|coats?|hoodies?|dresses?)\b/],
 ['sports','Sports',/\b(sports?|soccer|basketball|football|baseball|gymnastics|skating|skates?|sleds?|sledding|bikes?|bicycles?|tennis|swimming)\b/],
 ['beauty','Beauty',/\b(makeup|make up|lipstick|lip gloss|nail polish|perfume|skincare|beauty|bath bombs?)\b/],
 ['food','Food',/\b(food|snacks?|candy|breakfast|groceries|apples?|fruit|bread|pancakes?|dinner|cheese|chocolate|sugar)\b/],
 ['experiences','Experiences',/\b(experiences?|tickets?|admission|museum|zoo|concert|movie night|membership|holiday lights|christmas lights|workshop class)\b/],
 ['supplies','Miscellaneous supplies',/\b(supplies|batteries|battery|tape|scissors|envelopes?|stamps?|paper towels|glue|extension cords?)\b/],
 ['toys','Toys',/\b(toys?|play ?sets?|action figures?|trains?|figurines?|play kitchen|remote control cars?)\b/],
 ['gift','Generic gift'],
 ['bag','Shopping bag']
];
function validThumbnailChoice(value){
 return thumbnailLibrary.some(([key])=>key===value)?value:'';
}
function thumbnailKey(item,context='',fallback='gift'){
 const match=value=>{
  const text=String(value||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ');
  return thumbnailLibrary.find(([, , pattern])=>pattern?.test(text))?.[0];
 };
 return validThumbnailChoice(item.illustration)||match(item.name)||match(item.category)||match(context)||fallback;
}
function thumbnailArtwork(key){return './thumbnail-art/'+key+'.webp'}
function itemThumbnail(item,{context='',fallback='gift',className=''}={}){
 const key=thumbnailKey(item,context,fallback);
 const illustration=thumbnailArtwork(key),photo=safeImage(item.image);
 return `<img class="${escapeHTML(className)} ${photo?'item-photo':'item-illustration'}" src="${escapeHTML(photo||illustration)}" ${photo?`data-illustration-fallback="${escapeHTML(illustration)}"`:''} alt="" draggable="false" loading="lazy">`;
}
document.addEventListener('error',event=>{
 const image=event.target;
 if(!(image instanceof HTMLImageElement)||!image.dataset.illustrationFallback)return;
 const art=image.dataset.illustrationFallback;
 delete image.dataset.illustrationFallback;
 image.classList.remove('item-photo');
 image.classList.add('item-illustration');
 image.src=art;
},true);
function thumbnailChoiceField(item={},context='',fallback='gift'){
 const chosen=validThumbnailChoice(item.illustration),automatic=thumbnailKey({...item,illustration:''},context,fallback);
 const label=thumbnailLibrary.find(([key])=>key===automatic)?.[1];
 return `<label class="thumbnail-choice">Fallback illustration<select name="illustration"><option value="">Automatic · ${escapeHTML(label)}</option>${thumbnailLibrary.map(([key,name])=>`<option value="${key}" ${chosen===key?'selected':''}>${name}</option>`).join('')}</select></label>`;
}
