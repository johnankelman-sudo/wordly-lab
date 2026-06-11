export const CATEGORIES = [
  { id: 'Travel',               emoji: '✈️',  bg: 'bg-sky-100',    text: 'text-sky-700'    },
  { id: 'Food & Dining',        emoji: '🍽️',  bg: 'bg-orange-100', text: 'text-orange-700' },
  { id: 'Adventure & Outdoors', emoji: '🏕️',  bg: 'bg-teal-100',   text: 'text-teal-700'   },
  { id: 'Arts & Culture',       emoji: '🎨',  bg: 'bg-red-100',    text: 'text-red-700'    },
  { id: 'Entertainment',        emoji: '🎬',  bg: 'bg-yellow-100', text: 'text-yellow-700' },
  { id: 'Home & Family',        emoji: '🏠',  bg: 'bg-purple-100', text: 'text-purple-700' },
  { id: 'Learning',             emoji: '📚',  bg: 'bg-green-100',  text: 'text-green-700'  },
  { id: 'Special Moments',      emoji: '✨',  bg: 'bg-pink-100',   text: 'text-pink-700'   },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]))

export const PRIORITIES = [
  { id: 'low',    label: 'Low',   color: 'bg-gray-200 text-gray-600'    },
  { id: 'medium', label: 'Medium', color: 'bg-blue-100 text-blue-700'   },
  { id: 'high',   label: 'High',  color: 'bg-orange-100 text-orange-700' },
  { id: 'dream',  label: '✨ Dream', color: 'bg-pink-100 text-pink-700'  },
]

export const STATUS_CONFIG = {
  wishlist:  { label: 'Wishlist', dot: 'bg-sky-400'    },
  planned:   { label: 'Planned',  dot: 'bg-peach'      },
  completed: { label: 'Done!',    dot: 'bg-teal'       },
}
