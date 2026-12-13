/* Parent-only planner. The shell owns all persistence and navigation. */

const ART={
 "hero": "./peppermint-art/calendar-and-cocoa.webp",
 "elf": "./kid-art/workshop.webp",
 "baking": "./thumbnail-art/baking.webp",
 "ginger": "./planner-art/gingerbread.webp",
 "crafts": "./thumbnail-art/crafts.webp",
 "cocoa": "./thumbnail-art/cocoa.webp",
 "science": "./thumbnail-art/science.webp",
 "games": "./thumbnail-art/games.webp",
 "lights": "./planner-art/lights.webp",
 "gift": "./peppermint-art/wrapped-gifts.webp",
 "books": "./kid-art/book-snow.webp",
 "eve": "./planner-art/eve.webp",
 "morning": "./planner-art/morning.webp",
 "brand": "./peppermint-art/santa-hq-wordmark.webp",
 "shopping": "./peppermint-art/shopping-bag.webp",
 "food": "./thumbnail-art/food.webp",
 "decorations": "./thumbnail-art/decorations.webp",
 "building": "./thumbnail-art/building.webp",
 "music": "./thumbnail-art/music.webp",
 "space": "./thumbnail-art/space.webp",
 "dance": "./thumbnail-art/dance.webp",
 "plush": "./thumbnail-art/plush.webp",
 "skates": "./planner-art/skates.webp",
 "nature": "./thumbnail-art/nature.webp",
 "mailbox": "./kid-art/mailbox.webp",
 "present": "./planner-art/present.webp",
 "book2": "./kid-art/book-mitten.webp",
 "book3": "./kid-art/book-light.webp",
 "bell": "./kid-art/bell.webp",
 "brush": "./kid-art/brush.webp",
 "scene-elf-overslept": "./christmas-plans-art/activity-30.webp",
 "scene-cocoa-boat-captain": "./christmas-plans-art/activity-31.webp",
 "scene-the-elf’s-tiny-museum": "./christmas-plans-art/activity-32.webp",
 "scene-midnight-mirror-message": "./christmas-plans-art/activity-33.webp",
 "scene-elf-post-office": "./christmas-plans-art/activity-34.webp",
 "scene-the-elf’s-lost-button": "./christmas-plans-art/activity-35.webp",
 "scene-paper-staircase": "./christmas-plans-art/activity-36.webp",
 "scene-snowflake-studio": "./christmas-plans-art/activity-37.webp",
 "scene-cereal-box-express": "./christmas-plans-art/activity-38.webp",
 "scene-sock-bowling-league": "./christmas-plans-art/activity-39.webp",
 "scene-upside-down-reading-nook": "./christmas-plans-art/activity-40.webp",
 "scene-paper-crown-mix-up": "./christmas-plans-art/activity-41.webp",
 "scene-blanket-campout": "./christmas-plans-art/activity-42.webp",
 "scene-cushion-trail": "./christmas-plans-art/activity-43.webp",
 "scene-mitten-theatre": "./christmas-plans-art/activity-44.webp",
 "scene-book-mountain": "./christmas-plans-art/activity-45.webp",
 "scene-bookmark-hideaway": "./christmas-plans-art/activity-46.webp",
 "scene-ribbon-taster": "./christmas-plans-art/activity-47.webp",
 "scene-sneaker-parking-lot": "./christmas-plans-art/activity-48.webp",
 "scene-spoon-parade": "./christmas-plans-art/activity-49.webp",
 "scene-toilet-roll-telescope": "./christmas-plans-art/activity-50.webp",
 "scene-three-color-hunt": "./christmas-plans-art/activity-51.webp",
 "scene-elf-shadow-guess": "./christmas-plans-art/activity-52.webp",
 "scene-jingle-mail-sort": "./christmas-plans-art/activity-53.webp",
 "scene-spot-the-odd-sock": "./christmas-plans-art/activity-54.webp",
 "scene-tiny-snow-day-café": "./christmas-plans-art/activity-55.webp",
 "scene-gift-wrap-repair-shop": "./christmas-plans-art/activity-56.webp",
 "scene-ornament-design-desk": "./christmas-plans-art/activity-57.webp",
 "scene-miniature-movie-premiere": "./christmas-plans-art/activity-58.webp",
 "scene-north-pole-newsroom": "./christmas-plans-art/activity-59.webp",
 "scene-quiet-snow-day": "./christmas-plans-art/activity-60.webp",
 "scene-breakfast-seat-saver": "./christmas-plans-art/activity-61.webp",
 "scene-snowflake-cookie-challenge": "./christmas-plans-art/activity-62.webp",
 "scene-the-north-pole-taste-test": "./christmas-plans-art/activity-63.webp",
 "scene-cookie-story-relay": "./christmas-plans-art/activity-64.webp",
 "scene-tiny-gingerbread-village": "./christmas-plans-art/activity-65.webp",
 "scene-gingerbread-house-swap": "./christmas-plans-art/activity-66.webp",
 "scene-pocket-wishes-ornaments": "./christmas-plans-art/activity-67.webp",
 "scene-wrapping-paper-quilt": "./christmas-plans-art/activity-68.webp",
 "scene-pajama-cocoa-cinema": "./christmas-plans-art/activity-69.webp",
 "scene-cocoa-credits-night": "./christmas-plans-art/activity-70.webp",
 "scene-peppermint-pattern-lab": "./christmas-plans-art/activity-71.webp",
 "scene-sleigh-ramp-trials": "./christmas-plans-art/activity-72.webp",
 "scene-ice-lantern-colors": "./christmas-plans-art/activity-73.webp",
 "scene-snowball-delivery-relay": "./christmas-plans-art/activity-74.webp",
 "scene-jingle-detective": "./christmas-plans-art/activity-75.webp",
 "scene-neighborhood-lights-hunt": "./christmas-plans-art/activity-76.webp",
 "scene-window-constellation-walk": "./christmas-plans-art/activity-77.webp",
 "scene-sock-slide-rescue": "./christmas-plans-art/activity-78.webp",
 "scene-stuck-on-page-one": "./christmas-plans-art/activity-79.webp",
 "scene-morning-lookout": "./christmas-plans-art/activity-80.webp",
 "scene-elf-on-a-break": "./christmas-plans-art/activity-81.webp",
 "scene-secret-cheer-delivery": "./christmas-plans-art/activity-82.webp",
 "scene-a-little-library-gift": "./christmas-plans-art/activity-83.webp",
 "scene-flashlight-story-nest": "./christmas-plans-art/activity-84.webp",
 "scene-story-in-three-objects": "./christmas-plans-art/activity-85.webp",
 "scene-christmas-eve-cocoa-toast": "./christmas-plans-art/activity-86.webp",
 "scene-morning-memory-walk": "./christmas-plans-art/activity-87.webp",
 "scene-cookie-postcards": "./christmas-plans-art/activity-88.webp",
 "scene-one-bowl-snowballs": "./christmas-plans-art/activity-89.webp",
 "scene-gingerbread-facade-sketch": "./christmas-plans-art/activity-90.webp",
 "scene-folded-forest": "./christmas-plans-art/activity-91.webp",
 "scene-tiny-winter-windows": "./christmas-plans-art/activity-92.webp",
 "scene-pick-the-credits-song": "./christmas-plans-art/activity-93.webp"
};
const MAGIC_OUTINGS=[
 ["mystery-drive", "Mystery Christmas Road Trip", "gift", "60", "5", "10", "Indoor", "Give each kid a picture clue for a surprise stop. Try a bakery, decorated town square, or bookstore.", "Older kids can read the clues aloud."],
 ["cocoa-crawl", "Cocoa Crawl", "cocoa", "45", "0", "12", "Indoor", "Split a cocoa or cookie at two stops and give out awards for best topping and coziest stop.", "Draw a star beside each winner."],
 ["secret-sibling", "Secret Sibling Shopping", "gift", "30", "0", "10", "Indoor", "Split up with a grown-up and pick a small surprise for each other. Hide the wrapped gifts at home.", "For a free version, choose a book for each other at the library."],
 ["pajama-safari", "Pajama Lights Safari", "lights", "30", "0", "0", "Indoor", "Put on pajamas and drive around to spot a star, candy cane, and snowman.", "Add a moving decoration or purple lights for bigger kids."],
 ["windows", "Christmas Window Walk", "lights", "25", "0", "0", "Outdoor", "Walk a decorated shopping street. Let each kid choose the window an elf would most want to live in.", "Make up the elf’s name on the way back."],
 ["ornament", "Pick the Family Ornament", "gift", "25", "0", "10", "Indoor", "Find one ornament that tells a story about your year and let the kids explain their pick.", "Take turns choosing each year."],
 ["book-trip", "Blind Date with a Christmas Book", "books", "25", "0", "0", "Indoor", "At the library, let each kid pick a winter book for someone else and keep the cover hidden until story time.", "Ask a librarian for a snowy picture book."],
 ["mail", "North Pole Delivery Walk", "gift", "20", "5", "0", "Outdoor", "Draw a card for someone you know and take a walk to deliver it.", "Let the kids ring the bell and say happy holidays."],
 ["tree-tour", "Christmas Tree Tour", "lights", "30", "0", "0", "Indoor", "Find a tree in a public lobby or downtown. Count stars, find the tiniest ornament, and choose your favorite color.", "Draw your own version when you get home."],
 ["snow-prints", "Winter Track Detectives", "lights", "25", "0", "0", "Outdoor", "Look for paw prints, boot prints, or bird tracks on a park path.", "If there’s no snow, look for pinecones and winter birds."],
 ["bakery", "Gingerbread Bakery Hunt", "ginger", "25", "0", "8", "Indoor", "Head to a bakery and let the kids pick one festive treat to split.", "Guess the spices as you taste it."],
 ["flashlight", "Flashlight Star Walk", "lights", "20", "0", "0", "Outdoor", "Take a familiar sidewalk loop at dusk and see who can spot the first star or a star-shaped decoration.", "Name a pretend constellation together."],
 ["elf-errands", "Elf Errand Challenge", "gift", "20", "0", "0", "Indoor", "Make an ordinary errand festive by looking for three red things, a bow, and a jingling sound.", "Hum a carol while walking to the car."],
 ["picnic", "Park-and-Glow Picnic", "cocoa", "30", "5", "0", "Indoor", "Pack a snack from home and park where you can see holiday lights. Let the kids choose the playlist.", "Bring a Christmas picture book to read while parked."],
 ["choir", "Carols for the Ride", "games", "20", "0", "0", "Indoor", "Take a short holiday drive and let each person be the DJ for one carol.", "Pause before a chorus and let everyone fill in the words."],
 ["ice", "Christmas Skate and Cocoa", "skates", "60", "0", "25", "Indoor", "Check a rink for public skating, then let the kids choose a warm drink after the ice.", "Watch the skaters together if someone is taking a break."],
 ["kindness-stop", "Thank-You Stop", "gift", "15", "5", "0", "Outdoor", "Make a cheerful thank-you drawing for a librarian, teacher, or neighbor and deliver it on an outing.", "Let each kid sign with a picture."],
 ["elf-map", "Elf Map Walk", "lights", "25", "5", "0", "Outdoor", "Draw a simple route to a favorite park. Mark a spot to stop and tell a tiny Christmas story.", "Have the youngest choose which way to turn first."],
 ["thrift", "Secondhand Christmas Treasure Hunt", "gift", "30", "0", "5", "Indoor", "Look for a funny holiday mug or winter book at a thrift store within a small budget.", "Make it an I-spy hunt for free."],
 ["winter-garden", "Find a Winter Garden", "lights", "45", "0", "0", "Indoor", "Visit a public conservatory or garden. Find the reddest plant and a leaf bigger than your hand.", "Check admission before heading out."],
 ["postcards", "Postcards from a Christmas Day Trip", "crafts", "45", "5", "5", "Indoor", "Pick a nearby town, visit one shop or park, then mail a postcard or draw one to keep.", "Ask the kids what they would write home from the North Pole."],
 ["breakfast", "Christmas Breakfast Adventure", "cocoa", "45", "0", "20", "Indoor", "Wear a holiday sweater to breakfast and order something to share.", "Give each other elf names for the morning."],
 ["light-vote", "Kids Pick the Lights Route", "lights", "25", "0", "0", "Indoor", "Give each kid a turn picking the next street on a lights drive, then vote for the coziest block.", "Pick a favorite display to sketch later."],
 ["evergreen", "Evergreen Trail", "lights", "25", "0", "0", "Outdoor", "Take a walk and look for three different evergreen shapes. Listen for birds when everyone stands still.", "Pretend you’re finding the perfect tree for Santa’s village."],
 ["bell-walk", "Jingle Bell Walk", "lights", "15", "0", "0", "Outdoor", "Walk one block and pause three times to listen for winter sounds.", "Quietly hum Jingle Bells on the way back."],
 ["red-green", "Red and Green Hunt", "games", "15", "0", "0", "Outdoor", "Find three red and three green things on a short walk.", "Let the youngest choose the next color."],
 ["porch-vote", "Best Christmas Porch", "lights", "20", "0", "0", "Outdoor", "From the sidewalk, pick a porch for Santa, a porch for an elf, and a porch for a snowman.", "Tell each other why you picked them."],
 ["snow-picnic", "Mittens and Muffins", "cocoa", "25", "5", "0", "Outdoor", "Pack a snack from home and have a short winter picnic on a park bench.", "Let each child pick a sound to listen for while you eat."],
 ["park-story", "Christmas Story at the Park", "books", "20", "0", "0", "Outdoor", "Bring a holiday book to a park and read one story together under an evergreen.", "Give each child a line to repeat."],
 ["snowman-spy", "Snowman Spotters", "lights", "25", "0", "0", "Outdoor", "Walk around the block looking for snowmen in yards and windows.", "Compare scarves, hats, and funny faces."],
 ["snow-shadow", "Winter Shadow Shapes", "games", "15", "0", "0", "Outdoor", "Go to a sunny park and make shadow shapes like antlers, trees, and stars.", "Let each person invent a shape for others to guess."],
 ["shortest-day", "Catch the Christmas Sunset", "lights", "20", "0", "0", "Outdoor", "Visit an open park near sunset and watch for the first lights or stars.", "Each child gets to name a color in the sky."],
 ["frost-finds", "Frost Safari", "lights", "15", "0", "0", "Outdoor", "Look for frost on grass, leaves, and railings during a morning walk.", "Pick a favorite pattern to draw later."],
 ["snowman-path", "Make a Mini Snow Family", "games", "25", "0", "0", "Outdoor", "At a park with snow, build tiny snow people beside a trail where they can stay put.", "No snow? Make faces on the ground with fallen twigs and pinecones."],
 ["glow-hop", "Hop to the Next Streetlight", "games", "15", "0", "0", "Outdoor", "Take a short sidewalk walk and choose a silly move between each pool of light.", "Try penguin steps, slow-motion reindeer, or tiptoeing elves."],
 ["window-story", "Tell a Story from the Lights", "books", "25", "0", "0", "Outdoor", "Pick three decorations from the sidewalk and make up a story that connects them.", "Give every person one sentence."],
 ["playground-pole", "North Pole Playground", "games", "30", "0", "0", "Outdoor", "Visit an open playground and let the kids turn the slide into a sleigh and the playhouse into Santa’s workshop.", "Trade jobs after one trip around the park."],
 ["winter-birds", "Winter Bird Watch", "books", "25", "0", "0", "Outdoor", "Visit a park and see how many birds you can spot from one quiet place.", "Give the birds silly holiday nicknames."],
 ["silly-sweaters", "Silly Sweater Photo Stop", "gift", "20", "0", "0", "Outdoor", "Wear a festive sweater to a favorite local spot and take a family photo.", "Recreate the same picture next Christmas."],
 ["train-window", "Find a Miniature Train", "games", "35", "0", "0", "Indoor", "Look for a model train display at a public library, museum, or conservatory and watch one full trip around the track.", "Count the cars or invent a name for the conductor."],
 ["storybook-town", "Storybook Town", "books", "45", "0", "0", "Indoor", "Take a winter book to a nearby library you rarely visit. Read it there and pick a new book for home.", "Ask the kids to find a book with snow on the cover."],
 ["cover-hunt", "Library Cover Hunt", "books", "25", "0", "0", "Indoor", "Find book covers with a star, a mitten, and a gift. Pick one to borrow.", "Pick three colors to find if holiday books are checked out."],
 ["warm-gallery", "Winter Colors at a Gallery", "crafts", "40", "0", "0", "Indoor", "Visit a free gallery and choose a picture that feels like winter.", "Each kid picks one color they would add to the painting."],
 ["museum-postcard", "Museum Postcard Pick", "crafts", "60", "0", "15", "Indoor", "Visit a small museum and choose one object you would draw on a Christmas postcard.", "See whether the gift shop sells a postcard of it."],
 ["aquarium", "Find the Christmas Colors at an Aquarium", "games", "60", "0", "35", "Indoor", "Look for red, green, and silver animals at an aquarium.", "Choose a favorite fish to put in a pretend Christmas parade."],
 ["greenhouse", "Warm Up in a Greenhouse", "lights", "30", "0", "0", "Indoor", "Visit a public conservatory or a garden center that welcomes browsing. Find a tiny leaf and a giant one.", "See how many different greens you can name."],
 ["toy-window", "Toy Shop Wish List Walk", "gift", "25", "0", "0", "Indoor", "Browse a toy shop and have each child tell you one toy they’d love to give someone and why.", "Draw a pretend toy catalog together afterward."],
 ["scent-stop", "Smell Like Christmas", "ginger", "25", "0", "0", "Indoor", "Visit a grocery store and find oranges, cinnamon, and fresh evergreen if it’s on display.", "Let each child vote for the smell that reminds them most of Christmas."],
 ["card-stop", "Pick a Card for Someone", "gift", "20", "0", "5", "Indoor", "Go to a card shop or grocery aisle and choose a funny or sweet card for someone you miss.", "Mail it on the way home."],
 ["wrapping-pick", "Wrap Shop Treasure Hunt", "gift", "20", "0", "0", "Indoor", "Browse wrapping paper and choose the pattern you would use for Santa’s biggest gift.", "Find one roll that looks like it could wrap the moon."],
 ["donation-delivery", "Deliver a Warm Winter Gift", "gift", "25", "5", "0", "Indoor", "Choose a new or gently used item you already have and bring it to a donation site that accepts it.", "Let kids pick between two items to give."],
 ["pantry-picks", "Food Pantry Shopping Mission", "food", "30", "5", "10", "Indoor", "Check a food pantry’s wish list, then give the kids a small budget to choose something to donate.", "Let them count the items before you drop them off."],
 ["book-mailbox", "Leave a Story for Someone", "books", "15", "0", "0", "Outdoor", "Walk a book you already own to a Little Free Library and leave it for someone else.", "Look for a book to bring home and return another day."],
 ["treat-friend", "Bakery Box for a Friend", "ginger", "30", "0", "10", "Indoor", "Pick out a treat for a friend and arrange a quick drop-off.", "Ask the bakery to let a child choose the ribbon or box if available."],
 ["pet-supply", "Animal Shelter Gift Stop", "gift", "30", "5", "10", "Indoor", "Check a shelter’s current wish list and let the kids help deliver a requested supply during drop-off hours.", "Draw a picture for the shelter staff."],
 ["kindness-lap", "Christmas Kindness Walk", "gift", "20", "0", "0", "Outdoor", "Walk around the block and find three small ways to help, like bringing in your own bins or thanking a neighbor.", "Ask each kid what someone has done to help them lately."],
 ["pretzel-picnic", "Pretzel and Lights Stop", "food", "25", "0", "7", "Indoor", "Split a warm pretzel, then pick one decorated block to drive past before heading home.", "Vote for the best dipping sauce."],
 ["cookie-split", "One Cookie, Two Judges", "ginger", "20", "0", "5", "Indoor", "Choose one seasonal cookie to share on a bakery outing. Rate the crunch, sprinkles, and taste.", "Make up a name for the cookie together."],
 ["peppermint-stop", "Find a Peppermint Treat", "cocoa", "25", "0", "8", "Indoor", "Look for a peppermint cocoa, cookie, or candy to share.", "Pick a red-and-white treat if nobody likes mint."],
 ["diner-road", "Small-Town Diner Breakfast", "food", "75", "0", "25", "Indoor", "Choose a nearby town and stop at a diner for breakfast. Walk past its main tree or decorated windows afterward.", "Let the kids choose one side dish for the table."],
 ["warm-dessert", "Holiday Dessert Date", "ginger", "40", "0", "15", "Indoor", "Go out just for dessert and let each child pick one bite they want everyone to try.", "Draw your favorite dessert on a napkin."],
 ["pizza-drive", "Pizza and a Christmas Playlist", "food", "45", "0", "20", "Indoor", "Pick up pizza and listen to one favorite Christmas song from each family member on the ride.", "Vote on which song Santa would play first."],
 ["holiday-market-basket", "Christmas Picnic Grocery Run", "food", "30", "0", "12", "Indoor", "At the grocery store, let each kid pick one red or green food for a picnic.", "Eat at an indoor table or a park spot if it’s warm."],
 ["two-town-trees", "Two Town Squares, Two Trees", "lights", "90", "0", "0", "Outdoor", "Visit the main tree in two nearby towns. Give each tree a prize for something different.", "Look for an ornament you can spot on both."],
 ["river-day", "Winter River Lookout", "lights", "45", "0", "0", "Outdoor", "Drive to a public river overlook and look for winter birds or train cars from the path.", "Make up a story about where the river goes before Christmas."],
 ["historic-main", "Old-Fashioned Christmas Walk", "lights", "45", "0", "0", "Outdoor", "Visit a historic main street and look for old doors, wreaths, and festive window displays.", "Pick which building would be Santa’s post office."],
 ["covered-bridge", "Christmas Covered Bridge Drive", "lights", "60", "0", "0", "Outdoor", "Drive to a publicly accessible covered bridge and stop nearby to see it from a designated viewing area.", "Count the arches or take a family photo from the public path."],
 ["winter-town-bingo", "Small-Town Christmas Bingo", "games", "60", "0", "0", "Outdoor", "Pick a nearby town and find a wreath, a mural, a clock, and a decorated tree on its main street.", "Let the youngest shout bingo when all four are found."],
 ["train-platform", "Watch for a Winter Train", "games", "30", "0", "0", "Outdoor", "Find a designated train viewing area or public platform and watch from well behind the safety line.", "If no train comes, imagine where the next one would take Santa’s mail."],
 ["holiday-matinee", "Holiday Matinee and a Lights Stop", "books", "90", "0", "30", "Indoor", "Choose a family movie at a local theater and look for one favorite decorated house on the way home.", "Pick a Christmas movie if there’s one on the schedule."],
 ["bowling-cheer", "Christmas Sweater Bowling", "games", "60", "0", "25", "Indoor", "Wear festive colors to an open bowling session. Give every player a cheer with their elf name.", "Ask the alley for bumpers for younger players."],
 ["indoor-walk", "Warm Christmas Walk", "lights", "30", "0", "0", "Indoor", "Walk through a decorated mall or public atrium. Find a garland, a bow, and the biggest ornament.", "Stop to watch the skaters or ride the elevator if there’s one."],
].map(([id,name,art,duration,prep,cost,place,steps,variation])=>({
 key:'magic-outing-'+id, name, art, duration:Number(duration), prep:Number(prep), cost:Number(cost),
 place, steps, variation, category:'Christmas outings', location:'Out and about', age:3,
 supplies:['mystery-drive','mail','kindness-stop','elf-map','postcards'].includes(id)?['Paper','Markers']:[]
}));
const CATALOG=[
 {
  "key": "elf-0",
  "category": "Elf adventures",
  "art": "elf",
  "name": "Sock Slide Rescue",
  "age": 4,
  "duration": 10,
  "prep": 3,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Socks",
   "Paper"
  ],
  "steps": "Set the elf in a loose sock on a cushion and leave a note asking for a soft landing pad.",
  "variation": "Let children build a landing pad with folded towels.",
  "group": "Quick setups",
  "image": "scene-sock-slide-rescue"
 },
 {
  "key": "elf-1",
  "category": "Elf adventures",
  "art": "elf",
  "name": "The Elf’s Tiny Museum",
  "age": 5,
  "duration": 15,
  "prep": 10,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Pencil"
  ],
  "steps": "Arrange three odd household objects with tiny labels. Invite children to guess what the elf thinks they are.",
  "variation": "Take turns making silly exhibit labels.",
  "group": "Funny surprises",
  "image": "scene-the-elf’s-tiny-museum"
 },
 {
  "key": "elf-2",
  "category": "Elf adventures",
  "art": "elf",
  "name": "Midnight Mirror Message",
  "age": 3,
  "duration": 5,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Pencil"
  ],
  "steps": "Prop a note with a cheerful backward word beside a mirror. Let kids hold it up to read it.",
  "variation": "Use a simple drawing for prereaders.",
  "group": "Last-minute rescue",
  "image": "scene-midnight-mirror-message"
 },
 {
  "key": "elf-3",
  "category": "Elf adventures",
  "art": "elf",
  "name": "Elf Post Office",
  "age": 4,
  "duration": 20,
  "prep": 15,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Envelopes"
  ],
  "steps": "Set up an elf-sized mail counter with folded notes. Invite children to deliver a compliment to each person.",
  "variation": "Make a mailbox from a clean empty box.",
  "group": "Interactive challenges",
  "image": "scene-elf-post-office"
 },
 {
  "key": "elf-4",
  "category": "Elf adventures",
  "art": "elf",
  "name": "The Elf’s Lost Button",
  "age": 3,
  "duration": 10,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper"
  ],
  "steps": "Put the elf beside a large paper circle. Leave a note asking the kids to make it into a coat button.",
  "variation": "Draw the buttonholes instead of cutting them.",
  "group": "Last-minute rescue",
  "image": "scene-the-elf’s-lost-button"
 },
 {
  "key": "baking-0",
  "category": "Baking & cookies",
  "art": "baking",
  "name": "Snowflake Cookie Challenge",
  "age": 4,
  "duration": 35,
  "prep": 10,
  "cost": 8,
  "place": "Indoor",
  "supplies": [
   "Sugar cookies",
   "Icing",
   "Sprinkles"
  ],
  "steps": "Give each person a cookie. Decorate one with a repeating pattern and one with a surprise design.",
  "variation": "Use crackers and cream cheese for a savory round.",
  "image": "scene-snowflake-cookie-challenge"
 },
 {
  "key": "baking-1",
  "category": "Baking & cookies",
  "art": "baking",
  "name": "The North Pole Taste Test",
  "age": 4,
  "duration": 25,
  "prep": 5,
  "cost": 6,
  "place": "Indoor",
  "supplies": [
   "Cookies",
   "Paper"
  ],
  "steps": "Compare three cookie shapes or flavors and vote on names for each. Let the winner choose the cookie plate.",
  "variation": "Use fruit pieces for a no-bake version.",
  "image": "scene-the-north-pole-taste-test"
 },
 {
  "key": "baking-2",
  "category": "Baking & cookies",
  "art": "baking",
  "name": "Cookie Story Relay",
  "age": 5,
  "duration": 35,
  "prep": 10,
  "cost": 8,
  "place": "Indoor",
  "supplies": [
   "Sugar cookies",
   "Icing"
  ],
  "steps": "Each person decorates a cookie as a character, setting or surprise. Arrange them in order and tell a story.",
  "variation": "Draw the story on paper before decorating.",
  "image": "scene-cookie-story-relay"
 },
 {
  "key": "ginger-0",
  "category": "Gingerbread decorating",
  "art": "ginger",
  "name": "Tiny Gingerbread Village",
  "age": 3,
  "duration": 35,
  "prep": 10,
  "cost": 12,
  "place": "Indoor",
  "supplies": [
   "Graham crackers",
   "Icing",
   "Candy"
  ],
  "steps": "Give each person a cracker wall to decorate flat. Join the walls into a snowy street after the icing sets.",
  "variation": "Make one shared bakery storefront.",
  "image": "scene-tiny-gingerbread-village"
 },
 {
  "key": "ginger-1",
  "category": "Gingerbread decorating",
  "art": "ginger",
  "name": "Gingerbread House Swap",
  "age": 5,
  "duration": 30,
  "prep": 10,
  "cost": 10,
  "place": "Indoor",
  "supplies": [
   "Graham crackers",
   "Icing",
   "Candy"
  ],
  "steps": "Draw a shop name from a bowl and build its facade. Swap houses for a five-minute final decorating turn.",
  "variation": "Decorate paper houses if you are short on supplies.",
  "image": "scene-gingerbread-house-swap"
 },
 {
  "key": "crafts-0",
  "category": "Crafts & ornaments",
  "art": "crafts",
  "name": "Pocket Wishes Ornaments",
  "age": 4,
  "duration": 25,
  "prep": 5,
  "cost": 3,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers",
   "Ribbon"
  ],
  "steps": "Fold little paper pockets. Draw or write a wish for someone and tuck it inside before hanging.",
  "variation": "Keep one folded wish to reopen next December.",
  "image": "scene-pocket-wishes-ornaments"
 },
 {
  "key": "crafts-1",
  "category": "Crafts & ornaments",
  "art": "crafts",
  "name": "Wrapping Paper Quilt",
  "age": 3,
  "duration": 20,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Wrapping paper",
   "Paper",
   "Glue stick"
  ],
  "steps": "Tear leftover scraps into shapes and arrange them into a quilt picture.",
  "variation": "Make each square represent a family memory.",
  "image": "scene-wrapping-paper-quilt"
 },
 {
  "key": "cocoa-0",
  "category": "Movie & pajama nights",
  "art": "cocoa",
  "name": "Pajama Cocoa Cinema",
  "age": 3,
  "duration": 90,
  "prep": 10,
  "cost": 5,
  "place": "Indoor",
  "supplies": [
   "Cocoa",
   "Popcorn"
  ],
  "steps": "Build a blanket nest, make paper tickets, and let one child run the snack table before the movie.",
  "variation": "Watch a short special if bedtime is close.",
  "image": "scene-pajama-cocoa-cinema"
 },
 {
  "key": "cocoa-1",
  "category": "Movie & pajama nights",
  "art": "cocoa",
  "name": "Cocoa Credits Night",
  "age": 4,
  "duration": 30,
  "prep": 5,
  "cost": 4,
  "place": "Indoor",
  "supplies": [
   "Cocoa",
   "Paper"
  ],
  "steps": "Watch a short holiday episode. Make silly end credits naming everyone’s job in the cozy night.",
  "variation": "Draw the credits for younger kids.",
  "image": "scene-cocoa-credits-night"
 },
 {
  "key": "science-0",
  "category": "Christmas STEM",
  "art": "science",
  "name": "Peppermint Pattern Lab",
  "age": 4,
  "duration": 15,
  "prep": 3,
  "cost": 2,
  "place": "Indoor",
  "supplies": [
   "Peppermints",
   "Clear cups",
   "Water"
  ],
  "steps": "Place peppermints in cool and warm water with an adult. Predict which makes a color trail first, then compare.",
  "variation": "Draw the two patterns side by side.",
  "image": "scene-peppermint-pattern-lab"
 },
 {
  "key": "science-1",
  "category": "Christmas STEM",
  "art": "science",
  "name": "Sleigh Ramp Trials",
  "age": 4,
  "duration": 25,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Cardboard",
   "Toy car",
   "Books"
  ],
  "steps": "Make a low cardboard ramp and measure how far a toy travels on different surfaces.",
  "variation": "Test paper, fabric and foil, changing one thing per run.",
  "image": "scene-sleigh-ramp-trials"
 },
 {
  "key": "science-2",
  "category": "Christmas STEM",
  "art": "science",
  "name": "Ice Lantern Colors",
  "age": 4,
  "duration": 20,
  "prep": 10,
  "cost": 2,
  "place": "Outdoor",
  "supplies": [
   "Clear cups",
   "Water",
   "Food coloring"
  ],
  "steps": "Freeze small cups of tinted water. Stack the ice outdoors with an adult to make a lantern around a battery tea light if you have one.",
  "variation": "Compare which colors overlap in the sunlight.",
  "image": "scene-ice-lantern-colors"
 },
 {
  "key": "games-0",
  "category": "Family games",
  "art": "games",
  "name": "Snowball Delivery Relay",
  "age": 3,
  "duration": 15,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Socks",
   "Basket"
  ],
  "steps": "Roll socks into snowballs. Carry them to a basket on a spoon or in two open hands.",
  "variation": "Play cooperatively and see how many the group can deliver.",
  "image": "scene-snowball-delivery-relay"
 },
 {
  "key": "games-1",
  "category": "Family games",
  "art": "games",
  "name": "Jingle Detective",
  "age": 4,
  "duration": 15,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Bell"
  ],
  "steps": "Hide a bell in the room and give hot or cold clues while a child searches.",
  "variation": "Let the detective choose the next hiding spot.",
  "image": "scene-jingle-detective"
 },
 {
  "key": "lights-0",
  "category": "Lights & outdoors",
  "art": "lights",
  "name": "Neighborhood Lights Hunt",
  "age": 3,
  "duration": 40,
  "prep": 5,
  "cost": 0,
  "place": "Outdoor",
  "supplies": [
   "Warm clothes"
  ],
  "steps": "Pick a route, open your hunt, and let the children choose the first kind of light to spot.",
  "variation": "On a short outing, look for three colors on one block.",
  "image": "scene-neighborhood-lights-hunt"
 },
 {
  "key": "lights-1",
  "category": "Lights & outdoors",
  "art": "lights",
  "name": "Window Constellation Walk",
  "age": 4,
  "duration": 25,
  "prep": 0,
  "cost": 0,
  "place": "Outdoor",
  "supplies": [
   "Warm clothes"
  ],
  "steps": "Look for groups of lights that resemble shapes. Give each discovery a constellation name.",
  "variation": "Take a short route and draw one shape at home.",
  "image": "scene-window-constellation-walk"
 },
 {
  "key": "gift-0",
  "category": "Kindness & giving",
  "art": "gift",
  "name": "Secret Cheer Delivery",
  "age": 3,
  "duration": 20,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers"
  ],
  "steps": "Draw a cheerful card and leave it where a family member will discover it.",
  "variation": "Make one for a neighbor with a grown-up.",
  "image": "scene-secret-cheer-delivery"
 },
 {
  "key": "gift-1",
  "category": "Kindness & giving",
  "art": "gift",
  "name": "A Little Library Gift",
  "age": 4,
  "duration": 25,
  "prep": 5,
  "cost": 0,
  "place": "Outdoor",
  "supplies": [
   "Book",
   "Warm clothes"
  ],
  "steps": "Choose a gently used book and find a neighborhood little library to share it with.",
  "variation": "Add a bookmark rather than writing inside the book.",
  "image": "scene-a-little-library-gift"
 },
 {
  "key": "books-0",
  "category": "Books & bedtime",
  "art": "books",
  "name": "Flashlight Story Nest",
  "age": 3,
  "duration": 15,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Book",
   "Flashlight"
  ],
  "steps": "Make a snug reading spot, then read one winter story by flashlight.",
  "variation": "Ask the child to draw what might happen next.",
  "image": "scene-flashlight-story-nest"
 },
 {
  "key": "books-1",
  "category": "Books & bedtime",
  "art": "books",
  "name": "Story in Three Objects",
  "age": 4,
  "duration": 15,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Book"
  ],
  "steps": "Before reading, pick three objects you think might appear in the story. Check your guesses afterward.",
  "variation": "Let a child tell a new story using those objects.",
  "image": "scene-story-in-three-objects"
 },
 {
  "key": "eve-0",
  "category": "Christmas Eve & Morning",
  "art": "eve",
  "name": "Christmas Eve Cocoa Toast",
  "age": 3,
  "duration": 15,
  "prep": 5,
  "cost": 4,
  "place": "Indoor",
  "supplies": [
   "Cocoa"
  ],
  "steps": "At the table, invite each person to name one favorite moment from December.",
  "variation": "Write one memory to revisit next Christmas.",
  "image": "scene-christmas-eve-cocoa-toast"
 },
 {
  "key": "morning-0",
  "category": "Christmas Eve & Morning",
  "art": "morning",
  "name": "Morning Memory Walk",
  "age": 3,
  "duration": 15,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Pencil"
  ],
  "steps": "Before opening gifts, walk together and notice three things that make home feel like Christmas.",
  "variation": "Write down the children’s exact words.",
  "image": "scene-morning-memory-walk"
 },
 {
  "key": "extra-0",
  "category": "Baking & cookies",
  "art": "baking",
  "image": "scene-cookie-postcards",
  "name": "Cookie Postcards",
  "age": 5,
  "duration": 25,
  "prep": 5,
  "cost": 4,
  "place": "Indoor",
  "supplies": [
   "Biscuits",
   "Icing"
  ],
  "steps": "Decorate square biscuits like postcards of places you would visit at Christmas.",
  "variation": "Swap and guess each destination."
 },
 {
  "key": "extra-1",
  "category": "Baking & cookies",
  "art": "baking",
  "image": "scene-one-bowl-snowballs",
  "name": "One-Bowl Snowballs",
  "age": 4,
  "duration": 20,
  "prep": 5,
  "cost": 5,
  "place": "Indoor",
  "supplies": [
   "Oats",
   "Coconut"
  ],
  "steps": "Make a favorite no-bake oat bite recipe and roll the bites in coconut like snowballs.",
  "variation": "Set aside a batch for a neighbor if ingredients suit them."
 },
 {
  "key": "extra-2",
  "category": "Gingerbread decorating",
  "art": "ginger",
  "image": "scene-gingerbread-facade-sketch",
  "name": "Gingerbread Facade Sketch",
  "age": 3,
  "duration": 8,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers"
  ],
  "steps": "Draw a gingerbread storefront using only stripes, circles and zigzags.",
  "variation": "Name the shop."
 },
 {
  "key": "extra-3",
  "category": "Crafts & ornaments",
  "art": "crafts",
  "image": "scene-folded-forest",
  "name": "Folded Forest",
  "age": 4,
  "duration": 18,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper"
  ],
  "steps": "Fold scrap paper into standing triangular trees and arrange a tiny forest.",
  "variation": "Add footprints in pencil."
 },
 {
  "key": "extra-4",
  "category": "Crafts & ornaments",
  "art": "crafts",
  "image": "scene-tiny-winter-windows",
  "name": "Tiny Winter Windows",
  "age": 5,
  "duration": 30,
  "prep": 5,
  "cost": 3,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Tape"
  ],
  "steps": "Draw winter scenes on folded paper windows with flaps that open.",
  "variation": "Make a series of windows for a hallway."
 },
 {
  "key": "extra-5",
  "category": "Movie & pajama nights",
  "art": "cocoa",
  "image": "scene-pick-the-credits-song",
  "name": "Pick the Credits Song",
  "age": 3,
  "duration": 8,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Music"
  ],
  "steps": "Each person chooses a song for the imaginary end credits of their day.",
  "variation": "Dance to the winning song in pajamas."
 },
 {
  "key": "extra-6",
  "category": "Christmas STEM",
  "art": "science",
  "image": "space",
  "name": "Sleigh Shadow Shapes",
  "age": 4,
  "duration": 12,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Flashlight",
   "Paper"
  ],
  "steps": "Shine a flashlight on a cookie cutter or toy and compare the size of its shadow at two distances.",
  "variation": "Trace a silhouette with a pencil."
 },
 {
  "key": "extra-7",
  "category": "Christmas STEM",
  "art": "science",
  "image": "building",
  "name": "Paper Bridge for Presents",
  "age": 5,
  "duration": 20,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Books"
  ],
  "steps": "Fold paper different ways and span two books. See which bridge holds the most paper gift tokens.",
  "variation": "Predict a winner before testing."
 },
 {
  "key": "extra-8",
  "category": "Family games",
  "art": "games",
  "image": "dance",
  "name": "One-Minute Carol Charades",
  "age": 4,
  "duration": 8,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [],
  "steps": "Act out a Christmas song or action without speaking. Take turns guessing.",
  "variation": "Use holiday actions such as wrapping or skating."
 },
 {
  "key": "extra-9",
  "category": "Family games",
  "art": "games",
  "image": "plush",
  "name": "Living Room Parade Route",
  "age": 3,
  "duration": 15,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Stuffed animals"
  ],
  "steps": "Line up stuffed animals as spectators and lead a two-room parade.",
  "variation": "Give the parade a silly theme song."
 },
 {
  "key": "extra-10",
  "category": "Lights & outdoors",
  "art": "lights",
  "image": "skates",
  "name": "Twilight Color Walk",
  "age": 3,
  "duration": 15,
  "prep": 0,
  "cost": 0,
  "place": "Outdoor",
  "supplies": [
   "Warm clothes"
  ],
  "steps": "Take a short walk just before dark and name three colors you see in the sky and windows.",
  "variation": "Pick one color to look for tomorrow."
 },
 {
  "key": "extra-11",
  "category": "Lights & outdoors",
  "art": "lights",
  "image": "nature",
  "name": "Snow-Free Nature Stars",
  "age": 4,
  "duration": 25,
  "prep": 0,
  "cost": 0,
  "place": "Outdoor",
  "supplies": [
   "Warm clothes"
  ],
  "steps": "Find fallen sticks and arrange a star shape on the ground.",
  "variation": "Photograph it before leaving it behind."
 },
 {
  "key": "extra-12",
  "category": "Kindness & giving",
  "art": "gift",
  "image": "mailbox",
  "name": "Three Tiny Thank-Yous",
  "age": 3,
  "duration": 7,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper"
  ],
  "steps": "Draw or write three little thank-yous for things people did today.",
  "variation": "Leave one by a breakfast plate."
 },
 {
  "key": "extra-13",
  "category": "Kindness & giving",
  "art": "gift",
  "image": "present",
  "name": "Neighbor Window Wave",
  "age": 3,
  "duration": 10,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers"
  ],
  "steps": "Design a cheerful paper sign for a window visible from the sidewalk.",
  "variation": "Draw a new sign together next weekend."
 },
 {
  "key": "extra-14",
  "category": "Books & bedtime",
  "art": "books",
  "image": "book2",
  "name": "One-Page Winter Story",
  "age": 3,
  "duration": 7,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Book"
  ],
  "steps": "Pick a favorite page and invent what happened before the picture.",
  "variation": "Tell the story to a toy."
 },
 {
  "key": "extra-15",
  "category": "Books & bedtime",
  "art": "books",
  "image": "book3",
  "name": "Cocoa Pairing Book Club",
  "age": 4,
  "duration": 25,
  "prep": 5,
  "cost": 4,
  "place": "Indoor",
  "supplies": [
   "Book",
   "Cocoa"
  ],
  "steps": "Read two short stories and choose the coziest image from each.",
  "variation": "Make a paper bookmark for the winner."
 },
 {
  "key": "extra-16",
  "category": "Christmas Eve & Morning",
  "art": "eve",
  "image": "bell",
  "name": "A Bell at Bedtime",
  "age": 3,
  "duration": 5,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Bell"
  ],
  "steps": "Ring a bell softly once and each say one thing you hope to remember about tonight.",
  "variation": "Write the words down tomorrow."
 },
 {
  "key": "extra-17",
  "category": "Christmas Eve & Morning",
  "art": "morning",
  "image": "brush",
  "name": "Christmas Morning Colors",
  "age": 3,
  "duration": 10,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers"
  ],
  "steps": "Look around the room and choose three colors that belong to this morning. Make three swatches and date them.",
  "variation": "Repeat after breakfast and compare."
 },
 {
  "key": "elf-new-0",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Quick setups",
  "name": "Cocoa Boat Captain",
  "age": 3,
  "duration": 10,
  "prep": 3,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Mug",
   "Paper"
  ],
  "steps": "Set the elf inside a clean dry mug. Fold a paper sail and tuck it behind the elf.",
  "variation": "Invite kids to name the boat.",
  "image": "scene-cocoa-boat-captain"
 },
 {
  "key": "elf-new-1",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Quick setups",
  "name": "Paper Staircase",
  "age": 3,
  "duration": 10,
  "prep": 4,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Books"
  ],
  "steps": "Fold a strip of paper like an accordion and prop it on two books. Perch the elf beside the little stairs.",
  "variation": "Add a welcome mat made of scrap paper.",
  "image": "scene-paper-staircase"
 },
 {
  "key": "elf-new-2",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Quick setups",
  "name": "Snowflake Studio",
  "age": 3,
  "duration": 10,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Scissors"
  ],
  "steps": "Cut a simple paper snowflake after bedtime. Leave the elf beside it and put scissors away.",
  "variation": "Fold and draw the flakes instead.",
  "image": "scene-snowflake-studio"
 },
 {
  "key": "elf-new-3",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Quick setups",
  "name": "Mitten Theatre",
  "age": 3,
  "duration": 10,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Mittens",
   "Socks"
  ],
  "steps": "Stand two mittens against a cushion. Sit the elf between them as the puppet show host.",
  "variation": "Tell a 30-second story with the mittens.",
  "image": "scene-mitten-theatre"
 },
 {
  "key": "elf-new-4",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Quick setups",
  "name": "Bookmark Hideaway",
  "age": 3,
  "duration": 10,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Book",
   "Paper"
  ],
  "steps": "Set the elf beside an open book with a paper bookmark poking out.",
  "variation": "Choose a page with a picture to find.",
  "image": "scene-bookmark-hideaway"
 },
 {
  "key": "elf-new-5",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Quick setups",
  "name": "Ribbon Taster",
  "age": 3,
  "duration": 10,
  "prep": 3,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Ribbon",
   "Paper"
  ],
  "steps": "Arrange three short gift-ribbon pieces in a row. Put the elf nearby with a note asking which color should wrap the next gift.",
  "variation": "Use paper strips instead of ribbon.",
  "image": "scene-ribbon-taster"
 },
 {
  "key": "elf-new-6",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Funny surprises",
  "name": "Cereal Box Express",
  "age": 3,
  "duration": 10,
  "prep": 8,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Cardboard box",
   "Paper"
  ],
  "steps": "Lay an empty cereal box on its side. Add two large paper wheels and sit the elf beside the doorway.",
  "variation": "Put a favorite toy in the next carriage.",
  "image": "scene-cereal-box-express"
 },
 {
  "key": "elf-new-7",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Funny surprises",
  "name": "Paper Crown Mix-Up",
  "age": 3,
  "duration": 10,
  "prep": 3,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper"
  ],
  "steps": "Fold a paper crown much too big for the elf and rest it behind the doll.",
  "variation": "Leave a crown for a stuffed animal too.",
  "image": "scene-paper-crown-mix-up"
 },
 {
  "key": "elf-new-8",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Funny surprises",
  "name": "Upside-Down Reading Nook",
  "age": 3,
  "duration": 10,
  "prep": 3,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Tissue box",
   "Book"
  ],
  "steps": "Turn an empty tissue box onto its side. Put a favorite story and the elf beside the opening.",
  "variation": "Label it the elf’s tiny library.",
  "image": "scene-upside-down-reading-nook"
 },
 {
  "key": "elf-new-9",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Funny surprises",
  "name": "Sneaker Parking Lot",
  "age": 3,
  "duration": 10,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Shoes",
   "Paper"
  ],
  "steps": "Line up two shoes like parking spaces. Sit the elf in the larger shoe and mark the spaces with paper.",
  "variation": "Give each space a silly vehicle name.",
  "image": "scene-sneaker-parking-lot"
 },
 {
  "key": "elf-new-10",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Funny surprises",
  "name": "Spoon Parade",
  "age": 3,
  "duration": 10,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Spoons"
  ],
  "steps": "Make a short row of teaspoons on the counter and put the elf at the front like a parade marshal.",
  "variation": "Add a wooden spoon as the grand marshal.",
  "image": "scene-spoon-parade"
 },
 {
  "key": "elf-new-11",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Funny surprises",
  "name": "Toilet Roll Telescope",
  "age": 3,
  "duration": 10,
  "prep": 4,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Cardboard tube",
   "Paper"
  ],
  "steps": "Lay a clean cardboard tube by the elf and draw a paper star at the far end of its view.",
  "variation": "Ask which window would make the best observatory.",
  "image": "scene-toilet-roll-telescope"
 },
 {
  "key": "elf-new-12",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Sock Bowling League",
  "age": 3,
  "duration": 10,
  "prep": 6,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Socks",
   "Paper cups"
  ],
  "steps": "Stand three paper cups on the floor and place a rolled sock at the start. Sit the elf off to the side.",
  "variation": "Try two different distances.",
  "image": "scene-sock-bowling-league"
 },
 {
  "key": "elf-new-13",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Cushion Trail",
  "age": 3,
  "duration": 10,
  "prep": 4,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Cushions",
   "Paper"
  ],
  "steps": "Set three cushions flat on the floor, with a picture clue at each. Leave the elf with the final riddle.",
  "variation": "Make the trail a pointing game for littles.",
  "image": "scene-cushion-trail"
 },
 {
  "key": "elf-new-14",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Book Mountain",
  "age": 3,
  "duration": 10,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Books",
   "Paper"
  ],
  "steps": "Stack three sturdy books flat, then place the elf next to the stack with a paper summit flag.",
  "variation": "Let kids name one favorite book for the mountain.",
  "image": "scene-book-mountain"
 },
 {
  "key": "elf-new-15",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Three-Color Hunt",
  "age": 3,
  "duration": 10,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers"
  ],
  "steps": "Draw three colored circles. Set the elf beside them with a challenge to find a household object for each color.",
  "variation": "Play by pointing so nothing needs tidying.",
  "image": "scene-three-color-hunt"
 },
 {
  "key": "elf-new-16",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Elf Shadow Guess",
  "age": 3,
  "duration": 10,
  "prep": 3,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Flashlight",
   "Paper"
  ],
  "steps": "Draw an outline of a recognizable toy. Leave it beside the elf for a morning guessing game.",
  "variation": "With a grown-up, compare to a shadow on a wall.",
  "image": "scene-elf-shadow-guess"
 },
 {
  "key": "elf-new-17",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Jingle Mail Sort",
  "age": 3,
  "duration": 10,
  "prep": 5,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Envelopes",
   "Paper"
  ],
  "steps": "Draw a heart, star, and tree on three envelopes and on three cards. Let kids match the mail to its envelope.",
  "variation": "Use different colors for prereaders.",
  "image": "scene-jingle-mail-sort"
 },
 {
  "key": "elf-new-18",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Interactive challenges",
  "name": "Spot the Odd Sock",
  "age": 3,
  "duration": 10,
  "prep": 2,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Socks"
  ],
  "steps": "Lay out two matching pairs and one odd sock. Put the elf near the lone sock.",
  "variation": "Let kids design the next sock puzzle.",
  "image": "scene-spot-the-odd-sock"
 },
 {
  "key": "elf-new-19",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Elaborate scenes",
  "name": "Blanket Campout",
  "age": 3,
  "duration": 10,
  "prep": 12,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Blanket",
   "Cushions",
   "Book"
  ],
  "steps": "Drape a small blanket over two stable cushions to make an elf-sized tent, with a book at the door.",
  "variation": "Add a drawing of a night sky behind it.",
  "image": "scene-blanket-campout"
 },
 {
  "key": "elf-new-20",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Elaborate scenes",
  "name": "Tiny Snow-Day Café",
  "age": 3,
  "duration": 10,
  "prep": 12,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Mugs",
   "Paper",
   "Coasters"
  ],
  "steps": "Arrange coasters as café tables and set two empty mugs nearby. Fold a paper menu and place the elf at the counter.",
  "variation": "Invite kids to invent a pretend drink.",
  "image": "scene-tiny-snow-day-café"
 },
 {
  "key": "elf-new-21",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Elaborate scenes",
  "name": "Gift Wrap Repair Shop",
  "age": 3,
  "duration": 10,
  "prep": 10,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Wrapping paper",
   "Paper",
   "Empty box"
  ],
  "steps": "Make an elf-sized repair bench with an empty box and scraps of wrapping paper. Add a note about a torn package.",
  "variation": "Let kids design a new wrapping pattern.",
  "image": "scene-gift-wrap-repair-shop"
 },
 {
  "key": "elf-new-22",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Elaborate scenes",
  "name": "Ornament Design Desk",
  "age": 3,
  "duration": 10,
  "prep": 10,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers",
   "Ribbon"
  ],
  "steps": "Lay out paper ornament shapes and a folded display stand beside the elf.",
  "variation": "Invite kids to draw one ornament for the little gallery.",
  "image": "scene-ornament-design-desk"
 },
 {
  "key": "elf-new-23",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Elaborate scenes",
  "name": "Miniature Movie Premiere",
  "age": 3,
  "duration": 10,
  "prep": 15,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Cushions",
   "Stuffed animals"
  ],
  "steps": "Arrange a tiny row of stuffed animal moviegoers facing a paper screen. Seat the elf in the front row.",
  "variation": "Draw the movie poster together.",
  "image": "scene-miniature-movie-premiere"
 },
 {
  "key": "elf-new-24",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Elaborate scenes",
  "name": "North Pole Newsroom",
  "age": 3,
  "duration": 10,
  "prep": 12,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper",
   "Markers",
   "Cardboard box"
  ],
  "steps": "Use an empty box as a news desk and draw three picture headlines. Sit the elf behind the desk.",
  "variation": "Record a pretend weather report as a family.",
  "image": "scene-north-pole-newsroom"
 },
 {
  "key": "elf-new-25",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Last-minute rescue",
  "name": "Elf Overslept",
  "age": 3,
  "duration": 10,
  "prep": 1,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Sock"
  ],
  "steps": "Lay the elf beside a clean folded sock like a pillow.",
  "variation": "Leave the scene untouched until breakfast.",
  "image": "scene-elf-overslept"
 },
 {
  "key": "elf-new-26",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Last-minute rescue",
  "name": "Stuck on Page One",
  "age": 3,
  "duration": 10,
  "prep": 1,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Book"
  ],
  "steps": "Place the elf beside a closed picture book as if waiting for someone to open it.",
  "variation": "Ask a child to pick the first story.",
  "image": "scene-stuck-on-page-one"
 },
 {
  "key": "elf-new-27",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Last-minute rescue",
  "name": "Quiet Snow Day",
  "age": 3,
  "duration": 10,
  "prep": 0,
  "cost": 0,
  "place": "Indoor",
  "supplies": [],
  "steps": "Move the elf to a visible shelf and announce that the North Pole called a quiet day.",
  "variation": "Let each person suggest a cozy activity.",
  "image": "scene-quiet-snow-day"
 },
 {
  "key": "elf-new-28",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Last-minute rescue",
  "name": "Morning Lookout",
  "age": 3,
  "duration": 10,
  "prep": 1,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Cushion"
  ],
  "steps": "Rest the elf upright beside a cushion near a safe window area.",
  "variation": "Ask what the elf might have seen last night.",
  "image": "scene-morning-lookout"
 },
 {
  "key": "elf-new-29",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Last-minute rescue",
  "name": "Elf on a Break",
  "age": 3,
  "duration": 10,
  "prep": 1,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Paper"
  ],
  "steps": "Fold a blank paper tent card beside the elf, like a tiny reserved sign.",
  "variation": "Draw a tiny cocoa mug on the card.",
  "image": "scene-elf-on-a-break"
 },
 {
  "key": "elf-new-30",
  "category": "Elf adventures",
  "art": "elf",
  "group": "Last-minute rescue",
  "name": "Breakfast Seat Saver",
  "age": 3,
  "duration": 10,
  "prep": 1,
  "cost": 0,
  "place": "Indoor",
  "supplies": [
   "Napkin"
  ],
  "steps": "Fold a napkin beside the elf at an unused spot on the table.",
  "variation": "Let a child choose the seat for tomorrow.",
  "image": "scene-breakfast-seat-saver"
 }
];
window.mountChristmasPlanner=function(host,bridge){
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<link rel="stylesheet" href="./christmas-plans.css"><div class="planner-shell"><header class="header"><div class="bar"><nav class="plans-nav" aria-label="Christmas Plans"><button data-page="plan">Our Calendar</button><button data-page="make">Make Plans</button></nav></div></header><main class="planner-main" id="app"></main><dialog id="modal" aria-labelledby="modalTitle"></dialog><div id="status" class="toast" role="status"></div></div>`;
const localDate=new Date();
const today=[localDate.getFullYear(),String(localDate.getMonth()+1).padStart(2,'0'),String(localDate.getDate()).padStart(2,'0')].join('-');
const december=localDate.getFullYear()+'-12';
const stages=['All','Unscheduled','Scheduled','Completed'],state=bridge.load();
let {page='plan',date=today,period='Month'}=bridge.view;
let {bucketFilter='All',filters={},quick='',discoverQuery='',ideaLimit=4,browseAll=false}=bridge.view;
let elfFilters={},proposals=[],assistantPrefs={},toastTimer;
const app=root.getElementById('app'),modal=root.getElementById('modal');
function clearNotice(){clearTimeout(toastTimer);root.getElementById('status').textContent='';bridge.clearNotice()}
const safe=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const publicTraditionIdeas=window.SantaTraditions.standalone||[];
const builtIn=CATALOG.concat(MAGIC_OUTINGS,publicTraditionIdeas);
const all=()=>builtIn.concat(state.custom);
const saved=key=>state.items.find(x=>x.key===key);
const sourceKey=key=>saved(key)?.activityKey||key;
const lookup=key=>all().find(a=>a.key===sourceKey(key));
const repeatable=a=>a&&!a.event&&!a.local&&a.art!=='elf';
const occurrences=key=>state.items.filter(it=>it.date&&(it.activityKey||it.key)===key);
const publicItems=()=>state.items.filter(it=>lookup(it.key)&&lookup(it.key).art!=='elf');
const privateItems=()=>state.items.filter(it=>lookup(it.key)?.art==='elf');
const persist=()=>bridge.save(state);
const iso=d=>d.toISOString().slice(0,10);
const asDate=d=>new Date(d+'T12:00:00Z');
function add(d,n){const out=asDate(d);out.setUTCDate(out.getUTCDate()+n);return iso(out)}
const format=(d,opts)=>asDate(d).toLocaleDateString('en-US',{timeZone:'UTC',...opts});
const short=d=>format(d,{month:'short',day:'numeric'});
const long=d=>format(d,{weekday:'long',month:'long',day:'numeric'});
const weekStart=d=>add(d,-((asDate(d).getUTCDay()+6)%7));
const art=(a,cls='art')=>'<img class="'+cls+'" src="'+ART[a]+'" alt="" loading="lazy">';
function notify(msg){const target=modal.open?modal.querySelector('.dialog-status'):root.getElementById('status');if(!target)return;target.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>target.textContent='',2800)}
function open(title,contents){
 modal.innerHTML='<header class="modal-head"><h2 id="modalTitle" tabindex="-1">'+safe(title)+'</h2><form method="dialog"><button aria-label="Close">×</button></form></header><p class="dialog-status" role="status"></p>'+contents;
 if(!modal.open)modal.showModal();
 modal.querySelector("#modalTitle").focus({preventScroll:true});
 modal.scrollTop=0;
}
function upsert(key){let it=saved(key);if(!it){it={key,...(bridge.accessEnabled?.()?{visibility:lookup(key)?.art==='elf'?'private':'family'}:{})};state.items.push(it)}return it}
function change(msg){persist();render();if(msg)notify(msg)}
function showSavedDay(day){
 if(page==='day'){
  if(day!==date){date=day;near?.useDate(date)}
  return;
 }
 date=day;page='plan';focusSavedDay=true;
}
let focusSavedDay=false;
function entry(it,sub=''){
 const a=lookup(it.key);return '<button class="entry" data-detail="'+safe(it.key)+'">'+picture(a)+'<span><b>'+safe(a.name)+'</b><small>'+safe(a.local&&!['Preparation','Completed'].includes(sub)?near.summary(a.local):sub||a.duration+' min')+'</small></span><span aria-hidden="true">'+(it.done?'✓':'›')+'</span></button>';
}
function calendar(){
 const month=period==='Month',d=asDate(date),first=month?iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1,12))):weekStart(date);
 const offset=(asDate(first).getUTCDay()+6)%7,days=month?new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate():7;
 const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 const items=publicItems();
 return '<div class="calendar">'+weekdays.map(w=>'<span class="cal-day">'+w+'</span>').join('')+(month?'<span></span>'.repeat(offset):'')+Array.from({length:days},(_,i)=>{
  const day=add(first,i),count=items.filter(x=>x.date===day).length+traditions.dated(day,true).length;
  const label=long(day)+(count?', '+count+' planned':'');
  return '<button aria-pressed="'+(day===date)+'" '+(day===today?'aria-current="date" ':'')+'aria-label="'+safe(label)+'" data-date="'+day+'"><b>'+asDate(day).getUTCDate()+'</b>'+(count?'<span class="cal-count" aria-hidden="true">'+(count===1?'•':count)+'</span>':'')+'</button>';
 }).join('')+'</div>';
}
const collections=[...new Set(builtIn.map(a=>a.category))];
function select(label,name,options,active=''){
 return '<label>'+safe(label)+'<select name="'+name+'">'+options.map(([k,v])=>'<option value="'+safe(k)+'" '+(String(active)===String(k)?'selected':'')+'>'+safe(v)+'</option>').join('')+'</select></label>';
}
const any=[['','Any']];
const catOptions=any.concat(collections.map(c=>[c,c]));
function matches(a,f){return (!f.category||a.category===f.category)&&(!f.time||a.duration<=+f.time)&&(!f.prep||a.prep<=+f.prep)&&(!f.age||a.age<=+f.age)&&(!f.cost||a.cost!==null&&a.cost<=+f.cost)&&(!f.place||a.place===f.place)&&(!f.material||a.supplies.some(s=>s.toLowerCase().includes(f.material.trim().toLowerCase())))}
function shopping(){return '<h1>Planning supplies</h1><p>Supplies added from an activity appear here. Try checking something off.</p><section class="surface schedule">'+(state.shopping.map((s,i)=>'<label class="check"><input type="checkbox" data-shopping="'+i+'" '+(s.done?'checked':'')+'> '+safe(s.name)+'</label>').join('')||'<p>No supplies added yet.</p>')+'</section>'}
function render(){
 Object.assign(bridge.view,{page,date,period,bucketFilter,filters,quick,discoverQuery,ideaLimit,browseAll,ideasTab});
 root.querySelectorAll('.plans-nav [data-page]').forEach(b=>b.setAttribute('aria-current',b.dataset.page===(page==='plan'?'plan':'make')?'page':'false'));
 app.innerHTML=({plan:calendarCenter,make:makePlans,traditions:planTraditions,day:planDay,discover:()=>editorialDiscovery(),elf:()=>editorialDiscovery(true),bucket:scrapbook,shopping})[page]();
 near?.attach();
 if(focusSavedDay){focusSavedDay=false;app.querySelector('#selected-plans')?.focus()}
}
function writeEvent(data,key='legacy-'+bridge.id()){
 const it=upsert(key),a=lookup(key)||{key,category:'Family events',art:'crafts',supplies:[]};
 if(!lookup(key))state.custom.push(a);
 Object.assign(it,{event:true,name:data.name.trim(),date:data.date,time:data.time||'',notes:data.notes||'',location:data.location||'',zone:it.zone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',visibility:data.visibility||'family',bucket:true});
 Object.assign(a,{event:true,name:it.name,time:it.time,steps:it.notes,location:it.location,zone:it.zone});
}
function detail(key,fromDiscovery=false){
 if(lookup(key)?.local&&near)return near.detail(lookup(key).local);
 const a=lookup(key),it=saved(key)||{},elf=a.art==='elf',inspired=state.inspiration.includes(key);
 const adding=fromDiscovery&&repeatable(a), editing=it.date&&!adding;
 open(a.name,(a.event?'<p>'+safe([it.date&&long(it.date),it.time,it.location].filter(Boolean).join(' · '))+'</p><p>'+safe(it.notes)+'</p>'+(it.date&&it.visibility==='family'?'<button data-to-calendar="custom:'+safe(key.slice(7))+'">Add to my calendar</button>':'')+'<button class="primary" data-event-edit="'+safe(key)+'">Edit plan</button><button data-done="'+safe(key)+'">'+(it.done?'Mark incomplete':'Mark complete')+'</button><button data-unschedule="'+safe(key)+'">Remove from calendar</button>':picture(a,'detail-art')+'<div class="meta"><span>Ages '+a.age+'+</span><span>'+a.duration+' min</span><span>'+ (a.prep?a.prep+' min prep':'No prep')+'</span><span>'+(a.cost===null?'':a.cost?'About $'+a.cost:'Free')+'</span><span>'+a.place+'</span></div>'+
 '<h3>'+ (elf?'Set up the surprise':'What to do')+'</h3><p>'+safe(a.steps)+'</p>'+(a.variation?'<h3>'+ (a.ingredients?'Get ready':'Try it another way')+'</h3><p>'+safe(a.variation)+'</p>':'')+
 (a.ingredients?'<h3>Ingredients</h3><ul>'+a.ingredients.map(i=>'<li>'+safe(i.name+' · '+window.SantaTraditionTools.displayAmount(i.unit,i.amount))+'</li>').join('')+'</ul>':'')+
 (a.art==='lights'?'<button data-hunt class="quiet">Open Lights &amp; Hunts</button>':'')+
 (editing&&!elf&&a.category!=='Memory-Making'&&it.visibility==='family'?'<button data-to-calendar="'+safe(key.startsWith('legacy-')?'custom:'+key.slice(7):'plan:'+key)+'">Add to my calendar</button>':'')+
 (key.startsWith('legacy-')?'<button data-edit-tradition="'+safe(key.slice(7))+'" class="quiet">Edit tradition details</button>':'')+
 (a.supplies.length?'<form id="supplies" data-key="'+safe(key)+'" class="form gap"><h3>Supplies</h3>'+a.supplies.map(s=>'<label class="check"><input name="supply" value="'+safe(s)+'" type="checkbox"> '+safe(s)+'</label>').join('')+'<button>Add selected to Shopping</button></form>':a.supplies.length?'<p><b>Supplies</b> '+a.supplies.map(safe).join(', ')+'</p>':'')+
 '<form id="schedule" data-key="'+safe(key)+'" '+(adding?'data-add-occurrence':'')+' class="form surface gap"><label>'+(elf?'Surprise date':'Activity date')+'<input name="day" type="date" required value="'+safe(adding?date:it.date||date)+'"></label>'+
 '<label class="check"><input type="checkbox" name="prep" '+((it.prep??elf)?'checked':'')+'> '+(elf?'Remind me the evening before':'Add preparation the day before')+'</label>'+
 (elf?'':bridge.visibilityField?.(it.visibility||(saved(key)?'private':'family'))||'')+scheduleSupplies(a)+
 '<div class="row"><button class="primary">'+(editing?'Move activity':'Schedule activity')+'</button>'+(editing?'<button type="button" data-unschedule="'+safe(key)+'">Remove from calendar</button>':'')+'</div></form>'+
 '')+
 '<div class="row gap">'+(it.activityKey?'':'<button data-inspire="'+safe(key)+'">'+(inspired?'Remove saved idea':elf?'Save favorite':'Save inspiration')+'</button>')+
 (!elf&&!it.activityKey&&!key.startsWith('legacy-')?'<button data-bucket-add="'+safe(key)+'">'+(it.bucket?'Remove from bucket list':'Add to bucket list')+'</button>':'')+
 (!adding&&(it.date||it.bucket)?'<button data-done="'+safe(key)+'">'+(it.done?'Mark incomplete':'Mark complete')+'</button>':'')+
 (!elf&&it.done&&it.visibility!=='private'?'<button type="button" data-tradition-action="activityMemory" data-series="'+safe(key)+'">Add a memory</button>':'')+'</div>'+
 (it.bucket?'<form class="form gap" id="memory" data-key="'+safe(key)+'"><label class="check"><input type="checkbox" name="must" '+(it.must?'checked':'')+'> Must-do this season</label><label class="check"><input type="checkbox" name="carry" '+(it.carry?'checked':'')+'> Carry forward next Christmas</label><label>Memory or note<textarea name="note" maxlength="400">'+safe(it.note)+'</textarea></label><label>Private photo<input name="photo" type="file" accept="image/*"></label><label class="check"><input name="saveToMemories" type="checkbox"> Save to Christmas Memories</label>'+(it.photo?'<img class="memory" src="'+safe(it.photo)+'" alt="Saved activity memory"><label class="check"><input name="removePhoto" type="checkbox"> Remove this photo</label>':'')+'<button>Save bucket-list details</button></form>':''));
}
function assistant(elf=false,range){
 const f=assistantPrefs,mood=f.mood||'magic';
 open(elf?'Plan elf nights':'Help me plan',`<form class="form" id="assistant" data-elf="${elf}">
 ${elf?`<label>First surprise<input required name="start" type="date" value="${elfDate}"></label>${select('How many nights','range',[[3,'3 nights'],[7,'7 nights'],[14,'14 nights'],[31,'Entire December']],Number(f.range)||7)}`:
 select('Plan for','range',[['date','Selected date · '+short(date)],['today','Today'],['tomorrow','Tomorrow'],['weekend','This weekend'],['week','A whole week']],range||f.range||'week')}
 <h3>${elf?'How much setup feels right?':'What sounds good?'}</h3>${elf?'':'<label class="check"><input type="checkbox" name="nearby" checked> Include Christmas Near You outings</label>'}<input type="hidden" name="mood" value="${safe(mood)}"><div class="mood-grid">${moods.map(([id,label,img])=>`<button type="button" data-mood="${id}" aria-pressed="${mood===id}">${art(elf?'elf':img)}${safe(label)}</button>`).join('')}</div>
 <details class="assistant-option"><summary>Fine-tune suggestions</summary><div class="filter">${select('Prep','prep',any.concat([[0,'No prep'],[5,'Up to 5 min']]),f.prep)}${select('Cost','cost',any.concat([[0,'Free'],[5,'Up to $5']]),f.cost)}
 ${elf?'<label class="check"><input type="checkbox" name="onHand"> Only supplies I have</label>':select('Interest','category',catOptions.filter(([c])=>c!=='Elf adventures'),f.category)}
 <label>Youngest child’s age<input name="age" type="number" min="1" max="17" value="${safe(f.age||bridge.age||'')}"></label></div></details>
 <button class="primary">Show ideas</button></form>`);
}
function candidateList(f,elf){
 const stock=new Set((state.pantry||[]).map(supplyKey));
 return all().filter(a=>!a.local&&(a.art==='elf')===elf&&matches(a,f)&&!saved(a.key)?.date&&!saved(a.key)?.done&&(!f.onHand||a.supplies.every(s=>stock.has(supplyKey(s))))).sort((a,b)=>
 Number(!!saved(b.key)?.bucket)-Number(!!saved(a.key)?.bucket)||Number(!!saved(b.key)?.must)-Number(!!saved(a.key)?.must)||
 (f.mood==='special'?(b.prep+b.duration)-(a.prep+a.duration):f.mood==='simple'?(a.prep+a.duration)-(b.prep+b.duration):0));
}
function effort(d){return dayItems(d).filter(it=>!it.done).reduce((sum,it)=>sum+lookup(it.key).duration+lookup(it.key).prep,0)+previousPrep(d).reduce((sum,it)=>sum+lookup(it.key).prep,0)}
function fitsEffort(a,minutes){return minutes===0||a.duration+a.prep<=Math.max(10,75-minutes)}
function fits(a,d,elf){return elf?!dayItems(d,true).length:fitsEffort(a,effort(d))}
async function suggest(f,elf){
 assistantPrefs=f;
 const weekend=add(date,(6-asDate(date).getUTCDay()+7)%7);
 const start=elf?(+f.range===31?december+'-01':f.start):f.range==='weekend'?weekend:f.range==='tomorrow'?add(today,1):f.range==='today'?today:date;
 const length=elf?+f.range:f.range==='week'?7:f.range==='weekend'?2:1;
 const pool=candidateList(f,elf),used=new Set(),groups=new Set();
 if(!elf&&f.nearby)await near?.prepare();
 const nearbyDays=!elf&&f.nearby&&!f.category?Array.from({length},(_,i)=>i===4&&length===7?null:near?.choose(add(start,i),f)).filter(Boolean):[];
 const outing=nearbyDays.sort((a,b)=>(b.rank||0)-(a.rank||0)||Number(/^free\b/i.test(b.cost))-Number(/^free\b/i.test(a.cost)))[0];
 proposals=Array.from({length},(_,i)=>{
  const day=add(start,i),existing=dayItems(day,elf).length,light=!elf&&length===7&&i===4;
  const options=pool.filter(a=>!used.has(a.key)&&fits(a,day,elf));
  const choice=!light&&(options.find(a=>saved(a.key)?.bucket)||options.find(a=>!groups.has(a.group||a.category))||options[0]);
  if(choice){used.add(choice.key);groups.add(choice.group||choice.category)}
  const local=outing?.date===day?outing:null;
  return {day,key:choice?.key||'',busy:existing&&!choice,existing,open:light,local};
 });
 showProposals(elf);
}
function showProposals(elf){
 const outing=proposals.find(p=>p.local);
 near?.setProposal(outing?.local);
 open(elf?'Review elf surprises':'Your suggested plan','<p class="muted">Your calendar changes only when you accept an activity.</p>'+(elf&&proposals.some(p=>p.key)?'<button class="primary" data-accept-elf-batch>Add all shown elf surprises</button>':'')+
 proposals.map((p,i)=>{
  const a=lookup(p.key);
  const controls='<div class="row gap"><button class="primary small" data-accept="'+i+'">Accept</button><button class="small" data-swap="'+i+'">Swap</button><button class="small" data-save-proposal="'+i+'">Save idea</button><button class="quiet small" data-dismiss="'+i+'">Leave open</button></div>';
  return '<section class="suggestion"><h3>'+safe(long(p.day))+'</h3>'+(p.local?near.suggestion(p.local)+(a?'<details class="near-alternative"><summary>Compare with an at-home idea</summary><div class="near-suggestion">'+picture(a,'suggested-image')+'<div><b>'+safe(a.name)+'</b><p class="small">'+a.duration+' min · '+(a.prep?a.prep+' min prep':'No prep')+'</p></div></div><button class="small" data-accept="'+i+'">Add at-home idea</button></details>':''):a?'<div class="row gap">'+picture(a,'suggested-image')+'<b>'+safe(a.name)+'</b></div><p class="small">'+a.duration+' min · '+(a.prep?a.prep+' min prep':'No prep')+(elf?' · Set up '+short(add(p.day,-1))+' evening':'')+'</p><label>Activity date<input type="date" data-proposal-date="'+i+'" value="'+p.day+'"></label>'+controls:'<p class="muted">'+(p.accepted?'Added to your calendar.':p.busy?'You already have something planned.':p.open?'Left open.':'No matching idea for this day.')+'</p>')+'</section>';
 }).join('')+'<button class="gap" '+(elf?'data-elf-plan':'data-assistant')+'>Change preferences</button>');
 modal.dataset.elf=elf;
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.scanEvents!==undefined){
  SantaScan.show({kind:'events',defaultDate:date,existing:publicItems().map(it=>lookup(it.key).name+' '+it.date),
   save(rows){
    if(!root.host.isConnected)throw Error('Reopen Plans before saving.');
    const key=row=>row.name.trim().toLowerCase().replace(/\s+/g,' ')+' '+row.date+' '+(row.time||'');
    const existing=new Set(publicItems().filter(it=>it.event).map(key));
    let added=0;
    for(const row of rows){
     const signature=key(row);
     if(existing.has(signature))continue;
     writeEvent(row,'legacy-'+row.importId);existing.add(signature);added++;
    }
    showSavedDay(page==='day'||rows.some(row=>row.date===date)?date:rows[0].date);modal.close();change(added?added+' added to family calendar':'Already on your calendar');
   }});
 }else if(d.toCalendar!==undefined){
  window.openFamilyCalendar({...bridge.calendarData(),names:Object.fromEntries(builtIn.filter(c=>c.art!=='elf'&&c.category!=='Memory-Making').map(c=>[c.key,c.name])),open,modal,safe,focus:d.toCalendar});
 }else if(d.eventNew!==undefined||d.eventEdit){
  const it=saved(d.eventEdit)||{};
  open(it.key?'Edit plan':'Add my own plan',eventForm(it));
 }else if(d.dayTab){
  ideasTab=d.dayTab;
  if(ideasTab==='near')near?.useDate(date);
  render();app.querySelector('[data-day-tab][aria-current=page]')?.focus();
 }else if(d.native){bridge.navigate(d.native,d.phase)}
 else if(d.page==='shopping'){bridge.navigate('shopping')}
 else if(d.page==='elf'&&bridge.accessEnabled?.()&&!bridge.surprisesUnlocked?.()){bridge.unlockSurprises?.()}
 else if(d.page){
  clearNotice();if(d.page==='bucket')bridge.view.fromDayBucket=page==='day';page=d.page;if(page==='day')near?.useDate(date);
  if(d.planSource==='home'){ideaLimit=4;browseAll=false;filters={...filters,category:''}}
  if(d.planSource){
   ideasTab=bridge.view.ideasTab=d.planSource;
   if(ideasTab==='near')near?.useDate(date);
  }
  if(d.browseOutings!==undefined){
   filters={category:'Christmas outings'};browseAll=true;
   quick='';
   discoverQuery='';
  }
  render();window.scrollTo(0,0);
  (d.browseOutings!==undefined?app.querySelector('[data-collection="Christmas outings"]'):app.querySelector('h1'))?.focus({preventScroll:true});
 }
 else if(d.planDate){quickSuggest(d.planDate,d.range||'date')}
 else if(d.elfDate){elfDate=d.elfDate;render()}
 else if(d.elfGroup){elfGroup=elfGroup===d.elfGroup?'':d.elfGroup;render()}
 else if(d.elfSupplies!==undefined){suppliesTracker()}
 else if(d.acceptElfBatch!==undefined){
  let added=0;
  for(const p of proposals){
   const a=lookup(p.key);
   if(!a||a.art!=='elf'||saved(a.key)?.date||!fits(a,p.day,true))continue;
   Object.assign(upsert(p.key),{date:p.day,prep:a.prep>0});p.key='';p.accepted=true;added++;
  }
  change();showProposals(true);notify(added?added+' elf surprises added.':'No open nights to fill.');
 }
 else if(d.ideasTab){ideasTab=d.ideasTab;bridge.view.ideasTab=ideasTab;render();root.querySelector('[data-ideas-tab][aria-pressed=true]')?.focus()}
 else if(d.moreIdeas!==undefined){const previous=ideaLimit;ideaLimit+=4;render();app.querySelectorAll('.activity-picks .picture-cover')[previous]?.focus()}
 else if(d.fullCatalog!==undefined){browseAll=!browseAll;ideaLimit=4;filters={...filters,category:''};render();app.querySelector('[data-full-catalog]')?.focus()}
 else if(d.quick){ideaLimit=4;quick=quick===d.quick?'':d.quick;render();app.querySelector('[data-quick="'+d.quick+'"]')?.focus()}
 else if(d.scheduleKey){quickSchedule(d.scheduleKey,undefined,d.addOccurrence!==undefined)}
 else if(d.inspireCard){const key=d.inspireCard,active=state.inspiration.includes(key);state.inspiration=active?state.inspiration.filter(k=>k!==key):state.inspiration.concat(key);persist();b.textContent=active?'♡ Save':'♥ Saved';b.setAttribute('aria-pressed',String(!active));b.closest('.picture-card').querySelector('[data-card-context]').textContent=active?'':'Saved inspiration';notify(active?'Removed from saved ideas':'Idea saved');}
 else if(d.mood){b.form.elements.mood.value=d.mood;b.form.querySelectorAll('[data-mood]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
 else if(d.today!==undefined){date=today;render();app.querySelector('[data-today]')?.focus()}
 else if(d.weekShopping!==undefined){addShopping(weekPrepData().missing)}
 else if(d.elfTonight){elfTonightMode=d.elfTonight;render()}
 else if(d.setupTonight){quickSchedule(d.setupTonight,add(today,1))}
 else if(d.elfRescue!==undefined){const rescue=tonightRescues[Number(d.elfRescue)];if(rescue)open(rescue.name,'<p>'+safe(rescue.steps)+'</p>')}
 else if(d.openPantry!==undefined){open('Supplies on hand',availableMaterials().replace('<details class="pantry">','<details class="pantry" open>'))}
 else if(d.resetSearch!==undefined){discoverQuery='';render()}
 else if(d.period){
  period=d.period;render();
  const viewButton=app.querySelector('[data-period="'+period+'"]');
  if(viewButton){viewButton.closest('details').open=true;viewButton.focus()}
 }
 else if(d.date){
  date=d.date;render();
  app.querySelector(period==='Month'?'[data-date="'+date+'"]':'#selected-plans')?.focus({preventScroll:period==='Month'});
 }
 else if(d.shift){const n=+d.shift;if(period==='Month'){const dt=asDate(date);date=iso(new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+n,1,12)))}else date=add(date,n*(period==='Day'?1:7));render();app.querySelector('[data-shift="'+n+'"]')?.focus()}
 else if(d.discover!==undefined){page=bridge.view.fromDayBucket?'day':'discover';ideasTab='home';render();window.scrollTo(0,0)}
 else if(d.detail)detail(d.detail,d.addOccurrence!==undefined);
 else if(d.collection){
  filters={...filters,category:filters.category===d.collection?'':d.collection};
  browseAll=!!filters.category;ideaLimit=4;render();
  Array.from(app.querySelectorAll('[data-collection]')).find(b=>b.dataset.collection===d.collection)?.focus();
 }
 else if(d.clearFilters!==undefined){if(page==='elf'){elfFilters={};elfGroup='';elfOnHand=false}else{filters={};quick='';discoverQuery=''}render()}
 else if(d.bucketFilter){bucketFilter=d.bucketFilter;render()}
 else if(d.assistant!==undefined||d.elfPlan!==undefined){assistant(d.elfPlan!==undefined)}
 else if(d.own!==undefined){open('Add a family tradition','<form id="custom" class="form"><label>Name<input name="name" required maxlength="80"></label><label>What you’ll do<textarea name="steps" required maxlength="300"></textarea></label>'+ (bridge.visibilityField?.('family')||'') +'<label class="check"><input type="checkbox" name="must"> Must-do this season</label><button class="primary">Add to bucket list</button></form>')}
 else if(d.editTradition){modal.close();bridge.editTradition(d.editTradition)}
 else if(d.hunt!==undefined){modal.close();bridge.navigate('hunt')}
 else if(d.inspire||d.bucketAdd||d.done||d.unschedule){
  const key=d.inspire||d.bucketAdd||d.done||d.unschedule;
  if(d.inspire)state.inspiration=state.inspiration.includes(key)?state.inspiration.filter(k=>k!==key):state.inspiration.concat(key);
  else {const it=upsert(key);if(d.bucketAdd&&!key.startsWith('legacy-'))it.bucket=!it.bucket;if(d.done)it.done=!it.done;if(d.unschedule)delete it.date;}
  change('Updated');detail(key);
 }else if(d.accept!==undefined||d.swap!==undefined||d.saveProposal!==undefined||d.dismiss!==undefined){
  const p=proposals[+(d.accept??d.swap??d.saveProposal??d.dismiss)],elf=modal.dataset.elf==='true';
  if(d.accept!==undefined){
   if(!fits(lookup(p.key),p.day,elf)){notify(elf?'There is already an elf surprise on that date.':'There’s a lot planned that day. Move this idea or choose a shorter one.');return}
   Object.assign(upsert(p.key),{date:p.day,prep:elf&&lookup(p.key).prep>0});p.key='';delete p.local;p.accepted=true;change();
  }
  if(d.swap!==undefined){const used=new Set(proposals.map(p=>p.key));const alternative=candidateList(assistantPrefs,elf).find(a=>!used.has(a.key)&&fits(a,p.day,elf));if(!alternative){notify('No other matching ideas. Try changing your preferences.');return}p.key=alternative.key;}
  if(d.saveProposal!==undefined){if(!state.inspiration.includes(p.key))state.inspiration.push(p.key);change('Idea saved')}
  if(d.dismiss!==undefined){p.key='';p.open=true;}
  showProposals(elf);if(d.saveProposal!==undefined)notify('Idea saved');
 }
});
root.addEventListener('toggle',e=>{
 const section=e.target.dataset.planDisclosure;
 if(section&&e.target.isConnected)bridge.view[section]=e.target.open;
},true);
root.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='jumpDate'&&el.value){date=el.value;render()}
 if(el.id==='planningDate'&&el.value){
  date=el.value;near?.useDate(date);render();app.querySelector('#planningDate')?.focus();
 }
 if(el.dataset.weekStock!==undefined){
  const name=el.dataset.weekStock;
  state.pantry=(state.pantry||[]).filter(s=>supplyKey(s)!==supplyKey(name));
  if(el.checked)state.pantry.push(name);
  change();
  [...app.querySelectorAll('[data-week-stock]')].find(input=>input.dataset.weekStock===name)?.focus({preventScroll:true});
 }
 if(el.dataset.shopping!==undefined){state.shopping[+el.dataset.shopping].done=el.checked;persist()}
 if(el.dataset.proposalDate!==undefined&&el.value)proposals[+el.dataset.proposalDate].day=el.value;
});
root.addEventListener('input',e=>{
 const f=e.target.form;
 if(f?.id==='discover-search')bridge.view.discoverQuery=discoverQuery=e.target.value;
 if(f?.hasAttribute('data-day-entry'))bridge.view.dayDraft=Object.fromEntries(new FormData(f));
});
root.addEventListener('submit',async e=>{
 const f=e.target,id=f.id;if(!id)return;
 e.preventDefault();const fields=new FormData(f),data=Object.fromEntries(fields);
 if(id==='familyEvent'){
  if(!data.name.trim()){notify('Enter a plan name.');return}
  if(data.visibility==='private'&&!bridge.surprisesUnlocked?.()){bridge.unlockSurprises?.();return}
  if(f.hasAttribute('data-day-entry')){
   data.date=date;
   delete bridge.view.dayDraft;
  }
  writeEvent(data,f.dataset.key||undefined);modal.close();showSavedDay(data.date);change('Plan saved');return;
 }
 if(id==='pantry'||id==='elf-stock'){
  const picks=fields.getAll('stock');
  const shown=new Set([...f.querySelectorAll('input[name=stock]')].map(el=>supplyKey(el.value)));
  state.pantry=[...new Set((state.pantry||[]).filter(s=>!shown.has(supplyKey(s))).concat(picks))];
  if(id==='pantry')elfOnHand=e.submitter?.value==='filter';if(modal.contains(f))modal.close();
  change('Supplies saved');return;
 }
 if(id==='discover-search'){discoverQuery=data.query.trim();ideaLimit=4;render();app.querySelector('#activity-results')?.focus();return}
 if(id==='filters'){if(page==='elf')elfFilters=data;else filters=data;render();}
 if(id==='assistant'){suggest(data,f.dataset.elf==='true');return}
 if(id==='custom'){
  if(!data.name.trim()||!data.steps.trim())return;
  if(data.visibility==='private'&&!bridge.surprisesUnlocked?.()){bridge.unlockSurprises?.();return}
  const key='legacy-'+bridge.id();
  state.custom.push({key,name:data.name.trim(),steps:data.steps.trim(),category:'Family traditions',art:'crafts',age:3,duration:20,prep:0,cost:0,place:'Indoor',supplies:[]});
  Object.assign(upsert(key),{bucket:true,must:!!data.must},data.visibility?{visibility:data.visibility}:{});bucketFilter='All';modal.close();change('Tradition added');
 }
 if(id==='supplies'){
  const selected=fields.getAll('supply');
  if(selected.length)addShopping(selected,f.dataset.key||'');else notify('Choose supplies to add.');
 }
 if(id==='schedule'){
  const selected=fields.getAll('scheduleSupply');
  const key=f.dataset.key,activity=lookup(key);
  if(!activity)return;
  const existing=saved(key),isElf=activity.art==='elf';
  const adding=f.hasAttribute('data-add-occurrence')&&repeatable(activity);
  const visibility=isElf?'private':data.visibility||existing?.visibility||'family';
  if(isElf&&dayItems(data.day,true).some(it=>it.key!==key)){notify('There is already an elf surprise on that date.');return}
  if(visibility==='private'&&bridge.accessEnabled?.()&&!bridge.surprisesUnlocked?.()){bridge.unlockSurprises?.();return}
  if(repeatable(activity)&&occurrences(activity.key).some(it=>it.date===data.day&&(adding||it.key!==key))){
   notify('That activity is already planned for this date. Choose another date.');return;
  }
  const newOccurrence=adding&&(existing?.date||existing?.done||occurrences(activity.key).length);
  const it=upsert(newOccurrence?'occurrence-'+bridge.id():key);
  const was=it.date;
  if(newOccurrence)it.activityKey=activity.key;
  if(isElf)elfDate=data.day;
  Object.assign(it,{date:data.day,prep:!!data.prep},bridge.accessEnabled?.()?{visibility}:{});modal.close();
  if(!isElf)showSavedDay(data.day);
  const count=collectShopping(selected,it.key);
  change((was?'Activity moved':'Activity scheduled')+(count?' · '+count+' added to Shopping':''));
 }
 if(id==='memory'){
  const it=upsert(f.dataset.key),file=fields.get('photo');
  if(file?.size){
   try{const photo=await readMemoryPhoto(file);if(!bridge.canStorePhoto(photo,it.photo)){notify('There isn’t enough room to sync another scrapbook photo. You can still save a note.');return}it.photo=photo;
    if(data.saveToMemories&&lookup(it.key).art!=='elf'&&window.SantaMemoryCapture){
     const api=window.SantaMemoryCapture;
     const scope=await api.permission();
     const result=await api.save(await (await fetch(photo)).blob(),{source:'Calendar & outings',prompt:lookup(it.key).name,date:it.date||today,note:data.note.trim()},scope,f.dataset.albumId||=crypto.randomUUID());
     if(result.pending)notify('Your album photo will sync when you reconnect.');
    }}
   catch{notify('That picture couldn’t be opened. Try a JPEG or PNG.');return;}
  }
  if(data.removePhoto&&!file?.size)it.photo='';
  Object.assign(it,{note:data.note.trim(),must:!!data.must,carry:!!data.carry});change('Bucket-list details saved');detail(it.key);
 }
});
const moods=[['simple','Keep it simple','books'],['magic','A little Christmas magic','cocoa'],['special','Make it extra special','ginger']];
const quickModes=[['rain','At Home'],['out','Going Out'],['ten','Quick & Easy'],['supplies','No Supplies Needed'],['free','Free']];
const quickRules={ten:a=>a.duration<=20&&a.prep<=5,rain:a=>a.place==='Indoor'&&a.category!=='Christmas outings',out:a=>['Outdoor','Outing'].includes(a.place)||a.category==='Christmas outings',supplies:a=>!a.supplies.length,free:a=>a.cost===0,make:a=>['crafts','baking'].includes(a.art),surprise:()=>true};
const elfGroups=['Quick setups','Funny surprises','Interactive challenges','Elaborate scenes','Last-minute rescue'];
let elfGroup='',elfDate=today.startsWith(december)?today:december+'-01',elfOnHand=false,elfTonightMode='quick';
state.pantry??=[];
const dayItems=(d,elf=false)=>(elf?privateItems():publicItems()).filter(x=>x.date===d);
const previousPrep=(d,elf=false)=>(elf?privateItems():publicItems()).filter(x=>x.prep&&x.date&&add(x.date,-1)===d&&!x.done);
const dateMonth=d=>format(d,{month:'long',year:'numeric'});
const tone=['#f4e0e1','#e8eee1','#f4e5d6','#ebebf4','#f5e6d7'];
function picture(a,cls='art'){return art(a.image||a.art,cls+(a.image?.startsWith('scene-')?' scene':''))}
function quickSuggest(d,range='date'){date=d;assistant(false,range)}
function imageCard(a,caption){
 const it=saved(a.key),favorite=state.inspiration.includes(a.key),repeat=repeatable(a);
 const plans=repeat?occurrences(a.key):[];
 const onDay=plans.some(item=>item.date===date);
 const context=onDay?'On this day':plans.length>1?plans.length+' dates planned':it?.done?'Completed':it?.date?'Scheduled · '+short(it.date):plans.length?'Scheduled · '+short(plans[0].date):it?.bucket?'On your bucket list':favorite?'Saved inspiration':'';
 const mode=repeat?' data-add-occurrence':'';
 const actions=it?.done&&!repeat?'':`<button data-schedule-key="${safe(a.key)}"${mode}>${plans.length?'Schedule again':it?.date?'Change date':'Schedule'}</button>`;
 return `<article class="picture-card" style="--tone:${tone[all().indexOf(a)%tone.length]}">
  <button class="picture-cover" type="button" aria-label="${safe(a.name)} details" data-detail="${safe(a.key)}"${mode}>${picture(a)}${it?.done?'<span class="completed-mark">✓ Complete</span>':''}</button>
  <div class="picture-info"><button data-detail="${safe(a.key)}"${mode} class="text-title">${safe(a.name)}</button>
  <p>${safe(caption||[a.category,a.duration+' min',a.cost===null?'':a.cost?'About $'+a.cost:'Free'].filter(Boolean).join(' · '))}</p>
  <div class="card-context" data-card-context>${safe(context)}</div>
  <div class="card-actions">${it?.bucket||it?.date||it?.done?'':`<button data-inspire-card="${safe(a.key)}" aria-pressed="${favorite}">${favorite?'♥ Saved':'♡ Save'}</button>`}${actions}</div>
  </div></article>`;
}
function weekPrepData(){
 const start=weekStart(date),end=add(start,6);
 const upcoming=publicItems().filter(it=>(!bridge.accessEnabled?.()||it.visibility==='family')&&it.date>=start&&it.date<=end&&!it.done&&(start!==weekStart(today)||it.date>=today)).sort((a,b)=>a.date.localeCompare(b.date));
 const prep=upcoming.filter(it=>it.prep&&lookup(it.key).prep>0);
 const supplies=[...new Map(upcoming.flatMap(it=>lookup(it.key).supplies).map(name=>[supplyKey(name),name])).values()];
 const stock=new Set((state.pantry||[]).map(supplyKey));
 const missing=supplies.filter(name=>!stock.has(supplyKey(name))&&!state.shopping.some(item=>supplyKey(item.name)===supplyKey(name)));
 return {prep,supplies,stock,missing};
}
function weeklyPrep(){
 const {prep,supplies,stock,missing}=weekPrepData(),bookPrep=traditions.prep(today,add(today,6));
 return `<section class="week-prep section" aria-labelledby="weekPrep"><div class="heading"><h2 id="weekPrep">Get ready for this week</h2>${missing.length?'<button class="pill" data-week-shopping>Add missing to Shopping</button>':'<button class="quiet" data-page="shopping">View Shopping</button>'}</div>
 <div class="prep-layout"><div><h3>Upcoming prep</h3>${prep.map(it=>`<button class="weekly-prep-line" data-detail="${safe(it.key)}"><span>${safe(lookup(it.key).name)}</span><small>${short(add(it.date,-1))} · ${lookup(it.key).prep} min</small></button>`).join('')+(bookPrep||'')||'<p class="muted">No prep reminders for the scheduled activities.</p>'}</div>
 <fieldset><legend>Supplies already on hand</legend><div class="week-stock">${supplies.map(name=>{
 const inList=state.shopping.some(item=>supplyKey(item.name)===supplyKey(name));
 return `<label class="check"><input type="checkbox" data-week-stock="${safe(name)}" ${stock.has(supplyKey(name))?'checked':''}><span>${safe(name)}${inList?' <small>On Shopping List</small>':''}</span></label>`;
 }).join('')||'<p class="muted">No supplies needed for these plans.</p>'}</div></fieldset></div></section>`;
}
function collectShopping(names,activityKey=''){
 if(!names.length)return 0;
 const scoped=bridge.accessEnabled?.(), isElf=lookup(activityKey)?.art==='elf';
 const privateItem=isElf||(activityKey&&saved(activityKey)&&saved(activityKey).visibility!=='family');
 const visibility=privateItem?'private':'family';
 if(scoped&&privateItem&&!bridge.surprisesUnlocked?.()){bridge.unlockSurprises?.();return 0;}
 const existing=new Set(state.shopping.filter(item=>!scoped||item.visibility===visibility).map(item=>supplyKey(item.name)));
 let added=0;
 for(const name of names){
  const key=supplyKey(name);if(existing.has(key))continue;
  state.shopping.push({id:bridge.id(),name,done:false,source:isElf?'elf':'activity',...(scoped?{visibility,...(activityKey&&saved(activityKey)?{activityKey}:{})}:{})});existing.add(key);added++;
 }
 return added;
}
function addShopping(names,activityKey=''){
 const added=collectShopping(names,activityKey);
 change(added?added+' added to Shopping':'Everything selected is already on the list.');
}
const tonightRescues=[
 {name:'The elf took a quiet night',steps:'Move the elf to a safe, visible shelf. In the morning, ask each person to name one cozy thing they want to do today.'},
 {name:'Peekaboo lookout',steps:'Set the elf on a stable shelf or in an open cubby with just its hat visible. Let children spot the hat on their own.'},
 {name:'A seat at the table',steps:'Put the elf where everyone can see it near an empty spot at the table. At breakfast, let each person ask it a silly question.'}
];
function tonightElf(){
 const stock=new Set((state.pantry||[]).map(supplyKey)),setup=previousPrep(today,true);
 const ideas=all().filter(a=>a.art==='elf'&&!saved(a.key)?.date&&!saved(a.key)?.done&&
 (elfTonightMode==='no'?a.prep===0:elfTonightMode==='rescue'?a.group==='Last-minute rescue':a.prep<5)&&a.supplies.every(name=>stock.has(supplyKey(name))))
 .sort((a,b)=>a.prep-b.prep||Number(state.inspiration.includes(b.key))-Number(state.inspiration.includes(a.key))).slice(0,5);
 const rescues=tonightRescues.slice(0,Math.max(0,3-ideas.length));
 return `<section class="elf-tonight" aria-labelledby="elfTonight"><div class="heading"><div><p class="eyebrow">FOR GROWN-UPS · ${short(today)}</p><h2 id="elfTonight">What can I do with the elf tonight?</h2></div><button class="quiet" data-open-pantry>Update supplies</button></div>
 ${setup.length?`<div class="tonight-booked">${setup.map(it=>entry(it,'Already planned · set up tonight')).join('')}</div>`:''}
 <div class="segments" aria-label="Tonight’s setup preferences">${[['quick','Under 5 minutes'],['no','No prep'],['rescue','Last-minute rescue']].map(([key,label])=>`<button class="pill" data-elf-tonight="${key}" aria-pressed="${key===elfTonightMode}">${label}</button>`).join('')}</div>
 <div class="grid tonight-grid gap">${ideas.map(a=>`<article class="tonight-idea"><button class="picture-cover" data-detail="${a.key}" aria-label="${safe(a.name)} details">${picture(a)}</button><button class="text-title" data-detail="${a.key}">${safe(a.name)}</button><p>${a.prep?a.prep+' min setup':'No prep'} · ${a.supplies.length?'Supplies on hand':'No supplies'}</p><button class="pill" data-setup-tonight="${a.key}">Plan for tonight</button></article>`).join('')}${rescues.map((idea,index)=>`<article class="tonight-idea quick-rescue"><h3>${safe(idea.name)}</h3><p>No prep · No supplies</p><button class="pill" data-elf-rescue="${index}">See setup</button></article>`).join('')}</div></section>`;
}

function weekPlanner(){
 const start=weekStart(date);
 return '<div class="week-planner">'+Array.from({length:7},(_,i)=>{
  const d=add(start,i),items=dayItems(d),prep=previousPrep(d);
  return `<section class="week-day ${d===today?'is-today':''}"><button class="day-head" data-date="${d}" aria-pressed="${d===date}"><span>${format(d,{weekday:'short'})}</span><b>${asDate(d).getUTCDate()}</b></button>
   ${items.map(it=>`<button class="mini-plan" data-detail="${safe(it.key)}">${picture(lookup(it.key))}<span>${safe(lookup(it.key).name)}${it.done?' · ✓':''}${it.time?'<small>'+safe(it.time)+'</small>':it.attendance?.time?'<small>'+safe(near.summary(lookup(it.key).local))+'</small>':''}</span></button>`).join('')}
    ${traditions.day(d)}
   ${prep.map(it=>`<button class="prep-note" data-detail="${safe(it.key)}"><b>${it.attendance?'Preparation reminder':'Prep · '+lookup(it.key).prep+' min'}</b> ${safe(lookup(it.key).name)}</button>`).join('')}
   <button class="open-date" data-plan-date="${d}">${items.length?'＋ Add idea':'＋ Ideas'}</button></section>`;
 }).join('')+'</div>';
}
function calendarCenter(){
 const items=dayItems(date),prep=previousPrep(date),dayTraditions=traditions.day(date),holiday=holidayShortcut(date);
 const recent=publicItems().filter(it=>it.date>date&&!it.done).map(it=>({day:it.date,it}));
 for(let offset=1;offset<=31;offset++){
  const day=add(date,offset);
  if(traditions.dated(day).length)recent.push({day});
 }
 const upcoming=recent.sort((a,b)=>a.day.localeCompare(b.day)).slice(0,3);
 return `<section class="calendar-feature" aria-label="Our Calendar"><div class="calendar-header">
  <div class="row"><button class="quiet" data-shift="-1" aria-label="Previous ${period.toLowerCase()}">‹</button><h1>${safe(dateMonth(date))}</h1><button class="quiet" data-shift="1" aria-label="Next ${period.toLowerCase()}">›</button><button class="today-jump" data-today>Today</button></div></div>
  ${period==='Week'?weekPlanner():period==='Month'?calendar():`<label class="date-input">Choose a date<input id="jumpDate" type="date" value="${date}"></label>`}
  <section class="day-panel" aria-labelledby="selected-plans"><div class="heading"><h2 id="selected-plans" tabindex="-1">${date===today?'Today · ':''}${safe(long(date))}</h2><button class="primary" data-page="make">Make Plans</button></div>
  ${!items.length&&!prep.length&&!dayTraditions?'<p>No plans for this day yet.</p>':''}
  ${items.map(it=>entry(it,it.done?'Completed':it.time||'Scheduled')).join('')}${prep.map(it=>entry(it,'Preparation')).join('')}${dayTraditions}${holiday}</section></section>
  ${upcoming.length?`<section class="upcoming"><h2>Coming up</h2><div class="upcoming-grid">${upcoming.map(({day,it})=>it?entry(it,short(day)):`<button class="entry" data-date="${day}">${art('books')}<span><b>Traditions</b><small>${safe(short(day))}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div></section>`:''}
  <div class="plan-secondary">
   <button data-tradition-action="annualAlbum">Christmas Memories</button>
   <details data-plan-disclosure="preparationsOpen" ${bridge.view.preparationsOpen?'open':''}><summary>Preparations &amp; to-dos</summary><button data-native="traditional">Christmas To-Dos</button>${weeklyPrep()}</details>
   <details data-plan-disclosure="calendarOptionsOpen" ${bridge.view.calendarOptionsOpen?'open':''}><summary>Calendar options</summary><div class="row segments" aria-label="Calendar view">${['Month','Week','Day'].map(p=>`<button data-period="${p}" aria-pressed="${period===p}">${p}</button>`).join('')}</div><button data-to-calendar="">Connect My Calendar</button></details>
  </div>`;
}
function holidayShortcut(day){
 const phase=day.endsWith('-12-24')?'eve':day.endsWith('-12-25')?'morning':'';
 return phase?'<button class="quiet" data-native="eve" data-phase="'+phase+'">Christmas '+(phase==='eve'?'Eve':'Morning')+' plans</button>':'';
}
function eventForm(it={},inline=false){
 return `<form id="familyEvent" class="form" data-key="${safe(it.key)}" ${inline?'data-day-entry':''}>
 <label>Plan name<input name="name" maxlength="80" required value="${safe(it.name)}" placeholder="School concert"></label>
 ${inline?'':`<label>Date<input type="date" name="date" required value="${safe(it.date||date)}"></label>`}
 <label>Time (optional)<input name="time" type="time" value="${safe(it.time)}"></label>
 <details ${it.notes||it.location?'open':''}><summary>Location &amp; notes</summary><label>Location<input name="location" maxlength="200" value="${safe(it.location)}"></label>
 <label>Notes<textarea name="notes" maxlength="1000">${safe(it.notes)}</textarea></label></details>
 ${bridge.visibilityField?.(it.visibility||'family')||''}<button class="primary">Save plan</button>
 ${it.key||inline?'':'<button type="button" class="quiet" data-scan-events>Scan or paste</button>'}</form>`;
}
function planDay(){
 const tabs=[['near','Events'],['home','Activities'],['own','My Own']];
 const selected=tabs.some(([key])=>key===ideasTab)?ideasTab:'near';
 const entries=dayItems(date).map(it=>entry(it,it.done?'Completed':it.time||'Scheduled')).join('')+traditions.day(date)+previousPrep(date).map(it=>entry(it,'Preparation')).join('');
 const panel=selected==='near'?(near?.markup()||''):selected==='home'?editorialDiscovery(false,true):
  '<button type="button" class="quiet" data-scan-events>Scan or paste plans</button>'+eventForm(bridge.view.dayDraft||{},true);
 return `<div class="day-workspace-controls"><header class="day-workspace-heading"><h1 tabindex="-1">Plan a Day</h1><button class="quiet" data-page="plan">Done</button>
  <label>Planning date<input type="date" id="planningDate" value="${safe(date)}"></label></header>
  <nav class="day-workspace-tabs" aria-label="Plan a Day options">${tabs.map(([key,label])=>`<button type="button" data-day-tab="${key}" aria-current="${selected===key?'page':'false'}">${label}</button>`).join('')}</nav></div>
  <section class="day-panel day-workspace-agenda" aria-labelledby="dayAgenda"><h2 id="dayAgenda">Already planned</h2>${entries||'<p>No plans yet.</p>'}</section>
  <section aria-label="${tabs.find(([key])=>key===selected)[1]}">${panel}</section>`;
}
function makePlans(){
 const choices=[
  ['Plan a Tradition','books','data-page="traditions"'],
  ['Plan a Day','cocoa','data-page="day"']
 ];
 return `<header class="editorial-heading"><div><h1 tabindex="-1">Make Plans</h1><p>${safe(long(date))}</p></div></header>
  <div class="plan-choices">${choices.map(([label,icon,action])=>`<button ${action}>${art(icon)}<b>${label}</b><span aria-hidden="true">›</span></button>`).join('')}</div>
  <div class="row plan-secondary"><button class="quiet" data-native="eve">Christmas Eve &amp; Morning</button><button class="quiet" data-page="elf">Private Elf Ideas</button></div>`;
}
function planTraditions(){
 return '<header class="editorial-heading"><h1 tabindex="-1">Plan a Tradition</h1></header>'+traditions.ideas();
}
function availableMaterials(){
 return `<details class="pantry"><summary>What do I already have?</summary><form id="pantry" class="row">${['Paper','Socks','Book','Mug','Cushions','Markers','Blanket','Paper cups','Mittens','Empty box','Napkin','Flashlight','Ribbon','Tape','Spoons','Cardboard box'].map(s=>`<label class="check"><input type="checkbox" name="stock" value="${s}" ${(state.pantry||[]).some(name=>supplyKey(name)===supplyKey(s))?'checked':''}>${s}</label>`).join('')}<button class="primary" name="mode" value="filter">Show ideas I can set up</button><button name="mode" value="all">See all elf ideas</button></form></details>`;
}
const supplyKey=bridge.supplyKey;
function elfCalendar(){
 const first=december+'-01',offset=(asDate(first).getUTCDay()+6)%7;
 return `<section class="calendar-feature elf-calendar"><div class="heading"><h2>December elf calendar</h2><div class="row"><button class="quiet" data-elf-date="${today}">Tonight</button><span class="meta-chip">${privateItems().filter(x=>x.date?.startsWith(december)).length} surprises planned</span></div></div>
 <div class="calendar">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<span class="cal-day">${w}</span>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:31},(_,i)=>{
 const d=add(first,i),it=dayItems(d,true)[0],prep=previousPrep(d,true).length;
 return `<button data-elf-date="${d}" aria-pressed="${d===elfDate}" aria-label="${safe(long(d)+(it?', '+lookup(it.key).name:'')+(prep?', evening setup due':''))}"><b>${i+1}</b>${it?picture(lookup(it.key)):''}${prep?'<span class="prep-dot" aria-hidden="true">Prep</span>':''}</button>`;
 }).join('')}</div><div class="day-panel"><h3>${safe(long(elfDate))}</h3>${dayItems(elfDate,true).map(it=>entry(it,'Surprise')).join('')}${previousPrep(elfDate,true).map(it=>entry(it,'Set up tonight')).join('')}<button data-elf-plan>Plan several nights</button></div></section>`;
}
const popularCollections={
 Movies:['Christmas Movies','Movie & pajama nights'],
 Baking:['Christmas Baking','Baking & cookies','Gingerbread decorating'],
 Books:['Christmas Reading','Books & bedtime'],
 Kindness:['Kindness','Kindness & giving'],
 Crafts:['Crafts & ornaments'],
 Outings:['Christmas outings','Lights & outdoors'],
 'Memory-Making':['Memory-Making']
};
function editorialDiscovery(elf=false,inline=false){
 const f=elf?elfFilters:filters;
 const collection=!elf&&Object.hasOwn(popularCollections,f.category)?popularCollections[f.category]:null;
 const searchFilters=collection?{...f,category:''}:f;
 const categories=elf?elfGroups:[...new Set(all().filter(a=>!a.event&&!a.local&&a.art!=='elf').map(a=>a.category))];
 const groupOf=a=>elf?(a.group||'Quick setups'):a.category;
 const stock=new Set((state.pantry||[]).map(supplyKey));
 const query=discoverQuery.trim().toLowerCase();
 const eligible=all().filter(a=>!a.local&&!a.event&&(a.art==='elf')===elf&&matches(a,searchFilters)&&(!collection||collection.includes(a.category))&&
 (elf||saved(a.key)?.visibility!=='private'&&a.visibility!=='private'&&(!query||[a.name,a.category,a.steps,...a.supplies].some(text=>String(text||'').toLowerCase().includes(query))))&&
 (elf?(!elfGroup||groupOf(a)===elfGroup)&&(!elfOnHand||a.supplies.every(s=>stock.has(supplyKey(s)))):(!quick||quickRules[quick]?.(a))));
 const list=!elf&&quick==='surprise'&&eligible.length?[eligible[(Number(date.replace(/-/g,''))||0)%eligible.length]]:eligible;
 const header=elf?`<header class="editorial-heading"><div><p class="eyebrow">PRIVATE · GROWN-UPS ONLY</p><h1>Elf Ideas</h1></div><button class="primary pill" data-elf-plan>Plan elf nights</button></header>${tonightElf()}${elfCalendar()}${availableMaterials()}`:
 `<header class="editorial-heading"><div><h1 tabindex="-1">${ideasTab==='near'?'Find an Event':'Find an Activity'}</h1>${ideasTab==='home'?'<p>'+safe(long(date))+'</p>':''}</div></header>`;
 const back='<button class="quiet" data-page="make">‹ Make Plans</button>';
 if(!elf&&ideasTab==='near')return back+header+(near?.markup()||'');
 if(!elf)return (inline?'':back+header)+activityDiscovery(list,categories,f);
 return header+`<section class="collection-covers" aria-label="Elf ideas">${categories.map(c=>{
 const a=all().find(a=>a.art==='elf'&&groupOf(a)===c);
 return `<button data-elf-group="${safe(c)}" aria-pressed="${elfGroup===c}">${picture(a)}<span>${safe(c)}</span></button>`;
 }).join('')}</section>`+discoveryFilters(f,true)+ `<section class="section"><div class="heading"><h2>Saved elf ideas</h2><button data-elf-supplies>Supply tracker</button></div><div class="grid">${state.inspiration.filter(k=>lookup(k)?.art==='elf').map(k=>imageCard(lookup(k),'Favorite')).join('')||'<p>Save a favorite to find it again quickly.</p>'}</div></section>`+
 (list.length?categories.map(c=>{const group=list.filter(a=>groupOf(a)===c);return group.length?`<section class="section"><h2>${safe(c)}</h2><div class="grid four gap">${group.map(a=>imageCard(a,elf?a.prep+' min evening setup':null)).join('')}</div></section>`:''}).join(''):'<p class="empty">No matching ideas. Try another filter or add more supplies you have.</p>');
}
function discoveryFilters(f,elf=false){
 return `<details><summary>More filters</summary><form id="filters" class="filter">
 ${select('Time','time',any.concat([[10,'Up to 10 min'],[20,'Up to 20 min'],[45,'Up to 45 min']]),f.time)}
 ${select('Prep','prep',any.concat([[0,'None'],[5,'Up to 5 min']]),f.prep)}
 ${select('Age','age',any.concat([[3,'3'],[4,'4'],[5,'5'],[7,'7+']]),f.age)}
 ${select('Cost','cost',any.concat([[0,'Free'],[5,'Up to $5']]),f.cost)}
 ${select('Setting','place',any.concat([['Indoor','Indoor'],['Outdoor','Outdoor']]),f.place)}
 <label>Materials<input name="material" value="${safe(f.material)}"></label><button class="primary">Apply filters</button><button type="button" data-clear-filters>Clear filters</button></form>${elf?'':`<div class="row"><button class="quiet" data-quick="make">Make something</button><button class="quiet" data-quick="surprise">Surprise me</button><button class="quiet" data-plan-date="${date}">Help me plan</button></div>`}</details>`;
}
function activityDiscovery(list,categories,f){
 const key=a=>a.name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const unique=[...new Map([...list].reverse().map(a=>[key(a),a])).values()].reverse();
 const dayIndex=Math.floor(asDate(date).getTime()/86400000);
 const rotate=(rows,shift)=>rows.length?rows.slice(shift%rows.length).concat(rows.slice(0,shift%rows.length)):[];
 const byCategory=rotate(categories,dayIndex).map(c=>rotate(unique.filter(a=>a.category===c),dayIndex));
 const suggested=[];
 for(let cursor=0;byCategory.some(group=>group[cursor]);cursor++){
  for(const group of byCategory)if(group[cursor])suggested.push(group[cursor]);
 }
 const plannedEffort=effort(date);
 // Prefer ideas the family has not already scheduled, then keep their saved ideas easy to find.
 suggested.sort((a,b)=>Number(!!saved(a.key)?.date||!!saved(a.key)?.done)-Number(!!saved(b.key)?.date||!!saved(b.key)?.done)||
  Number(!!saved(b.key)?.bucket)-Number(!!saved(a.key)?.bucket)||
  Number(fitsEffort(b,plannedEffort))-Number(fitsEffort(a,plannedEffort))||
  (bridge.age?Number(a.age>bridge.age)-Number(b.age>bridge.age):0));
 const visible=browseAll?unique:suggested.slice(0,ideaLimit);
 const collectionButton=c=>`<button class="pill" data-collection="${safe(c)}" aria-pressed="${f.category===c}">${safe(c)}</button>`;
 const popular=Object.keys(popularCollections);
 const other=categories.filter(c=>!Object.values(popularCollections).flat().includes(c));
 const covers=browseAll&&other.length?`<details ${other.includes(f.category)?'open':''}><summary>More categories</summary><div class="row">${other.map(collectionButton).join('')}</div></details>`:'';
 return `<div class="row quick-filters" aria-label="Activity filters">${quickModes.map(([id,label])=>`<button class="pill" data-quick="${id}" aria-pressed="${quick===id}">${label}</button>`).join('')}</div>
  <form id="discover-search" class="discover-search"><label>Search ideas<input name="query" type="search" placeholder="Try cookies, paper, or lights" value="${safe(discoverQuery)}"></label><button class="pill">Search</button>${discoverQuery?'<button type="button" class="quiet" data-reset-search>Clear</button>':''}</form>
  <div class="row activity-categories" role="group" aria-label="Popular activity categories">${popular.map(collectionButton).join('')}</div>${covers}<section class="section" aria-labelledby="activity-results"><h2 id="activity-results" tabindex="-1">${browseAll?safe(f.category||'Activity catalog'):discoverQuery?'Search results':'Ideas for '+safe(short(date))}</h2>
  ${visible.length?`<div class="grid four gap activity-picks">${visible.map(a=>imageCard(a)).join('')}</div>`:'<p>No matching ideas. Try another filter.</p>'}
  </section><div class="row">${!browseAll&&suggested.length>ideaLimit?'<button class="primary" data-more-ideas>Show Me More Ideas</button>':''}
  <button class="quiet" data-full-catalog>${browseAll?'Back to suggestions':'Browse all activities'}</button><button class="quiet" data-page="bucket">Bucket List</button></div>${discoveryFilters(f)}`;
}

function scrapCard(it){
 const a=lookup(it.key),status=it.done?'completed':it.date?'scheduled':'unscheduled';
 const repeat=repeatable(a);
 return `<button class="picture-cover" data-detail="${it.key}" aria-label="${safe(a.name)} details">${picture(a)}${it.done?'<span class="completed-mark">✓ A Christmas memory</span>':''}</button>
 <div class="picture-info"><button class="text-title" data-detail="${it.key}">${safe(a.name)}</button><div class="scrap-status">${it.must?'<span class="badge-must">★ Must-do</span>':''}
 <span class="badge-${status}">${it.done?'Completed':it.date?'Scheduled · '+short(it.date):'Unscheduled'}</span></div>${a.local?'<p class="small">'+safe(near.summary(a.local))+'</p>':''}
 ${repeat||!it.date&&!it.done?`<div class="card-actions"><button data-schedule-key="${safe(it.key)}" ${repeat?'data-add-occurrence':''}>${it.date||it.done?'Schedule again':'Schedule'}</button></div>`:''}</div>`;
}
function scrapbook(){
 const status=it=>it.done?'Completed':it.date?'Scheduled':'Unscheduled';
 const countdowns=traditions.bucket(bucketFilter);
 const list=publicItems().filter(it=>it.bucket&&(bucketFilter==='All'||status(it)===bucketFilter)).sort((a,b)=>Number(!!b.must)-Number(!!a.must));
 return `<button class="quiet" data-discover>‹ Find an Activity</button><header class="editorial-heading"><h1>Bucket List</h1><button class="primary pill" data-own>Add a tradition</button></header>
  <div class="segments subnav">${stages.map(s=>`<button data-bucket-filter="${s}" aria-pressed="${s===bucketFilter}">${s}</button>`).join('')}</div>
  ${countdowns}<div class="scrapbook">${list.map(it=>`<div class="scrap-item ${it.done?'done':''} ${it.must?'must':''}">${scrapCard(it)}${it.note?`<p class="memory-note">${safe(it.note)}</p>`:''}${it.photo?`<img class="memory" src="${safe(it.photo)}" alt="Family activity memory">`:''}</div>`).join('')||(countdowns?'':'<p>No experiences here yet.</p>')}</div>
  <section class="section"><h2>Saved inspiration</h2><div class="grid four gap">${state.inspiration.filter(k=>lookup(k)?.art!=='elf'&&!saved(k)?.bucket&&!saved(k)?.date).map(k=>imageCard(lookup(k),'Saved idea')).join('')||'<p>Save a tradition idea to find it here.</p>'}</div></section>`;
}
function scheduleSupplies(activity){
 const stock=new Set((state.pantry||[]).map(supplyKey));
 const missing=activity.supplies.filter(name=>!stock.has(supplyKey(name)));
 return missing.length?`<fieldset><legend>Add supplies to Shopping (optional)</legend>${missing.map(name=>`<label class="check"><input type="checkbox" name="scheduleSupply" value="${safe(name)}"> ${safe(name)}</label>`).join('')}</fieldset>`:'';
}
function quickSchedule(key,targetDate,fromDiscovery=false){
 if(lookup(key)?.local&&near)return near.detail(lookup(key).local);
 const a=lookup(key),it=saved(key),elf=a.art==='elf',adding=fromDiscovery&&repeatable(a);
 const editing=it?.date&&!adding;
 open((editing?'Move ':'Schedule ')+a.name,`<form id="schedule" data-key="${safe(key)}" ${adding?'data-add-occurrence':''} class="form"><label>${elf?'Surprise date':'Activity date'}<input required name="day" type="date" value="${targetDate||(editing?it.date:elf?elfDate:date)}"></label><label class="check"><input name="prep" type="checkbox" ${(targetDate||it?.prep||(!it&&elf))?'checked':''}> ${elf?'Set up the preceding evening':'Add preparation the day before'}</label>${elf?'':bridge.visibilityField?.(it?.visibility||(it?'private':'family'))||''}${scheduleSupplies(a)}<button class="primary">${editing?'Move activity':'Save to calendar'}</button></form>`);
}
function suppliesTracker(){
 const stock=new Set((state.pantry||[]).map(supplyKey));
 const needed=[...new Set(privateItems().filter(it=>it.date).flatMap(it=>lookup(it.key).supplies))];
 open('Elf supply tracker',`<p>Check off supplies you have for planned setups. Only grown-ups can see elf plans and supplies.</p><form id="elf-stock" class="form">${needed.map(s=>`<label class="check"><input type="checkbox" name="stock" value="${safe(s)}" ${stock.has(supplyKey(s))?'checked':''}>${safe(s)}</label>`).join('')||'<p>Schedule an elf surprise to see its supplies here.</p>'}<button class="primary">Save supplies on hand</button></form>`);
}

let ideasTab=bridge.initialTarget?.event?'near':bridge.view.ideasTab||'home';
const near=window.christmasNearPlanner?.({root,app,modal,state,view:bridge.view,today,add,safe,open,notify,change,persist,lookup,saved,upsert,dayItems,art,long,onScheduled:showSavedDay,inDay:()=>page==='day',onDay:day=>{date=day;near?.useDate(date);render();app.querySelector('#planningDate')?.focus()},showAtHome:day=>{if(day)date=day;if(page!=='day'){quick='rain';filters={};discoverQuery='';browseAll=false;ideaLimit=4;}ideasTab='home';bridge.view.ideasTab=ideasTab;render();app.querySelector('#activity-results')?.focus();}});
async function readMemoryPhoto(file,maxSide=340){
 const image=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,maxSide/Math.max(image.width,image.height));
 canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
 image.close();return canvas.toDataURL('image/jpeg',.68);
}
const traditions=window.SantaTraditions.mount({state,bridge,root,modal,open,change,today,add,short,long,safe,art,notify,readMemoryPhoto,
 activities:()=>builtIn.filter(item=>item.art!=='elf'),
 onActivity:key=>{if(!lookup(key)||lookup(key).art==='elf')return false;detail(key);return true}
});
if(bridge.initialTarget?.event)near?.useDate(bridge.initialTarget.date||today);
render();
if(bridge.initialTarget?.series)traditions.openEntry(bridge.initialTarget.series,bridge.initialTarget.date);
if(bridge.initialTarget?.key&&lookup(bridge.initialTarget.key))detail(bridge.initialTarget.key);
if(bridge.initialTarget?.event)near?.openEvent(bridge.initialTarget.event);

};

window.christmasHomeActivity=key=>CATALOG.find(activity=>activity.key===key);
window.christmasHomeIdeas=()=>CATALOG;
