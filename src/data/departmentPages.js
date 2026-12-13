// Carousel slides, guides and closing spread for each department page.
// Photos are chosen so the same picture never appears twice on one page.
import { filterHref } from '../hooks/useUrlFilter'

const img = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

// A carousel slide whose button filters the page and glides down to the products.
const slide = (base, category, s) => ({
  ...s,
  image: img(s.photo, 2000),
  buttonLink: category ? filterHref(base, 'category', category) : base,
  scrollTo: 'catalog-grid',
})

/* ───────── Women ───────── */
export const womenPage = {
  intro: 'Sarees, kurtis, lehengas, dresses and co-ord sets. Cut in sizes XS to XXL, with free-size drapes.',
  heroSlides: [
    slide('/women', 'Lehengas', {
      id: 'w1', tag: 'WOMEN · THE WEDDING EDIT', titleLine1: 'Dressing for', titleLine2: 'the big day.',
      description: 'Lehengas, heavy silk and kurta sets for the ceremony, the sangeet and every function between.',
      buttonText: 'SHOP LEHENGAS', photo: '1617627143750-d86bc21e42bb',
      imageAlt: 'Woman in a pink silk saree with gold bridal jewelry', objectPosition: 'object-[center_25%]',
    }),
    slide('/women', 'Dresses', {
      id: 'w2', tag: 'DRESSES', titleLine1: 'For evenings', titleLine2: 'worth dressing for.',
      description: 'Off-shoulder silhouettes, midis and soft drapes for dinners, parties and cocktail nights.',
      buttonText: 'SHOP DRESSES', photo: '1566174053879-31528523f8ae',
      imageAlt: 'Woman in a purple off-shoulder dress', objectPosition: 'object-[center_25%]',
    }),
    slide('/women', 'Western Wear', {
      id: 'w3', tag: 'WESTERN WEAR', titleLine1: 'Easy dresses,', titleLine2: 'easy weekends.',
      description: 'Midi dresses, shirts and relaxed separates in breathable fabrics and earthy colours.',
      buttonText: 'SHOP WESTERN WEAR', photo: '1490481651871-ab68de25d43d',
      imageAlt: 'A rail of neutral-toned clothes', objectPosition: 'object-center',
    }),
  ],
  guide: {
    kicker: 'A short guide',
    title: 'Choosing the right saree',
    image: img('1610030469983-98e550d6193c', 1200),
    alt: 'Woman in a deep purple silk saree with a gold border',
    tips: [
      { title: 'Silk for the ceremony', text: 'Kanjivaram and Banarasi silk hold their shape through long rituals and look rich in photographs.' },
      { title: 'Organza for daytime', text: 'Sheer and light, comfortable for haldi, mehendi and summer functions.' },
      { title: 'Cotton for the heat', text: 'Breathable handloom cotton for everyday wear and long working days.' },
    ],
    link: { label: 'Shop sarees', href: filterHref('/women', 'category', 'Sarees') },
  },
  promo: {
    title: 'Dressing for a wedding?',
    description: 'Lehengas, silk sarees and heavier kurta sets for the ceremony, and lighter pieces for the mehendi and sangeet.',
    leftImage: img('1583391733956-3750e0ff4e8b'),
    leftAlt: 'Woman in a white anarkali set',
    rightImage: img('1617627143750-d86bc21e42bb'),
    rightAlt: 'Woman in a pink silk saree with gold bridal jewelry',
  },
}

