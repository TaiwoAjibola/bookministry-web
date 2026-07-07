const BIBLE_API_BASE = 'https://bible-api.com'

export interface BibleVerseResult {
  reference: string
  verses: { book_name: string; chapter: number; verse: number; text: string }[]
  text: string
  translation_name: string
  translation_note: string
}

export async function getBiblePassage(reference: string): Promise<BibleVerseResult> {
  const res = await fetch(`${BIBLE_API_BASE}/${encodeURIComponent(reference)}?translation=kjv`)
  if (!res.ok) throw new Error(`Bible API error: ${res.statusText}`)
  return res.json()
}

export async function getDailyVerse(): Promise<BibleVerseResult> {
  const today = new Date()
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  )
  const psalmsCount = 150
  const chapterNum = (dayOfYear % psalmsCount) + 1
  return getBiblePassage(`Psalm ${chapterNum}:1-4`)
}
