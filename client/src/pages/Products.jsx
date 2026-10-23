import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react'
import api from '../lib/api'
import ProductGrid from '../components/ProductGrid'
import Badge from '../components/ui/Badge'
import ErrorState from '../components/ui/ErrorState'
import { CATEGORY_LABELS, SKIN_TYPE_LABELS, CONCERN_LABELS } from '../lib/utils'

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS)
const SKIN_TYPE_OPTIONS = Object.entries(SKIN_TYPE_LABELS)
const CONCERN_OPTIONS = Object.entries(CONCERN_LABELS)

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'best', label: 'Most Popular' },
]

const PRICE_RANGES = [
  { label: 'Under ₹500', min: 0, max: 500 },
  { label: '₹500 – ₹1,000', min: 500, max: 1000 },
  { label: '₹1,000 – ₹2,000', min: 1000, max: 2000 },
  { label: '₹2,000+', min: 2000, max: Infinity },
]

const effectivePrice = (p) => (p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price)

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')
  const debounceRef = useRef(null)

  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const skinType = searchParams.get('skinType') || ''
  const concern = searchParams.get('concern') || ''
  const selectedPrice = searchParams.get('price') || ''
  const sort = searchParams.get('sort') || 'newest'

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(false)
      const params = {}
      if (search) params.search = search
      if (category) params.category = category
      if (skinType) params.skinType = skinType
      if (concern) params.concern = concern
      try {
        const res = await api.get('/api/products', { params })
        setProducts(res.data.products || [])
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [search, category, skinType, concern])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const debouncedSearch = useCallback((value) => {
    setSearchInput(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      updateParam('search', value)
    }, 400)
  }, [searchParams, setSearchParams])

  const clearFilters = () => setSearchParams({}, { replace: true })

  const filtered = useMemo(() => {
    let list = products
    if (selectedPrice) {
      const range = PRICE_RANGES.find((r) => r.label === selectedPrice)
      if (range) {
        list = list.filter((p) => {
          const price = effectivePrice(p)
          return price >= range.min && price <= (range.max === Infinity ? Infinity : range.max)
        })
      }
    }
    if (sort === 'price-low') list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b))
    if (sort === 'price-high') list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a))
    if (sort === 'best') list = [...list].sort((a, b) => (b.stock > 0) - (a.stock > 0))
    return list
  }, [products, selectedPrice, sort])

  const activeFilterCount =
    [search, category, skinType, concern, selectedPrice].filter(Boolean).length

  return (
    <div className="container-app-lg py-8 lg:py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
          All Products
        </h1>
        <p className="mt-2 text-ink-500">
          Clean, effective skincare for every skin type and concern.
        </p>
      </div>

      {/* Search + sort toolbar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={searchInput}
            onChange={(e) => debouncedSearch(e.target.value)}
            placeholder="Search by name, brand…"
            aria-label="Search products"
            className="btn-focus h-11 w-full rounded-full border border-cream-300 bg-white pl-10 pr-10 text-sm text-ink-900 placeholder:text-ink-400 focus:border-blush-400 focus:ring-2 focus:ring-blush-200"
          />
          {search && (
            <button
              onClick={() => { setSearchInput(''); updateParam('search', '') }}
              aria-label="Clear search"
              className="btn-focus absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          onClick={() => setFiltersOpen(true)}
          className="btn-focus inline-flex h-11 items-center gap-2 rounded-full border border-cream-300 bg-white px-4 text-sm font-medium text-ink-700 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blush-600 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="sort" className="sr-only">
            Sort products
          </label>
          <div className="relative">
            <select
              id="sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="btn-focus h-11 appearance-none rounded-full border border-cream-300 bg-white pl-4 pr-9 text-sm font-medium text-ink-700 focus:border-blush-400"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar (desktop) */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <SidebarFilters
            searchParams={searchParams}
            updateParam={updateParam}
            clearFilters={clearFilters}
            activeCount={activeFilterCount}
          />
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-ink-500">
              {loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`}
            </p>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="btn-focus inline-flex items-center gap-1 text-sm font-medium text-blush-700 hover:text-blush-800"
              >
                <X className="h-3.5 w-3.5" /> Clear all
              </button>
            )}
          </div>

          {error ? (
            <ErrorState
              title="Couldn't load products"
              message="Please check your connection and try again."
              onRetry={() => window.location.reload()}
            />
          ) : (
            <ProductGrid products={filtered} loading={loading} count={8} />
          )}
        </div>
      </div>

      <MobileFilters
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        searchParams={searchParams}
        updateParam={updateParam}
        clearFilters={clearFilters}
        activeCount={activeFilterCount}
      />
    </div>
  )
}

function FilterGroup({ title, children }) {
  return (
    <div className="border-b border-cream-200 py-5 first:pt-0 last:border-0">
      <h3 className="mb-3 text-sm font-semibold text-ink-900">{title}</h3>
      {children}
    </div>
  )
}

function FilterCheck({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`btn-focus flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
        active ? 'bg-blush-50 font-medium text-blush-700' : 'text-ink-600 hover:bg-cream-100'
      }`}
    >
      {label}
      {active && <span className="h-1.5 w-1.5 rounded-full bg-blush-600" />}
    </button>
  )
}

function SidebarFilters({ searchParams, updateParam, clearFilters, activeCount }) {
  const category = searchParams.get('category') || ''
  const skinType = searchParams.get('skinType') || ''
  const concern = searchParams.get('concern') || ''
  const selectedPrice = searchParams.get('price') || ''

  return (
    <div className="sticky top-24">
      <div className="rounded-2xl border border-cream-200 bg-white px-5 py-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-ink-900">
            <SlidersHorizontal className="h-4.5 w-4.5 text-blush-600" /> Filters
          </h2>
          {activeCount > 0 && (
            <button onClick={clearFilters} className="btn-focus text-xs font-medium text-blush-700 hover:text-blush-800">
              Reset
            </button>
          )}
        </div>

        <FilterGroup title="Category">
          <div className="space-y-0.5">
            <FilterCheck label="All" active={!category} onClick={() => updateParam('category', '')} />
            {CATEGORY_OPTIONS.map(([key, label]) => (
              <FilterCheck key={key} label={label} active={category === key} onClick={() => updateParam('category', key)} />
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="Skin Type">
          <div className="space-y-0.5">
            <FilterCheck label="All" active={!skinType} onClick={() => updateParam('skinType', '')} />
            {SKIN_TYPE_OPTIONS.map(([key, label]) => (
              <FilterCheck key={key} label={label} active={skinType === key} onClick={() => updateParam('skinType', key)} />
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="Concern">
          <div className="space-y-0.5">
            <FilterCheck label="All" active={!concern} onClick={() => updateParam('concern', '')} />
            {CONCERN_OPTIONS.map(([key, label]) => (
              <FilterCheck key={key} label={label} active={concern === key} onClick={() => updateParam('concern', key)} />
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="Price">
          <div className="space-y-0.5">
            {PRICE_RANGES.map((range) => (
              <FilterCheck
                key={range.label}
                label={range.label}
                active={selectedPrice === range.label}
                onClick={() => updateParam('price', selectedPrice === range.label ? '' : range.label)}
              />
            ))}
          </div>
        </FilterGroup>
      </div>
    </div>
  )
}

function MobileFilters({ open, onClose, searchParams, updateParam, clearFilters, activeCount }) {
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: open ? 0 : '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed inset-y-0 right-0 z-[60] flex w-[85%] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
      aria-hidden={!open}
    >
      <div className="flex items-center justify-between border-b border-cream-200 px-5 py-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-ink-900">
          <SlidersHorizontal className="h-4.5 w-4.5 text-blush-600" /> Filters
          {activeCount > 0 && <Badge variant="blush">{activeCount}</Badge>}
        </h2>
        <button onClick={onClose} aria-label="Close filters" className="btn-focus flex h-9 w-9 items-center justify-center rounded-full hover:bg-cream-100">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-2">
        <div className="mb-4 flex justify-end">
          <button onClick={clearFilters} className="btn-focus text-sm font-medium text-blush-700">
            Reset all
          </button>
        </div>
        <SidebarFilters searchParams={searchParams} updateParam={updateParam} clearFilters={clearFilters} activeCount={activeCount} />
      </div>
      <div className="border-t border-cream-200 p-4">
        <button
          onClick={onClose}
          className="btn-focus h-12 w-full rounded-full bg-ink-900 text-sm font-medium text-white hover:bg-blush-600"
        >
          Show results
        </button>
      </div>
    </motion.div>
  )
}
