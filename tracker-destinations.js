// Each scene has a local illustration, landmark interaction and sourced facts.
const trackerDestinations = {
 pole:{
  country:'Arctic Ocean', art:'pole', image:'./kid-art/tracker-pole.webp', activity:'Light the workshop door', glyph:'✦', x:52,y:63,color:'#ffdc85',
  facts:[
   "Letters to Santa in Canada can be addressed to the North Pole with his special postal code, H0H 0H0.",
   "In Finnish Christmas stories, Santa comes from Lapland, a snowy region far north in Europe.",
   "At the North Pole, Christmas falls during months of darkness called polar night.",
   "Reindeer live across northern parts of Europe, Asia and North America, not at the ocean’s North Pole.",
   "The North Pole has no permanent town. Santa’s magical village is part of our Christmas imagination!",
   "Children in many places write letters to Santa before Christmas.",
   "The North Pole is over an ocean. The ice there floats on the water.",
   "Winter is when the Arctic Ocean grows a bigger blanket of sea ice.",
   "A reindeer’s thick winter coat helps keep it warm in the Arctic.",
   "An Arctic whale called a narwhal can grow a twisty tusk. It’s really a tooth!",
   "At the North Pole, every way you walk is south!"
  ]
 },
 auckland:{
  country:'New Zealand', art:'auckland', image:'./kid-art/tracker-auckland.webp', activity:'Light the Sky Tower', glyph:'✦', x:67,y:24,color:'#ff8bb6',
  facts:[
   "Some New Zealand children leave Santa cookies and milk, or even a piece of pineapple. Carrots are a treat for the reindeer.",
   "Christmas dinner might end with pavlova, a fluffy meringue dessert with cream and fresh fruit.",
   "You can say “Meri Kirihimete” to wish someone a merry Christmas in te reo Māori.",
   "Some families spend Christmas at a beach or in a holiday cottage called a bach.",
   "Santa might swap his snowy boots for jandals — the New Zealand name for flip-flops!",
   "New Zealanders sometimes sing Christmas songs with words changed to suit their sunny summer Christmas.",
   "Christmas comes in summer in Auckland!",
   "The pōhutukawa tree blooms red around Christmas. People call it New Zealand’s Christmas tree.",
   "Neighbors on Franklin Road dress their houses in Christmas lights.",
   "The Auckland Santa Parade brings big floats through the city streets.",
   "At Christmas time, the Sky Tower can glow in festive colors.",
   "People can sing along at an outdoor Christmas concert in Auckland Domain.",
   "You can take a ferry across the harbor to a place called Devonport.",
   "Auckland was built among many old volcanoes.",
   "The Sky Tower has glass panels in the floor. You can look right down!"
  ]
 },
 sydney:{
  country:'Australia', art:'sydney', image:'./kid-art/tracker-sydney.webp', activity:'Light the Opera House sails', glyph:'✧', x:52,y:45,color:'#b7f7ff',
  facts:[
   "Some Australian children put out milk and cookies for Santa and carrots for his reindeer.",
   "Santa sometimes arrives at Australian celebrations on a surfboard rather than a sleigh!",
   "A family Christmas lunch in Australia might include a barbecue, prawns and a fruit-topped pavlova.",
   "Christmas afternoon can mean a game of cricket on the beach instead of a snowball fight.",
   "An Australian treat called White Christmas is made with coconut, crisp rice and dried fruit.",
   "Some people hold a pretend winter Christmas in July, when the weather is cooler.",
   "Christmas comes in summer in Sydney. You might spend part of the day at the beach!",
   "Christmas choirs sing under a big tree in Martin Place.",
   "At Carols in the Domain, people get together outside to sing Christmas songs.",
   "Darling Harbour has hosted a Christmas tree that floats on the water.",
   "The Queen Victoria Building puts up a Christmas tree inside its tall central hall.",
   "Prawns and other seafood can be part of an Australian Christmas lunch.",
   "The Sydney Opera House has a roof that looks like a set of giant shells.",
   "A Sydney ferry can take you past the Opera House and across the harbor.",
   "At Sydney’s Taronga Zoo, you can see koalas."
  ]
 },
 tokyo:{
  country:'Japan', art:'tokyo', image:'./kid-art/tracker-tokyo.webp', activity:'Send a star up Tokyo Tower', glyph:'★', x:50,y:39,color:'#ffd0f1',
  facts:[
   "In Japan, a Christmas cake is often a light sponge covered with whipped cream and strawberries.",
   "Some people order their Christmas fried chicken ahead of time because the holiday meal is so popular.",
   "Christmas gift and food customs vary from family to family in Japan, rather than everyone leaving the same snack for Santa.",
   "For many Japanese families, the biggest family celebration of this season is New Year, called Oshōgatsu.",
   "On New Year’s Eve, long soba noodles can symbolize a long life or leaving the old year behind.",
   "Christmas Eve in Japan is often a time for friends or couples to enjoy lights and a special outing.",
   "Strings of golden lights turn Marunouchi’s winter streets sparkly.",
   "Tokyo Tower has hosted a Christmas market right at its feet.",
   "Tokyo Tower is painted red-orange and white.",
   "A statue of a dog named Hachikō is a favorite meeting place in Shibuya.",
   "At Shibuya Crossing, people cross the road in many directions at once."
  ]
 },
 manila:{
  country:'Philippines', art:'manila', image:'./kid-art/tracker-manila.webp', activity:'Make the parol shine', glyph:'★', x:53,y:52,color:'#ffce72',
  facts:[
   "Traditional parol lanterns can be made with bamboo and colorful paper, and some are decorated with shiny capiz shells.",
   "The star on a parol reminds many Christian families of the star in the Christmas story.",
   "The nine days of Simbang Gabi traditionally begin on December 16 and finish on Christmas Eve.",
   "Children may greet older relatives at Christmas with pagmamano, gently raising an elder’s hand to their forehead as a sign of respect.",
   "In San Fernando, in another part of the Philippines, giant lanterns glow with changing patterns of lights at a festival.",
   "After a Christmas church service, families may buy warm bibingka rice cakes and purple puto bumbong from vendors.",
   "In the Philippines, you might hear Christmas music as early as September.",
   "Bibingka is a soft rice cake often wrapped in a banana leaf.",
   "Puto bumbong is a purple rice treat enjoyed at Christmas time.",
   "Some families share a late Christmas Eve feast called Noche Buena.",
   "In Filipino, you can say “Maligayang Pasko!” to wish someone a merry Christmas.",
   "Intramuros is an old part of Manila surrounded by stone walls.",
   "Manila sits by a big bay where you can watch the sun set over the water."
  ]
 },
 singapore:{
  country:'Singapore', art:'singapore', image:'./kid-art/tracker-singapore.webp', activity:'Make the Supertrees sparkle', glyph:'✧', x:46,y:32,color:'#c6ffd5',
  facts:[
   "Because Singapore is home to many cultures and faiths, families celebrate Christmas in lots of different ways.",
   "Some Eurasian families in Singapore cook curry debal, a spicy dish traditionally made with leftovers from Christmas dinner.",
   "Curry debal is sometimes called devil curry and can be served on Boxing Day.",
   "In Singapore, a trip to see brilliant Christmas light displays can happen in tropical weather, without a coat!",
   "Families can see holiday flowers inside a cool greenhouse even while it is hot and humid outdoors.",
   "Christmas is warm in Singapore. December can be rainy, too!",
   "Orchard Road dresses up in lights for Christmas.",
   "At Christmas Wonderland, arches made of lights can look like magical castles.",
   "The Flower Dome has put on Christmas displays filled with plants like poinsettias.",
   "At Gardens by the Bay, festive lights can dance to music.",
   "Some Singapore neighborhoods hold Christmas carol concerts and holiday markets.",
   "The giant Supertrees can collect rainwater.",
   "The Merlion has the head of a lion and the tail of a fish.",
   "Singapore is a city and a country made up of islands."
  ]
 },
 agra:{
  country:'India', art:'agra', image:'./kid-art/tracker-agra.webp', activity:'Send sparkles across the reflecting pool', glyph:'✧', x:50,y:67,color:'#c3dcff',
  facts:[
   "In India, some Christian families hang bright paper stars outside their homes for Christmas.",
   "In Goa, another part of India, groups of Christmas carolers sometimes sing from house to house.",
   "Goan Christmas celebrations may include bebinca, a dessert baked in many thin layers.",
   "Another traditional Goan holiday sweet is dodol, a chewy coconut treat.",
   "Some families in India gather for midnight Christmas services, exchange gifts and share a special meal.",
   "Some Christian communities in India continue their Christmas celebrations through Epiphany on January 6.",
   "Some Agra churches set up little scenes showing the Christmas story.",
   "Around Christmas, mornings in Agra can be cool and misty.",
   "Winter birds visit wetlands near Agra after flying from far away.",
   "The Taj Mahal is made of white marble that can look different as daylight changes.",
   "You can see the Taj Mahal reflected in a long pool.",
   "Four tall towers stand around the Taj Mahal’s big dome.",
   "Agra’s petha is a sweet made from a kind of gourd.",
   "The Taj Mahal stands near a river called the Yamuna."
  ]
 },
 dubai:{
  country:'United Arab Emirates', art:'dubai', image:'./kid-art/tracker-dubai.webp', activity:'Make the fountain dance', glyph:'✧', x:50,y:68,color:'#9eeaf9',
  facts:[
   "Dubai’s families come from many countries, so Santa’s visitors may celebrate with very different foods and Christmas customs.",
   "Some Filipino families living in Dubai share the traditional Noche Buena feast on Christmas Eve.",
   "Some Lebanese families in the UAE serve a Christmas log cake or other family favorites for their holiday meal.",
   "Some Christian communities in Dubai gather for Christmas church services and sing carols.",
   "Christmas is not celebrated by everyone in the UAE, but festive markets can bring neighbors of many backgrounds together.",
   "December days in Dubai are usually mild enough to enjoy being outside.",
   "Dubai’s Madinat Jumeirah has hosted a festive market with a big Christmas tree.",
   "Some parts of Dubai light up trees for people celebrating Christmas.",
   "Dubai has indoor snow. You can play in snow even when it’s warm outside!",
   "In winter, Global Village brings foods and shows from many places together.",
   "Some Dubai families celebrate the UAE’s National Day in early December.",
   "The Burj Khalifa reaches higher than any other building in the world.",
   "The Dubai Fountain sends water dancing to music.",
   "You can cross Dubai Creek in a little boat called an abra."
  ]
 },
 giza:{
  country:'Egypt', art:'giza', image:'./kid-art/tracker-giza.webp', activity:'Make the desert stars twinkle', glyph:'✦', x:26,y:23,color:'#ffd193',
  facts:[
   "Many Egyptian Coptic Christians celebrate Christmas on January 7, so their Christmas season continues into the New Year.",
   "The Coptic month leading up to Christmas is often called Kiahk.",
   "During the Kiahk season, some churches hold special evening prayers and sing hymns.",
   "Qurban is a special round bread used in Coptic Christian church services.",
   "Kahk are little festive cookies enjoyed by many Egyptian families at holidays, including Christmas and Eid.",
   "Families may visit relatives, share sweets and greet each other after Christmas church celebrations.",
   "Some families share a special meal after the Christmas Eve service.",
   "In winter the desert near Giza can feel cool after the sun sets.",
   "The Great Sphinx has a lion’s body and a human head.",
   "The biggest pyramid at Giza was built for a king named Khufu.",
   "The sides of the pyramids are shaped like giant triangles.",
   "Long ago the pyramids had an outer layer of smooth, pale stone.",
   "Giza is across the Nile River from Cairo."
  ]
 },
 capetown:{
  country:'South Africa', art:'capetown', image:'./kid-art/tracker-capetown.webp', activity:'Light the Table Mountain cable car', glyph:'✦', x:90,y:24,color:'#ffcb87',
  facts:[
   "Christmas comes in summer in Cape Town, so some families celebrate with a beach day instead of a snowy outing!",
   "Some South African families cook Christmas dinner on a braai, an outdoor grill.",
   "Other families serve a roast dinner followed by a pudding with custard.",
   "Malva pudding is a warm, sweet South African dessert you may find at a Christmas table.",
   "Some families pull Christmas crackers and wear the paper crowns hidden inside.",
   "Children might play backyard cricket or spend the holiday outdoors with relatives.",
   "Adderley Street is known for its bright festive lights.",
   "People can sing Christmas carols outdoors at Kirstenbosch garden.",
   "Cape Town’s waterfront has displayed South African-inspired festive decorations.",
   "Cape Town’s open-air festive markets are a place to look for gifts.",
   "On warm December days, people head to Cape Town’s beaches.",
   "Table Mountain has a broad, flat top like a giant table.",
   "At Boulders Beach near Cape Town, you can see African penguins.",
   "A cable car carries people up Table Mountain."
  ]
 },
 rome:{
  country:'Italy', art:'rome', image:'./kid-art/tracker-rome.webp', activity:'Light the Christmas tree', glyph:'★', x:22,y:35,color:'#ffad9a',
  facts:[
   "Santa is called Babbo Natale in Italy. Some children leave him a piece of panettone.",
   "According to Italian tradition, La Befana is a kindly old woman who travels by broomstick on the night before January 6.",
   "La Befana may leave sweets in children’s stockings for Epiphany, a second gift-giving day for some families.",
   "Panettone is associated with Milan, while star-shaped pandoro comes from Verona.",
   "People sometimes dust pandoro with powdered sugar so it looks like a snowy mountain.",
   "Tiny nativity scenes in Italy may include buildings, villagers and animals as well as the Christmas story.",
   "A Christmas scene with tiny figures is called a presepe in Italian.",
   "Piazza Navona has a holiday market that celebrates La Befana.",
   "Rome puts up a big Christmas tree in Piazza Venezia.",
   "The Colosseum is an enormous oval building with rows of arches.",
   "You can toss a coin into Rome’s Trevi Fountain and make a wish to return."
  ]
 },
 paris:{
  country:'France', art:'paris', image:'./kid-art/tracker-paris.webp', activity:'Sparkle the Eiffel Tower', glyph:'✧', x:50,y:34,color:'#ffd483',
  facts:[
   "Some children in France leave their shoes by the fireplace for Père Noël to fill with presents.",
   "In some French Christmas stories, children leave a carrot or another treat for the donkey that helps Père Noël.",
   "In Provence, some families make special little clay figures called santons for a Christmas village scene.",
   "A Provençal tradition is to serve thirteen desserts, including treats such as nougat, fruit and nuts.",
   "Some families in Provence sprout wheat on December 4 as part of their Christmas preparations.",
   "A French Christmas log cake can be rolled sponge cake decorated to look like a piece of wood.",
   "Some French families share a special Christmas Eve meal called réveillon.",
   "Some Paris department store windows put on little moving holiday shows.",
   "The Champs-Élysées is a long avenue that lights up for the holidays.",
   "At a Paris Christmas market, you can warm up with hot chocolate.",
   "The Eiffel Tower sparkles with lights after dark.",
   "The Seine River runs through the heart of Paris.",
   "The Louvre museum has a glass pyramid above its entrance."
  ]
 },
 london:{
  country:'United Kingdom', art:'london', image:'./kid-art/tracker-london.webp', activity:'Ring the Westminster bells', glyph:'♬', x:74,y:34,color:'#ffe5a9',
  facts:[
   "Many British children leave Father Christmas a mince pie and put out a carrot for his reindeer.",
   "A modern mince pie is usually a little pastry filled with sweet spiced dried fruit.",
   "Inside Christmas crackers you might find a silly joke, a small gift and a paper crown.",
   "At a Christmas pantomime, children often shout warnings to the characters on stage!",
   "Father Christmas was sometimes pictured wearing green in older British stories.",
   "Boxing Day on December 26 is another holiday when many families visit relatives or enjoy a day out.",
   "Every year, Norway sends London a Christmas tree for Trafalgar Square.",
   "A Christmas cracker is a paper tube two people can pull apart with a pop!",
   "Some families finish Christmas dinner with a fruity dessert called Christmas pudding.",
   "Big Ben is the giant bell inside London’s famous clock tower.",
   "Tower Bridge opens in the middle to let tall boats pass.",
   "You can spot pelicans in St. James’s Park."
  ]
 },
 rio:{
  country:'Brazil', art:'rio', image:'./kid-art/tracker-rio.webp', activity:'Light the floating Christmas tree', glyph:'★', x:50,y:44,color:'#9dffde',
  facts:[
   "Some Brazilian children leave their shoes near the Christmas tree for Papai Noel to fill with gifts.",
   "In Brazil, a favorite holiday sweet called rabanada is a little like French toast sprinkled with sugar and cinnamon.",
   "A Christmas gift exchange called amigo secreto works like Secret Santa: each person has a mystery gift recipient.",
   "Some people go to a late Christmas Eve church service called Missa do Galo, which means Rooster’s Mass.",
   "A Brazilian Christmas nativity scene is called a presépio.",
   "On New Year’s Eve at Copacabana, many people dress in white as a wish for peace.",
   "Christmas comes in warm weather in Rio, just as summer is getting underway.",
   "Rio has a giant Christmas tree that floats on a lagoon.",
   "People in Brazil can call Santa “Papai Noel.”",
   "Some families share a big Christmas Eve meal called ceia de Natal.",
   "Panettone is a sweet Christmas bread you might see on a Brazilian holiday table.",
   "You can ride a cable car to the top of Sugarloaf Mountain.",
   "A huge statue on a mountain spreads its arms over Rio.",
   "“Feliz Natal!” means “Merry Christmas!” in Portuguese."
  ]
 },
 newyork:{
  country:'United States', art:'newyork', image:'./kid-art/tracker-newyork.webp', activity:'Light the Rockefeller Center tree', glyph:'★', x:51,y:36,color:'#ffeea6',
  facts:[
   "Many children in the United States leave Santa milk and cookies on Christmas Eve.",
   "The cookies might be a family favorite, or sugar cookies decorated together for Santa.",
   "Some families hang stockings near a fireplace or another cozy spot for Santa’s little gifts.",
   "The Rockefeller Center tree first appeared in 1931, when workers building the plaza put up a smaller tree.",
   "In New York, a winter outing can mean seeing elaborate store windows, the giant tree and ice skaters all in one trip.",
   "Another famous New York tradition is the glowing ball that counts down to midnight in Times Square on New Year’s Eve.",
   "A giant Christmas tree shines at Rockefeller Center.",
   "You can ice-skate right below the Rockefeller Center Christmas tree.",
   "In Brooklyn, Dyker Heights has houses that shine with Christmas lights.",
   "The Rockettes kick in a line at Radio City’s Christmas show.",
   "Model trains wind past tiny New York landmarks in the Holiday Train Show.",
   "Bryant Park turns into a winter village with an outdoor ice rink.",
   "The Statue of Liberty holds a torch high over New York Harbor.",
   "Central Park is a big green space right in the middle of Manhattan."
  ]
 },
 chicago:{
  country:'United States', art:'chicago', image:'./kid-art/tracker-chicago.webp', activity:'Light the Christmas market star', glyph:'★', x:53,y:50,color:'#ffb4ba',
  facts:[
   "Like other American families, some Chicago families leave Santa milk and a plate of cookies.",
   "Children at Chicago’s German-style Christmas market can discover wooden nutcrackers and traditional ornaments.",
   "Chicago’s science museum celebrates Christmas Around the World with trees decorated to reflect different cultures.",
   "Some families visit the outdoor Christmas market to choose a special ornament for the year.",
   "Chicago has winter traditions that include skating on a winding ice ribbon rather than a round rink.",
   "On a cold Christmas outing in Chicago, a warm cup of cocoa can be part of the family ritual.",
   "Chicago has a German-style Christmas market called Christkindlmarket.",
   "At the holiday market, you can find ornaments and sip cocoa from a special mug.",
   "Chicago’s big city Christmas tree lights up Millennium Park.",
   "Lincoln Park Zoo shines with holiday lights at ZooLights.",
   "You can skate on an ice ribbon that curves through Maggie Daley Park in winter.",
   "Chicago sits beside Lake Michigan. The lake can look as big as the sea!",
   "A train called the “L” runs above some of Chicago’s streets.",
   "The shiny sculpture nicknamed the Bean reflects the city around it."
  ]
 }
};
