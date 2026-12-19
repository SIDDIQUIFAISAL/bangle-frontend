import TopBar from '../components/layout/TopBar'
import NavBar from '../components/layout/NavBar'
import Footer from '../components/layout/Footer'

import CartHero from '../components/cart/CartHero'
import CartItemsList from '../components/cart/CartItemsList'
import CartOrderSummary from '../components/cart/CartOrderSummary'
import CartRecommendations from '../components/cart/CartRecommendations'
import CartNotice from '../components/cart/CartNotice'
import NewsletterBanner from '../components/contact/NewsletterBanner'
import { useBagRefresh } from '../hooks/useBagRefresh'
import { usePageTitle } from '../hooks/usePageTitle'

// Cart state lives in CartProvider so the header count and wishlist stay in sync.
const CartPage = () => {
  usePageTitle('Your bag')
  useBagRefresh()
  return (
  <div className="min-h-screen flex flex-col bg-primary font-sans antialiased text-tertiary">
    <TopBar />
    <NavBar />
    <CartHero />

    <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full">
      <CartNotice className="mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 xl:col-span-8">
          <CartItemsList />
        </div>
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
          <CartOrderSummary />
        </div>
      </div>
    </main>

    <CartRecommendations />
    <NewsletterBanner />
    <Footer />
  </div>
  )
}

export default CartPage
