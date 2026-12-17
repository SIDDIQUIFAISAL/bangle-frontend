import AppRoutes from './routes/AppRoutes'
import CartProvider from './context/CartProvider'
import WishlistProvider from './context/WishlistProvider'
import WishlistDrawer from './components/wishlist/WishlistDrawer'
import MotionRoot from './components/motion/MotionRoot'

function App() {
  return (
    <CartProvider>
      <WishlistProvider>
        <MotionRoot />
        <AppRoutes />
        <WishlistDrawer />
      </WishlistProvider>
    </CartProvider>
  )
}

export default App
