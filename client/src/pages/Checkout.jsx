import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Home, CreditCard, Banknote, Wallet, ShieldCheck, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../lib/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatCurrency } from '../lib/utils'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { FullPageLoader } from '../components/ui/Loader'
import EmptyState from '../components/ui/EmptyState'
import { loadRazorpayScript, RAZORPAY_KEY_ID } from '../lib/razorpay'
import { OrderSummary } from './Cart'
import BrandPlaceholder from '../components/BrandPlaceholder'

const emptyAddress = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
}

export default function Checkout() {
  const { isAuthenticated } = useAuth()
  const { cart, loading } = useCart()
  const navigate = useNavigate()
  const [address, setAddress] = useState(emptyAddress)
  const [errors, setErrors] = useState({})
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } })
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) return <FullPageLoader />

  const items = cart.items || []
  const subtotal = cart.totalPrice || 0
  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49
  const total = subtotal + shipping

  const validateAddress = () => {
    const e = {}
    if (!address.fullName.trim()) e.fullName = 'Full name is required'
    if (!/^\d{10}$/.test(address.phone.replace(/\D/g, ''))) e.phone = 'Enter a valid 10-digit phone number'
    if (!address.address.trim()) e.address = 'Address is required'
    if (!address.city.trim()) e.city = 'City is required'
    if (!address.state.trim()) e.state = 'State is required'
    if (!/^\d{6}$/.test(address.pincode.trim())) e.pincode = 'Enter a valid 6-digit pincode'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const setField = (name, value) => {
    setAddress((a) => ({ ...a, [name]: value }))
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const handleCOD = async () => {
    if (!validateAddress()) {
      toast.error('Please complete your shipping address')
      return
    }
    setProcessing(true)
    try {
      const res = await api.post('/api/orders', {
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone,
          address: address.address,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        },
        paymentMethod: 'COD',
      })
      toast.success('Order placed successfully')
      navigate(`/order-success/${res.data.order._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place your order')
    } finally {
      setProcessing(false)
    }
  }

  const handleOnline = async () => {
    if (!validateAddress()) {
      toast.error('Please complete your shipping address')
      return
    }
    setProcessing(true)
    try {
      const orderRes = await api.post('/api/payment/create-order')
      const { order } = orderRes.data

      const Razorpay = await loadRazorpayScript()

      const options = {
        key: RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'SkinLova',
        description: 'Skincare order',
        order_id: order.id,
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/api/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              shippingAddress: {
                fullName: address.fullName,
                phone: address.phone,
                address: address.address,
                city: address.city,
                state: address.state,
                pincode: address.pincode,
              },
            })
            toast.success('Payment successful')
            navigate(`/order-success/${verifyRes.data.order._id}`)
          } catch (verifyErr) {
            toast.error(verifyErr.response?.data?.message || 'Payment verification failed')
          }
        },
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        theme: {
          color: '#c44e40',
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      }

      const rzp = new Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed, please try again')
        setProcessing(false)
      })
      rzp.open()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment')
      setProcessing(false)
    }
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={Wallet}
          title="Nothing to checkout"
          description="Your cart is empty. Add some products before checking out."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </div>
    )
  }

  return (
    <div className="container-app-lg py-8 lg:py-12">
      {/* Steps */}
      <CheckoutSteps current={2} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="rounded-2xl border border-cream-200 bg-white p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
              <Home className="h-5 w-5 text-blush-600" /> Shipping Address
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Input label="Full name" required value={address.fullName} onChange={(e) => setField('fullName', e.target.value)} error={errors.fullName} placeholder="Jane Doe" />
              <Input label="Phone" required value={address.phone} onChange={(e) => setField('phone', e.target.value)} error={errors.phone} placeholder="10-digit mobile" inputMode="numeric" />
              <div className="sm:col-span-2">
                <Input label="Email" value={address.email} onChange={(e) => setField('email', e.target.value)} placeholder="you@example.com" type="email" />
              </div>
              <div className="sm:col-span-2">
                <Input label="Address" required value={address.address} onChange={(e) => setField('address', e.target.value)} error={errors.address} placeholder="House / Street / Landmark" />
              </div>
              <Input label="City" required value={address.city} onChange={(e) => setField('city', e.target.value)} error={errors.city} placeholder="City" />
              <Input label="State" required value={address.state} onChange={(e) => setField('state', e.target.value)} error={errors.state} placeholder="State" />
              <div className="sm:col-span-2">
                <Input label="Pincode" required value={address.pincode} onChange={(e) => setField('pincode', e.target.value)} error={errors.pincode} placeholder="6-digit pincode" inputMode="numeric" />
              </div>
            </div>
          </div>

          {/* Payment method */}
          <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
              <CreditCard className="h-5 w-5 text-blush-600" /> Payment Method
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <PaymentOption
                selected={paymentMethod === 'COD'}
                onClick={() => setPaymentMethod('COD')}
                icon={Banknote}
                title="Cash on Delivery"
                desc="Pay when your order arrives"
              />
              <PaymentOption
                selected={paymentMethod === 'ONLINE'}
                onClick={() => setPaymentMethod('ONLINE')}
                icon={Wallet}
                title="Online (Razorpay)"
                desc="UPI, cards, netbanking & wallets"
              />
            </div>
          </div>

          {/* Review items */}
          <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-ink-900">Review Items</h2>
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div key={item.product._id} className="flex items-center gap-3">
                  <div className="h-14 w-12 overflow-hidden rounded-lg bg-cream-100">
                    {item.product.images?.[0] ? (
                      <img src={item.product.images[0]} alt={item.product.name} className="h-full w-full object-cover" />
                    ) : (
                      <BrandPlaceholder className="h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-ink-900">{item.product.name}</p>
                    <p className="text-xs text-ink-400">Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-ink-900">
                    {formatCurrency((item.product.discountPrice || item.product.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary + place order */}
        <div className="h-fit lg:sticky lg:top-24">
          <OrderSummary total={subtotal} subtotal={subtotal} discount={0} onCheckout={() => {}} />
          <div className="mt-4 rounded-2xl border border-cream-200 bg-white p-6">
            <Button
              size="lg"
              className="w-full"
              loading={processing}
              onClick={paymentMethod === 'COD' ? handleCOD : handleOnline}
              icon={paymentMethod === 'COD' ? Banknote : CreditCard}
            >
              {processing
                ? paymentMethod === 'COD'
                  ? 'Placing order…'
                  : 'Processing payment…'
                : paymentMethod === 'COD'
                  ? `Place Order · ${formatCurrency(total)}`
                  : `Pay ${formatCurrency(total)}`}
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink-400">
              <ShieldCheck className="h-4 w-4 text-mint-600" /> Your payment details are secure and encrypted.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function CheckoutSteps({ current }) {
  const steps = [
    { label: 'Cart', icon: ChevronRight },
    { label: 'Address & Payment', icon: Check },
    { label: 'Confirmation', icon: Check },
  ]
  return (
    <nav aria-label="Checkout progress" className="flex items-center">
      {steps.map((step, i) => {
        const num = i + 1
        const isDone = num < current
        const isCurrent = num === current
        const isLast = i === steps.length - 1
        return (
          <div key={step.label} className="flex flex-1 items-center">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  isDone || isCurrent ? 'bg-blush-600 text-white' : 'bg-cream-200 text-ink-400'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : num}
              </span>
              <span className={`hidden text-sm font-medium sm:block ${isCurrent ? 'text-ink-900' : 'text-ink-400'}`}>
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div className={`mx-3 h-0.5 flex-1 rounded-full ${num < current ? 'bg-blush-500' : 'bg-cream-200'}`} />
            )}
          </div>
        )
      })}
    </nav>
  )
}

function PaymentOption({ selected, onClick, icon: Icon, title, desc }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`btn-focus flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
        selected ? 'border-blush-500 bg-blush-50/40' : 'border-cream-200 hover:border-blush-300'
      }`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${selected ? 'bg-blush-600 text-white' : 'bg-cream-100 text-ink-500'}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span>
        <span className="block text-sm font-semibold text-ink-900">{title}</span>
        <span className="mt-0.5 block text-xs text-ink-500">{desc}</span>
      </span>
    </button>
  )
}
