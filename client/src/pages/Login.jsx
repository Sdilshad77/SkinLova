import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, LogIn, Sparkles, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import BrandPlaceholder from '../components/BrandPlaceholder'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const from = location.state?.from || '/'

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.email.trim()) errs.email = 'Email is required'
    if (!form.password) errs.password = 'Password is required'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      await login(form.email.trim(), form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setErrors({ form: err.response?.data?.message || 'Login failed. Please try again.' })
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
          <Sparkles className="h-3.5 w-3.5" /> Welcome back
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink-900 sm:text-4xl text-balance">
          Sign in to SkinLova
        </h1>
        <p className="mt-3 text-ink-500">
          Your skin journey continues. Access your analysis, wishlist and orders.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          {errors.form && (
            <div className="rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger-700">
              {errors.form}
            </div>
          )}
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
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
            autoComplete="current-password"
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
          <Button type="submit" className="w-full" size="lg" icon={LogIn} loading={loading}>
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-blush-700 hover:text-blush-800">
            Create one
          </Link>
        </p>
      </motion.div>

      <AuthVisual />
    </div>
  )
}

function AuthVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
      className="relative hidden lg:block"
    >
      <div className="relative overflow-hidden rounded-[2.5rem] border border-white shadow-2xl shadow-blush-900/10">
        <div className="aspect-[4/5] w-full">
          <BrandPlaceholder label="Welcome to SkinLova" />
        </div>
        <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white bg-white/90 p-5 backdrop-blur">
          <p className="text-sm font-semibold text-ink-900">Glow begins with understanding.</p>
          <p className="mt-1 text-sm text-ink-500">
            Join thousands building routines their skin actually loves.
          </p>
        </div>
      </div>
    </motion.div>
  )
}
