import { useCallback, useMemo, useState } from 'react'
import OriginButton from '../components/common/OriginButton'
import { PanelLeftClose, PanelLeftOpen, SlidersHorizontal } from 'lucide-react'
import TopBar from '../components/layout/TopBar'
import NavBar from '../components/layout/NavBar'
import Footer from '../components/layout/Footer'

import CatalogCategoryBar from '../components/catalog/CatalogCategoryBar'
import CatalogFilterSidebar from '../components/catalog/CatalogFilterSidebar'
import CatalogFilterDrawer from '../components/catalog/CatalogFilterDrawer'
import CatalogProductCard from '../components/catalog/CatalogProductCard'
import CatalogPromoBanner from '../components/catalog/CatalogPromoBanner'
import CatalogGuide from '../components/catalog/CatalogGuide'
import HeroCarousel from '../components/home/HeroCarousel'
import { useUrlFilter } from '../hooks/useUrlFilter'
import SortMenu from '../components/catalog/SortMenu'
import Pagination from '../components/catalog/Pagination'
import { smoothScrollTo } from '../components/motion/smoothScroll'
import { useApiData } from '../hooks/useApiData'
import { fetchCategories, fetchProducts } from '../services/catalog'
import { usePageTitle } from '../hooks/usePageTitle'

const SORT_OPTIONS = ['Popularity', 'Newest', 'Price: Low to High', 'Price: High to Low']
const PAGE_SIZE = 8

/**
 * Department listing page with the same layout as the Jewelry page
 * (carousel → category circles → filters + product grid → guide → promo).
 *
 * Products and categories come from the API for `config.department`; the
 * other `config` fields are page content: breadcrumb, collectionTitle,
 * heroSlides, guide, filterOptions (sizes, colours, prices, occasions), promo.
 */
const isBestseller = (p) => /best\s?seller/i.test(p.badge ?? '')

