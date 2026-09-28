import { useState } from 'react'

export default function BookCover({ book }) {
  const [failed, setFailed] = useState(false)

  // Cover nahi hai ya load nahi hua: sundar placeholder dikhao
  if (!book.cover_url || failed) {
    return (
      <div
        role="img"
        aria-label={`No cover available for ${book.title}`}
        className="flex aspect-[2/3] w-full items-center justify-center bg-gradient-to-br from-slate-800 to-blue-700 p-4 text-center"
      >
        <span className="line-clamp-4 text-sm font-semibold text-white">{book.title}</span>
      </div>
    )
  }

  return (
    <img
      src={book.cover_url}
      alt={`Cover of ${book.title}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="aspect-[2/3] w-full object-cover"
    />
  )
}