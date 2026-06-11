export default function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="text-6xl mb-4">{icon || '🌟'}</div>
      <h3 className="text-lg font-extrabold text-gray-700 mb-2">{title}</h3>
      {subtitle && <p className="text-sm text-gray-400 mb-5 max-w-xs">{subtitle}</p>}
      {action}
    </div>
  )
}
