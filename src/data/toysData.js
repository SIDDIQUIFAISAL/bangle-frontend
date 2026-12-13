// Sample Toys catalogue. Replace images, prices and counts with real products.
const img = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const RED = '#C8473D'
const YELLOW = '#E8B931'
const BLUE = '#3E6FB0'
const GREEN = '#4C8C57'
const NATURAL = '#C9A57A'
const BROWN = '#8A5A3B'
const MULTI = 'conic-gradient(#C8473D, #E8B931, #4C8C57, #3E6FB0, #C8473D)'

export const toyCategories = [
  { id: 'soft', name: 'Soft Toys', image: img('1530325553241-4f6e7690cf36', 400), count: 64 },
  { id: 'wooden', name: 'Wooden Toys', image: img('1535572290543-960a8046f5af', 400), count: 52 },
  { id: 'building', name: 'Building Sets', image: img('1587654780291-39c9404d746b', 400), count: 41 },
  { id: 'vehicles', name: 'Vehicles', image: img('1594787318286-3d835c1d207f', 400), count: 37 },
  { id: 'games', name: 'Board Games', image: img('1606167668584-78701c57f13d', 400), count: 33 },
  { id: 'arts', name: 'Arts & Crafts', image: img('1596464716127-f2a82984de30', 400), count: 28 },
]

export const toyFilterOptions = {
  categories: toyCategories.map((c) => ({ label: c.name, count: c.count })),
  sizeLabel: 'Age',
  sizes: ['0–2 years', '3–5 years', '6–8 years', '9+ years'],
  colors: [
    { name: 'Red', hex: RED },
    { name: 'Yellow', hex: YELLOW },
    { name: 'Blue', hex: BLUE },
    { name: 'Green', hex: GREEN },
    { name: 'Natural Wood', hex: NATURAL },
    { name: 'Brown', hex: BROWN },
    { name: 'Multicolour', hex: MULTI },
  ],
  prices: [
    { label: 'Under ₹1,000', min: 0, max: 1000 },
    { label: '₹1,000 - ₹2,000', min: 1000, max: 2000 },
    { label: '₹2,000 - ₹3,500', min: 2000, max: 3500 },
    { label: 'Above ₹3,500', min: 3500, max: 999999 },
  ],
  occasionLabel: 'Play Type',
  occasions: ['Learning', 'Imaginative', 'Creative', 'Active', 'Family Fun'],
}

