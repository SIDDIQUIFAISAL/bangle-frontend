import { useMemo } from 'react'
import TopBar from '../components/layout/TopBar'
import NavBar from '../components/layout/NavBar'
import Footer from '../components/layout/Footer'

import CategoryBar from '../components/home/CategoryBar'
import HeroCarousel from '../components/home/HeroCarousel'
import ShopByDepartmentSection from '../components/home/ShopByDepartmentSection'
import TrendingSection from '../components/home/TrendingSection'
import WomenFeatureSection from '../components/home/WomenFeatureSection'
import MenSpotlightSection from '../components/home/MenSpotlightSection'
import ToysByAgeSection from '../components/home/ToysByAgeSection'
import JewelryBannerSection from '../components/home/JewelryBannerSection'
import ValuePropsSection from '../components/home/ValuePropsSection'
import TestimonialsSection from '../components/home/TestimonialsSection'
import StyleClubSection from '../components/home/StyleClubSection'
import { useApiData } from '../hooks/useApiData'
import { fetchProducts } from '../services/catalog'
import { homePicks } from '../utils/homeProducts'
import { usePageTitle } from '../hooks/usePageTitle'

// Generic store home page. Each department gets its own layout so the page
// doesn't repeat the same product row four times.
const Home = () => {
  // One request for every product section on the page
  const catalog = useApiData((signal) => fetchProducts(undefined, { signal }), 'home')
  const picks = useMemo(() => (catalog.data ? homePicks(catalog.data) : null), [catalog.data])
  usePageTitle(null)

  return (
    <div className="min-h-screen flex flex-col bg-paper font-sans antialiased text-ink">
      <TopBar />
      <NavBar />

      <main className="flex-grow">
        {/* Page title for screen readers and search engines; the carousel is the visible header */}
        <h1 className="sr-only">Maison Ora: clothing for women and men, fine jewelry and toys</h1>
        <CategoryBar />             {/* phones & tablets only */}
        <HeroCarousel />            {/* full-width slideshow, one slide per department */}
        <ValuePropsSection />
        <ShopByDepartmentSection /> {/* four big department tiles */}
        <TrendingSection tabs={picks?.trendingTabs} loading={catalog.loading} />
        <WomenFeatureSection products={picks?.womenFeature} loading={catalog.loading} />
        <MenSpotlightSection products={picks?.menSpotlight} loading={catalog.loading} />
        <ToysByAgeSection />        {/* shop by age tiles */}
        <JewelryBannerSection />    {/* full-width banner */}
        <TestimonialsSection />
        <StyleClubSection />
      </main>

      <Footer />
    </div>
  )
}

export default Home
