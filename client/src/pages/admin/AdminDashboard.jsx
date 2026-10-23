import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Package,
  ShoppingBag,
  Star,
  TrendingUp,
  IndianRupee,
  AlertTriangle,
} from 'lucide-react'
import api from '../../lib/api'
import { formatCurrency } from '../../lib/utils'
import { orderStatusColor } from '../../lib/adminUtils'

export default function AdminDashboard() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [o, p, r] = await Promise.all([
          api.get('/api/admin/orders'),
          api.get('/api/products'),
          api.get('/api/admin/reviews'),
        ])
        setOrders(o.data.orders || [])
        setProducts(p.data.products || [])
        setReviews(r.data.reviews || [])
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalRevenue = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.totalPrice, 0)

  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length
  const outOfStock = products.filter((p) => p.stock === 0).length
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '0'

  const stats = [
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: IndianRupee, color: 'bg-mint-50 text-mint-600' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'bg-blush-50 text-blush-600' },
    { label: 'Products', value: products.length, icon: Package, color: 'bg-sky-50 text-sky-600' },
    { label: 'Avg Rating', value: avgRating, icon: Star, color: 'bg-amber-50 text-amber-600' },
  ]

  const revenueByStatus = ['confirmed', 'processing', 'shipped', 'delivered'].map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }))
  const maxCount = Math.max(1, ...revenueByStatus.map((r) => r.count))

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-cream-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-ink-400">{s.label}</p>
                <p className="mt-2 text-2xl font-bold text-ink-900">{s.value}</p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-full ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders by status */}
        <div className="rounded-2xl border border-cream-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-ink-900">
              <TrendingUp className="h-5 w-5 text-blush-600" /> Orders by Status
            </h3>
            <p className="text-xs text-ink-400">All time</p>
          </div>
          <div className="mt-5 space-y-4">
            {revenueByStatus.map((r) => (
              <div key={r.status}>
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize text-ink-700">{r.status}</span>
                  <span className="font-semibold text-ink-900">{r.count}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200">
                  <div
                    className="h-full rounded-full bg-blush-500 transition-all duration-700"
                    style={{ width: `${(r.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="rounded-2xl border border-cream-200 bg-white p-6">
          <h3 className="flex items-center gap-2 text-base font-semibold text-ink-900">
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Needs Attention
          </h3>
          <div className="mt-5 space-y-3">
            <AlertRow
              icon={Package}
              label="Out of stock products"
              value={outOfStock}
              variant={outOfStock > 0 ? 'warning' : 'ok'}
            />
            <AlertRow
              icon={ShoppingBag}
              label="Pending / confirmed orders"
              value={pendingOrders}
              variant={pendingOrders > 0 ? 'info' : 'ok'}
            />
            <AlertRow
              icon={Star}
              label="Low-rated reviews (≤ 2★)"
              value={reviews.filter((r) => r.rating <= 2).length}
              variant="info"
            />
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-2xl border border-cream-200 bg-white p-6">
        <h3 className="text-base font-semibold text-ink-900">Recent Orders</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-cream-200 text-left text-xs uppercase tracking-wider text-ink-400">
                <th className="pb-3 pr-4 font-medium">Order</th>
                <th className="pb-3 pr-4 font-medium">Customer</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 font-medium">Payment</th>
                <th className="pb-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o._id} className="border-b border-cream-100 last:border-0">
                  <td className="py-3 pr-4 font-mono text-xs text-ink-500">#{o._id.slice(-8)}</td>
                  <td className="py-3 pr-4 text-ink-700">{o.user?.name || 'Guest'}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${orderStatusColor(o.status)}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-ink-500">{o.paymentStatus}</td>
                  <td className="py-3 font-semibold text-ink-900">{formatCurrency(o.totalPrice)}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-400">No orders yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function AlertRow({ icon: Icon, label, value, variant }) {
  const flag = variant === 'warning' ? value > 0 : value > 0
  return (
    <div className="flex items-center justify-between rounded-xl bg-cream-50 px-4 py-3">
      <div className="flex items-center gap-3">
        <Icon className="h-4.5 w-4.5 text-ink-500" />
        <span className="text-sm text-ink-700">{label}</span>
      </div>
      <span className={`text-sm font-bold ${flag ? 'text-amber-600' : 'text-mint-600'}`}>{value}</span>
    </div>
  )
}