/* ───────── Men ───────── */
export const menExtras = {
  heroSlides: [
    slide('/men', 'Suits & Blazers', {
      id: 'm1', tag: 'MEN · THE TAILORED EDIT', titleLine1: 'Sharp lines.', titleLine2: 'Easy confidence.',
      description: 'Suits, blazers and crisp shirts cut cleanly and built to be worn again and again.',
      buttonText: 'SHOP SUITS', photo: '1617137968427-85924c800a22',
      imageAlt: 'Man wearing a navy suit outside a glass building', objectPosition: 'object-[70%_center] sm:object-center',
    }),
    slide('/men', 'T-Shirts', {
      id: 'm2', tag: 'WEEKEND ESSENTIALS', titleLine1: 'Made for', titleLine2: 'days off.',
      description: 'Easy tees, broken-in denim and soft layers for slow mornings and long drives.',
      buttonText: 'SHOP CASUALS', photo: '1552374196-1ab2a1c593e8',
      imageAlt: 'Man in a camel overcoat sitting on a bench', objectPosition: 'object-center',
    }),
    slide('/men', 'Jackets', {
      id: 'm3', tag: 'OUTERWEAR', titleLine1: 'Layer up', titleLine2: 'in style.',
      description: 'Leather, suede and wool jackets that finish every outfit with intent.',
      buttonText: 'SHOP JACKETS', photo: '1520975954732-35dd22299614',
      imageAlt: 'Man in a black leather jacket and sunglasses', objectPosition: 'object-center',
    }),
  ],
  guide: {
    kicker: 'A short guide',
    title: 'How a suit should fit',
    image: img('1594938298603-c8148c4dae35', 1200),
    alt: 'Man in a navy three-piece suit',
    tips: [
      { title: 'Shoulders', text: 'The seam should end where your shoulder does, with no dent or overhang below it.' },
      { title: 'Sleeves', text: 'Show about a centimetre of shirt cuff when your arms rest at your sides.' },
      { title: 'Trousers', text: 'A slight break at the shoe. Slimmer cuts look best with little or none.' },
    ],
    link: { label: 'Shop suits & blazers', href: filterHref('/men', 'category', 'Suits & Blazers') },
  },
}

/* ───────── Toys ───────── */
export const toysExtras = {
  heroSlides: [
    slide('/toys', 'Wooden Toys', {
      id: 't1', tag: 'TOYS · FOR LITTLE ONES', titleLine1: 'Made for play.', titleLine2: 'Loved for years.',
      description: 'Wooden trains, soft toys and building sets chosen to be safe, sturdy and endlessly imaginative.',
      buttonText: 'SHOP WOODEN TOYS', photo: '1596461404969-9ae70f2830c1',
      imageAlt: 'Wooden toy train set with a small town', objectPosition: 'object-center',
    }),
    slide('/toys', 'Soft Toys', {
      id: 't2', tag: 'SOFT & CUDDLY', titleLine1: 'A friend', titleLine2: 'for every nap.',
      description: 'Gentle, washable soft toys that become a little one’s first best friend.',
      buttonText: 'SHOP SOFT TOYS', photo: '1515488042361-ee00e0ddd4e4',
      imageAlt: 'Toddler playing with soft toys on a rug', objectPosition: 'object-center',
    }),
    slide('/toys', 'Building Sets', {
      id: 't3', tag: 'BUILD · CREATE · IMAGINE', titleLine1: 'Big ideas,', titleLine2: 'small hands.',
      description: 'Building bricks, art kits and games that grow creativity and problem-solving.',
      buttonText: 'SHOP BUILDING SETS', photo: '1545558014-8692077e9b5c',
      imageAlt: 'Colourful toys and building pieces on a white table', objectPosition: 'object-center',
    }),
  ],
  guide: {
    kicker: 'A short guide',
    title: 'Choosing a toy by age',
    image: img('1530325553241-4f6e7690cf36', 1200),
    alt: 'A classic brown teddy bear',
    tips: [
      { title: '0–2 years', text: 'Large, washable pieces with no small parts, loose buttons or long cords.' },
      { title: '3–5 years', text: 'Pretend play, trains and simple puzzles that build coordination.' },
      { title: '6 years and up', text: 'Building sets, art kits and games with rules to follow and win.' },
    ],
    link: { label: 'Shop all toys', href: '/toys' },
  },
}

