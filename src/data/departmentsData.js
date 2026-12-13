import { womenProducts } from './womenData'
import { jewelryProducts } from './jewelryData'
import { menProducts } from './menData'
import { toyProducts } from './toysData'
import { filterHref } from '../hooks/useUrlFilter'

const img = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const sub = (base, name) => ({ name, href: filterHref(base, 'category', name) })

// The four departments shown on the generic home page.
export const departments = [
  {
    id: 'women',
    name: 'Women',
    tagline: 'Sarees, dresses, kurtis and co-ords',
    href: '/women',
    image: img('1496747611176-843222e1e57c', 900),
    alt: 'Woman in a flowing summer dress',
    links: [sub('/women', 'Sarees'), sub('/women', 'Dresses'), sub('/women', 'Kurtis')],
  },
  {
    id: 'men',
    name: 'Men',
    tagline: 'Suits, shirts, denim and jackets',
    href: '/men',
    image: img('1617137968427-85924c800a22', 900),
    alt: 'Man wearing a navy suit',
    links: [sub('/men', 'Suits & Blazers'), sub('/men', 'Shirts'), sub('/men', 'Jackets')],
  },
  {
    id: 'toys',
    name: 'Toys',
    tagline: 'Wooden toys, soft toys and games',
    href: '/toys',
    image: img('1596461404969-9ae70f2830c1', 900),
    alt: 'Wooden toy train set with colourful blocks',
    links: [sub('/toys', 'Wooden Toys'), sub('/toys', 'Soft Toys'), sub('/toys', 'Board Games')],
  },
  {
    id: 'jewelry',
    name: 'Jewelry',
    tagline: 'Necklaces, earrings, bangles and rings',
    href: '/jewelry',
    image: img('1599643478518-a784e5dc4c8f', 900),
    alt: 'Gold necklace with a gemstone pendant',
    links: [sub('/jewelry', 'Necklaces'), sub('/jewelry', 'Earrings'), sub('/jewelry', 'Rings')],
  },
]

// Home page hero carousel: one slide per department, changing automatically.
export const homeHeroSlides = [
  {
    id: 'women',
    tab: 'Women',
    kicker: 'Autumn–Winter 2026',
    title: 'The wedding-season wardrobe',
    description:
      'Handwoven sarees, organza and silk for the ceremony, and lighter kurtis for every ordinary day after it.',
    image: img('1610030469983-98e550d6193c', 1400),
    alt: 'Woman in a deep purple silk saree with a gold border, against a red wall',
    position: 'center 20%',
    links: [
      { label: 'Shop women', href: '/women' },
      { label: 'Sarees', href: filterHref('/women', 'category', 'Sarees') },
    ],
  },
  {
    id: 'men',
    tab: 'Men',
    kicker: 'New tailoring',
    title: 'Navy suits, cut to last',
    description: 'Three-piece suits, oxford shirts and wool-blend blazers for weddings, work and everything between. Sizes S to XXL.',
    image: img('1617137968427-85924c800a22', 1400),
    alt: 'Man in a navy suit standing outside a glass building',
    position: 'center 25%',
    links: [
      { label: 'Shop men', href: '/men' },
      { label: 'Suits & blazers', href: filterHref('/men', 'category', 'Suits & Blazers') },
    ],
  },
  {
    id: 'jewelry',
    tab: 'Jewelry',
    kicker: 'Fine jewelry',
    title: 'Kundan, polki and everyday gold',
    description: 'Kundan and polki bridal sets, plus light rings, bangles and earrings you can wear every day.',
    image: img('1622398925373-3f91b1e275f5', 1400),
    alt: 'Two polished gold rings resting on a soft surface',
    position: 'center',
    links: [
      { label: 'Shop jewelry', href: '/jewelry' },
      { label: 'Rings', href: filterHref('/jewelry', 'category', 'Rings') },
    ],
  },
  {
    id: 'toys',
    tab: 'Toys',
    kicker: 'For little ones',
    title: 'Toys made for years of play',
    description: 'Wooden trains, soft toys and board games, sorted by age from newborn to nine and up.',
    image: img('1596461404969-9ae70f2830c1', 1400),
    alt: 'Wooden toy train and colourful town blocks on a play table',
    position: 'center',
    links: [
      { label: 'Shop toys', href: '/toys' },
      { label: 'Ages 3–5', href: filterHref('/toys', 'age', '3-5') },
    ],
  },
]

