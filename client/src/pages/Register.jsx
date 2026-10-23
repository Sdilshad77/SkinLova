import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, UserPlus, Sparkles, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import BrandPlaceholder from '../components/BrandPlaceholder'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email'
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.password)
      navigate('/', { replace: true })
    } catch (err) {
      setErrors({ form: err.response?.data?.message || 'Registration failed. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-app grid min-h-[calc(100svh-4rem)] items-center gap-12 py-12 lg:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-md"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blush-700">
          <Sparkles className="h-3.5 w-3.5" /> Get started
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink-900 sm:text-4xl text-balance">
          Create your SkinLova account
        </h1>
        <p className="mt-3 text-ink-500">
          Save your analysis, build a wishlist and get personalized product picks.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          {errors.form && (
            <div className="rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger-700">
              {errors.form}
            </div>
          )}
          <Input
            label="Full name"
            icon={User}
            placeholder="Jane Doe"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            autoComplete="name"
          />
          <Input
            label="Email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            placeholder="At least 6 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
            autoComplete="new-password"
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="btn-focus flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:text-ink-900"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            }
          />
          <Button type="submit" className="w-full" size="lg" icon={UserPlus} loading={loading}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blush-700 hover:text-blush-800">
            Sign in
          </Link>
        </p>

        <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs text-ink-500">
          <Benefit text="AI Analysis" />
          <Benefit text="Wishlist" />
          <Benefit text="Order tracking" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative hidden lg:block"
      >
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white shadow-2xl shadow-blush-900/10">
          <div className="aspect-[4/5] w-full">
            <BrandPlaceholder label="Begin your skin journey" />
          </div>
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white bg-white/90 p-5 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <CheckCircle2 className="h-4.5 w-4.5 text-mint-600" /> Free forever
            </p>
            <p className="mt-1 text-sm text-ink-500">
              No hidden charges. Your skin analysis is always free.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function Benefit({ text }) {
  return (
    <div className="rounded-xl bg-cream-100 px-2 py-2.5 font-medium text-ink-700">{text}</div>
  )
}
