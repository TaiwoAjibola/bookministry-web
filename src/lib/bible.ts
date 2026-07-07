const BIBLE_API_BASE = 'https://bible-api.com'

export interface BibleVerseResult {
  reference: string
  verses: { book_name: string; chapter: number; verse: number; text: string }[]
  text: string
  translation_name: string
  translation_note: string
}

export async function getBiblePassage(reference: string): Promise<BibleVerseResult> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    const res = await fetch(`${BIBLE_API_BASE}/${encodeURIComponent(reference)}?translation=kjv`, {
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`Bible API error: ${res.statusText}`)
    return res.json()
  } finally {
    clearTimeout(timeout)
  }
}

export async function getDailyVerse(): Promise<BibleVerseResult | null> {
  try {
    const today = new Date()
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
    )
    const psalmsCount = 150
    const chapterNum = (dayOfYear % psalmsCount) + 1
    return await getBiblePassage(`Psalm ${chapterNum}:1-4`)
  } catch {
    return null
  }
}
