const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8081'
const KEY = 'campusfind'

export const session = {
  read() {
    try {
      return JSON.parse(localStorage.getItem(KEY))
    } catch {
      return null
    }
  },
  write(value) {
    if (value) localStorage.setItem(KEY, JSON.stringify(value))
    else localStorage.removeItem(KEY)
  },
}

// `fields` holds what is wrong with each form field
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const token = session.read()?.token
  const isForm = body instanceof FormData
  let response
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method,
      signal,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
      },
      body: isForm || !body ? body : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, 'Can’t reach CampusFind. Check your connection and try again')
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (response.ok) return data
  if (response.status === 401 && token) window.dispatchEvent(new Event('session-ended'))
  throw new ApiError(response.status, data?.message || 'Something broke on our side. Try again', data?.fields)
}

export const photoUrl = (path) => `${BASE}${path}`

// Phone photos are several MB. This makes them small before they leave the phone.
export async function uploadPhoto(file) {
  let picture
  try {
    picture = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new ApiError(400, 'This file can’t be read. Use a JPG, PNG or WebP photo')
  }
  const scale = Math.min(1, 1000 / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(picture.width * scale)
  canvas.height = Math.round(picture.height * scale)
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(picture, 0, 0, canvas.width, canvas.height)
  const small = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.8))
  const form = new FormData()
  form.append('photo', small, 'photo.jpg')
  return (await api('/photos', { method: 'POST', body: form })).imageUrl
}
