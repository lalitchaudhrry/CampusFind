import { photoUrl } from './api'

// `paper` is the colour of the sheet behind the picture
export const CATEGORIES = {
  KEYS: { label: 'Keys', paper: 'teal' },
  BOTTLE: { label: 'Bottle', paper: 'cobalt' },
  BAG: { label: 'Bag', paper: 'marigold' },
  PHONE: { label: 'Phone', paper: 'sun' },
  HEADPHONES: { label: 'Headphones', paper: 'marigold' },
  ID_CARD: { label: 'ID card', paper: 'cobalt' },
  BOOK: { label: 'Book', paper: 'sun' },
  GLASSES: { label: 'Glasses', paper: 'marigold' },
  UMBRELLA: { label: 'Umbrella', paper: 'teal' },
  WALLET: { label: 'Wallet', paper: 'teal' },
  OTHER: { label: 'Something else', paper: 'sky' },
}

export const PLACES = ['Library', 'Canteen', 'Main gate', 'Auditorium', 'Sports ground', 'Hostel', 'Parking', 'Computer lab', 'Bus stop']

export const model = (category) => `/art/items/${category.toLowerCase()}.webp`
export const picture = (item) => (item.imageUrl ? photoUrl(item.imageUrl) : model(item.category))
export const linkTo = (item) => `/item/${item.type.toLowerCase()}/${item.id}`

const DAY = 86400000
const localDay = (value) => { const [y, m, d] = value.split('-'); return new Date(y, m - 1, d) }

export function when(date) {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - localDay(date)) / DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  return `on ${localDay(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
}

export const today = () => {
  const now = new Date()
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
