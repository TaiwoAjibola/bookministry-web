'use client'

import { useEffect, useState, Suspense, lazy } from 'react'
import { getFeaturedBooks, getCategories, getBooks, getChurchReadingPlan } from '@/lib/db'
import { getDailyVerse } from '@/lib/bible'
import type { Book, Category, ReadingPlan } from '@/types'
import type { BibleVerseResult } from '@/lib/bible'
import CinematicLoader from '@/components/home/CinematicLoader'
import HomeExperience from '@/components/home/HomeExperience'

export default function HomePage() {
  const [loading, setLoading] = useState(true)
  const [bookOfMonth, setBookOfMonth] = useState<Book | null>(null)
  const [bookOfWeek, setBookOfWeek] = useState<Book | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [recentBooks, setRecentBooks] = useState<Book[]>([])
  const [readingPlan, setReadingPlan] = useState<ReadingPlan | null>(null)
  const [dailyVerse, setDailyVerse] = useState<BibleVerseResult | null>(null)

  useEffect(() => {
    const minLoadTime = new Promise((resolve) => setTimeout(resolve, 3000))
    const dataFetch = Promise.allSettled([
      getFeaturedBooks('month'),
      getFeaturedBooks('week'),
      getCategories(),
      getBooks({ limitCount: 8 }),
      getChurchReadingPlan(),
      getDailyVerse(),
    ])

    Promise.all([minLoadTime, dataFetch]).then(([, results]) => {
      const [month, week, cats, recent, plan, verse] = (results as PromiseSettledResult<any>[]).map(
        (r) => (r.status === 'fulfilled' ? r.value : null)
      )
      setBookOfMonth(month?.[0] ?? null)
      setBookOfWeek(week?.[0] ?? null)
      setCategories(Array.isArray(cats) ? cats : [])
      setRecentBooks(Array.isArray(recent) ? recent : [])
      setReadingPlan(plan ?? null)
      setDailyVerse(verse ?? null)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return <CinematicLoader />
  }

  return (
    <HomeExperience
    />
  )
}