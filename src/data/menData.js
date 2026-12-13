// Sample Men's catalogue. Replace images, prices and counts with real products.
const img = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const NAVY = '#1F2A44'
const BLACK = '#222222'
const WHITE = '#F4F1EA'
const BLUE = '#5B7DB1'
const CAMEL = '#B8865B'
const OLIVE = '#5E6B45'
const GREY = '#8C8C8C'
const BROWN = '#6B4A35'

export const menCategories = [
  { id: 'suits', name: 'Suits & Blazers', image: img('1594938298603-c8148c4dae35', 400), count: 48 },
  { id: 'shirts', name: 'Shirts', image: img('1602810318383-e386cc2a3ccf', 400), count: 96 },
  { id: 'tshirts', name: 'T-Shirts', image: img('1521572163474-6864f9cf17ab', 400), count: 120 },
  { id: 'jeans', name: 'Jeans & Trousers', image: img('1604176354204-9268737828e4', 400), count: 74 },
  { id: 'jackets', name: 'Jackets', image: img('1551028719-00167b16eac5', 400), count: 38 },
  { id: 'knitwear', name: 'Knitwear', image: img('1516826957135-700dedea698c', 400), count: 29 },
]

export const menFilterOptions = {
  categories: menCategories.map((c) => ({ label: c.name, count: c.count })),
  sizeLabel: 'Size',
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  colors: [
    { name: 'Navy', hex: NAVY },
    { name: 'Black', hex: BLACK },
    { name: 'White', hex: WHITE },
    { name: 'Blue', hex: BLUE },
    { name: 'Camel', hex: CAMEL },
    { name: 'Olive', hex: OLIVE },
    { name: 'Grey', hex: GREY },
    { name: 'Brown', hex: BROWN },
  ],
  prices: [
    { label: 'Under ₹1,500', min: 0, max: 1500 },
    { label: '₹1,500 - ₹3,000', min: 1500, max: 3000 },
    { label: '₹3,000 - ₹7,500', min: 3000, max: 7500 },
    { label: 'Above ₹7,500', min: 7500, max: 999999 },
  ],
  occasionLabel: 'Occasion',
  occasions: ['Office', 'Casual', 'Party', 'Wedding', 'Travel'],
}

