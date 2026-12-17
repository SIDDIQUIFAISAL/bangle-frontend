export const navCategories = [
  { name: 'HOME', href: '/' },
  { name: 'WOMEN', href: '/women' },
  { name: 'MEN', href: '/men' },
  { name: 'TOYS', href: '/toys' },
  { name: 'JEWELRY', href: '/jewelry' },
  { name: 'COLLECTIONS', href: '/collections' },
  { name: 'ABOUT', href: '/about' },
  { name: 'CONTACT', href: '/contact' },
];

export const circleCategories = [
  {
    id: 1,
    name: 'WOMEN',
    href: '/women',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=400&q=80',
    alt: "Women's clothing",
  },
  {
    id: 2,
    name: 'MEN',
    href: '/men',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80',
    alt: "Men's clothing",
  },
  {
    id: 3,
    name: 'TOYS',
    href: '/toys',
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=400&q=80',
    alt: 'Toys for kids',
  },
  {
    id: 4,
    name: 'JEWELRY',
    href: '/jewelry',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=400&q=80',
    alt: 'Handcrafted gold jewelry and bangles',
  },
  {
    id: 5,
    name: 'COLLECTIONS',
    href: '/collections',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80',
    alt: 'Seasonal collections',
  },
  {
    id: 6,
    name: 'ACCESSORIES',
    href: '/collections',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80',
    alt: 'Bags and accessories',
  },
];

export const occasions = [
  {
    id: 'office',
    name: 'Office',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'casual',
    name: 'Casual',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'vacation',
    name: 'Vacation',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'wedding',
    name: 'Wedding',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'party',
    name: 'Party',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'date-night',
    name: 'Date Night',
    image: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=800&q=80',
  },
];

// Footer columns. Links with `href: null` have no page yet and are not shown;
// give them a URL (or a route) and they appear automatically.
export const footerLinks = {
  shop: [
    { name: 'Women', href: '/women' },
    { name: 'Men', href: '/men' },
    { name: 'Toys', href: '/toys' },
    { name: 'Jewelry', href: '/jewelry' },
    { name: 'Collections', href: '/collections' },
    { name: 'Sale', href: null },
  ],
  collections: [
    { name: 'Spring/Summer 26', href: '/collections' },
    { name: 'Wedding', href: '/collections?occasion=wedding' },
    { name: 'Festive', href: '/collections?occasion=festive' },
    { name: 'Party', href: '/collections?occasion=party' },
    { name: 'Office', href: '/collections?occasion=office-wear' },
    { name: 'Travel', href: '/collections?occasion=travel' },
  ],
  support: [
    { name: 'Contact', href: '/contact' },
    { name: 'Order help', href: '/contact?topic=order' },
    { name: 'Returns & Exchange', href: '/contact?topic=returns' },
    { name: 'Sizing help', href: '/contact?topic=sizing' },
    { name: 'Shipping', href: null },
    { name: 'FAQ', href: null },
  ],
  about: [
    { name: 'Our Story', href: '/about' },
    { name: 'Ateliers', href: null },
    { name: 'Sustainability', href: null },
    { name: 'Journal', href: null },
    { name: 'Careers', href: null },
    { name: 'Press', href: null },
  ],
  // Bottom row: social profiles and legal pages
  legal: [
    { name: 'Instagram', href: null },
    { name: 'Pinterest', href: null },
    { name: 'Privacy', href: null },
    { name: 'Terms', href: null },
  ],
};
