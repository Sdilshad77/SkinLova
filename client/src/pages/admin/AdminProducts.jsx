import { useState, useEffect } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { formatCurrency, CATEGORY_LABELS, discountPercent } from '../../lib/utils'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { Package } from 'lucide-react'

const CATEGORIES = Object.keys(CATEGORY_LABELS)

const emptyForm = {
  name: '',
  brand: '',
  description: '',
  category: 'cleanser',
  price: '',
  discountPrice: '',
  stock: '',
  skinTypes: [],
  concerns: [],
  ingredients: '',
  suitableFor: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageFiles, setImageFiles] = useState([])
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/products')
      setProducts(res.data.products || [])
    } catch {
      toast.error('Could not load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setImageFiles([])
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({
      name: p.name,
      brand: p.brand,
      description: p.description,
      category: p.category,
      price: String(p.price ?? ''),
      discountPrice: p.discountPrice ? String(p.discountPrice) : '',
      stock: String(p.stock ?? ''),
      skinTypes: p.skinTypes || [],
      concerns: p.concerns || [],
      ingredients: (p.ingredients || []).join(', '),
      suitableFor: p.suitableFor || '',
    })
    setImageFiles([])
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        const fd = new FormData()
        fd.append('name', form.name)
        fd.append('brand', form.brand)
        fd.append('description', form.description)
        fd.append('category', form.category)
        fd.append('price', form.price)
        fd.append('discountPrice', form.discountPrice ? form.discountPrice : '')
        fd.append('stock', form.stock)
        fd.append('skinTypes', JSON.stringify(form.skinTypes))
        fd.append('concerns', JSON.stringify(form.concerns))
        fd.append('ingredients', JSON.stringify(form.ingredients.split(',').map((s) => s.trim()).filter(Boolean)))
        fd.append('suitableFor', form.suitableFor)
        imageFiles.forEach((file) => fd.append('images', file))
        await api.put(`/api/products/${editing._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        toast.success('Product updated')
      } else {
        const fd = new FormData()
        fd.append('name', form.name)
        fd.append('brand', form.brand)
        fd.append('description', form.description)
        fd.append('category', form.category)
        fd.append('price', form.price)
        if (form.discountPrice) fd.append('discountPrice', form.discountPrice)
        fd.append('stock', form.stock)
        fd.append('skinTypes', JSON.stringify(form.skinTypes))
        fd.append('concerns', JSON.stringify(form.concerns))
        fd.append('ingredients', JSON.stringify(form.ingredients.split(',').map((s) => s.trim()).filter(Boolean)))
        fd.append('suitableFor', form.suitableFor)
        imageFiles.forEach((file) => fd.append('images', file))
        await api.post('/api/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        toast.success('Product created')
      }
      setModalOpen(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/api/products/${deleteTarget._id}`)
      toast.success('Product removed')
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id))
      setDeleteTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete product')
    } finally {
      setDeleting(false)
    }
  }

  const toggleSkinType = (st) => {
    setForm((f) => ({
      ...f,
      skinTypes: f.skinTypes.includes(st) ? f.skinTypes.filter((x) => x !== st) : [...f.skinTypes, st],
    }))
  }

  const filtered = products.filter((p) => {
    if (!search) return true
    const q = search.toLowerCase()
    return p.name.toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q)
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="btn-focus h-10 w-full rounded-full border border-cream-300 bg-white pl-9 pr-4 text-sm focus:border-blush-400"
          />
        </div>
        <div className="ml-auto">
          <Button size="sm" icon={Plus} onClick={openCreate}>Add Product</Button>
        </div>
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
            icon={Package}
            title={products.length === 0 ? 'No products yet' : 'No matching products'}
            description={products.length === 0 ? 'Add your first product to get started.' : 'Try a different search.'}
            actionLabel={products.length === 0 ? 'Add Product' : undefined}
            onAction={products.length === 0 ? openCreate : undefined}
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-50 text-left text-xs uppercase tracking-wider text-ink-400">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const discount = discountPercent(p.price, p.discountPrice)
                  return (
                    <tr key={p._id} className="border-b border-cream-100 last:border-0 hover:bg-cream-50/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-10 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                            {p.images?.[0] ? (
                              <img src={p.images[0]} alt="" className="h-full w-full object-contain p-0.5" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush-100 to-cream-200 text-[9px] font-semibold text-blush-700">
                                SL
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-medium text-ink-900">{p.name}</p>
                            <p className="text-xs text-ink-400">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-500">{CATEGORY_LABELS[p.category] || p.category}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink-900">{formatCurrency(p.discountPrice || p.price)}</p>
                        {discount > 0 && <p className="text-xs text-ink-400 line-through">{formatCurrency(p.price)}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.stock === 0 ? 'danger' : p.stock <= 5 ? 'warning' : 'mint'}>
                          {p.stock}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.isActive ? 'mint' : 'danger'}>{p.isActive ? 'Active' : 'Hidden'}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEdit(p)}
                            aria-label="Edit product"
                            className="btn-focus flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-cream-100 hover:text-ink-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            aria-label="Delete product"
                            className="btn-focus flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-danger-50 hover:text-danger-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add Product'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Product name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Brand" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="btn-focus w-full rounded-xl border border-cream-300 bg-white px-4 py-3 text-sm focus:border-blush-400 focus:ring-2 focus:ring-blush-200"
              placeholder="Describe the product…"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="btn-focus h-11 w-full rounded-xl border border-cream-300 bg-white px-3 text-sm focus:border-blush-400"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <Input label="Price (₹)" type="number" required min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Input label="Discount price (₹)" type="number" min="0" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Stock" type="number" min="0" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            <Input label="Ingredients (comma separated)" value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink-700">Skin types</p>
            <div className="flex flex-wrap gap-2">
              {['oily', 'dry', 'combination', 'normal', 'sensitive'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => toggleSkinType(st)}
                  className={`btn-focus rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    form.skinTypes.includes(st)
                      ? 'border-blush-500 bg-blush-50 font-medium text-blush-700'
                      : 'border-cream-300 text-ink-500 hover:border-blush-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">
              Images (up to 5){editing ? ' — uploading replaces current images' : ''}
            </label>
            {editing && editing.images?.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {editing.images.slice(0, 5).map((img, i) => (
                  <div key={i} className="h-14 w-14 overflow-hidden rounded-lg border border-cream-200 bg-white">
                    <img src={img} alt="" className="h-full w-full object-contain p-0.5" />
                  </div>
                ))}
              </div>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => setImageFiles([...e.target.files])}
              className="block w-full text-sm text-ink-500 file:mr-4 file:rounded-full file:border-0 file:bg-blush-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-blush-700 hover:file:bg-blush-100"
            />
            {imageFiles.length > 0 && (
              <p className="mt-1.5 text-xs text-ink-400">{imageFiles.length} image(s) selected</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={saving} className="flex-1">
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete product?" size="sm">
        {deleteTarget && (
          <>
            <p className="text-sm text-ink-600">
              Remove <span className="font-semibold text-ink-900">{deleteTarget.name}</span> from the store? This hides it from customers.
            </p>
            <div className="mt-6 flex gap-3">
              <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDelete}>
                Delete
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