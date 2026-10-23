import { motion } from 'framer-motion'

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className = '',
}) {
  const alignment =
    align === 'center' ? 'mx-auto text-center items-center' : 'text-left items-start'
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5 }}
      className={`flex max-w-2xl flex-col ${alignment} ${className}`}
    >
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blush-600">
          <span className="h-px w-6 bg-blush-300" />
          {eyebrow}
          {align === 'center' && <span className="h-px w-6 bg-blush-300" />}
        </span>
      )}
      <h2 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl text-balance">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-ink-500">{description}</p>
      )}
    </motion.div>
  )
}
