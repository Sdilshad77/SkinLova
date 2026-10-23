import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  MessageSquare,
  Store,
  LogOut,
  ChevronDown,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { FullPageLoader } from '../components/ui/Loader'
import AdminDashboard from './admin/AdminDashboard'
import AdminOrders from './admin/AdminOrders'
import AdminProducts from './admin/AdminProducts'
import AdminReviews from './admin/AdminReviews'

const SECTIONS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
]

export default function Admin() {
  const { isAdmin, loading, user, logout } = useAuth()
  const [section, setSection] = useState('dashboard')
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => {
    document.title = 'Admin — SkinLova'
    return () => {
      document.title = 'SkinLova — AI Skincare & Beauty'
    }
  }, [])

  if (loading) return <FullPageLoader />
  if (!isAdmin) return <Navigate to="/" replace />

  const handleSection = (id) => {
    setSection(id)
    setMobileNav(false)
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-cream-50">
      <div className="mx-auto flex max-w-[1400px]">
        {/* Sidebar */}
        <aside className="sticky top-[4rem] hidden h-[calc(100svh-4rem)] w-60 shrink-0 flex-col border-r border-cream-200 bg-white md:flex">
          <div className="px-5 py-5">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Admin Panel</p>
            <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-cream-50 px-3 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 text-sm font-semibold text-blush-700">
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-900">{user?.name}</p>
                <p className="truncate text-xs text-ink-400">Administrator</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSection(s.id)}
                className={`btn-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  section === s.id ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-cream-100'
                }`}
              >
                <s.icon className="h-4.5 w-4.5" />
                {s.label}
              </button>
            ))}
          </nav>
          <div className="space-y-1 border-t border-cream-200 p-3">
            <Link to="/" className="btn-focus flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-cream-100">
              <Store className="h-4.5 w-4.5" /> View Store
            </Link>
            <button onClick={() => { logout() }} className="btn-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger-600 hover:bg-danger-50">
              <LogOut className="h-4.5 w-4.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Mobile nav */}
          <div className="mb-5 md:hidden">
            <button
              onClick={() => setMobileNav((v) => !v)}
              className="btn-focus flex w-full items-center justify-between rounded-2xl border border-cream-200 bg-white px-4 py-3 text-sm font-semibold text-ink-900"
              aria-expanded={mobileNav}
            >
              <span className="flex items-center gap-2.5">
                {(() => {
                  const active = SECTIONS.find((s) => s.id === section)
                  const Icon = active?.icon || LayoutDashboard
                  return (
                    <>
                      <Icon className="h-4 w-4 text-ink-400" /> {active?.label}
                    </>
                  )
                })()}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-ink-400 transition-transform ${mobileNav ? 'rotate-180' : ''}`}
              />
            </button>
            {mobileNav && (
              <div className="mt-2 rounded-2xl border border-cream-200 bg-white p-2">
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSection(s.id)}
                    className={`btn-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      section === s.id ? 'bg-ink-900 text-white' : 'text-ink-700'
                    }`}
                  >
                    <s.icon className="h-4.5 w-4.5" /> {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mb-6">
            <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
              {SECTIONS.find((s) => s.id === section)?.label}
            </h1>
          </div>

          <motion.div
            key={section}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {section === 'dashboard' && <AdminDashboard />}
            {section === 'orders' && <AdminOrders />}
            {section === 'products' && <AdminProducts />}
            {section === 'reviews' && <AdminReviews />}
          </motion.div>
        </main>
      </div>
    </div>
  )
}