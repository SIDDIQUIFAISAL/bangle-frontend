// Contact form topics. `slug` is used in links such as /contact?topic=returns,
// which open the contact page with that subject already chosen.
export const contactTopics = [
  { slug: 'order', label: 'Order Inquiry' },
  { slug: 'custom', label: 'Product Customization' },
  { slug: 'sizing', label: 'Sizing & Fit' },
  { slug: 'returns', label: 'Returns & Exchanges' },
  { slug: 'general', label: 'General Inquiry' },
]

export const contactTopicHref = (slug) => `/contact?topic=${slug}`

// Store contact details, shared by the contact cards and the store location section.
export const store = {
  phone: '+91 98765 43210',
  email: 'hello@maisonora.com',
  addressLine1: '123, Fashion Street, Banjara Hills',
  addressLine2: 'Hyderabad, Telangana – 500034',
}

export const storeMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${store.addressLine1}, ${store.addressLine2}`
)}`
