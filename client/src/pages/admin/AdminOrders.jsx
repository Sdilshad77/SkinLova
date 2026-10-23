import { useState, useEffect } from 'react'
import { Ban, ChevronDown, Search, ShoppingBag } from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { formatCurrency, formatDate, ORDER_STATUS_LABELS } from '../../lib/utils'
import { orderStatusColor } from '../../lib/adminUtils'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'

const STATUS_FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/orders')
      setOrders(res.data.orders || [])
    } catch {
      toast.error('Could not load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const updateStatus = async (order, status) => {
    if (status === order.status) return
    try {
      const res = await api.put(`/api/admin/orders/${order._id}/status`, { status })
      toast.success(`Order marked as ${status}`)
      setOrders((prev) => prev.map((o) => (o._id === order._id ? res.data.order : o)))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status')
    }
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      const res = await api.put(`/api/admin/orders/${cancelTarget._id}/cancel`)
      toast.success('Order cancelled')
      setOrders((prev) => prev.map((o) => (o._id === cancelTarget._id ? res.data.order : o)))
      setCancelTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order')
    } finally {
      setCancelling(false)
    }
  }

  const filtered = orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false
    if (search) {
      const q = search.toLowerCase()
      const match =
        o._id.toLowerCase().includes(q) ||
        (o.user?.name || '').toLowerCase().includes(q) ||
        (o.user?.email || '').toLowerCase().includes(q)
      if (!match) return false
    }
    return true
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, customer…"
            className="btn-focus h-10 w-full rounded-full border border-cream-300 bg-white pl-9 pr-4 text-sm focus:border-blush-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="btn-focus h-10 appearance-none rounded-full border border-cream-300 bg-white px-4 pr-8 text-sm font-medium text-ink-700 focus:border-blush-400"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23938884' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 12px center',
          }}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUS_FLOW.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
          ))}
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-6">
          <EmptyState
            icon={ShoppingBag}
            title={orders.length === 0 ? 'No orders yet' : 'No matching orders'}
            description={orders.length === 0 ? 'Customer orders will appear here.' : 'Try adjusting your search or filter.'}
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-50 text-left text-xs uppercase tracking-wider text-ink-400">
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o._id} className="border-b border-cream-100 last:border-0 hover:bg-cream-50/50">
                    <td className="px-4 py-3 font-mono text-xs text-ink-500">#{o._id.slice(-8)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink-900">{o.user?.name || 'Guest'}</p>
                      <p className="text-xs text-ink-400">{o.user?.email || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3 text-ink-700">{o.products?.length || 0}</td>
                    <td className="px-4 py-3 font-semibold text-ink-900">{formatCurrency(o.totalPrice)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={o.paymentStatus === 'paid' ? 'mint' : o.paymentStatus === 'pending' ? 'warning' : 'danger'}>
                        {o.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {o.status === 'cancelled' ? (
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${orderStatusColor('cancelled')}`}>
                          Cancelled
                        </span>
                      ) : (
                        <div className="relative">
                          <select
                            value={o.status}
                            onChange={(e) => updateStatus(o, e.target.value)}
                            className={`btn-focus h-8 appearance-none rounded-full border-0 pl-3 pr-7 text-xs font-medium focus:outline-none ${orderStatusColor(o.status)}`}
                            aria-label="Update order status"
                          >
                            {STATUS_FLOW.map((s) => (
                              <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {o.status !== 'cancelled' && !['shipped', 'delivered'].includes(o.status) && (
                        <button
                          onClick={() => setCancelTarget(o)}
                          className="btn-focus inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-danger-600 hover:bg-danger-50"
                        >
                          <Ban className="h-3.5 w-3.5" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel order?" size="sm">
        {cancelTarget && (
          <>
            <p className="text-sm text-ink-600">
              Cancel order #{cancelTarget._id.slice(-8)} for {cancelTarget.user?.name || 'this customer'}?
              {cancelTarget.paymentStatus === 'paid' && ' A refund will be initiated.'}
            </p>
            <div className="mt-6 flex gap-3">
              <Button variant="danger" className="flex-1" loading={cancelling} onClick={handleCancel}>
                Cancel Order
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setCancelTarget(null)}>
                Keep
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}