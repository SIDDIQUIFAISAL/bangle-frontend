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

const SORT_OPTIONS = ['Popularity', 'Newest', 'Price: Low to High', 'Price: High to Low']
const PAGE_SIZE = 8

/**
 * Department listing page with the same layout as the Jewelry page
 * (carousel → category circles → filters + product grid → guide → promo).
 *
 * `config` fields: breadcrumb, collectionTitle, heroSlides, categories,
 * filterOptions, products, promo.
 */
const CatalogPage = ({ config }) => {
  const { breadcrumb, collectionTitle, heroSlides = [], guide, categories, filterOptions, products, promo } = config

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

  // hex → colour name, used for swatch labels and the colour filter
  const colorNames = useMemo(
    () => Object.fromEntries(filterOptions.colors.map((c) => [c.hex, c.name])),
    [filterOptions.colors]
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
        if (selectedSizes.length && !selectedSizes.includes(p.size)) return false
        if (selectedOccasions.length && !selectedOccasions.includes(p.occasion)) return false
        if (selectedColors.length && !p.colors?.some((hex) => selectedColors.includes(colorNames[hex]))) return false
        if (selectedPriceRange && (p.price < selectedPriceRange.min || p.price > selectedPriceRange.max)) return false
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'Price: Low to High') return a.price - b.price
        if (sortBy === 'Price: High to Low') return b.price - a.price
        if (sortBy === 'Newest') return (b.badge === 'New') - (a.badge === 'New')
        return a.id - b.id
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
  const countLabel = `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`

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

      <CatalogCategoryBar
        categories={categories}
        activeCategory={selectedCategories.length === 1 ? selectedCategories[0] : null}
        onSelectCategory={handleSelectCategoryFromBar}
      />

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
            {filteredProducts.length > 0 ? (
              <>
                <div
                  key={page}
                  data-reveal-stagger
                  className={`grid grid-cols-2 sm:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-8 ${showFilters ? 'xl:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-5'}`}
                >
                  {pageItems.map((product) => (
                    <CatalogProductCard key={product.id} product={product} colorNames={colorNames} idPrefix={breadcrumb.toLowerCase()} />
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
                <p className="font-serif text-2xl">No products match these filters.</p>
                <p className="mt-2 text-sm text-muted">Try removing a filter or two.</p>
                <OriginButton variant="outline" size="sm" onClick={handleClearAll} className="mt-5">
                  Clear all filters
                </OriginButton>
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
