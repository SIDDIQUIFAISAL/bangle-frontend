import { useCallback, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { navCategories } from '../../data/landingData'
import { useWishlist } from '../../context/wishlist'
import { useCart } from '../../context/cart'
import SearchOverlay from './SearchOverlay'

const SHOP = ['HOME', 'WOMEN', 'MEN', 'TOYS', 'JEWELRY', 'COLLECTIONS']
const label = (name) => name.charAt(0) + name.slice(1).toLowerCase()

const shopLinks = navCategories.filter((c) => SHOP.includes(c.name))
const houseLinks = navCategories.filter((c) => !SHOP.includes(c.name))

const NavBar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { openWishlist, wishlistCount } = useWishlist()
  const { count: bagCount } = useCart()
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const openSearch = () => {
    setMenuOpen(false)
    setSearchOpen(true)
  }
  const location = useLocation()

  // Close menus whenever the page changes (adjusting state during render, as React recommends).
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setMenuOpen(false)
    setSearchOpen(false)
  }

  const navClass = ({ isActive }) =>
    `relative py-2 transition-colors after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-px after:bg-ink after:origin-left after:transition-transform ${
      isActive ? 'text-ink after:scale-x-100' : 'text-ink/70 hover:text-ink after:scale-x-0 hover:after:scale-x-100'
    }`

  return (
    <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-sm border-b border-rule font-sans text-ink">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 grid grid-cols-[1fr_auto_1fr] items-center">
        {/* Left: menu on phones, shop links on desktop */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden -ml-2 w-11 h-11 flex items-center justify-center"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span key={menuOpen ? "x" : "m"} className="animate-in fade-in zoom-in">{menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}</span>
          </button>
          <nav aria-label="Shop" className="hidden lg:flex items-center gap-4 xl:gap-7 text-sm">
            {shopLinks.map((item) => (
              <NavLink key={item.name} to={item.href} end className={navClass}>
                {label(item.name)}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Wordmark */}
        <Link to="/" className="px-2 font-serif text-[19px] min-[400px]:text-[22px] sm:text-[26px] lg:text-[22px] xl:text-[26px] tracking-[0.2em] min-[400px]:tracking-[0.22em] font-semibold leading-none whitespace-nowrap" aria-label="Maison Ora, home">
          MAISON ORA
        </Link>

        {/* Right: text actions on desktop, bag only on phones */}
        <div className="flex items-center justify-end gap-1 sm:gap-6 text-sm">
          <button
            type="button"
            onClick={openSearch}
            className="hidden min-[400px]:flex items-center justify-center gap-2 min-w-11 h-11 text-ink/70 hover:text-ink cursor-pointer"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
          >
            <Search size={16} strokeWidth={1.5} />
            <span className="hidden lg:inline">Search</span>
            <span className="sr-only lg:hidden">Search</span>
          </button>
          <button type="button" onClick={openWishlist} className="hidden sm:inline h-11 text-ink/70 hover:text-ink">
            Saved{wishlistCount > 0 && <span className="tabular-nums"> ({wishlistCount})</span>}
          </button>
          <Link to="/cart" className="h-11 flex items-center text-ink hover:text-madder">
            Bag {bagCount > 0 && <span className="tabular-nums ml-1">({bagCount})</span>}
          </Link>
        </div>
      </div>

      {/* Phone menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-rule bg-paper px-4 pb-8 max-h-[calc(100vh-4rem)] overflow-y-auto animate-in fade-in slide-in-from-top">
          <button
            type="button"
            onClick={openSearch}
            className="mt-5 w-full flex items-center gap-3 h-12 px-4 rounded-full border border-ink/25 text-left text-ink/50 cursor-pointer"
          >
            <Search size={18} strokeWidth={1.5} aria-hidden="true" />
            Search products
          </button>
          <nav aria-label="Shop" className="mt-6 flex flex-col">
            {shopLinks.map((item, i) => (
              <Link
                key={item.name}
                to={item.href}
                style={{ animationDelay: `${60 + i * 40}ms` }}
                className="py-3 border-b border-rule font-serif text-2xl animate-in fade-in slide-in-from-top"
              >
                {label(item.name)}
              </Link>
            ))}
          </nav>
          <nav aria-label="The house" className="mt-6 flex flex-col gap-1 text-sm text-ink/70">
            {houseLinks.map((item) => (
              <Link key={item.name} to={item.href} className="py-2">
                {label(item.name)}
              </Link>
            ))}
            <button type="button" onClick={openWishlist} className="py-2 text-left">
              Saved items{wishlistCount > 0 && ` (${wishlistCount})`}
            </button>
          </nav>
        </div>
      )}
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </header>
  )
}

export default NavBar
