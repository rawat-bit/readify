export default function WishlistButton({ title, inWishlist, busy, onToggle, showLabel = false }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      aria-pressed={inWishlist}
      aria-label={inWishlist ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60"
    >
      <svg
        aria-hidden="true"
        className="h-5 w-5 text-red-500"
        viewBox="0 0 24 24"
        fill={inWishlist ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      {showLabel && <span>{inWishlist ? 'In wishlist' : 'Add to wishlist'}</span>}
    </button>
  )
}