import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { resetScroll } from '../components/motion/smoothScroll'
import Home from '../pages/Home'
import JewelryPage from '../pages/JewelryPage'
import WomenPage from '../pages/WomenPage'
import CollectionsPage from '../pages/CollectionsPage'
import ContactPage from '../pages/ContactPage'
import CartPage from '../pages/CartPage'
import AboutPage from '../pages/AboutPage'
import MenPage from '../pages/MenPage'
import ToysPage from '../pages/ToysPage'
import NotFoundPage from '../pages/NotFoundPage'
import CheckoutPage from '../pages/CheckoutPage'
import ProductPage from '../pages/ProductPage'

// Start each new page at the top instead of keeping the previous page's scroll position.
const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    resetScroll()
  }, [pathname])
  return null
}

const AppRoutes = () => {
  const { pathname } = useLocation()
  return (
    <>
    <ScrollToTop />
    {/* Keyed by path so each new page plays a short settle-in animation */}
    <div key={pathname} className="page-enter">
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/women" element={<WomenPage />} />
      <Route path="/men" element={<MenPage />} />
      <Route path="/toys" element={<ToysPage />} />
      <Route path="/jewelry" element={<JewelryPage />} />
      <Route path="/collections" element={<CollectionsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/product/:slug" element={<ProductPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </div>
    </>
  )
}

export default AppRoutes