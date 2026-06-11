import { useState, useEffect } from 'react'
import { CATEGORIES, PRIORITIES } from '../constants'

export default function AddEditModal({ item, onSave, onClose }) {
  const isEdit = !!item?.id
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Travel',
    location: '',
    priority: 'medium',
    status: 'wishlist',
    notes: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (item) {
      setForm({
        title: item.title || '',
        description: item.description || '',
        category: item.category || 'Travel',
        location: item.location || '',
        priority: item.priority || 'medium',
        status: item.status || 'wishlist',
        notes: item.notes || '',
      })
    }
  }, [item])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      await onSave(isEdit ? item.id : null, form)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet onClose={onClose}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-extrabold text-gray-800">
          {isEdit ? 'Edit Item' : '✏️ Add to List'}
        </h2>
        <button onClick={onClose} className="text-gray-400 text-2xl leading-none">&times;</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="What's the dream?">
          <input
            required
            type="text"
            placeholder="e.g. Visit the Northern Lights"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            className={inputCls}
          />
        </Field>

        <Field label="Category">
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => set('category', c.id)}
                className={`flex flex-col items-center py-2 px-1 rounded-xl text-xs font-bold transition-all ${
                  form.category === c.id
                    ? `${c.bg} ${c.text} ring-2 ring-offset-1 ring-coral`
                    : 'bg-gray-50 text-gray-500'
                }`}
              >
                <span className="text-xl">{c.emoji}</span>
                <span className="leading-tight text-center mt-0.5">{c.id.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </Field>

        <Field label="Description (optional)">
          <textarea
            placeholder="Why do you want to do this?"
            value={form.description}
            onChange={e => set('description', e.target.value)}
            rows={2}
            className={`${inputCls} resize-none`}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Location (optional)">
            <input
              type="text"
              placeholder="e.g. Iceland"
              value={form.location}
              onChange={e => set('location', e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Priority">
            <select
              value={form.priority}
              onChange={e => set('priority', e.target.value)}
              className={inputCls}
            >
              {PRIORITIES.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </Field>
        </div>

        {isEdit && (
          <Field label="Status">
            <select
              value={form.status}
              onChange={e => set('status', e.target.value)}
              className={inputCls}
            >
              <option value="wishlist">Wishlist</option>
              <option value="planned">Planned</option>
              <option value="completed">Completed</option>
            </select>
          </Field>
        )}

        <button
          type="submit"
          disabled={saving || !form.title.trim()}
          className="w-full bg-coral text-white font-extrabold py-3.5 rounded-2xl shadow-md active:scale-95 transition-transform disabled:opacity-50"
        >
          {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add to Bucket List 🎉'}
        </button>
      </form>
    </Sheet>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full bg-gray-50 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-coral/30 border border-gray-100'

export function Sheet({ children, onClose }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-cream rounded-t-3xl shadow-sheet max-h-[90vh] overflow-y-auto pb-safe">
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3 mb-4" />
        <div className="px-5 pb-8">{children}</div>
      </div>
    </>
  )
}
