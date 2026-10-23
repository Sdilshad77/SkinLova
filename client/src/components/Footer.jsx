import { Link } from 'react-router-dom'
import { Sparkles, Mail, MapPin, Phone } from 'lucide-react'

const footerLinks = {
  Shop: [
    { label: 'Cleansers', to: '/products?category=cleanser' },
    { label: 'Serums', to: '/products?category=serum' },
    { label: 'Moisturizers', to: '/products?category=moisturizer' },
    { label: 'Sunscreens', to: '/products?category=sunscreen' },
    { label: 'All Products', to: '/products' },
  ],
  Explore: [
    { label: 'Skin Analysis', to: '/analysis' },
    { label: 'My Wishlist', to: '/wishlist' },
    { label: 'My Orders', to: '/orders' },
    { label: 'My Profile', to: '/profile' },
  ],
  Company: [
    { label: 'About SkinLova', to: '/' },
    { label: 'Track Order', to: '/orders' },
    { label: 'Help & Support', to: '/' },
    { label: 'Contact', to: '/' },
  ],
}

function InstagramIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  )
}

function XIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  )
}

function FacebookIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

function YoutubeIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  )
}

const socials = [
  { icon: InstagramIcon, label: 'Instagram' },
  { icon: XIcon, label: 'X (Twitter)' },
  { icon: FacebookIcon, label: 'Facebook' },
  { icon: YoutubeIcon, label: 'YouTube' },
]

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-cream-200 bg-white">
      <div className="container-app-lg py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-600 text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <g fill="currentColor">
                    <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" />
                    <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(72 12 12)" />
                    <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(144 12 12)" />
                    <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(216 12 12)" />
                    <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(288 12 12)" />
                  </g>
                  <circle cx="12" cy="12" r="2.8" fill="currentColor" />
                </svg>
              </span>
              <span className="font-display text-xl font-semibold text-ink-900">SkinLova</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
              AI-powered skincare that helps you understand your skin and build a
              routine it truly deserves — with clean, effective products.
            </p>
            <div className="mt-5 space-y-2 text-sm text-ink-500">
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-blush-600" /> hello@skinlova.com
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-blush-600" /> +91 98765 43210
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-blush-600" /> Indore, India
              </p>
            </div>
            <div className="mt-6 flex gap-2">
              {socials.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="btn-focus flex h-9 w-9 items-center justify-center rounded-full border border-cream-300 text-ink-500 transition-colors hover:border-blush-300 hover:bg-blush-50 hover:text-blush-700"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
              <ul className="mt-4 space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-ink-500 transition-colors hover:text-blush-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-cream-200">
        <div className="container-app-lg flex flex-col items-center justify-between gap-3 py-5 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} SkinLova. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-blush-500" />
            Powered by AI skincare
          </p>
        </div>
      </div>
    </footer>
  )
}