// "Trending now" tabs: a few picks from each department.
const pick = (list, ids) => ids.map((id) => list.find((p) => p.id === id)).filter(Boolean)
const tag = (dept, href) => (p) => ({ ...p, key: `${dept}-${p.id}`, department: dept, href })

const trendingWomen = pick(womenProducts, [1, 2, 3, 4]).map(tag('Women', '/women'))
const trendingMen = pick(menProducts, [1, 11, 9, 4]).map(tag('Men', '/men'))
const trendingToys = pick(toyProducts, [5, 1, 8, 13]).map(tag('Toys', '/toys'))
const trendingJewelry = pick(jewelryProducts, [1, 2, 3, 4]).map(tag('Jewelry', '/jewelry'))

export const trendingTabs = [
  {
    id: 'all',
    label: 'All',
    href: null,
    products: [trendingWomen[0], trendingMen[0], trendingToys[0], trendingJewelry[0], trendingWomen[1], trendingMen[1], trendingToys[1], trendingJewelry[1]],
  },
  { id: 'women', label: 'Women', href: '/women', products: trendingWomen },
  { id: 'men', label: 'Men', href: '/men', products: trendingMen },
  { id: 'toys', label: 'Toys', href: '/toys', products: trendingToys },
  { id: 'jewelry', label: 'Jewelry', href: '/jewelry', products: trendingJewelry },
]

// Women: editorial split
export const womenFeature = {
  title: 'For her',
  headline: 'Cotton for the heat, silk for the evening',
  description:
    'Kurtis in breathable cotton, co-ords you can wear to work, and sarees woven on handlooms. Most pieces are cut in sizes XS to XXL.',
  image: img('1583391733956-3750e0ff4e8b', 1200),
  alt: 'Woman wearing an embroidered saree',
  cta: { label: 'Shop Women', href: '/women' },
  links: [sub('/women', 'Sarees'), sub('/women', 'Kurtis'), sub('/women', 'Co-ord Sets')],
  products: pick(womenProducts, [3, 4]).map(tag('Women', '/women')),
}

// Men: dark spotlight band with a scrolling strip
export const menSpotlight = {
  title: 'For him',
  headline: 'Tailoring, shirts and weekend layers',
  description: 'Three-piece suits for the big days, oxford shirts for the rest of the week, and jackets that last more than one winter.',
  cta: { label: 'Shop Men', href: '/men' },
  links: [sub('/men', 'Suits & Blazers'), sub('/men', 'Shirts'), sub('/men', 'Jeans & Trousers'), sub('/men', 'Jackets')],
  products: pick(menProducts, [1, 2, 6, 11, 12, 9, 14]).map(tag('Men', '/men')),
}

// Toys: shop by age
export const toyAgeGroups = [
  { id: '0-2', label: '0–2', unit: 'years', title: 'Soft toys and stackers', note: 'Washable, no small parts', image: img('1530325553241-4f6e7690cf36', 500), alt: 'Teddy bear' },
  { id: '3-5', label: '3–5', unit: 'years', title: 'Trains, blocks and cars', note: 'Wooden, water-based paints', image: img('1596461404969-9ae70f2830c1', 500), alt: 'Wooden train set' },
  { id: '6-8', label: '6–8', unit: 'years', title: 'Bricks and art kits', note: 'For building and making', image: img('1587654780291-39c9404d746b', 500), alt: 'Colourful building bricks' },
  { id: '9', label: '9+', unit: 'years', title: 'Strategy and family games', note: 'For the whole table', image: img('1611891487122-207579d67d98', 500), alt: 'Board game pieces' },
].map((g) => ({ ...g, href: filterHref('/toys', 'age', g.id) }))

// Jewelry: full-width banner
export const jewelryBanner = {
  title: 'Jewelry for every occasion',
  headline: 'Kundan, polki and everyday gold',
  description: 'Bridal sets for the ceremony, and light earrings, rings and bangles to wear every day after it.',
  image: img('1601121141461-9d6647bca1ed', 2000),
  alt: 'Gold necklace and matching earrings set with red stones, on a black background',
  cta: { label: 'Shop Jewelry', href: '/jewelry' },
  links: [sub('/jewelry', 'Necklaces'), sub('/jewelry', 'Earrings'), sub('/jewelry', 'Bangles'), sub('/jewelry', 'Rings')],
}
