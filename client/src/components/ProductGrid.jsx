import ProductCard from './ProductCard'
import { ProductGridSkeleton } from './ui/Skeleton'
import EmptyState from './ui/EmptyState'
import { SearchX } from 'lucide-react'

export default function ProductGrid({ products, loading, emptyTitle, emptyDescription, count = 8 }) {
  if (loading) return <ProductGridSkeleton count={count} />

  if (!products || products.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle || 'No products found'}
        description={
          emptyDescription || 'Try adjusting your search or filters to find what you are looking for.'
        }
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  )
}
