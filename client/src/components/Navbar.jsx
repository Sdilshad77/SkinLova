import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu,
  X,
  Search,
  Heart,
  ShoppingBag,
  User,
  Sparkles,
  ScanFace,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  ListOrdered,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="SkinLova home">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-600 text-white">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <g fill="currentColor">
            <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" />
            <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(72 12 12)" />
            <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(144 12 12)" />
            <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(216 12 12)" />
            <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(288 12 12)" />
          </g>
          <circle cx="12" cy="12" r="2.8" fill="currentColor" />
        </svg>
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-ink-900">
        SkinLova
      </span>
    </Link>
  )
}

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/analysis', label: 'Skin Analysis' },
  { to: '/products', label: 'Products' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
]

function UserMenu() {
  const { user, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  if (!user) {
    return (
      <Link
        to="/login"
        className="btn-focus inline-flex h-10 items-center gap-2 rounded-full border border-cream-300 bg-white px-4 text-sm font-medium text-ink-900 transition-colors hover:border-blush-300 hover:text-blush-700"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">Login</span>
      </Link>
    )
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="btn-focus inline-flex h-10 items-center gap-2 rounded-full border border-cream-300 bg-white px-3 text-sm font-medium text-ink-900 transition-colors hover:border-blush-300"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blush-100 text-xs font-semibold text-blush-700">
          {user.name?.[0]?.toUpperCase() || 'U'}
        </span>
        <span className="hidden max-w-[90px] truncate sm:inline">{user.name?.split(' ')[0]}</span>
        <ChevronDown className={`h-4 w-4 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-cream-200 bg-white p-1.5 shadow-xl"
          >
            <MenuLink icon={User} label="My Profile" onClick={() => { setOpen(false); navigate('/profile') }} />
            <MenuLink icon={ListOrdered} label="My Orders" onClick={() => { setOpen(false); navigate('/orders') }} />
            <MenuLink icon={Heart} label="Wishlist" onClick={() => { setOpen(false); navigate('/wishlist') }} />
            <MenuLink icon={ScanFace} label="Skin Analysis" onClick={() => { setOpen(false); navigate('/analysis') }} />
            {isAdmin && (
              <>
                <div className="my-1 h-px bg-cream-200" />
                <MenuLink icon={LayoutDashboard} label="Admin Dashboard" onClick={() => { setOpen(false); navigate('/admin') }} />
              </>
            )}
            <div className="my-1 h-px bg-cream-200" />
            <MenuLink
              icon={LogOut}
              label="Sign out"
              danger
              onClick={() => {
                setOpen(false)
                logout()
                navigate('/')
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MenuLink({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        danger ? 'text-danger-600 hover:bg-danger-50' : 'text-ink-700 hover:bg-cream-100 hover:text-ink-900'
      }`}
    >
      <Icon className="h-4.5 w-4.5" />
      {label}
    </button>
  )
}

function SearchBar({ compact = false, onNavigate }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const handleSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
    setQuery('')
    if (onNavigate) onNavigate()
  }
  return (
    <form onSubmit={handleSubmit} className={`relative ${compact ? '' : 'w-full max-w-xs'}`} role="search">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products…"
        aria-label="Search products"
        className="btn-focus h-10 w-full rounded-full border border-cream-300 bg-white pl-9 pr-4 text-sm text-ink-900 placeholder:text-ink-400 focus:border-blush-400 focus:ring-2 focus:ring-blush-200"
      />
    </form>
  )
}

export default function Navbar() {
  const { cart } = useCart()
  const { products: wishlist } = useWishlist()
  const { isAuthenticated } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const cartCount = cart.totalItems || 0
  const wishCount = wishlist.length

  return (
    <header className="sticky top-0 z-50 border-b border-cream-200 bg-cream-50/90 backdrop-blur-md">
      {/* Utility bar */}
      <div className="hidden bg-ink-900 text-cream-100 md:block">
        <div className="container-app flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-blush-300" />
            AI-powered skincare. Build the routine your skin deserves.
          </p>
          <p>Free shipping on orders over ₹499</p>
        </div>
      </div>

      {/* Main bar */}
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="btn-focus -ml-1 flex h-10 w-10 items-center justify-center rounded-lg text-ink-900 hover:bg-cream-100 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {navItems.slice(0, 4).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `btn-focus rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-blush-100 text-blush-700' : 'text-ink-700 hover:text-blush-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <SearchBar />
          <CartIcon to="/cart" count={cartCount} />
          <WishlistIcon to="/wishlist" count={wishCount} />
          <UserMenu />
        </div>

        {/* Mobile compact icons */}
        <div className="flex items-center gap-1.5 md:hidden">
          <Link
            to="/wishlist"
            className="btn-focus relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 hover:bg-cream-100"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishCount > 0 && <Dot>{wishCount}</Dot>}
          </Link>
          <Link
            to="/cart"
            className="btn-focus relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 hover:bg-cream-100"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && <Dot>{cartCount}</Dot>}
          </Link>
          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <Link
              to="/login"
              className="btn-focus flex h-10 w-10 items-center justify-center rounded-full text-ink-700 hover:bg-cream-100"
              aria-label="Login"
            >
              <User className="h-5 w-5" />
            </Link>
          )}
        </div>
      </div>

      {/* Mobile search */}
      <div className="border-t border-cream-200 px-4 py-2.5 md:hidden">
        <SearchBar compact />
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-cream-200 bg-white lg:hidden"
            aria-label="Mobile"
          >
            <div className="container-app flex flex-col py-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                      isActive ? 'bg-blush-100 text-blush-700' : 'text-ink-700 hover:bg-cream-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function CartIcon({ to, count }) {
  return (
    <Link
      to={to}
      className="btn-focus relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-cream-100 hover:text-blush-700"
      aria-label="Cart"
    >
      <ShoppingBag className="h-5 w-5" />
      {count > 0 && <Dot>{count}</Dot>}
    </Link>
  )
}

function WishlistIcon({ to, count }) {
  return (
    <Link
      to={to}
      className="btn-focus relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-cream-100 hover:text-blush-700"
      aria-label="Wishlist"
    >
      <Heart className="h-5 w-5" />
      {count > 0 && <Dot>{count}</Dot>}
    </Link>
  )
}

function Dot({ children }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-600 px-1 text-[11px] font-bold text-white shadow-sm">
      {children > 99 ? '99+' : children}
    </span>
  )
}
