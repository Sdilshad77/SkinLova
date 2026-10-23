import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Camera, ShieldCheck, Sparkles, RefreshCcw, ImagePlus, ScanFace, X, SwitchCamera, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'

const privacyPoints = [
  'Your photo is used only for analysis and never shared.',
  'We never identify you personally from the image.',
  'Images are stored securely and can be deleted anytime.',
]

export default function SkinAnalysis() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const fileRef = useRef(null)

  const handleFile = useCallback((file) => {
    if (!file) return
    if (file.type && !file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file')
      return
    }
    setImage(file)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)
  }, [])

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files?.[0])
  }

  const openCamera = () => {
    if (cameraOpen) return
    if (!navigator.mediaDevices?.getUserMedia) {
      document.getElementById('camera-input')?.click()
      return
    }
    setCameraOpen(true)
  }

  const handleAnalyze = async () => {
    if (!image) {
      toast.error('Please upload a face image first')
      return
    }
    if (!isAuthenticated) {
      toast.error('Please login to analyze your skin')
      navigate('/login', { state: { from: '/analysis' } })
      return
    }
    setAnalyzing(true)
    const formData = new FormData()
    formData.append('faceImage', image)
    try {
      const res = await api.post('/api/skin-analysis', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      })
      toast.success('Analysis complete!')
      navigate(`/analysis/result/${res.data.analysis._id}`, { state: { fresh: true } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Please try another image.')
      setAnalyzing(false)
    }
  }

  if (analyzing) {
    return <AnalyzingOverlay image={preview} onCancel={() => setAnalyzing(false)} />
  }

  return (
    <div className="container-app max-w-3xl py-10 lg:py-16">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blush-700">
          <Sparkles className="h-3.5 w-3.5" /> AI Skin Analysis
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink-900 sm:text-4xl text-balance">
          Let AI read your skin in seconds
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-ink-500">
          Upload a clear, well-lit, makeup-free close-up for the most accurate
          analysis of your skin type, concerns and health.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-10"
      >
        {!preview ? (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => document.getElementById('browse-input')?.click()}
            className={`relative flex min-h-[360px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-white p-8 text-center transition-all ${
              dragOver ? 'border-blush-500 bg-blush-50/40' : 'border-cream-300 hover:border-blush-400'
            }`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') document.getElementById('browse-input')?.click()
            }}
            aria-label="Upload a face image"
          >
            <input
              ref={fileRef}
              id="browse-input"
              type="file"
              accept="image/*"
              className="visually-hidden-input"
              onChange={(e) => {
                handleFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <motion.div
              animate={{ y: dragOver ? -6 : 0 }}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-blush-100 text-blush-600"
            >
              <ImagePlus className="h-9 w-9" />
            </motion.div>
            <h2 className="mt-6 text-lg font-semibold text-ink-900">
              {dragOver ? 'Drop your image here' : 'Drag & drop your photo'}
            </h2>
            <p className="mt-1.5 text-sm text-ink-500">
              or click to browse. JPG or PNG, up to 10MB.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3" onClick={(e) => e.stopPropagation()}>
              <label
                htmlFor="browse-input"
                className="btn-focus inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-blush-600 px-4 text-sm font-medium tracking-tight text-white shadow-sm shadow-blush-600/20 transition-all duration-200 hover:bg-blush-700 active:scale-[0.98] select-none"
              >
                <Upload className="h-4 w-4" />
                Choose Photo
              </label>
              <button
                type="button"
                onClick={openCamera}
                className="btn-focus inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-cream-300 bg-white px-5 text-sm font-medium tracking-tight text-ink-900 transition-all duration-200 hover:border-blush-300 hover:text-blush-700 active:scale-[0.98] select-none"
              >
                <Camera className="h-4 w-4" />
                Take a Photo
              </button>
              <input
                id="camera-input"
                type="file"
                accept="image/*"
                capture="environment"
                className="visually-hidden-input"
                onChange={(e) => {
                  handleFile(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="overflow-hidden rounded-3xl border border-cream-200 bg-white"
          >
            <div className="flex flex-col items-center justify-center gap-6 p-8 sm:flex-row">
              <div className="aspect-square w-full max-w-xs overflow-hidden rounded-2xl bg-cream-100">
                <img src={preview} alt="Your skin analysis preview" className="h-full w-full object-cover" />
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-lg font-semibold text-ink-900">Looks good! Ready to analyze?</h2>
                <p className="mt-1.5 text-sm text-ink-500">
                  Our AI will detect your skin type, visible concerns and health score.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                  <Button size="lg" icon={ScanFace} onClick={handleAnalyze}>
                    Analyze My Skin
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    icon={RefreshCcw}
                    onClick={() => {
                      setImage(null)
                      setPreview(null)
                    }}
                  >
                    Choose Another
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 border-t border-cream-200 bg-cream-50 px-4 py-3 text-xs text-ink-400">
              <ShieldCheck className="h-4 w-4 text-mint-600" />
              Your photo is used only for analysis and never shared.
            </div>
          </motion.div>
        )}

        {/* Privacy */}
        <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-6">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <ShieldCheck className="h-4.5 w-4.5 text-mint-600" /> Your privacy matters
          </h3>
          <ul className="mt-3 space-y-2">
            {privacyPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-ink-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                {point}
              </li>
            ))}
          </ul>
          {!isAuthenticated && (
            <p className="mt-4 rounded-xl bg-blush-50 px-4 py-3 text-sm text-blush-800">
              <Link to="/login" className="font-semibold underline">Login</Link> to save your analysis history and get personalized product recommendations.
            </p>
          )}
        </div>
      </motion.div>

      {cameraOpen && (
        <CameraModal
          onClose={() => setCameraOpen(false)}
          onCapture={(file) => {
            handleFile(file)
            setCameraOpen(false)
          }}
          onNativeFallback={() => {
            setCameraOpen(false)
            document.getElementById('camera-input')?.click()
          }}
          onBrowse={() => {
            setCameraOpen(false)
            document.getElementById('browse-input')?.click()
          }}
        />
      )}
    </div>
  )
}

function AnalyzingOverlay({ image, onCancel }) {
  const [stage, setStage] = useState(0)
  const stages = [
    'Analyzing your skin…',
    'Detecting visible concerns…',
    'Preparing your personalized routine…',
  ]

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStage((s) => (s < stages.length - 1 ? s + 1 : s))
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [stage, stages.length])

  return (
    <div className="container-app flex min-h-[70vh] flex-col items-center justify-center py-16">
      <div className="relative mx-auto mb-10 flex h-48 w-48 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-blush-100" />
        <div className="absolute inset-2 rounded-full border-4 border-blush-200" />
        <div className="absolute inset-4 overflow-hidden rounded-full bg-gradient-to-br from-blush-100 to-cream-200">
          {image && <img src={image} alt="" className="h-full w-full object-cover opacity-70" />}
        </div>
        {/* scan line */}
        <motion.div
          className="absolute inset-4 rounded-full overflow-hidden"
          aria-hidden="true"
        >
          <div className="relative h-full w-full">
            <motion.div
              animate={{ top: ['0%', '92%', '0%'] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
              className="absolute left-2 right-2 h-8 rounded-full bg-gradient-to-b from-transparent via-blush-400/40 to-transparent"
            />
          </div>
        </motion.div>
        {/* corner dots */}
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="absolute h-2 w-2 rounded-full bg-blush-500 animate-pulse-dot"
            style={
              i === 0 ? { top: 0, left: '45%' } :
              i === 1 ? { top: '45%', right: 0 } :
              i === 2 ? { bottom: 0, left: '45%' } :
              { top: '45%', left: 0 }
            }
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.h2
          key={stage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="text-center text-lg font-semibold text-ink-900 sm:text-xl"
        >
          {stages[stage]}
        </motion.h2>
      </AnimatePresence>

      <StepProgress stage={stage} stages={stages} />

      <button
        onClick={onCancel}
        className="btn-focus mt-10 text-sm text-ink-400 underline-offset-2 hover:text-ink-700 hover:underline"
      >
        Cancel analysis
      </button>
    </div>
  )
}

function StepProgress({ stage, stages }) {
  return (
    <div className="mt-8 w-full max-w-sm">
      <div className="flex items-center justify-between">
        {stages.map((s, i) => (
          <span
            key={s}
            className={`h-2 flex-1 rounded-full transition-colors duration-500 ${i < stage ? 'bg-blush-400' : i === stage ? 'bg-blush-600' : 'bg-cream-200'} ${i > 0 ? 'ml-2' : ''}`}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-ink-400">
        Please keep this page open. This usually takes about 15–30 seconds.
      </p>
    </div>
  )
}

function CameraModal({ onCapture, onClose, onNativeFallback, onBrowse }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [facing, setFacing] = useState('environment')
  const [error, setError] = useState(null)
  const [errorCode, setErrorCode] = useState(null)

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(async () => {
    setError(null)
    setErrorCode(null)
    stopStream()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })
      streamRef.current = stream
      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        try {
          await video.play()
        } catch {
          /* muted autoplay rarely rejects; ignore and let the stream still show */
        }
      }
    } catch (err) {
      setErrorCode(err?.name || 'unknown')
      setError(true)
    }
  }, [facing, stopStream])

  useEffect(() => {
    start()
    return stopStream
  }, [start, stopStream])

  const capture = () => {
    const video = videoRef.current
    if (!video || video.videoWidth === 0) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob((blob) => {
      if (!blob) return
      const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' })
      onCapture(file)
    }, 'image/jpeg', 0.92)
  }

  const errorMessage =
    errorCode === 'NotAllowedError' || errorCode === 'PermissionDeniedError'
      ? 'Camera permission was denied. Allow camera access for this site in your browser settings, or choose a photo instead.'
      : errorCode === 'NotFoundError' || errorCode === 'DevicesNotFoundError'
        ? 'No camera was found on this device, or the camera is turned off. You can choose a photo instead.'
        : errorCode === 'NotReadableError' || errorCode === 'TrackStartError'
          ? 'The camera is already in use by another app. Close it and try again, or choose a photo instead.'
          : "The camera couldn't be started. Make sure you're opening this site over HTTPS, or choose a photo instead."

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/80 p-4" role="dialog" aria-modal="true">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-3xl bg-ink-900 shadow-2xl" style={{ maxHeight: 'min(92vh, 640px)' }}>
        <div className="flex shrink-0 items-center justify-between px-5 py-3 text-white">
          <p className="text-sm font-semibold">Take a photo</p>
          <button type="button" onClick={onClose} className="btn-focus rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white" aria-label="Close camera">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-1 px-6 pb-8 pt-6 text-center text-white">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <p className="mt-2 text-sm text-white/90">{errorMessage}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onBrowse}
                className="btn-focus inline-flex h-11 items-center justify-center gap-2 rounded-full bg-blush-600 px-5 text-sm font-medium text-white transition-all hover:bg-blush-700 active:scale-[0.98]"
              >
                <Upload className="h-4 w-4" />
                Choose a photo instead
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-5 text-sm font-medium text-white transition-all hover:bg-white/10 active:scale-[0.98]"
              >
                Close
              </button>
            </div>
            <button
              type="button"
              onClick={onNativeFallback}
              className="btn-focus mt-3 text-xs text-white/50 underline-offset-2 hover:text-white/80 hover:underline"
            >
              Try the native camera app
            </button>
          </div>
        ) : (
          <div className="relative h-[55vh] max-h-[480px] overflow-hidden bg-black">
            <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
              className="btn-focus absolute right-3 top-3 rounded-full bg-ink-900/60 p-2.5 text-white transition-colors hover:bg-ink-900/80"
              aria-label="Switch camera"
            >
              <SwitchCamera className="h-5 w-5" />
            </button>
          </div>
        )}

        {!error && (
          <div className="flex shrink-0 items-center justify-center gap-6 px-6 py-5">
            <button
              type="button"
              onClick={capture}
              className="btn-focus flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/20 transition-all hover:bg-white/30 active:scale-95"
              aria-label="Capture photo"
            >
              <span className="h-12 w-12 rounded-full bg-white" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
