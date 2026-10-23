export const orderStatusColor = (status) => {
  const map = {
    pending: 'bg-amber-50 text-amber-700',
    confirmed: 'bg-sky-50 text-sky-700',
    processing: 'bg-indigo-50 text-indigo-700',
    shipped: 'bg-blush-50 text-blush-700',
    delivered: 'bg-mint-50 text-mint-700',
    cancelled: 'bg-danger-50 text-danger-700',
  }
  return map[status] || 'bg-cream-100 text-ink-500'
}

export const paymentStatusColor = (status) => {
  const map = {
    paid: 'bg-mint-50 text-mint-700',
    pending: 'bg-amber-50 text-amber-700',
    failed: 'bg-danger-50 text-danger-700',
    refunded: 'bg-indigo-50 text-indigo-700',
  }
  return map[status] || 'bg-cream-100 text-ink-500'
}
