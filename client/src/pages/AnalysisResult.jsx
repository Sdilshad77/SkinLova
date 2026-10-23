import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Droplets,
  Heart,
  Sun,
  Moon,
  Sparkles,
  Info,
  ListChecks,
  Star,
  Gauge,
  ScanFace,
} from 'lucide-react'
import api from '../lib/api'
import {
  SKIN_TYPE_LABELS,
  SKIN_TYPE_DETAILS,
  CONCERN_LABELS,
  FACE_SHAPE_LABELS,
  formatCurrency,
} from '../lib/utils'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { FullPageLoader } from '../components/ui/Loader'
import ErrorState from '../components/ui/ErrorState'
import { ProductGridSkeleton } from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

export default function AnalysisResult() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [recommended, setRecommended] = useState(null)
  const [recLoading, setRecLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const res = await api.get(`/api/skin-analysis/${id}`)
        setAnalysis(res.data.analysis)
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const loadRecommended = useCallback(async () => {
    setRecLoading(true)
    try {
      const res = await api.get(`/api/products/recommended/${id}`)
      setRecommended(res.data)
    } catch {
      setRecommended(null)
    } finally {
      setRecLoading(false)
    }
  }, [id])

  useEffect(() => {
    if (!loading && analysis) {
      loadRecommended()
    }
  }, [loading, analysis, loadRecommended])

  if (loading) return <FullPageLoader label="Loading your analysis…" />

  if (error || !analysis) {
    return (
      <div className="container-app py-16">
        <ErrorState
          title="Analysis not found"
          message="We couldn't find this analysis result."
          onRetry={() => navigate('/analysis')}
        />
      </div>
    )
  }

  return (
    <div className="container-app-lg py-8 lg:py-12">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blush-600">
            <Sparkles className="h-4 w-4" /> Your Skin Analysis
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            Here's what your skin is telling you
          </h1>
        </div>
        <Link to="/analysis">
          <Button variant="secondary" icon={ScanFace}>New Analysis</Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left image */}
        <div className="lg:row-span-2">
          <div className="sticky top-24 overflow-hidden rounded-3xl border border-cream-200 bg-white p-4">
            <div className="overflow-hidden rounded-2xl bg-cream-100">
              {analysis.imageUrl ? (
                <img src={analysis.imageUrl} alt="Analyzed face" className="aspect-[4/5] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-blush-100 to-cream-200 text-blush-700">
                  <ScanFace className="h-12 w-12" />
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between px-1">
              <div>
                <p className="text-sm font-semibold text-ink-900">Analysis confidence</p>
                <p className="text-xs text-ink-400">Based on image clarity</p>
              </div>
              <Badge variant="blush">{analysis.confidence}%</Badge>
            </div>
          </div>
        </div>

        {/* Right: results */}
        <div className="space-y-6 lg:col-span-2">
          {/* Skin type + health */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 rounded-3xl border border-cream-200 bg-white p-6 sm:grid-cols-2 sm:p-8"
          >
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
                <Droplets className="h-4 w-4 text-blush-600" /> Skin Type
              </p>
              <div className="mt-3">
                <Badge variant="blush" className="px-3 py-1.5 text-sm">{SKIN_TYPE_LABELS[analysis.skinType] || analysis.skinType}</Badge>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">
                {SKIN_TYPE_DETAILS[analysis.skinType] || 'Your skin analysis result.'}
              </p>
            </div>
            <div className="flex flex-col justify-center">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
                <Gauge className="h-4 w-4 text-mint-600" /> Skin Health Score
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-5xl font-semibold text-ink-900">{analysis.skinHealthScore}</span>
                <span className="text-ink-400">/ 100</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-cream-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blush-400 to-mint-500 transition-all duration-1000"
                  style={{ width: `${analysis.skinHealthScore}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-400">
                An approximate, informational score — not a medical diagnosis.
              </p>
            </div>
          </motion.div>

          {/* Concerns */}
          {analysis.visibleConcerns?.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8"
            >
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                <ListChecks className="h-5 w-5 text-blush-600" /> Visible Concerns
              </h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {analysis.visibleConcerns.map((c) => (
                  <Badge key={c} variant="blush" className="px-3 py-1.5">{CONCERN_LABELS[c] || c}</Badge>
                ))}
              </div>
            </motion.div>
          )}

          {/* Observations */}
          {analysis.observations?.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8"
            >
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                <Info className="h-5 w-5 text-blush-600" /> Observations
              </h2>
              <ul className="mt-4 space-y-2.5">
                {analysis.observations.map((obs, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-ink-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blush-400" />
                    {obs}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Recommendations + routine */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <div className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                <Heart className="h-5 w-5 text-blush-600" /> Recommendations
              </h2>
              <ul className="mt-4 space-y-2.5">
                {analysis.recommendations?.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-ink-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                <Sun className="h-5 w-5 text-blush-600" /> Your Routine
              </h2>
              <div className="mt-4 space-y-4">
                <RoutineStep
                  icon={Sun}
                  title="Morning"
                  steps={analysis.routine?.morning || []}
                  accent="bg-amber-50 text-amber-600"
                />
                <RoutineStep
                  icon={Moon}
                  title="Evening"
                  steps={analysis.routine?.evening || []}
                  accent="bg-indigo-50 text-indigo-600"
                />
              </div>
            </div>
          </motion.div>

          {/* Face metrics */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                <Sparkles className="h-5 w-5 text-blush-600" /> Facial Feature Analysis
              </h2>
              {analysis.faceShape && (
                <Badge variant="default">Face shape: {FACE_SHAPE_LABELS[analysis.faceShape] || analysis.faceShape}</Badge>
              )}
            </div>
            <p className="mt-2 text-xs text-ink-400">
              Informational visual observations on features and symmetry — not a judgement of appearance.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <FeatureMetric label="Overall" value={analysis.overallFaceScore} />
              {['eyes', 'nose', 'jawline', 'skin'].map((feature) => {
                const f = analysis.features?.[feature]
                if (!f) return null
                return (
                  <div key={feature} className="rounded-2xl border border-cream-200 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold capitalize text-ink-900">{feature}</p>
                      <span className="text-sm font-bold text-ink-900">{f.score}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
                      <div className="h-full rounded-full bg-gradient-to-r from-blush-400 to-blush-600" style={{ width: `${f.score}%` }} />
                    </div>
                    {f.observation && <p className="mt-2 text-xs leading-relaxed text-ink-500">{f.observation}</p>}
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Recommended products */}
      <RecommendedProducts
        recommended={recommended}
        loading={recLoading}
      />
    </div>
  )
}

function FeatureMetric({ label, value }) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-blush-50 to-cream-100 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold capitalize text-ink-900">{label}</p>
        <span className="text-sm font-bold text-ink-900">{value}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/70">
        <div className="h-full rounded-full bg-gradient-to-r from-blush-500 to-mint-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function RoutineStep({ icon: Icon, title, steps, accent }) {
  return (
    <div className="rounded-2xl border border-cream-200 p-4">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${accent}`}>
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-sm font-semibold text-ink-900">{title}</p>
      </div>
      {steps.length ? (
        <ol className="mt-3 space-y-1.5">
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-ink-600">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream-100 text-[10px] font-semibold text-ink-500">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-ink-400">No routine steps available.</p>
      )}
    </div>
  )
}

function RecommendedProducts({ recommended, loading }) {
  const navigate = useNavigate()
  return (
    <section className="mt-14 lg:mt-16">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blush-600">
            <Star className="h-4 w-4" /> Recommended for your skin
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
            Products picked for you
          </h2>
          {recommended?.analysis && (
            <p className="mt-2 text-sm text-ink-500">
              Matched to your {SKIN_TYPE_LABELS[recommended.analysis.skinType]} skin
              {recommended.analysis.visibleConcerns?.length
                ? ` and ${recommended.analysis.visibleConcerns.map((c) => CONCERN_LABELS[c] || c).join(', ')}`
                : ''}
              .
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : recommended && recommended.products?.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {recommended.products.map(({ product, reasons }) => (
            <RecommendCard key={product._id} product={product} reasons={reasons} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ScanFace}
          title="No exact matches yet"
          description="Try analyzing again or browse the full collection for products suited to your skin."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      )}
    </section>
  )
}

function RecommendCard({ product, reasons }) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-blush-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blush-900/5">
      <div className="relative block aspect-[4/5] overflow-hidden bg-cream-100">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush-100 to-cream-200 text-blush-700" />
        )}
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-blush-600 px-2.5 py-1 text-[11px] font-semibold text-white">
          <Star className="h-3 w-3 fill-white" /> Recommended for you
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">{product.brand}</p>
        <Link to={`/products/${product._id}`} className="mt-1 line-clamp-2 text-sm font-semibold text-ink-900 hover:text-blush-700">
          {product.name}
        </Link>
        {reasons?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {reasons.slice(0, 2).map((reason) => (
              <span key={reason} className="rounded-full bg-mint-50 px-2 py-0.5 text-[11px] font-medium text-mint-700">
                {reason}
              </span>
            ))}
          </div>
        )}
        <p className="mt-2 text-base font-bold text-ink-900">
          {formatCurrency(product.discountPrice || product.price)}
        </p>
        <div className="mt-3">
          <Link to={`/products/${product._id}`} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-ink-900 text-sm font-medium text-white transition-colors hover:bg-blush-600">
            View Product
          </Link>
        </div>
      </div>
    </div>
  )
}
