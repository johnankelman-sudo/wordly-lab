export default function StarRating({ value, onChange, size = 'md' }) {
  const sz = size === 'lg' ? 'text-3xl' : 'text-xl'
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onClick={() => onChange && onChange(i)}
          className={`${sz} leading-none transition-transform ${onChange ? 'hover:scale-125 active:scale-110' : ''}`}
          aria-label={`${i} star${i !== 1 ? 's' : ''}`}
        >
          <span className={i <= (value || 0) ? 'text-yellow-400' : 'text-gray-200'}>★</span>
        </button>
      ))}
    </div>
  )
}
