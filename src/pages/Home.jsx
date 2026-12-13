import React from 'react'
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

// Generic store home page. Each department gets its own layout so the page
// doesn't repeat the same product row four times.
const Home = () => {
  return (
    <div className="min-h-screen flex flex-col bg-paper font-sans antialiased text-ink">
      <TopBar />
      <NavBar />

      <main className="flex-grow">
        <CategoryBar />             {/* phones & tablets only */}
        <HeroCarousel />            {/* full-width slideshow, one slide per department */}
        <ValuePropsSection />
        <ShopByDepartmentSection /> {/* four big department tiles */}
        <TrendingSection />         {/* tabbed product grid */}
        <WomenFeatureSection />     {/* editorial split */}
        <MenSpotlightSection />     {/* dark band + scrolling strip */}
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
