import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  User as UserIcon,
  Package,
  Heart,
  ScanFace,
  MapPin,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Sparkles,
  History,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { FullPageLoader } from '../components/ui/Loader'
import AnalysisHistoryList from '../components/AnalysisHistory'
import Button from '../components/ui/Button'

const TABS = [
  { id: 'overview', label: 'Overview', icon: UserIcon },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'analysis', label: 'Skin Analysis History', icon: ScanFace },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'security', label: 'Security', icon: ShieldCheck },
]

export default function Profile() {
  const { user, isAuthenticated, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  if (!isAuthenticated) {
    navigate('/login', { state: { from: '/profile' } })
    return <FullPageLoader />
  }

  return (
    <div className="container-app-lg py-8 lg:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">My Account</h1>
          <p className="mt-1 text-ink-500">Manage your profile, orders and skin journey.</p>
        </div>
        {user && (
          <Button variant="ghost" icon={LogOut} onClick={() => { logout(); navigate('/') }}>
            Sign out
          </Button>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-cream-200 bg-white p-5">
            <div className="mb-5 flex items-center gap-3 border-b border-cream-200 pb-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-lg font-semibold text-blush-700">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-900">{user?.name}</p>
                <p className="truncate text-xs text-ink-400">{user?.email}</p>
              </div>
            </div>
            <nav className="flex flex-col gap-1" aria-label="Account">
              {TABS.map((tab) => (
                <TabButton
                  key={tab.id}
                  active={activeTab === tab.id}
                  icon={tab.icon}
                  label={tab.label}
                  onClick={() => setActiveTab(tab.id)}
                />
              ))}
              {isAdmin && (
                <Link to="/admin" className="btn-focus mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-cream-100">
                  <Sparkles className="h-4.5 w-4.5 text-blush-600" /> Admin Dashboard
                  <ChevronRight className="ml-auto h-4 w-4 text-ink-300" />
                </Link>
              )}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'overview' && <Overview goToTab={setActiveTab} />}
            {activeTab === 'orders' && <OrdersPane onViewOrders={() => setActiveTab('orders')} />}
            {activeTab === 'wishlist' && <WishlistPane />}
            {activeTab === 'analysis' && <AnalysisPane />}
            {activeTab === 'addresses' && <AddressesPane />}
            {activeTab === 'security' && <SecurityPane />}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function TabButton({ active, icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-focus flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        active ? 'bg-blush-100 text-blush-700' : 'text-ink-700 hover:bg-cream-100'
      }`}
    >
      <Icon className="h-4.5 w-4.5" />
      {label}
    </button>
  )
}

function Overview({ goToTab }) {
  const { user, isAuthenticated } = useAuth()

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-cream-200 bg-gradient-to-br from-blush-50 to-cream-50 p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink-900">
              Hello, {user?.name?.split(' ')[0]} 👋
            </h2>
            <p className="mt-1 text-sm text-ink-500">Here's what's happening with your skin journey.</p>
          </div>
          {isAuthenticated && (
            <Link to="/analysis">
              <Button size="sm" icon={ScanFace}>New Analysis</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <QuickAction icon={Package} title="My Orders" desc="Track and manage orders" to="/orders" />
        <QuickAction icon={Heart} title="Wishlist" desc="Products you saved" to="/wishlist" />
        <QuickAction icon={History} title="Skin Analysis" desc="View your analysis history" onClick={() => goToTab('analysis')} />
      </div>

      <AnalysisHistoryList compact />
    </div>
  )
}

function QuickAction({ icon: Icon, title, desc, to, onClick }) {
  const content = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink-900">{title}</p>
        <p className="truncate text-xs text-ink-500">{desc}</p>
        <span className="mt-1 inline-block text-xs font-semibold text-blush-700">View →</span>
      </div>
      <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-ink-300" />
    </>
  )
  const cls = 'btn-focus group flex items-center gap-4 rounded-2xl border border-cream-200 bg-white p-5 text-left transition-all hover:border-blush-300 hover:shadow-sm'
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {content}
      </button>
    )
  }
  return (
    <Link to={to || '#'} className={cls}>
      {content}
    </Link>
  )
}

function OrdersPane() {
  const navigate = useNavigate()
  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink-900">Recent Orders</h2>
        <Link to="/orders" className="btn-focus text-sm font-semibold text-blush-700 hover:text-blush-800">View all</Link>
      </div>
      <div className="rounded-2xl bg-cream-50 p-6 text-center">
        <Package className="mx-auto h-8 w-8 text-ink-300" />
        <p className="mt-2 text-sm font-medium text-ink-700">Head to your orders page</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate('/orders')}>
          My Orders
        </Button>
      </div>
    </div>
  )
}

function WishlistPane() {
  const navigate = useNavigate()
  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink-900">Your Wishlist</h2>
        <Link to="/wishlist" className="btn-focus text-sm font-semibold text-blush-700 hover:text-blush-800">View all</Link>
      </div>
      <div className="rounded-2xl bg-cream-50 p-6 text-center">
        <Heart className="mx-auto h-8 w-8 text-ink-300" />
        <p className="mt-2 text-sm font-medium text-ink-700">Saved products live in your wishlist</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate('/wishlist')}>
          Open Wishlist
        </Button>
      </div>
    </div>
  )
}

function AnalysisPane() {
  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink-900">Analysis History</h2>
        <Link to="/analysis" className="btn-focus text-sm font-semibold text-blush-700 hover:text-blush-800">New analysis</Link>
      </div>
      <AnalysisHistoryList />
    </div>
  )
}

function AddressesPane() {
  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-ink-900">Saved Addresses</h2>
      <p className="mt-1 text-sm text-ink-500">Addresses you use at checkout will appear here.</p>
      <div className="mt-5 rounded-2xl border border-dashed border-cream-300 p-6 text-center">
        <MapPin className="mx-auto h-8 w-8 text-ink-300" />
        <p className="mt-2 text-sm font-medium text-ink-700">No saved addresses yet</p>
        <p className="mt-1 text-xs text-ink-400">Enter a shipping address during checkout to save it here.</p>
      </div>
    </div>
  )
}

function SecurityPane() {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-cream-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
          <ShieldCheck className="h-5 w-5 text-mint-600" /> Account Security
        </h2>
        <p className="mt-1 text-sm text-ink-500">Your account is protected with secure authentication.</p>
        <ul className="mt-4 space-y-2 text-sm text-ink-600">
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-500" /> Protected by encrypted credentials
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-500" /> Sessions valid for 7 days
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-500" /> Contact support to reset your password
          </li>
        </ul>
      </div>
    </div>
  )
}
