import { CATEGORY_MAP } from '../constants'

export default function CategoryBadge({ category, size = 'sm' }) {
  const cat = CATEGORY_MAP[category] || { emoji: '📌', bg: 'bg-gray-100', text: 'text-gray-600' }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-semibold ${cat.bg} ${cat.text} ${
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
    }`}>
      <span>{cat.emoji}</span>
      <span>{category}</span>
    </span>
  )
}
