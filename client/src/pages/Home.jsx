import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  ScanFace,
  Sparkles,
  Droplets,
  Leaf,
  Sun,
  Heart,
  ArrowRight,
  Star,
  CheckCircle2,
  Microscope,
  Wand2,
  ClipboardList,
  TrendingUp,
  BrainCircuit,
  Recycle,
  Truck,
} from 'lucide-react'
import api from '../lib/api'
import Button from '../components/ui/Button'
import SectionHeading from '../components/ui/SectionHeading'
import Badge from '../components/ui/Badge'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/ui/Skeleton'
import BrandPlaceholder from '../components/BrandPlaceholder'
import { useAuth } from '../context/AuthContext'

const trustItems = [
  { icon: ScanFace, title: 'AI Skin Analysis', desc: 'Understand your exact skin type and concerns in seconds.' },
  { icon: ShieldCheck, title: 'Dermatologist-informed', desc: 'Formulas backed by science and skin experts.' },
  { icon: Leaf, title: 'Clean & cruelty-free', desc: 'Thoughtful, results-driven ingredients. Never animal tested.' },
  { icon: Truck, title: 'Free shipping', desc: 'On all orders above ₹499, delivered to your door.' },
]

const steps = [
  {
    icon: CameraIcon,
    step: '01',
    title: 'Upload a selfie',
    desc: 'Take a well-lit, makeup-free photo. We analyse only visible skin characteristics — never your identity.',
  },
  {
    icon: BrainCircuit,
    step: '02',
    title: 'AI reads your skin',
    desc: 'Our model detects your skin type, visible concerns and health score with confidence levels.',
  },
  {
    icon: ClipboardList,
    step: '03',
    title: 'Get your routine',
    desc: 'Receive a personalized morning & evening routine plus products matched to your skin.',
  },
]

const concerns = [
  { key: 'acne', label: 'Acne & Breakouts' },
  { key: 'dryness', label: 'Dryness' },
  { key: 'pigmentation', label: 'Pigmentation' },
  { key: 'dullness', label: 'Dullness' },
  { key: 'large-pores', label: 'Large Pores' },
  { key: 'fine-lines', label: 'Fine Lines' },
  { key: 'redness', label: 'Redness' },
  { key: 'uneven-skin-tone', label: 'Uneven Tone' },
]

const whyReasons = [
  { icon: Microscope, title: 'Science-first formulas', desc: 'Active ingredients at clinically effective concentrations — no hype, just results.' },
  { icon: Wand2, title: 'Personalized to you', desc: 'Your routine adapts to your skin analysis, not a one-size-fits-all template.' },
  { icon: Recycle, title: 'Sustainable & clean', desc: 'Eco-friendly packaging, recycled materials and responsibly sourced ingredients.' },
  { icon: Heart, title: 'Loved by thousands', desc: 'Trusted by a growing community of glowing, confident skin.' },
]

const testimonials = [
  {
    name: 'Ananya S.',
    role: 'Combination skin',
    initials: 'AS',
    text: 'The AI analysis pinpointed my oily zones and dry cheeks perfectly. The recommended routine changed my skin in three weeks.',
    rating: 5,
  },
  {
    name: 'Meera K.',
    role: 'Sensitive skin',
    initials: 'MK',
    text: 'Finally a brand that understands sensitive skin. No irritation, and my redness has calmed down noticeably.',
    rating: 5,
  },
  {
    name: 'Rohan D.',
    role: 'Acne-prone skin',
    initials: 'RD',
    text: 'I was skeptical about an AI skincare app, but the personalized serum recommendation cleared my breakouts faster than anything else.',
    rating: 4,
  },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const featRes = await api.get('/api/products?sort=newest')
        setFeatured(featRes.data.products || [])
      } catch {
        setFeatured([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="overflow-hidden">
      <Hero isAuthenticated={isAuthenticated} />
      <TrustStrip />
      <AISection />
      <HowItWorks />
      <ConcernsSection />
      <FeaturedProducts products={featured} loading={loading} />
      <RecommendedSection />
      <WhySkinLova />
      <Testimonials />
      <CTA />
    </div>
  )
}

function CameraIcon({ className }) {
  return <ScanFace className={className} />
}

function Hero({ isAuthenticated }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blush-50 via-cream-50 to-cream-50">
      <HeroBackdrop />
      <div className="container-app-lg relative grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge variant="blush" className="mb-5">
            <Sparkles className="h-3.5 w-3.5" /> AI-Powered Skincare
          </Badge>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] text-ink-900 sm:text-5xl lg:text-[3.4rem] text-balance">
            Understand your skin.
            <br />
            Build your <span className="italic text-blush-600">routine</span>.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-500 sm:text-lg">
            SkinLova uses AI to read your skin in seconds — then gives you a
            personalised routine and products matched to your exact needs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={isAuthenticated ? '/analysis' : '/analysis'}>
              <Button size="lg" icon={ScanFace}>
                Analyze My Skin
              </Button>
            </Link>
            <Link to="/products">
              <Button size="lg" variant="secondary" icon={ArrowRight}>
                Explore Products
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-500">
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              4.8/5 from 2,400+ reviews
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-mint-600" />
              Dermatologist-informed
            </span>
          </div>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  )
}