export const menProducts = [
  { id: 1, name: 'Navy Three-Piece Suit', category: 'Suits & Blazers', price: 14999, originalPrice: 18999, badge: 'Bestseller', image: img('1594938298603-c8148c4dae35'), colors: [NAVY, GREY], occasion: 'Wedding', size: 'L' },
  { id: 2, name: 'Bottle Green Tailored Suit', category: 'Suits & Blazers', price: 16499, originalPrice: null, badge: 'New', image: img('1593032465175-481ac7f401a0'), colors: [OLIVE, NAVY], occasion: 'Party', size: 'M' },
  { id: 3, name: 'Black Slim-Fit Blazer', category: 'Suits & Blazers', price: 8999, originalPrice: 10999, badge: null, image: img('1617127365659-c47fa864d8bc'), colors: [BLACK], occasion: 'Party', size: 'L' },
  { id: 4, name: 'Oxford Cotton Shirt Trio', category: 'Shirts', price: 3499, originalPrice: null, badge: null, image: img('1602810318383-e386cc2a3ccf'), colors: [GREY, WHITE, BROWN], occasion: 'Office', size: 'M' },
  { id: 5, name: 'Sky Blue Formal Shirt', category: 'Shirts', price: 1899, originalPrice: 2499, badge: null, image: img('1620012253295-c15cc3e65df4'), colors: [BLUE, WHITE], occasion: 'Office', size: 'L' },
  { id: 6, name: 'Crisp White Dress Shirt', category: 'Shirts', price: 2199, originalPrice: null, badge: 'New', image: img('1598033129183-c4f50c736f10'), colors: [WHITE], occasion: 'Wedding', size: 'XL' },
  { id: 7, name: 'Essential Crew T-Shirt', category: 'T-Shirts', price: 999, originalPrice: null, badge: null, image: img('1521572163474-6864f9cf17ab'), colors: [WHITE, BLACK, GREY], occasion: 'Casual', size: 'M' },
  { id: 8, name: 'Heavyweight Black Tee', category: 'T-Shirts', price: 1299, originalPrice: 1599, badge: null, image: img('1583743814966-8936f5b7be1a'), colors: [BLACK], occasion: 'Casual', size: 'L' },
  { id: 9, name: 'Classic Indigo Jeans', category: 'Jeans & Trousers', price: 2999, originalPrice: 3699, badge: 'Bestseller', image: img('1604176354204-9268737828e4'), colors: [BLUE, BLACK], occasion: 'Casual', size: 'L' },
  { id: 10, name: 'Stretch Cotton Chinos', category: 'Jeans & Trousers', price: 2499, originalPrice: null, badge: null, image: img('1473966968600-fa801b869a1a'), colors: [CAMEL, OLIVE, NAVY], occasion: 'Travel', size: 'M' },
  { id: 11, name: 'Black Leather Biker Jacket', category: 'Jackets', price: 11999, originalPrice: 14999, badge: null, image: img('1551028719-00167b16eac5'), colors: [BLACK, BROWN], occasion: 'Party', size: 'L' },
  { id: 12, name: 'Rust Suede Bomber', category: 'Jackets', price: 6999, originalPrice: null, badge: 'New', image: img('1591047139829-d91aecb6caea'), colors: [BROWN, CAMEL], occasion: 'Travel', size: 'XL' },
  { id: 13, name: 'Pastel Washed Sweatshirt', category: 'Knitwear', price: 2299, originalPrice: 2899, badge: null, image: img('1516826957135-700dedea698c'), colors: [WHITE, BLUE], occasion: 'Casual', size: 'M' },
  { id: 14, name: 'Merino Crew Neck Sweater', category: 'Knitwear', price: 3999, originalPrice: null, badge: null, image: img('1506794778202-cad84cf45f1d'), colors: [GREY, NAVY, CAMEL], occasion: 'Office', size: 'L' },
]

export const menHeroSlides = [
  {
    id: 1,
    subtitle: 'THE TAILORED EDIT',
    titleLine1: 'Sharp Lines.',
    titleLine2: 'Easy Confidence.',
    description: 'Suits, blazers and crisp shirts cut cleanly and built to be worn again and again.',
    image: img('1617137968427-85924c800a22', 1600),
    imageAlt: 'Man wearing a navy suit outside a glass building',
    buttonText: 'EXPLORE MENSWEAR',
  },
  {
    id: 2,
    subtitle: 'WEEKEND ESSENTIALS',
    titleLine1: 'Made for',
    titleLine2: 'Days Off.',
    description: 'Easy tees, broken-in denim and soft layers for slow mornings and long drives.',
    image: img('1552374196-1ab2a1c593e8', 1600),
    imageAlt: 'Man in a camel overcoat sitting on a bench',
    buttonText: 'SHOP CASUALS',
  },
  {
    id: 3,
    subtitle: 'OUTERWEAR',
    titleLine1: 'Layer Up',
    titleLine2: 'In Style.',
    description: 'Leather, suede and wool jackets that finish every outfit with intent.',
    image: img('1520975954732-35dd22299614', 1600),
    imageAlt: 'Man in a black leather jacket and sunglasses',
    buttonText: 'SHOP JACKETS',
  },
]

export const menPromo = {
  eyebrow: 'COMPLETE YOUR LOOK',
  title: 'Dressed for Every Occasion',
  description: 'From boardroom tailoring to weekend denim, find pieces that work as hard as you do.',
  leftImage: img('1507679799987-c73779587ccf'),
  leftAlt: 'Man buttoning a dark suit jacket',
  rightImage: img('1514222709107-a180c68d72b4'),
  rightAlt: 'Man in a grey waistcoat against a blue wall',
}
