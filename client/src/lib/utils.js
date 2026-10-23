export const formatCurrency = (amount) => {
  const value = Number(amount) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: value % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value)
}

export const discountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0
  return Math.round(((price - discountPrice) / price) * 100)
}

export const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d)) return ''
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const formatDateTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d)) return ''
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const CATEGORY_LABELS = {
  cleanser: 'Cleansers',
  moisturizer: 'Moisturizers',
  serum: 'Serums',
  sunscreen: 'Sunscreens',
  toner: 'Toners',
  'face-mask': 'Face Masks',
  'eye-care': 'Eye Care',
  'lip-care': 'Lip Care',
  other: 'Other',
}

export const SKIN_TYPE_LABELS = {
  oily: 'Oily',
  dry: 'Dry',
  combination: 'Combination',
  normal: 'Normal',
  sensitive: 'Sensitive',
}

export const SKIN_TYPE_DETAILS = {
  oily: 'Excess sebum & shine; prone to breakouts and large pores.',
  dry: 'Lacks moisture; feels tight, flaky or rough.',
  combination: 'Oily T-zone with dry or normal cheeks.',
  normal: 'Balanced, low-sensitivity skin with few concerns.',
  sensitive: 'Reacts easily to products; prone to redness or irritation.',
}

export const CONCERN_LABELS = {
  acne: 'Acne',
  'dark-spots': 'Dark Spots',
  pigmentation: 'Pigmentation',
  dryness: 'Dryness',
  oiliness: 'Oiliness',
  blackheads: 'Blackheads',
  whiteheads: 'Whiteheads',
  wrinkles: 'Wrinkles',
  'fine-lines': 'Fine Lines',
  dullness: 'Dullness',
  redness: 'Redness',
  'large-pores': 'Large Pores',
  'uneven-skin-tone': 'Uneven Skin Tone',
}

export const FACE_SHAPE_LABELS = {
  oval: 'Oval',
  round: 'Round',
  square: 'Square',
  heart: 'Heart',
  oblong: 'Oblong',
  diamond: 'Diamond',
  unclear: 'Not clearly detected',
}

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const STATUS_STEPS = ['confirmed', 'processing', 'shipped', 'delivered']
