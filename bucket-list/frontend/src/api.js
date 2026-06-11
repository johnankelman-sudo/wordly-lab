const BASE = '/api'

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (res.status === 204) return null
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`)
  return json
}

export const fetchItems = (params = {}) => {
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString()
  return req(`/items${qs ? '?' + qs : ''}`)
}

export const fetchItem = (id) => req(`/items/${id}`)

export const createItem = (data) =>
  req('/items', { method: 'POST', body: JSON.stringify(data) })

export const updateItem = (id, data) =>
  req(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(data) })

export const deleteItem = (id) =>
  req(`/items/${id}`, { method: 'DELETE' })

export const fetchStats = () => req('/stats')

export const fetchRecommendations = () =>
  req('/recommend', { method: 'POST', body: JSON.stringify({}) })
