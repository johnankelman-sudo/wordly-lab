import CategoryBadge from './CategoryBadge'

export default function SuggestionCard({ suggestion, onAdd, added }) {
  return (
    <div className="bg-white rounded-2xl shadow-card p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-extrabold text-gray-800 leading-tight flex-1">{suggestion.title}</h3>
        <button
          onClick={() => onAdd(suggestion)}
          disabled={added}
          className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-extrabold transition-all active:scale-95 ${
            added
              ? 'bg-teal/20 text-teal-600 cursor-default'
              : 'bg-coral text-white shadow-sm'
          }`}
          style={added ? { backgroundColor: 'rgba(78,205,196,0.2)', color: '#0d9488' } : {}}
        >
          {added ? '✓ Added' : '+ Add'}
        </button>
      </div>
      <CategoryBadge category={suggestion.category} size="sm" />
      <p className="text-xs text-gray-500 mt-2 leading-relaxed">{suggestion.description}</p>
      {suggestion.why && (
        <p className="text-xs text-coral mt-1.5 font-semibold">💡 {suggestion.why}</p>
      )}
    </div>
  )
}