export const toyProducts = [
  { id: 1, name: 'Classic Teddy Bear', category: 'Soft Toys', price: 1299, originalPrice: null, badge: 'Bestseller', image: img('1530325553241-4f6e7690cf36'), colors: [BROWN], occasion: 'Imaginative', size: '0–2 years' },
  { id: 2, name: 'Cuddly Bear & Blanket Basket', category: 'Soft Toys', price: 2199, originalPrice: 2699, badge: null, image: img('1559454403-b8fb88521f11'), colors: [NATURAL], occasion: 'Imaginative', size: '0–2 years' },
  { id: 3, name: 'Soft Toy Friends Bundle', category: 'Soft Toys', price: 1799, originalPrice: null, badge: 'New', image: img('1515488042361-ee00e0ddd4e4'), colors: [MULTI], occasion: 'Imaginative', size: '0–2 years' },
  { id: 4, name: 'Wooden Alphabet Blocks', category: 'Wooden Toys', price: 999, originalPrice: 1299, badge: null, image: img('1535572290543-960a8046f5af'), colors: [NATURAL, MULTI], occasion: 'Learning', size: '3–5 years' },
  { id: 5, name: 'Wooden Train & Town Set', category: 'Wooden Toys', price: 3499, originalPrice: 4299, badge: 'Bestseller', image: img('1596461404969-9ae70f2830c1'), colors: [MULTI], occasion: 'Imaginative', size: '3–5 years' },
  { id: 6, name: 'Wooden Racing Cars Set', category: 'Wooden Toys', price: 1899, originalPrice: 2399, badge: null, image: img('1560859251-d563a49c5e4a'), colors: [NATURAL, YELLOW], occasion: 'Active', size: '3–5 years' },
  { id: 7, name: 'Rainbow Stacking Rings', category: 'Wooden Toys', price: 799, originalPrice: null, badge: null, image: img('1618842676088-c4d48a6a7c9d'), colors: [MULTI], occasion: 'Learning', size: '0–2 years' },
  { id: 8, name: 'Colour Building Bricks, 500 pcs', category: 'Building Sets', price: 2499, originalPrice: 2999, badge: null, image: img('1587654780291-39c9404d746b'), colors: [MULTI], occasion: 'Creative', size: '6–8 years' },
  { id: 9, name: 'Retro Wind-Up Robot', category: 'Building Sets', price: 1499, originalPrice: null, badge: 'New', image: img('1563396983906-b3795482a59a'), colors: [GREEN, RED], occasion: 'Imaginative', size: '6–8 years' },
  { id: 10, name: 'Red Roadster Die-Cast Car', category: 'Vehicles', price: 899, originalPrice: 1099, badge: null, image: img('1594787318286-3d835c1d207f'), colors: [RED], occasion: 'Imaginative', size: '6–8 years' },
  { id: 11, name: 'Classic Race-Home Board Game', category: 'Board Games', price: 699, originalPrice: null, badge: null, image: img('1606167668584-78701c57f13d'), colors: [MULTI], occasion: 'Family Fun', size: '6–8 years' },
  { id: 12, name: 'Strategy Adventure Board Game', category: 'Board Games', price: 2799, originalPrice: 3299, badge: null, image: img('1611891487122-207579d67d98'), colors: [MULTI], occasion: 'Family Fun', size: '9+ years' },
  { id: 13, name: 'Junior Art Studio Kit', category: 'Arts & Crafts', price: 1599, originalPrice: null, badge: 'New', image: img('1596464716127-f2a82984de30'), colors: [MULTI], occasion: 'Creative', size: '6–8 years' },
  { id: 14, name: 'Bead & Craft Activity Box', category: 'Arts & Crafts', price: 1199, originalPrice: 1499, badge: null, image: img('1566140967404-b8b3932483f5'), colors: [MULTI], occasion: 'Creative', size: '6–8 years' },
]

export const toyHeroSlides = [
  {
    id: 1,
    subtitle: 'FOR LITTLE ONES',
    titleLine1: 'Made for Play.',
    titleLine2: 'Loved for Years.',
    description: 'Wooden trains, soft toys and building sets chosen to be safe, sturdy and endlessly imaginative.',
    image: img('1596461404969-9ae70f2830c1', 1600),
    imageAlt: 'Wooden toy train set with a small town',
    buttonText: 'EXPLORE ALL TOYS',
  },
  {
    id: 2,
    subtitle: 'SOFT & CUDDLY',
    titleLine1: 'A Friend',
    titleLine2: 'For Every Nap.',
    description: 'Gentle, washable soft toys that become a little one’s first best friend.',
    image: img('1515488042361-ee00e0ddd4e4', 1600),
    imageAlt: 'Toddler playing with soft toys on a rug',
    buttonText: 'SHOP SOFT TOYS',
  },
  {
    id: 3,
    subtitle: 'BUILD · CREATE · IMAGINE',
    titleLine1: 'Big Ideas,',
    titleLine2: 'Small Hands.',
    description: 'Building bricks, art kits and games that grow creativity and problem-solving.',
    image: img('1545558014-8692077e9b5c', 1600),
    imageAlt: 'Colourful toys and building pieces laid out on a white table',
    buttonText: 'SHOP CREATIVE PLAY',
  },
]

export const toyPromo = {
  eyebrow: 'GIFTS THEY’LL REMEMBER',
  title: 'Toys for Every Age & Stage',
  description: 'From first cuddles to family game nights, find a gift that sparks joy and lasts.',
  leftImage: img('1516627145497-ae6968895b74'),
  leftAlt: 'Child playing with a toy camera',
  rightImage: img('1606092195730-5d7b9af1efc5'),
  rightAlt: 'Children playing with a rainbow parachute outdoors',
}
