import { CATEGORIES } from '../constants'

export default function FilterBar({ activeCategory, onCategory, searchText, onSearch }) {
  return (
    <div className="bg-cream sticky top-0 z-10 pt-2 pb-1">
      <div className="px-4 mb-2">
        <input
          type="search"
          placeholder="Search your list..."
          value={searchText}
          onChange={e => onSearch(e.target.value)}
          className="w-full bg-white rounded-2xl px-4 py-2.5 text-sm font-semibold text-gray-700 placeholder-gray-300 shadow-card border-0 outline-none focus:ring-2 focus:ring-coral/30"
        />
      </div>
      <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar pb-2">
        <Chip
          label="All"
          emoji="🌟"
          active={!activeCategory}
          onClick={() => onCategory(null)}
        />
        {CATEGORIES.map(c => (
          <Chip
            key={c.id}
            label={c.id}
            emoji={c.emoji}
            active={activeCategory === c.id}
            onClick={() => onCategory(activeCategory === c.id ? null : c.id)}
          />
        ))}
      </div>
    </div>
  )
}

function Chip({ label, emoji, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
        active
          ? 'bg-coral text-white shadow-md'
          : 'bg-white text-gray-500 shadow-sm'
      }`}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  )
}
