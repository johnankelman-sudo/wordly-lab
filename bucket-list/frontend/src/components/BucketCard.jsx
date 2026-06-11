import { CATEGORY_MAP } from '../constants'
import StarRating from './StarRating'

export default function BucketCard({ item, onClick }) {
  const cat = CATEGORY_MAP[item.category] || { emoji: '📌', bg: 'bg-gray-100' }
  const isCompleted = item.status === 'completed'

  return (
    <div
      onClick={() => onClick(item)}
      className="bg-white rounded-2xl shadow-card p-4 cursor-pointer active:scale-[0.98] transition-transform"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className={`text-2xl w-10 h-10 flex items-center justify-center rounded-xl ${cat.bg} flex-shrink-0`}>
          {cat.emoji}
        </span>
        <div className="flex-1 min-w-0">
          <p className={`font-extrabold text-gray-800 leading-tight ${isCompleted ? 'line-through text-gray-400' : ''}`}>
            {item.title}
          </p>
          {item.location && (
            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
              <span>📍</span> {item.location}
            </p>
          )}
        </div>
        <StatusDot status={item.status} />
      </div>

      {item.description && !isCompleted && (
        <p className="text-xs text-gray-500 line-clamp-2 mb-2">{item.description}</p>
      )}

      {isCompleted && item.rating && (
        <div className="mt-1">
          <StarRating value={item.rating} size="sm" />
          {item.notes && (
            <p className="text-xs text-gray-500 mt-1 italic line-clamp-2">"{item.notes}"</p>
          )}
        </div>
      )}

      {item.priority === 'dream' && !isCompleted && (
        <span className="inline-block mt-1.5 text-[10px] font-bold bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full">
          ✨ Dream
        </span>
      )}
    </div>
  )
}

function StatusDot({ status }) {
  const colors = {
    wishlist:  'bg-sky-300',
    planned:   'bg-orange-400',
    completed: 'bg-teal',
  }
  return (
    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ${colors[status] || 'bg-gray-300'}`} />
  )
}
