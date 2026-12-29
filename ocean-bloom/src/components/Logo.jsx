import { WORDMARK, FOLD_MARK } from '../data/logo.js'

// Horizontal lockup for the header, stacked lockup everywhere else (brand guide).
export default function Logo({ stacked = false, className = '' }) {
  if (stacked) {
    return (
      <svg className={className} viewBox="560 322 800 366" fill="currentColor" role="img" aria-label="Crinkled Loom">
        <path d={FOLD_MARK} />
        <path d={WORDMARK} />
      </svg>
    )
  }
  return (
    <svg className={className} viewBox="90 536 1270 152" fill="currentColor" role="img" aria-label="Crinkled Loom">
      <path d={FOLD_MARK} transform="translate(-655 236)" />
      <path d={WORDMARK} />
    </svg>
  )
}
