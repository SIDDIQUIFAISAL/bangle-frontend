import React from 'react';
import AppRoutes from './routes/AppRoutes';
import { WishlistProvider } from './context/WishlistContext';
import WishlistDrawer from './components/wishlist/WishlistDrawer';
import MotionRoot from './components/motion/MotionRoot';

function App() {
  return (
    <WishlistProvider>
      <MotionRoot />
      <AppRoutes />
      <WishlistDrawer />
    </WishlistProvider>
  );
}

export default App;