function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blush-200/40 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-cream-300/50 blur-3xl" />
      <div className="absolute right-1/4 top-1/3 h-40 w-40 rounded-full bg-white/60 blur-2xl" />
    </div>
  )
}

function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="relative mx-auto w-full max-w-md"
    >
      <div className="relative overflow-hidden rounded-[2.5rem] border border-white bg-gradient-to-br from-blush-100 via-cream-100 to-cream-200 shadow-2xl shadow-blush-900/10">
        <div className="relative aspect-[4/5] w-full">
          <BrandPlaceholder label="Analyze your glow" />
        </div>
        <FloatingCard className="left-4 top-10" icon={Droplets} title="Skin Health" value="86%" />
        <FloatingCard className="-left-2 bottom-24" icon={Leaf} title="Skin Type" value="Balanced" />
        <FloatingCard className="-right-2 top-1/2" icon={Sparkles} title="Personalized" value="Routine ready" accent />
      </div>
    </motion.div>
  )
}

function FloatingCard({ className = '', icon: Icon, title, value, accent }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className={`absolute z-10 flex items-center gap-3 rounded-2xl border border-white bg-white/95 px-3.5 py-2.5 shadow-lg shadow-blush-900/10 backdrop-blur ${className}`}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full ${
          accent ? 'bg-ink-900 text-white' : 'bg-blush-100 text-blush-700'
        }`}
      >
        <Icon className="h-4.5 w-4.5" />
      </span>
      <div className="text-left">
        <p className="text-[11px] text-ink-400">{title}</p>
        <p className="text-sm font-semibold text-ink-900">{value}</p>
      </div>
    </motion.div>
  )
}

function TrustStrip() {
  return (
    <section className="border-b border-cream-200 bg-white">
      <div className="container-app grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
        {trustItems.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="flex items-start gap-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600">
              <item.icon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-ink-900">{item.title}</h3>
              <p className="mt-0.5 text-[13px] leading-snug text-ink-500">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function AISection() {
  return (
    <section className="bg-cream-50 py-20 lg:py-28">
      <div className="container-app-lg">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
          >
            <SectionHeading
              align="left"
              eyebrow="AI Skin Analysis"
              title="Your skin is unique. Your routine should be too."
              description="Generic skincare advice misses what makes your skin yours. SkinLova analyses your photo with AI to detect your skin type, underlying concerns and overall health — then recommends a routine that's actually built for you."
            />
            <ul className="mt-8 space-y-3">
              {[
                'Skin type & health score in seconds',
                'Detect visible concerns like dryness or pigmentation',
                'Confidence-rated analysis, always informative',
                'Personalized morning & evening routine',
                'Products matched to your exact skin',
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-ink-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint-600" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link to="/analysis">
                <Button size="lg" icon={ScanFace}>
                  Start Your Analysis
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-3xl border border-cream-200 bg-white p-6 shadow-xl shadow-blush-900/5 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 text-blush-700">
                    <ScanFace className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink-900">Skin Analysis Result</p>
                    <p className="text-xs text-ink-400">Confidence 92%</p>
                  </div>
                </div>
                <Badge variant="mint">Healthy</Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <ScoreCard label="Skin Health" value="86" suffix="" color="bg-mint-600" />
                <ScoreCard label="Clarity" value="78" suffix="" color="bg-blush-500" />
                <ScoreCard label="Hydration" value="81" suffix="" color="bg-sky-500" />
              </div>

              <div className="mt-6 rounded-2xl bg-cream-100 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
                  Detected concerns
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="blush">Mild dry patches</Badge>
                  <Badge variant="default">Balanced T-zone</Badge>
                  <Badge variant="mint">Good hydration</Badge>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <RoutineCard title="Morning" items={['Gentle cleanser', 'Vitamin C serum', 'SPF 50+ sunscreen']} />
                <RoutineCard title="Evening" items={['Oil cleanser', 'Hyaluronic serum', 'Nourishing moisturizer']} />
              </div>
            </div>
            <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-blush-100 blur-2xl" aria-hidden="true" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function ScoreCard({ label, value, color }) {
  return (
    <div className="rounded-2xl border border-cream-200 p-4">
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold text-ink-900">{value}</span>
        <span className="text-xs text-ink-400">/100</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <p className="mt-2 text-xs font-medium text-ink-500">{label}</p>
    </div>
  )
}

function RoutineCard({ title, items }) {
  return (
    <div className="rounded-2xl border border-cream-200 p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-400">{title}</p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm text-ink-700">
            <CheckCircle2 className="h-3.5 w-3.5 text-blush-500" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

function HowItWorks() {
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="container-app">
        <SectionHeading
          eyebrow="How it works"
          title="Three simple steps to your best skin"
          description="No guesswork, no confusion. SkinLova makes building a skincare routine effortless."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: i * 0.12 }}
              className="group relative rounded-3xl border border-cream-200 bg-cream-50 p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blush-900/5"
            >
              <span className="absolute right-6 top-6 font-display text-4xl font-semibold text-blush-100 transition-colors group-hover:text-blush-200">
                {step.step}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-600 text-white shadow-sm shadow-blush-600/20">
                <step.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-ink-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ConcernsSection() {
  return (
    <section className="bg-gradient-to-b from-cream-50 to-white py-20 lg:py-24">
      <div className="container-app">
        <SectionHeading
          eyebrow="Target your concerns"
          title="Skincare for every concern"
          description="No matter your skin's story, we have targeted products to help. Explore by your biggest concern."
        />
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {concerns.map((concern, i) => (
            <motion.div
              key={concern.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                to={`/products?concern=${concern.key}`}
                className="btn-focus group flex items-center justify-between rounded-2xl border border-cream-200 bg-white px-4 py-4 transition-all hover:border-blush-300 hover:shadow-md"
              >
                <span className="text-sm font-medium text-ink-700 group-hover:text-blush-700">
                  {concern.label}
                </span>
                <ArrowRight className="h-4 w-4 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blush-600" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturedProducts({ products, loading }) {
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="container-app">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            align="left"
            eyebrow="Shop bestsellers"
            title="Featured products"
            description="Handpicked essentials our community loves."
          />
          <Link
            to="/products"
            className="btn-focus inline-flex items-center gap-1.5 text-sm font-medium text-blush-700 hover:text-blush-800"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function RecommendedSection() {
  const { isAuthenticated } = useAuth()
  return (
    <section className="bg-cream-50 py-20 lg:py-24">
      <div className="container-app">
        <SectionHeading
          eyebrow="Recommended for you"
          title="Personalized picks from your analysis"
          description="Get product recommendations that match your skin type and concerns — explained, not random."
        />
        <div className="mx-auto mt-10 flex max-w-xl flex-col items-center gap-4 rounded-3xl border border-cream-200 bg-white p-8 text-center shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blush-100 text-blush-600">
            <TrendingUp className="h-7 w-7" />
          </span>
          <h3 className="text-xl font-semibold text-ink-900">
            {isAuthenticated ? 'See what your skin needs today' : 'Sign in to get your personalized picks'}
          </h3>
          <p className="text-sm text-ink-500">
            Try an AI analysis to receive products matched to your exact skin type and concerns.
          </p>
          <Link to={isAuthenticated ? '/analysis' : '/login'}>
            <Button icon={ScanFace}>
              {isAuthenticated ? 'Analyze My Skin' : 'Login to Get Started'}
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}

function WhySkinLova() {
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="container-app-lg">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
          >
            <SectionHeading
              align="left"
              eyebrow="Why SkinLova"
              title="Skincare that takes your skin personally"
              description="We combine AI insight with clean, effective products so you spend less guessing and more glowing."
            />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {whyReasons.map((reason) => (
                <div key={reason.title} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600">
                    <reason.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink-900">{reason.title}</h3>
                    <p className="mt-1 text-[13px] leading-snug text-ink-500">{reason.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="overflow-hidden rounded-[2rem] border border-white shadow-2xl shadow-blush-900/10">
              <div className="aspect-square w-full">
                <BrandPlaceholder label="The SkinLova glow" />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 rounded-2xl border border-white bg-white p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint-50 text-mint-600">
                  <Sun className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">95% saw results</p>
                  <p className="text-xs text-ink-400">in 4 weeks</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="bg-cream-50 py-20 lg:py-24">
      <div className="container-app">
        <SectionHeading
          eyebrow="Loved by our community"
          title="Real skin, real stories"
          description="Hear from people who took the analysis and built routines that work."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="flex flex-col rounded-3xl border border-cream-200 bg-white p-7 shadow-sm"
            >
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${s < t.rating ? 'fill-amber-400 text-amber-400' : 'fill-cream-300 text-cream-300'}`}
                  />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-700">
                “{t.text}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-100 text-sm font-semibold text-blush-700">
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{t.name}</p>
                  <p className="text-xs text-ink-400">{t.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="bg-white py-20 lg:py-24">
      <div className="container-app">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ink-900 px-6 py-14 text-center shadow-2xl sm:px-12 lg:py-20">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blush-500/20 blur-3xl" />
            <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-blush-400/20 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-2xl">
            <Badge variant="blush" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" /> Free skin analysis
            </Badge>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl text-balance">
              Ready to meet your best skin yet?
            </h2>
            <p className="mt-4 text-base text-cream-200">
              Join thousands who discovered their skin type, fixed their concerns and
              built a routine that actually works — in under a minute.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/analysis">
                <Button size="lg" icon={ScanFace}>
                  Analyze My Skin
                </Button>
              </Link>
              <Link to="/products">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-ink-900">
                  Browse Products
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
