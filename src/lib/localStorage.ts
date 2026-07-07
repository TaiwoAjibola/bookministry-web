const GUEST_ID_KEY = 'bm_guest_id'
const PROGRESS_PREFIX = 'bm_progress_'

export function getGuestId(): string {
  let id = localStorage.getItem(GUEST_ID_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(GUEST_ID_KEY, id)
  }
  return id
}

export function getLocalProgress(bookId: string): {
  currentPage: number
  currentChapter: string
  totalPages: number
} | null {
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${bookId}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveLocalProgress(
  bookId: string,
  data: { currentPage: number; currentChapter: string; totalPages: number }
) {
  localStorage.setItem(`${PROGRESS_PREFIX}${bookId}`, JSON.stringify(data))
}

export function getAllLocalProgress(): Record<string, { currentPage: number; currentChapter: string; totalPages: number }> {
  const result: Record<string, any> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith(PROGRESS_PREFIX)) {
      const bookId = key.slice(PROGRESS_PREFIX.length)
      try {
        result[bookId] = JSON.parse(localStorage.getItem(key)!)
      } catch {}
    }
  }
  return result
}
