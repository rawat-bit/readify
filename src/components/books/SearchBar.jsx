import { useEffect, useState } from 'react'

export default function SearchBar({
  value = '',
  onSearch,
  id = 'search',
  label = 'Search books',
  placeholder = 'Search title or author',
  className = '',
}) {
  const [text, setText] = useState(value)

  // URL badalne par (back button, clear) input bhi update ho
  useEffect(() => {
    setText(value)
  }, [value])

  function handleSubmit(e) {
    e.preventDefault()
    onSearch(text.trim())
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={className}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="search"
          value={text}
          maxLength={50}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          Search
        </button>
      </div>
    </form>
  )
}