import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, ChevronRight } from 'lucide-react'
import api from '../lib/api'
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS } from '../lib/utils'
import EmptyState from '../components/ui/EmptyState'
import { FullPageLoader } from '../components/ui/Loader'
import ErrorState from '../components/ui/ErrorState'
import Badge from '../components/ui/Badge'
import OrderStatusStepper from '../components/ui/OrderStatusStepper'
import { useAuth } from '../context/AuthContext'

export default function MyOrders() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const res = await api.get('/api/orders')
        setOrders(res.data.orders || [])
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isAuthenticated])

  if (!isAuthenticated) return <FullPageLoader />

  return (
    <div className="container-app-lg py-8 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">My Orders</h1>
      <p className="mt-2 text-ink-500">Track, view and manage your SkinLova orders.</p>

      <div className="mt-8">
        {loading ? (
          <FullPageLoader label="Loading your orders…" />
        ) : error ? (
          <ErrorState
            title="Couldn't load your orders"
            message="Please check your connection and try again."
            onRetry={() => window.location.reload()}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="When you place an order, it will appear here for tracking."
            actionLabel="Start Shopping"
            onAction={() => navigate('/products')}
          />
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function OrderCard({ order }) {
  const cancelled = order.status === 'cancelled'
  const firstProduct = order.products?.[0]
  const itemCount = order.products?.reduce((s, p) => s + p.quantity, 0) || 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-2xl border border-cream-200 bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-cream-50 px-5 py-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <p className="text-xs text-ink-400">Order</p>
            <Link to={`/orders/${order._id}`} className="font-semibold text-ink-900 hover:text-blush-700">
              #{order._id.slice(-8)}
            </Link>
          </div>
          <div>
            <p className="text-xs text-ink-400">Placed on</p>
            <p className="font-medium text-ink-900">{formatDateTime(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Total</p>
            <p className="font-semibold text-ink-900">{formatCurrency(order.totalPrice)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={cancelled ? 'danger' : 'mint'} dot>
            {ORDER_STATUS_LABELS[order.status] || order.status}
          </Badge>
          <Badge variant={order.paymentStatus === 'paid' ? 'mint' : 'default'}>
            {order.paymentStatus}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
        <div className="flex -space-x-3">
          {order.products?.slice(0, 4).map((item) => (
            <div
              key={item._id}
              className="h-14 w-14 overflow-hidden rounded-xl border-2 border-white bg-cream-100"
            >
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush-100 to-cream-200 text-xs font-medium text-blush-700" />
              )}
            </div>
          ))}
          {order.products?.length === 0 && (
            <div className="h-14 w-14 rounded-xl border-2 border-white bg-cream-100" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-sm font-semibold text-ink-900">
            {firstProduct?.name || 'Order'}
            {order.products?.length > 1 && ` + ${order.products.length - 1} more`}
          </p>
          <p className="text-xs text-ink-400">{itemCount} item{itemCount > 1 ? 's' : ''}</p>
          {!cancelled && <OrderStatusStepper status={order.status} />}
        </div>
        <Link to={`/orders/${order._id}`} className="btn-focus inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blush-700 hover:text-blush-800">
          View Details <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.div>
  )
}
