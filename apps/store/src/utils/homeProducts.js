/**
 * Which live products each home section shows. The API lists products newest
 * first, so every pick here is "the newest in-stock pieces" of a department.
 */
const DEPARTMENT_TABS = [
  { id: 'women', department: 'WOMEN', label: 'Women', href: '/women' },
  { id: 'men', department: 'MEN', label: 'Men', href: '/men' },
  { id: 'toys', department: 'TOYS', label: 'Toys', href: '/toys' },
  { id: 'jewelry', department: 'JEWELRY', label: 'Jewelry', href: '/jewelry' },
]

export const DEPARTMENT_LABEL = Object.fromEntries(DEPARTMENT_TABS.map((t) => [t.department, t.label]))

export const homePicks = (products) => {
  const inStock = products.filter((p) => p.inStock)
  const of = (department) => inStock.filter((p) => p.department === department)

  const departmentTabs = DEPARTMENT_TABS.map(({ department, ...tab }) => ({ ...tab, products: of(department).slice(0, 4) }))
  // "All": the two newest from each department, taking turns
  const all = [0, 1].flatMap((i) => departmentTabs.map((tab) => tab.products[i])).filter(Boolean)
  const women = of('WOMEN')

  return {
    // A department with nothing in stock gets no tab
    trendingTabs: [{ id: 'all', label: 'All', href: null, products: all }, ...departmentTabs].filter((tab) => tab.products.length),
    // Two more women's pieces than the trending grid already shows, where there are enough
    womenFeature: women.length >= 6 ? women.slice(4, 6) : women.slice(0, 2),
    menSpotlight: of('MEN').slice(0, 7),
  }
}
