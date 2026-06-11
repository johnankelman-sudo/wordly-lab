import { useState, useMemo } from 'react'
import BucketCard from '../components/BucketCard'
import FilterBar from '../components/FilterBar'
import StatsBar from '../components/StatsBar'
import EmptyState from '../components/EmptyState'

export default function WishlistPage({ items, stats, onAddNew, onViewDetail }) {
  const [activeCategory, setActiveCategory] = useState(null)
  const [searchText, setSearchText] = useState('')

  const filtered = useMemo(() => {
    return items
      .filter(i => i.status !== 'completed')
      .filter(i => !activeCategory || i.category === activeCategory)
      .filter(i => {
        if (!searchText.trim()) return true
        const q = searchText.toLowerCase()
        return (
          i.title?.toLowerCase().includes(q) ||
          i.description?.toLowerCase().includes(q) ||
          i.location?.toLowerCase().includes(q)
        )
      })
  }, [items, activeCategory, searchText])

  return (
    <div className="flex flex-col">
      <header className="px-4 pt-12 pb-2">
        <h1 className="text-3xl font-black text-gray-800 leading-none">Our List 🌟</h1>
        <p className="text-sm text-gray-400 font-semibold mt-0.5">Family adventures waiting to happen</p>
      </header>

      <StatsBar stats={stats} />
      <FilterBar
        activeCategory={activeCategory}
        onCategory={setActiveCategory}
        searchText={searchText}
        onSearch={setSearchText}
      />

      <main className="px-4 pb-28">
        {filtered.length === 0 ? (
          <EmptyState
            icon="🗺️"
            title={searchText || activeCategory ? 'No matches found' : 'Start your adventure!'}
            subtitle={searchText || activeCategory ? 'Try a different search or category' : 'Add your first bucket list item and start dreaming big.'}
            action={
              !searchText && !activeCategory && (
                <button
                  onClick={onAddNew}
                  className="bg-coral text-white font-extrabold px-6 py-3 rounded-2xl shadow-md active:scale-95 transition-transform"
                >
                  Add First Item 🎯
                </button>
              )
            }
          />
        ) : (
          <div className="grid gap-3 pt-2">
            {filtered.map(item => (
              <BucketCard key={item.id} item={item} onClick={onViewDetail} />
            ))}
          </div>
        )}
      </main>

      <button
        onClick={onAddNew}
        className="fixed bottom-24 right-4 w-14 h-14 bg-coral text-white text-3xl rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform z-20"
        style={{ boxShadow: '0 4px 20px rgba(255,107,107,0.5)' }}
        aria-label="Add item"
      >
        +
      </button>
    </div>
  )
}
