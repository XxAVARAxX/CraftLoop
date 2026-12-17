// Crafts and trades people can pick for their profile and posts.
export const CATEGORY_GROUPS = [
  { name: 'Building and home', items: [
    ['construction', 'Building and construction'], ['carpentry', 'Carpentry'], ['woodwork', 'Woodwork'], ['masonry', 'Masonry and bricklaying'],
    ['plumbing', 'Plumbing'], ['electrical', 'Electrical work'], ['painting-decorating', 'Painting and decorating'], ['tiling', 'Tiling'],
    ['roofing', 'Roofing'], ['flooring', 'Flooring'], ['drywall', 'Drywall and plastering'], ['welding', 'Welding'], ['metalwork', 'Metalwork'],
    ['blacksmithing', 'Blacksmithing'], ['interior-design', 'Interior design'], ['home-diy', 'Home DIY and repairs'], ['furniture', 'Furniture making'],
    ['restoration', 'Restoration'], ['upholstery', 'Upholstery'], ['hvac', 'Heating and air conditioning'], ['solar', 'Solar and energy'],
  ] },
  { name: 'Garden and outdoors', items: [
    ['gardening', 'Gardening'], ['landscaping', 'Landscaping'], ['farming', 'Farming'], ['beekeeping', 'Beekeeping'], ['plants', 'Plants and bonsai'],
    ['outdoor-building', 'Sheds, decks and fences'], ['camping-gear', 'Camping and outdoor gear'],
  ] },
  { name: 'Vehicles and machines', items: [
    ['mechanic', 'Car mechanic'], ['car-detailing', 'Car detailing'], ['bodywork', 'Bodywork and paint'], ['motorcycles', 'Motorcycles'],
    ['bikes', 'Bicycles'], ['boats', 'Boats'], ['engines', 'Engines and machines'], ['tractors', 'Tractors and heavy machines'],
  ] },
  { name: 'Electronics and tech', items: [
    ['electronics-repair', 'Electronics repair'], ['phone-repair', 'Phone repair'], ['computer-building', 'PC building'],
    ['electronics-diy', 'Electronics DIY'], ['robotics', 'Robotics'], ['3d-printing', '3D printing'], ['laser-cutting', 'Laser cutting and CNC'],
    ['drones', 'Drones'], ['coding', 'Coding'], ['game-dev', 'Game development'], ['smart-home', 'Smart home'],
  ] },
  { name: 'Art and design', items: [
    ['drawing', 'Drawing'], ['painting', 'Painting'], ['illustration', 'Illustration'], ['calligraphy', 'Calligraphy'], ['graffiti', 'Graffiti and street art'],
    ['sculpture', 'Sculpture'], ['pottery', 'Pottery'], ['ceramics', 'Ceramics'], ['glasswork', 'Glasswork'], ['woodcarving', 'Woodcarving'],
    ['photography', 'Photography'], ['video', 'Filmmaking and editing'], ['animation', 'Animation'], ['graphic-design', 'Graphic design'],
    ['tattoo', 'Tattoo art'], ['signs', 'Sign making'],
  ] },
  { name: 'Textiles and fashion', items: [
    ['sewing', 'Sewing'], ['knitting', 'Knitting'], ['crochet', 'Crochet'], ['embroidery', 'Embroidery'], ['tailoring', 'Tailoring'],
    ['fashion-design', 'Fashion design'], ['leatherwork', 'Leatherwork'], ['shoemaking', 'Shoemaking'], ['weaving', 'Weaving'],
    ['jewelry', 'Jewelry'], ['beading', 'Beading'], ['upcycling', 'Upcycling clothes'],
  ] },
  { name: 'Music and performance', items: [
    ['music', 'Music'], ['instruments', 'Instrument making'], ['instrument-repair', 'Instrument repair'], ['singing', 'Singing'],
    ['music-production', 'Music production and DJ'], ['dance', 'Dance'], ['theatre', 'Theatre and props'], ['cosplay', 'Cosplay'],
  ] },
  { name: 'Food and drink', items: [
    ['cooking', 'Cooking'], ['baking', 'Baking'], ['cake-decorating', 'Cake decorating'], ['pastry', 'Pastry'], ['barista', 'Coffee and barista'],
    ['butchery', 'Butchery'], ['preserving', 'Preserving and fermenting'], ['grilling', 'Grilling and BBQ'],
  ] },
  { name: 'Paper and small crafts', items: [
    ['origami', 'Origami'], ['paper-craft', 'Paper craft'], ['scrapbooking', 'Scrapbooking'], ['bookbinding', 'Bookbinding'], ['candle-making', 'Candle making'],
    ['soap-making', 'Soap making'], ['resin', 'Resin art'], ['model-making', 'Model making'], ['miniatures', 'Miniatures'], ['lego', 'LEGO building'],
    ['toys', 'Toy making'], ['knives', 'Knife making'], ['clockmaking', 'Watches and clocks'], ['stone', 'Stone and gem cutting'],
  ] },
  { name: 'Beauty and care', items: [
    ['barber', 'Barber'], ['hairstyling', 'Hairstyling'], ['makeup', 'Makeup'], ['nails', 'Nail art'], ['pet-grooming', 'Pet grooming'],
  ] },
  { name: 'Other', items: [
    ['cleaning', 'Cleaning and organizing'], ['moving', 'Moving and assembly'], ['teaching', 'Teaching crafts'], ['other', 'Something else'],
  ] },
];

export const CATEGORIES = CATEGORY_GROUPS.flatMap(g => g.items);
export const CATEGORY_IDS = new Set(CATEGORIES.map(c => c[0]));
export const categoryName = id => CATEGORIES.find(c => c[0] === id)?.[1] || id;
