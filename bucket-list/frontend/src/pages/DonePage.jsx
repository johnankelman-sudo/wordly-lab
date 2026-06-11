import { useMemo } from 'react'
import BucketCard from '../components/BucketCard'
import EmptyState from '../components/EmptyState'

export default function DonePage({ items, onViewDetail }) {
  const completed = useMemo(
    () => [...items.filter(i => i.status === 'completed')].sort((a, b) => {
      const da = a.completed_at || a.created_at || ''
      const db = b.completed_at || b.created_at || ''
      return db.localeCompare(da)
    }),
    [items]
  )

  const totalStars = completed.reduce((sum, i) => sum + (i.rating || 0), 0)
  const avgRating = completed.length ? (totalStars / completed.filter(i => i.rating).length || 0).toFixed(1) : null

  return (
    <div className="flex flex-col">
      <header className="px-4 pt-12 pb-4">
        <h1 className="text-3xl font-black text-gray-800 leading-none">Done! ✅</h1>
        <p className="text-sm text-gray-400 font-semibold mt-0.5">
          {completed.length} adventure{completed.length !== 1 ? 's' : ''} completed
          {avgRating && avgRating !== 'NaN' ? ` · ${avgRating}★ avg` : ''}
        </p>
      </header>

      <main className="px-4 pb-28">
        {completed.length === 0 ? (
          <EmptyState
            icon="🏆"
            title="No completed items yet"
            subtitle="Mark your first bucket list item as done to start building your family scrapbook!"
          />
        ) : (
          <div className="grid gap-3">
            {completed.map(item => (
              <BucketCard key={item.id} item={item} onClick={onViewDetail} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