/* ───────── Jewelry ───────── */
export const jewelryPage = {
  intro: 'Necklaces, earrings, bangles and rings. Kundan and polki for the big days, lighter gold for every day.',
  heroSlides: [
    slide('/jewelry', 'Sets', {
      id: 'j1', tag: 'JEWELRY · BRIDAL', titleLine1: 'Kundan & polki,', titleLine2: 'made to be kept.',
      description: 'Bridal sets made to be worn again at the next wedding, and the one after that.',
      buttonText: 'SHOP SETS', photo: '1601121141461-9d6647bca1ed',
      imageAlt: 'Gold necklace and earrings set with red stones', objectPosition: 'object-center',
    }),
    slide('/jewelry', 'Earrings', {
      id: 'j2', tag: 'EARRINGS', titleLine1: 'Jhumkas, hoops', titleLine2: 'and everyday studs.',
      description: 'Statement pairs for festivals and light ones you will forget you are wearing.',
      buttonText: 'SHOP EARRINGS', photo: '1630019852942-f89202989a59',
      imageAlt: 'Traditional gold jhumka earrings', objectPosition: 'object-center',
    }),
    slide('/jewelry', 'Rings', {
      id: 'j3', tag: 'RINGS', titleLine1: 'A ring for', titleLine2: 'every promise.',
      description: 'Halo rings, solitaires and simple bands for engagements, anniversaries and every day.',
      buttonText: 'SHOP RINGS', photo: '1605100804763-247f67b3557e',
      imageAlt: 'Diamond halo ring set in rose and white gold', objectPosition: 'object-center',
    }),
  ],
  guide: {
    kicker: 'A short guide',
    title: 'Caring for your jewelry',
    image: img('1535632066927-ab7c9ab60908', 1200),
    alt: 'Drop earrings with blue stones on a green leaf',
    tips: [
      { title: 'Last on, first off', text: 'Put jewelry on after perfume and make-up, and take it off before you bathe.' },
      { title: 'Store pieces apart', text: 'Keep each piece in its own pouch so stones and plating don’t scratch each other.' },
      { title: 'Wipe after wearing', text: 'A soft dry cloth removes oils. Avoid chemical cleaners on kundan and pearls.' },
    ],
    link: { label: 'Shop necklaces', href: filterHref('/jewelry', 'category', 'Necklaces') },
  },
  promo: {
    title: 'Pieces that stay in the family',
    description: 'Bridal sets made to be worn again at the next wedding, and the one after that.',
    leftImage: img('1599643478518-a784e5dc4c8f'),
    leftAlt: 'Gold chain necklace with a gemstone pendant',
    rightImage: img('1622398925373-3f91b1e275f5'),
    rightAlt: 'Two polished gold rings',
  },
}

/* ───────── Collections ───────── */
export const collectionsPage = {
  intro: 'Everything we make for women, grouped by occasion: bridal, festive, and the clothes you wear on an ordinary Tuesday.',
  heroSlides: [
    slide('/collections', 'Lehengas', {
      id: 'c1', tag: 'COLLECTIONS · BRIDAL', titleLine1: 'The wedding', titleLine2: 'wardrobe.',
      description: 'Lehengas and heavy sarees for the ceremony, with lighter sets for the days around it.',
      buttonText: 'SHOP BRIDAL', photo: '1617627143750-d86bc21e42bb',
      imageAlt: 'Woman in a pink silk saree with gold bridal jewelry', objectPosition: 'object-[center_25%]',
    }),
    slide('/collections', null, {
      id: 'c2', tag: 'EVERYDAY', titleLine1: 'For an', titleLine2: 'ordinary Tuesday.',
      description: 'Kurta sets and anarkalis in cotton and soft prints, easy to wear and easy to wash.',
      buttonText: 'SEE EVERYTHING', photo: '1583391733956-3750e0ff4e8b',
      imageAlt: 'Woman in a white anarkali walking down a tree-lined path', objectPosition: 'object-[center_30%]',
    }),
  ],
  promo: {
    title: 'Not sure where to start?',
    description: 'Write to us with the occasion and your size, and we will send a short list of pieces that fit.',
    leftImage: img('1610030469983-98e550d6193c'),
    leftAlt: 'Woman in a purple silk saree',
    rightImage: img('1566174053879-31528523f8ae'),
    rightAlt: 'Woman in a purple off-shoulder dress',
  },
}
