import { useState, useEffect, useCallback } from 'react'
import BottomNav from './components/BottomNav'
import AddEditModal from './components/AddEditModal'
import ItemDetailSheet from './components/ItemDetailSheet'
import CompleteModal from './components/CompleteModal'
import WishlistPage from './pages/WishlistPage'
import DonePage from './pages/DonePage'
import DiscoverPage from './pages/DiscoverPage'
import {
  fetchItems, fetchStats, createItem, updateItem, deleteItem, fetchRecommendations,
} from './api'

export default function App() {
  const [items, setItems]             = useState([])
  const [stats, setStats]             = useState(null)
  const [activeTab, setActiveTab]     = useState('home')
  const [detailItem, setDetailItem]   = useState(null)
  const [editItem, setEditItem]       = useState(null)   // null | item | 'new'
  const [completeItem, setCompleteItem] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [loadingSugg, setLoadingSugg] = useState(false)
  const [suggError, setSuggError]     = useState(null)
  const [loading, setLoading]         = useState(true)

  const reloadStats = useCallback(async () => {
    try { setStats(await fetchStats()) } catch {}
  }, [])

  useEffect(() => {
    async function load() {
      try {
        const [{ items: its }, st] = await Promise.all([fetchItems(), fetchStats()])
        setItems(its)
        setStats(st)
      } catch (e) {
        console.error('Load failed', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Items mutations ──────────────────────────────────────────

  async function handleSaveItem(id, formData) {
    if (id) {
      const { item } = await updateItem(id, formData)
      setItems(prev => prev.map(i => i.id === id ? item : i))
    } else {
      const { item } = await createItem(formData)
      setItems(prev => [item, ...prev])
    }
    await reloadStats()
  }

  async function handleDelete(id) {
    await deleteItem(id)
    setItems(prev => prev.filter(i => i.id !== id))
    await reloadStats()
  }

  async function handleStatusChange(id, status) {
    const { item } = await updateItem(id, { status })
    setItems(prev => prev.map(i => i.id === id ? item : i))
    await reloadStats()
  }

  async function handleSaveCompletion(id, rating, notes) {
    const { item } = await updateItem(id, {
      status: 'completed',
      rating,
      notes,
      completed_at: new Date().toISOString(),
    })
    setItems(prev => prev.map(i => i.id === id ? item : i))
    await reloadStats()
  }

  // ── Recommendations ──────────────────────────────────────────

  async function handleLoadSuggestions() {
    setLoadingSugg(true)
    setSuggError(null)
    try {
      const { suggestions: s } = await fetchRecommendations()
      setSuggestions(s || [])
    } catch (e) {
      setSuggError(e.message || 'Failed to load suggestions. Check your API key.')
    } finally {
      setLoadingSugg(false)
    }
  }

  async function handleAddSuggestion(suggestion) {
    const { item } = await createItem({
      title: suggestion.title,
      description: suggestion.description,
      category: suggestion.category,
      notes: suggestion.why,
    })
    setItems(prev => [item, ...prev])
    await reloadStats()
  }

  // ── Render ───────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-cream gap-3">
        <div className="text-5xl animate-bounce">🌟</div>
        <p className="text-gray-400 font-bold text-sm">Loading your adventures…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream max-w-lg mx-auto">
      {activeTab === 'home' && (
        <WishlistPage
          items={items}
          stats={stats}
          onAddNew={() => setEditItem('new')}
          onViewDetail={setDetailItem}
        />
      )}
      {activeTab === 'done' && (
        <DonePage items={items} onViewDetail={setDetailItem} />
      )}
      {activeTab === 'discover' && (
        <DiscoverPage
          suggestions={suggestions}
          loading={loadingSugg}
          error={suggError}
          onLoad={handleLoadSuggestions}
          onAdd={handleAddSuggestion}
        />
      )}

      <BottomNav activeTab={activeTab} onTab={setActiveTab} />

      {detailItem && (
        <ItemDetailSheet
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onEdit={item => setEditItem(item)}
          onComplete={item => setCompleteItem(item)}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}

      {editItem && (
        <AddEditModal
          item={editItem === 'new' ? null : editItem}
          onSave={handleSaveItem}
          onClose={() => setEditItem(null)}
        />
      )}

      {completeItem && (
        <CompleteModal
          item={completeItem}
          onSave={handleSaveCompletion}
          onClose={() => setCompleteItem(null)}
        />
      )}
    </div>
  )
}
