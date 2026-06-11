export default function StatsBar({ stats }) {
  if (!stats) return null
  const { total = 0, completed = 0, avg_rating } = stats

  return (
    <div className="flex gap-3 px-4 py-3">
      <Stat value={total} label="Total" color="text-sky-600" />
      <Stat value={completed} label="Done" color="text-teal-600" />
      <Stat value={total - completed} label="To Do" color="text-coral" />
      {avg_rating && <Stat value={`${avg_rating}★`} label="Avg Rating" color="text-yellow-500" />}
    </div>
  )
}

function Stat({ value, label, color }) {
  return (
    <div className="flex-1 bg-white rounded-2xl px-3 py-2 text-center shadow-card">
      <div className={`text-lg font-extrabold ${color}`}>{value}</div>
      <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{label}</div>
    </div>
  )
}