const CatalogPage = ({ config }) => {
  usePageTitle(config.breadcrumb)
  const { department, breadcrumb, collectionTitle, heroSlides = [], guide, promo } = config

  const productsRequest = useApiData((signal) => fetchProducts(department, { signal }), department)
  const categoriesRequest = useApiData((signal) => fetchCategories(department, { signal }), department)
  const products = useMemo(() => productsRequest.data ?? [], [productsRequest.data])
  // Only categories that have something in them
  const categories = useMemo(() => (categoriesRequest.data ?? []).filter((c) => c.count > 0), [categoriesRequest.data])
  const filterOptions = useMemo(
    () => ({ ...config.filterOptions, categories: categories.map((c) => ({ label: c.name, count: c.count })) }),
    [config.filterOptions, categories]
  )

  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedColors, setSelectedColors] = useState([])
  const [selectedPriceRange, setSelectedPriceRange] = useState(null)
  const [selectedOccasions, setSelectedOccasions] = useState([])
  const [sortBy, setSortBy] = useState('Popularity')
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)
  const [showFilters, setShowFilters] = useState(true)
  const closeMobileFilter = useCallback(() => setIsMobileFilterOpen(false), [])

  // Links like /men?category=shirts or /toys?age=3-5 open with that filter applied
  useUrlFilter('category', categories.map((c) => c.name), setSelectedCategories)
  useUrlFilter('age', filterOptions.sizes, setSelectedSizes)
  useUrlFilter('size', filterOptions.sizes, setSelectedSizes)
  useUrlFilter('occasion', filterOptions.occasions, setSelectedOccasions)

  // hex → colour name, used for swatch labels and the colour filter (the filter's names win)
  const colorNames = useMemo(
    () =>
      Object.fromEntries([
        ...products.flatMap((p) => p.colorOptions.filter((c) => c.hex).map((c) => [c.hex, c.name])),
        ...filterOptions.colors.map((c) => [c.hex, c.name]),
      ]),
    [products, filterOptions.colors]
  )

  const handleSelectCategoryFromBar = (name) => setSelectedCategories(name ? [name] : [])

  const handleClearAll = () => {
    setSelectedCategories([])
    setSelectedSizes([])
    setSelectedColors([])
    setSelectedPriceRange(null)
    setSelectedOccasions([])
  }

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategories.length && !selectedCategories.includes(p.category)) return false
        if (selectedSizes.length && !p.sizes.some((size) => selectedSizes.includes(size))) return false
        if (selectedOccasions.length && !selectedOccasions.includes(p.occasion)) return false
        if (selectedColors.length && !p.colors?.some((hex) => selectedColors.includes(colorNames[hex]))) return false
        if (selectedPriceRange && (p.price < selectedPriceRange.min || p.price > selectedPriceRange.max)) return false
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'Price: Low to High') return a.price - b.price
        if (sortBy === 'Price: High to Low') return b.price - a.price
        if (sortBy === 'Newest') return a.rank - b.rank // the API lists newest first
        return isBestseller(b) - isBestseller(a) || a.rank - b.rank
      })
  }, [products, selectedCategories, selectedSizes, selectedColors, selectedPriceRange, selectedOccasions, sortBy, colorNames])

  const filterProps = {
    filterOptions,
    selectedCategories,
    setSelectedCategories,
    selectedSizes,
    setSelectedSizes,
    selectedColors,
    setSelectedColors,
    selectedPriceRange,
    setSelectedPriceRange,
    selectedOccasions,
    setSelectedOccasions,
    onClearAll: handleClearAll,
  }

  // Pagination: back to page 1 whenever the filters or sort change
  const filterKey = JSON.stringify([selectedCategories, selectedSizes, selectedColors, selectedPriceRange?.label, selectedOccasions, sortBy])
  const [page, setPage] = useState(1)
  const [lastFilterKey, setLastFilterKey] = useState(filterKey)
  if (lastFilterKey !== filterKey) {
    setLastFilterKey(filterKey)
    setPage(1)
  }
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const pageItems = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const goToPage = (p) => {
    setPage(Math.min(Math.max(1, p), totalPages))
    smoothScrollTo('catalog-grid')
  }

  const activeFilterCount =
    selectedCategories.length + selectedSizes.length + selectedColors.length + selectedOccasions.length + (selectedPriceRange ? 1 : 0)

  const gridTitle = selectedCategories.length === 1 ? selectedCategories[0] : collectionTitle
  const loading = productsRequest.loading
  const countLabel = loading ? 'Loading products…' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`

  return (
    <div className="min-h-screen flex flex-col bg-paper font-sans antialiased text-ink">
      <TopBar />
      <NavBar />

      {heroSlides.length > 0 && (
        <HeroCarousel
          slides={heroSlides}
          label={`${breadcrumb} highlights`}
          heightClass="h-[420px] sm:h-[460px] lg:h-[520px]"
        />
      )}

      {/* Page title for screen readers and search engines; the carousel is the visible header */}
      <h1 className="sr-only">{breadcrumb}</h1>

      {categories.length > 0 && (
        <CatalogCategoryBar
          categories={categories}
          activeCategory={selectedCategories.length === 1 ? selectedCategories[0] : null}
          onSelectCategory={handleSelectCategoryFromBar}
        />
      )}

      <main id="catalog-grid" className="flex-grow max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12 w-full scroll-mt-28">
        {/* Toolbar: filter toggle, title + count, sort */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pb-5 mb-8 border-b border-rule">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-4 min-w-0">
            <OriginButton
              variant="outline"
              size="sm"
              className="h-11 lg:hidden"
              onClick={() => setIsMobileFilterOpen(true)}
            >
              <SlidersHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Filter{activeFilterCount > 0 && ` (${activeFilterCount})`}</span>
            </OriginButton>
            <div className="hidden lg:block">
            <OriginButton
              variant="outline"
              size="sm"
              className="h-11"
              aria-expanded={showFilters}
              aria-controls="desktop-filters"
              onClick={() => setShowFilters((v) => !v)}
            >
              {showFilters ? <PanelLeftClose size={15} strokeWidth={1.5} aria-hidden="true" /> : <PanelLeftOpen size={15} strokeWidth={1.5} aria-hidden="true" />}
              <span>{showFilters ? 'Hide filters' : 'Show filters'}</span>
              {!showFilters && activeFilterCount > 0 && <span className="tabular-nums">({activeFilterCount})</span>}
            </OriginButton>
            </div>
            <div className="min-w-0 order-first w-full lg:order-none lg:w-auto">
              <h2 className="font-serif text-2xl sm:text-3xl leading-tight">{gridTitle}</h2>
              <p className="text-sm text-muted mt-1.5" aria-live="polite">{countLabel}</p>
            </div>
          </div>
          <SortMenu options={SORT_OPTIONS} value={sortBy} onChange={setSortBy} />
        </div>

        <div className="lg:flex lg:items-start">
          {/* Desktop filter column: slides closed when hidden */}
          <div
            id="desktop-filters"
            inert={!showFilters}
            className={`hidden lg:block shrink-0 min-w-0 overflow-clip transition-[width,margin,opacity] duration-500 ease-[var(--ease-out-soft)] ${
              showFilters ? 'w-[220px] mr-10 opacity-100' : 'w-0 mr-0 opacity-0'
            }`}
          >
            <div className="w-[220px] sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto no-scrollbar pb-6">
              <CatalogFilterSidebar {...filterProps} />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            {loading ? (
              <div
                className={`grid grid-cols-2 sm:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-8 ${showFilters ? 'xl:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-5'}`}
                aria-hidden="true"
              >
                {Array.from({ length: PAGE_SIZE }, (_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] rounded-xl bg-secondary" />
                    <div className="mt-3 h-3 w-1/3 rounded-full bg-secondary" />
                    <div className="mt-2 h-4 w-3/4 rounded-full bg-secondary" />
                    <div className="mt-2 h-4 w-1/4 rounded-full bg-secondary" />
                  </div>
                ))}
              </div>
            ) : productsRequest.error ? (
              <div className="py-16 text-center" role="alert">
                <p className="font-serif text-2xl">We couldn't load the products.</p>
                <p className="mt-2 text-sm text-muted">{productsRequest.error.message}</p>
                <OriginButton variant="outline" size="sm" onClick={productsRequest.retry} className="mt-5">
                  Try again
                </OriginButton>
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                <div
                  key={page}
                  data-reveal-stagger
                  className={`grid grid-cols-2 sm:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-8 ${showFilters ? 'xl:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-5'}`}
                >
                  {pageItems.map((product) => (
                    <CatalogProductCard key={product.id} product={product} colorNames={colorNames} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  totalItems={filteredProducts.length}
                  pageSize={PAGE_SIZE}
                  onChange={goToPage}
                />
              </>
            ) : (
              <div className="py-16 text-center">
                {products.length === 0 ? (
                  <>
                    <p className="font-serif text-2xl">New pieces are on their way.</p>
                    <p className="mt-2 text-sm text-muted">There's nothing in this department right now. Please check back soon.</p>
                  </>
                ) : (
                  <>
                    <p className="font-serif text-2xl">No products match these filters.</p>
                    <p className="mt-2 text-sm text-muted">Try removing a filter or two.</p>
                    <OriginButton variant="outline" size="sm" onClick={handleClearAll} className="mt-5">
                      Clear all filters
                    </OriginButton>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <CatalogGuide guide={guide} />
      <CatalogPromoBanner promo={promo} />
      <Footer />

      <CatalogFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={closeMobileFilter}
        totalResultsCount={filteredProducts.length}
        {...filterProps}
      />
    </div>
  )
}

export default CatalogPage
