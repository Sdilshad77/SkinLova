import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ScanFace, ChevronRight } from 'lucide-react'
import api from '../lib/api'
import { formatDate, SKIN_TYPE_LABELS, CONCERN_LABELS } from '../lib/utils'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

export default function AnalysisHistoryList({ compact = false }) {
  const navigate = useNavigate()
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await api.get('/api/skin-analysis/history')
        setAnalyses(res.data.analyses || [])
      } catch {
        setAnalyses([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-cream-200" />
        ))}
      </div>
    )
  }

  if (analyses.length === 0) {
    return (
      <EmptyState
        icon={ScanFace}
        title="No skin analyses yet"
        description="Run your first AI skin analysis to start tracking your journey."
        actionLabel="Start Analysis"
        onAction={() => navigate('/analysis')}
      />
    )
  }

  return (
    <div className="space-y-3">
      {analyses.map((a) => (
        <Link
          key={a._id}
          to={`/analysis/result/${a._id}`}
          className="btn-focus group flex items-center gap-4 rounded-2xl border border-cream-200 bg-white p-3.5 transition-all hover:border-blush-300 hover:shadow-sm"
        >
          <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-100">
            {a.imageUrl ? (
              <img src={a.imageUrl} alt="Analysis" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush-100 to-cream-200 text-blush-700">
                <ScanFace className="h-5 w-5" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blush">{SKIN_TYPE_LABELS[a.skinType] || a.skinType}</Badge>
              <Badge variant="mint">{a.skinHealthScore}/100</Badge>
            </div>
            <p className="mt-1.5 truncate text-sm text-ink-500">
              {a.visibleConcerns?.slice(0, 3).map((c) => CONCERN_LABELS[c] || c).join(', ') || 'No major concerns detected'}
            </p>
            <p className="mt-0.5 text-xs text-ink-400">{formatDate(a.createdAt)}</p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blush-600" />
        </Link>
      ))}
      {!compact && (
        <Link to="/analysis" className="block text-center text-sm font-semibold text-blush-700 hover:text-blush-800">
          Run a new analysis
        </Link>
      )}
    </div>
  )
}
