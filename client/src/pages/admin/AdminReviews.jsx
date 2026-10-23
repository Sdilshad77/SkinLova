import { useState, useEffect } from 'react'
import { Trash2, Search } from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import Rating from '../../components/ui/Rating'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import { MessageSquare } from 'lucide-react'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/reviews')
      setReviews(res.data.reviews || [])
    } catch {
      toast.error('Could not load reviews')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/api/admin/reviews/${deleteTarget._id}`)
      toast.success('Review deleted')
      setReviews((prev) => prev.filter((r) => r._id !== deleteTarget._id))
      setDeleteTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete review')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = reviews.filter((r) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      (r.comment || '').toLowerCase().includes(q) ||
      (r.user?.name || '').toLowerCase().includes(q) ||
      (r.product?.name || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-5">
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reviews…"
          className="btn-focus h-10 w-full rounded-full border border-cream-300 bg-white pl-9 pr-4 text-sm focus:border-blush-400"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-6">
          <EmptyState
            icon={MessageSquare}
            title={reviews.length === 0 ? 'No reviews yet' : 'No matching reviews'}
            description={
              reviews.length === 0
                ? 'Customer reviews will appear here.'
                : 'Try a different search.'
            }
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-50 text-left text-xs uppercase tracking-wider text-ink-400">
                  <th className="px-4 py-3 font-medium">Reviewer</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Rating</th>
                  <th className="px-4 py-3 font-medium">Comment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r._id} className="border-b border-cream-100 last:border-0 hover:bg-cream-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush-100 text-xs font-semibold text-blush-700">
                          {r.user?.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                        <div>
                          <p className="font-medium text-ink-900">{r.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-ink-400">{r.user?.email || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-1 font-medium text-ink-900">{r.product?.name}</p>
                      <p className="text-xs text-ink-400">{r.product?.brand}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Rating value={r.rating} size={13} showLabel={false} />
                    </td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-2 max-w-[240px] text-ink-600">{r.comment}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={r.rating >= 4 ? 'mint' : r.rating === 3 ? 'warning' : 'danger'}>
                        {r.rating >= 4 ? 'Positive' : r.rating === 3 ? 'Neutral' : 'Negative'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <button
                          onClick={() => setDeleteTarget(r)}
                          aria-label="Delete review"
                          className="btn-focus flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-danger-50 hover:text-danger-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete review?" size="sm">
        {deleteTarget && (
          <>
            <div className="rounded-xl bg-cream-50 p-4">
              <Rating value={deleteTarget.rating} size={13} showLabel={false} />
              <p className="mt-2 text-sm italic text-ink-600">“{deleteTarget.comment}”</p>
            </div>
            <p className="mt-4 text-sm text-ink-600">This will permanently remove the review.</p>
            <div className="mt-6 flex gap-3">
              <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDelete}>
                Delete Review
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}