import { Sheet } from './AddEditModal'
import CategoryBadge from './CategoryBadge'
import StarRating from './StarRating'

export default function ItemDetailSheet({ item, onClose, onEdit, onComplete, onDelete, onStatusChange }) {
  if (!item) return null
  const isCompleted = item.status === 'completed'

  return (
    <Sheet onClose={onClose}>
      <div className="mb-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 className={`text-2xl font-extrabold text-gray-800 leading-tight flex-1 ${isCompleted ? 'line-through text-gray-400' : ''}`}>
            {item.title}
          </h2>
          <div className="flex gap-2 flex-shrink-0">
            {!isCompleted && (
              <button
                onClick={() => { onEdit(item); onClose() }}
                className="p-2 rounded-xl bg-gray-100 text-gray-500 active:bg-gray-200"
              >
                ✏️
              </button>
            )}
            <button
              onClick={() => { onDelete(item.id); onClose() }}
              className="p-2 rounded-xl bg-red-50 text-red-400 active:bg-red-100"
            >
              🗑️
            </button>
          </div>
        </div>

        <CategoryBadge category={item.category} size="md" />

        {item.location && (
          <p className="mt-2 text-sm text-gray-500 flex items-center gap-1">
            <span>📍</span> {item.location}
          </p>
        )}
      </div>

      {item.description && (
        <p className="text-sm text-gray-600 leading-relaxed mb-4 bg-white rounded-2xl p-4">
          {item.description}
        </p>
      )}

      {isCompleted && (
        <div className="bg-white rounded-2xl p-4 mb-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-600">Rating:</span>
            <StarRating value={item.rating} size="md" />
          </div>
          {item.notes && (
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Memories</p>
              <p className="text-sm text-gray-600 italic">"{item.notes}"</p>
            </div>
          )}
          {item.completed_at && (
            <p className="text-xs text-gray-400">
              Completed {new Date(item.completed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          )}
        </div>
      )}

      {!isCompleted && (
        <div className="space-y-3">
          <div className="flex gap-3">
            {item.status !== 'planned' && (
              <button
                onClick={() => { onStatusChange(item.id, 'planned'); onClose() }}
                className="flex-1 py-3 rounded-2xl bg-orange-100 text-orange-700 font-bold text-sm active:scale-95 transition-transform"
              >
                📅 Mark Planned
              </button>
            )}
            {item.status === 'planned' && (
              <button
                onClick={() => { onStatusChange(item.id, 'wishlist'); onClose() }}
                className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-600 font-bold text-sm active:scale-95 transition-transform"
              >
                ← Back to Wishlist
              </button>
            )}
            <button
              onClick={() => { onComplete(item); onClose() }}
              className="flex-1 py-3 rounded-2xl bg-teal text-white font-extrabold text-sm active:scale-95 transition-transform shadow-md"
            >
              🎉 Mark Done!
            </button>
          </div>
        </div>
      )}
    </Sheet>
  )
}
