export default function BottomNav({ activeTab, onTab }) {
  const tabs = [
    { id: 'home',     label: 'Wishlist', icon: '🏠' },
    { id: 'done',     label: 'Done',     icon: '✅' },
    { id: 'discover', label: 'Discover', icon: '✨' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 pb-safe shadow-sm">
      <div className="flex">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => onTab(t.id)}
            className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors ${
              activeTab === t.id ? 'text-coral' : 'text-gray-400'
            }`}
          >
            <span className="text-xl leading-none">{t.icon}</span>
            <span className={`text-[11px] font-bold ${activeTab === t.id ? 'text-coral' : 'text-gray-400'}`}>
              {t.label}
            </span>
            {activeTab === t.id && (
              <span className="absolute -top-0.5 h-0.5 w-8 rounded-full bg-coral" />
            )}
          </button>
        ))}
      </div>
    </nav>
  )
}
