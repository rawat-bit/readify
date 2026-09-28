import BookCard from './BookCard.jsx'
import EmptyState from '../common/EmptyState.jsx'
import Button from '../common/Button.jsx'

function BookCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="aspect-[2/3] bg-slate-200" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 rounded bg-slate-200" />
        <div className="h-3 w-1/2 rounded bg-slate-200" />
        <div className="h-4 w-1/3 rounded bg-slate-200" />
      </div>
    </div>
  )
}

export default function BookGrid({
  books,
  loading,
  error,
  onRetry,
  skeletonCount = 8,
  gridClassName = 'grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4',
  emptyTitle = 'No books found',
  emptyMessage = 'Try a different search or filter.',
  emptyAction,
}) {
  if (error) {
    return (
      <div role="alert">
        <EmptyState
          title="Something went wrong"
          message={error}
          action={onRetry && <Button onClick={onRetry}>Try again</Button>}
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div className={gridClassName} aria-busy="true" role="status">
        <span className="sr-only">Loading books...</span>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <BookCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (books.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />
  }

  return (
    <div className={gridClassName}>
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  )
}