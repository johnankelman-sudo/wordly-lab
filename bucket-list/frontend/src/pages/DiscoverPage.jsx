import { useState } from 'react'
import SuggestionCard from '../components/SuggestionCard'
import EmptyState from '../components/EmptyState'

export default function DiscoverPage({ suggestions, loading, error, onLoad, onAdd }) {
  const [added, setAdded] = useState(new Set())

  async function handleAdd(suggestion) {
    await onAdd(suggestion)
    setAdded(prev => new Set([...prev, suggestion.title]))
  }

  return (
    <div className="flex flex-col">
      <header className="px-4 pt-12 pb-4">
        <h1 className="text-3xl font-black text-gray-800 leading-none">Discover ✨</h1>
        <p className="text-sm text-gray-400 font-semibold mt-0.5">AI-powered ideas just for your family</p>
      </header>

      <div className="px-4 mb-4">
        <button
          onClick={() => { setAdded(new Set()); onLoad() }}
          disabled={loading}
          className="w-full py-3.5 rounded-2xl font-extrabold text-white shadow-md active:scale-95 transition-all disabled:opacity-60"
          style={{ background: loading ? '#9CA3AF' : 'linear-gradient(135deg, #45B7D1, #4ECDC4)' }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <LoadingDots /> Getting ideas…
            </span>
          ) : suggestions.length ? '🔄 Refresh Ideas' : '✨ Get Personalized Ideas'}
        </button>
        {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
      </div>

      <main className="px-4 pb-28">
        {suggestions.length === 0 && !loading ? (
          <EmptyState
            icon="🤖"
            title="Ready to inspire you!"
            subtitle="Tap the button above to get personalized bucket list ideas based on what your family loves."
          />
        ) : (
          <div className="grid gap-3">
            {suggestions.map((s, i) => (
              <SuggestionCard
                key={i}
                suggestion={s}
                onAdd={handleAdd}
                added={added.has(s.title)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function LoadingDots() {
  return (
    <span className="flex gap-1 items-center">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}
