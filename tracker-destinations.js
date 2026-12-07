// Each scene has a local illustration, landmark interaction and sourced facts.
const trackerDestinations = {
 pole:{
  country:'Arctic Ocean', art:'pole', image:'./kid-art/tracker-pole.webp', activity:'Light the workshop door', glyph:'✦', x:52,y:63,color:'#ffdc85',
  facts:[
   'At Christmas, the sun doesn’t rise at the North Pole!',
   'Canada Post gives Santa the postal code H0H 0H0. It looks like “Ho ho ho!”',
   'Children in many places write letters to Santa before Christmas.',
   'In Finland, Christmas stories say Santa lives in Finnish Lapland.',
   'The North Pole is over an ocean. The ice there floats on the water.',
   'Winter is when the Arctic Ocean grows a bigger blanket of sea ice.',
   'A reindeer’s thick winter coat helps keep it warm in the Arctic.',
   'An Arctic whale called a narwhal can grow a twisty tusk. It’s really a tooth!',
   'At the North Pole, every way you walk is south!'
  ]
 },
 auckland:{
  country:'New Zealand', art:'auckland', image:'./kid-art/tracker-auckland.webp', activity:'Light the Sky Tower', glyph:'✦', x:67,y:24,color:'#ff8bb6',
  facts:[
   'Christmas comes in summer in Auckland!',
   'The pōhutukawa tree blooms red around Christmas. People call it New Zealand’s Christmas tree.',
   'Neighbors on Franklin Road dress their houses in Christmas lights.',
   'The Auckland Santa Parade brings big floats through the city streets.',
   'At Christmas time, the Sky Tower can glow in festive colors.',
   'People can sing along at an outdoor Christmas concert in Auckland Domain.',
   'You can take a ferry across the harbor to a place called Devonport.',
   'Auckland was built among many old volcanoes.',
   'The Sky Tower has glass panels in the floor. You can look right down!'
  ]
 },
 sydney:{
  country:'Australia', art:'sydney', image:'./kid-art/tracker-sydney.webp', activity:'Light the Opera House sails', glyph:'✧', x:52,y:45,color:'#b7f7ff',
  facts:[
   'Christmas comes in summer in Sydney. You might spend part of the day at the beach!',
   'Christmas choirs sing under a big tree in Martin Place.',
   'At Carols in the Domain, people get together outside to sing Christmas songs.',
   'Darling Harbour has hosted a Christmas tree that floats on the water.',
   'The Queen Victoria Building puts up a Christmas tree inside its tall central hall.',
   'Prawns and other seafood can be part of an Australian Christmas lunch.',
   'The Sydney Opera House has a roof that looks like a set of giant shells.',
   'A Sydney ferry can take you past the Opera House and across the harbor.',
   'At Sydney’s Taronga Zoo, you can see koalas.'
  ]
 },
 tokyo:{
  country:'Japan', art:'tokyo', image:'./kid-art/tracker-tokyo.webp', activity:'Send a star up Tokyo Tower', glyph:'★', x:50,y:39,color:'#ffd0f1',
  facts:[
   'A favorite Christmas cake in Japan has fluffy cream and bright red strawberries.',
   'Some families in Japan eat fried chicken as a Christmas treat.',
   'Strings of golden lights turn Marunouchi’s winter streets sparkly.',
   'Tokyo Tower has hosted a Christmas market right at its feet.',
   'Some people in Japan eat long soba noodles on New Year’s Eve.',
   'At New Year, many people in Japan make a first visit to a shrine or temple.',
   'Tokyo Tower is painted red-orange and white.',
   'A statue of a dog named Hachikō is a favorite meeting place in Shibuya.',
   'At Shibuya Crossing, people cross the road in many directions at once.'
  ]
 },
 manila:{
  country:'Philippines', art:'manila', image:'./kid-art/tracker-manila.webp', activity:'Make the parol shine', glyph:'★', x:53,y:52,color:'#ffce72',
  facts:[
   'In the Philippines, you might hear Christmas music as early as September.',
   'A parol is a glowing Christmas lantern shaped like a star.',
   'Simbang Gabi is a Christmas tradition of going to church on nine days.',
   'Bibingka is a soft rice cake often wrapped in a banana leaf.',
   'Puto bumbong is a purple rice treat enjoyed at Christmas time.',
   'Some families share a late Christmas Eve feast called Noche Buena.',
   'In Filipino, you can say “Maligayang Pasko!” to wish someone a merry Christmas.',
   'Intramuros is an old part of Manila surrounded by stone walls.',
   'Manila sits by a big bay where you can watch the sun set over the water.'
  ]
 },
 singapore:{
  country:'Singapore', art:'singapore', image:'./kid-art/tracker-singapore.webp', activity:'Make the Supertrees sparkle', glyph:'✧', x:46,y:32,color:'#c6ffd5',
  facts:[
   'Christmas is warm in Singapore. December can be rainy, too!',
   'Orchard Road dresses up in lights for Christmas.',
   'At Christmas Wonderland, arches made of lights can look like magical castles.',
   'The Flower Dome has put on Christmas displays filled with plants like poinsettias.',
   'At Gardens by the Bay, festive lights can dance to music.',
   'Some Singapore neighborhoods hold Christmas carol concerts and holiday markets.',
   'The giant Supertrees can collect rainwater.',
   'The Merlion has the head of a lion and the tail of a fish.',
   'Singapore is a city and a country made up of islands.'
  ]
 },
 agra:{
  country:'India', art:'agra', image:'./kid-art/tracker-agra.webp', activity:'Send sparkles across the reflecting pool', glyph:'✧', x:50,y:67,color:'#c3dcff',
  facts:[
   'In Agra, some Christian families go to church late on Christmas Eve.',
   'Some Agra churches set up little scenes showing the Christmas story.',
   'Around Christmas, mornings in Agra can be cool and misty.',
   'Winter birds visit wetlands near Agra after flying from far away.',
   'The Taj Mahal is made of white marble that can look different as daylight changes.',
   'You can see the Taj Mahal reflected in a long pool.',
   'Four tall towers stand around the Taj Mahal’s big dome.',
   'Agra’s petha is a sweet made from a kind of gourd.',
   'The Taj Mahal stands near a river called the Yamuna.'
  ]
 },
 dubai:{
  country:'United Arab Emirates', art:'dubai', image:'./kid-art/tracker-dubai.webp', activity:'Make the fountain dance', glyph:'✧', x:50,y:68,color:'#9eeaf9',
  facts:[
   'December days in Dubai are usually mild enough to enjoy being outside.',
   'Dubai’s Madinat Jumeirah has hosted a festive market with a big Christmas tree.',
   'Some parts of Dubai light up trees for people celebrating Christmas.',
   'Dubai has indoor snow. You can play in snow even when it’s warm outside!',
   'In winter, Global Village brings foods and shows from many places together.',
   'Some Dubai families celebrate the UAE’s National Day in early December.',
   'The Burj Khalifa reaches higher than any other building in the world.',
   'The Dubai Fountain sends water dancing to music.',
   'You can cross Dubai Creek in a little boat called an abra.'
  ]
 },
 giza:{
  country:'Egypt', art:'giza', image:'./kid-art/tracker-giza.webp', activity:'Make the desert stars twinkle', glyph:'✦', x:26,y:23,color:'#ffd193',
  facts:[
   'Many Coptic Christians in Egypt celebrate Christmas on January 7.',
   'Some Coptic families go to a late church service before Christmas Day.',
   'Some families share a special meal after the Christmas Eve service.',
   'In winter the desert near Giza can feel cool after the sun sets.',
   'The Great Sphinx has a lion’s body and a human head.',
   'The biggest pyramid at Giza was built for a king named Khufu.',
   'The sides of the pyramids are shaped like giant triangles.',
   'Long ago the pyramids had an outer layer of smooth, pale stone.',
   'Giza is across the Nile River from Cairo.'
  ]
 },
 capetown:{
  country:'South Africa', art:'capetown', image:'./kid-art/tracker-capetown.webp', activity:'Light the Table Mountain cable car', glyph:'✦', x:90,y:24,color:'#ffcb87',
  facts:[
   'Christmas comes in summer in Cape Town!',
   'Adderley Street is known for its bright festive lights.',
   'People can sing Christmas carols outdoors at Kirstenbosch garden.',
   'Cape Town’s waterfront has displayed South African-inspired festive decorations.',
   'Cape Town’s open-air festive markets are a place to look for gifts.',
   'On warm December days, people head to Cape Town’s beaches.',
   'Table Mountain has a broad, flat top like a giant table.',
   'At Boulders Beach near Cape Town, you can see African penguins.',
   'A cable car carries people up Table Mountain.'
  ]
 },
 rome:{
  country:'Italy', art:'rome', image:'./kid-art/tracker-rome.webp', activity:'Light the Christmas tree', glyph:'★', x:22,y:35,color:'#ffad9a',
  facts:[
   'A Christmas scene with tiny figures is called a presepe in Italian.',
   'Piazza Navona has a holiday market that celebrates La Befana.',
   'In Italian stories, La Befana leaves treats for children on the night before January 6.',
   'Some children leave a stocking for La Befana to fill.',
   'Panettone is a tall, fluffy holiday bread often dotted with fruit.',
   'Pandoro is another holiday cake. A slice can look like a star!',
   'Rome puts up a big Christmas tree in Piazza Venezia.',
   'The Colosseum is an enormous oval building with rows of arches.',
   'You can toss a coin into Rome’s Trevi Fountain and make a wish to return.'
  ]
 },
 paris:{
  country:'France', art:'paris', image:'./kid-art/tracker-paris.webp', activity:'Sparkle the Eiffel Tower', glyph:'✧', x:50,y:34,color:'#ffd483',
  facts:[
   'A French Christmas dessert called a bûche de Noël looks like a little log.',
   'Some French families share a special Christmas Eve meal called réveillon.',
   'In France, another name for Santa is Père Noël.',
   'Some Paris department store windows put on little moving holiday shows.',
   'The Champs-Élysées is a long avenue that lights up for the holidays.',
   'At a Paris Christmas market, you can warm up with hot chocolate.',
   'The Eiffel Tower sparkles with lights after dark.',
   'The Seine River runs through the heart of Paris.',
   'The Louvre museum has a glass pyramid above its entrance.'
  ]
 },
 london:{
  country:'United Kingdom', art:'london', image:'./kid-art/tracker-london.webp', activity:'Ring the Westminster bells', glyph:'♬', x:74,y:34,color:'#ffe5a9',
  facts:[
   'Every year, Norway sends London a Christmas tree for Trafalgar Square.',
   'A Christmas cracker is a paper tube two people can pull apart with a pop!',
   'A paper crown can be hidden inside a Christmas cracker.',
   'Some families finish Christmas dinner with a fruity dessert called Christmas pudding.',
   'A holiday show called a pantomime lets the audience shout and join in.',
   'In Britain, the day after Christmas is called Boxing Day.',
   'Big Ben is the giant bell inside London’s famous clock tower.',
   'Tower Bridge opens in the middle to let tall boats pass.',
   'You can spot pelicans in St. James’s Park.'
  ]
 },
 rio:{
  country:'Brazil', art:'rio', image:'./kid-art/tracker-rio.webp', activity:'Light the floating Christmas tree', glyph:'★', x:50,y:44,color:'#9dffde',
  facts:[
   'Christmas comes in warm weather in Rio, just as summer is getting underway.',
   'Rio has a giant Christmas tree that floats on a lagoon.',
   'People in Brazil can call Santa “Papai Noel.”',
   'Some families share a big Christmas Eve meal called ceia de Natal.',
   'Panettone is a sweet Christmas bread you might see on a Brazilian holiday table.',
   'A New Year’s Eve party fills the beach at Copacabana. Many people wear white.',
   'You can ride a cable car to the top of Sugarloaf Mountain.',
   'A huge statue on a mountain spreads its arms over Rio.',
   '“Feliz Natal!” means “Merry Christmas!” in Portuguese.'
  ]
 },
 newyork:{
  country:'United States', art:'newyork', image:'./kid-art/tracker-newyork.webp', activity:'Light the Rockefeller Center tree', glyph:'★', x:51,y:36,color:'#ffeea6',
  facts:[
   'A giant Christmas tree shines at Rockefeller Center.',
   'The first Rockefeller Center Christmas tree was put up by workers in 1931.',
   'You can ice-skate right below the Rockefeller Center Christmas tree.',
   'In Brooklyn, Dyker Heights has houses that shine with Christmas lights.',
   'The Rockettes kick in a line at Radio City’s Christmas show.',
   'Model trains wind past tiny New York landmarks in the Holiday Train Show.',
   'Bryant Park turns into a winter village with an outdoor ice rink.',
   'The Statue of Liberty holds a torch high over New York Harbor.',
   'Central Park is a big green space right in the middle of Manhattan.'
  ]
 },
 chicago:{
  country:'United States', art:'chicago', image:'./kid-art/tracker-chicago.webp', activity:'Light the Christmas market star', glyph:'★', x:53,y:50,color:'#ffb4ba',
  facts:[
   'Chicago has a German-style Christmas market called Christkindlmarket.',
   'At the holiday market, you can find ornaments and sip cocoa from a special mug.',
   'Chicago’s big city Christmas tree lights up Millennium Park.',
   'Lincoln Park Zoo shines with holiday lights at ZooLights.',
   'Chicago’s science museum displays Christmas trees inspired by traditions around the world.',
   'You can skate on an ice ribbon that curves through Maggie Daley Park in winter.',
   'Chicago sits beside Lake Michigan. The lake can look as big as the sea!',
   'A train called the “L” runs above some of Chicago’s streets.',
   'The shiny sculpture nicknamed the Bean reflects the city around it.'
  ]
 }
};
