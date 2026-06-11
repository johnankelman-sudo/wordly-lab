import { useState } from 'react'
import { Sheet } from './AddEditModal'
import StarRating from './StarRating'

export default function CompleteModal({ item, onSave, onClose }) {
  const [rating, setRating] = useState(5)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(item.id, rating, notes)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet onClose={onClose}>
      <div className="text-center mb-6">
        <div className="text-5xl mb-3">🎉</div>
        <h2 className="text-xl font-extrabold text-gray-800">You did it!</h2>
        <p className="text-sm text-gray-500 mt-1">"{item?.title}"</p>
      </div>

      <div className="bg-white rounded-2xl p-4 mb-4">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">How was it?</label>
        <div className="flex justify-center">
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>
      </div>

      <div className="mb-5">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
          Your memories (optional)
        </label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="What made it special? Any moments to remember?"
          rows={3}
          className="w-full bg-white rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-teal/30 border border-gray-100 resize-none"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-teal text-white font-extrabold py-3.5 rounded-2xl shadow-md active:scale-95 transition-transform disabled:opacity-50"
        style={{ backgroundColor: '#4ECDC4' }}
      >
        {saving ? 'Saving…' : 'Save Memory ✨'}
      </button>
    </Sheet>
  )
}
