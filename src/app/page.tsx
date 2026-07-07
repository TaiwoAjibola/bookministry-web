'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getFeaturedBooks, getCategories, getBooks, getChurchReadingPlan } from '@/lib/db'
import { getDailyVerse } from '@/lib/bible'
import { HiOutlineBookOpen, HiOutlineCalendar, HiOutlineArrowRight } from 'react-icons/hi'
import type { Book, Category, ReadingPlan } from '@/types'
import type { BibleVerseResult } from '@/lib/bible'

export default function HomePage() {
  const [bookOfMonth, setBookOfMonth] = useState<Book | null>(null)
  const [bookOfWeek, setBookOfWeek] = useState<Book | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [recentBooks, setRecentBooks] = useState<Book[]>([])
  const [readingPlan, setReadingPlan] = useState<ReadingPlan | null>(null)
  const [dailyVerse, setDailyVerse] = useState<BibleVerseResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getFeaturedBooks('month'),
      getFeaturedBooks('week'),
      getCategories(),
      getBooks({ limitCount: 8 }),
      getChurchReadingPlan(),
      getDailyVerse(),
    ]).then(([month, week, cats, recent, plan, verse]) => {
      setBookOfMonth(month[0] ?? null)
      setBookOfWeek(week[0] ?? null)
      setCategories(cats)
      setRecentBooks(recent)
      setReadingPlan(plan)
      setDailyVerse(verse)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-zinc-500">Loading...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-zinc-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
            Book Ministry Library
          </h1>
          <p className="text-lg text-zinc-300 max-w-2xl mx-auto mb-8">
            Browse our library of books for spiritual growth, theological study, and daily devotion.
          </p>
          <Link
            href="/library"
            className="inline-flex items-center gap-2 bg-white text-zinc-900 px-6 py-3 rounded-lg font-medium hover:bg-zinc-100 transition-colors"
          >
            Browse the Library
            <HiOutlineArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Daily Verse */}
        {dailyVerse && (
          <section className="bg-white rounded-xl border border-zinc-200 p-8 text-center">
            <p className="text-xs uppercase tracking-widest text-zinc-400 mb-3">Verse of the Day</p>
            <p className="text-xl italic text-zinc-900 leading-relaxed max-w-2xl mx-auto">
              &ldquo;{dailyVerse.text}&rdquo;
            </p>
            <p className="text-sm text-zinc-500 mt-4 font-medium">{dailyVerse.reference}</p>
          </section>
        )}

        {/* Featured Books */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">Featured</h2>
            <Link href="/library" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 flex items-center gap-1">
              View All <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookOfMonth && (
              <BookFeatureCard book={bookOfMonth} label="Book of the Month" />
            )}
            {bookOfWeek && (
              <BookFeatureCard book={bookOfWeek} label="Book of the Week" />
            )}
          </div>
        </section>

        {/* Categories */}
        <section>
          <h2 className="text-2xl font-bold text-zinc-900 mb-6">Browse by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/library?category=${cat.id}`}
                className="bg-white rounded-xl border border-zinc-200 p-6 hover:border-zinc-900 transition-colors group"
              >
                <HiOutlineBookOpen className="w-8 h-8 text-zinc-400 group-hover:text-zinc-900 transition-colors mb-3" />
                <h3 className="font-semibold text-zinc-900">{cat.name}</h3>
                <p className="text-sm text-zinc-500 mt-1">Browse books in this category</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Books */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">Recently Added</h2>
            <Link href="/library" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 flex items-center gap-1">
              View All <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {recentBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>

        {/* Bible Reading Plan */}
        {readingPlan && (
          <section className="bg-white rounded-xl border border-zinc-200 p-8">
            <div className="flex items-center gap-3 mb-4">
              <HiOutlineCalendar className="w-6 h-6 text-zinc-900" />
              <h2 className="text-2xl font-bold text-zinc-900">Church Reading Plan</h2>
            </div>
            <p className="text-zinc-600 mb-4">{readingPlan.title}</p>
            {readingPlan.entries.length > 0 && (
              <div className="border border-zinc-200 rounded-lg divide-y divide-zinc-100 max-h-48 overflow-y-auto">
                {readingPlan.entries.slice(0, 7).map((entry, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2 text-sm">
                    <span className="w-8 text-zinc-400 font-mono">#{entry.day}</span>
                    <span className="text-zinc-900">{entry.reference}</span>
                    {entry.date && (
                      <span className="ml-auto text-xs text-zinc-400">{entry.date}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
            <Link
              href="/bible"
              className="inline-flex items-center gap-2 mt-4 text-sm font-medium text-zinc-900 hover:text-zinc-600 transition-colors"
            >
              View Full Plan <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </section>
        )}
      </div>
    </div>
  )
}

function BookFeatureCard({ book, label }: { book: Book; label: string }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="bg-white rounded-xl border border-zinc-200 p-6 hover:border-zinc-900 transition-colors flex gap-6"
    >
      {book.cover_url && (
        <img
          src={book.cover_url}
          alt={book.title}
          className="w-24 h-32 object-cover rounded-lg shadow-sm"
        />
      )}
      <div className="flex-1 min-w-0">
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-900 text-white mb-2">
          {label}
        </span>
        <h3 className="font-semibold text-zinc-900 truncate">{book.title}</h3>
        <p className="text-sm text-zinc-500 mt-1">{book.author}</p>
        <p className="text-sm text-zinc-600 mt-2 line-clamp-2">{book.description}</p>
      </div>
    </Link>
  )
}

function BookCard({ book }: { book: Book }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="bg-white rounded-xl border border-zinc-200 overflow-hidden hover:border-zinc-900 transition-colors group"
    >
      <div className="aspect-[3/4] bg-zinc-100 flex items-center justify-center">
        {book.cover_url ? (
          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
        ) : (
          <HiOutlineBookOpen className="w-12 h-12 text-zinc-300" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-zinc-900 text-sm truncate group-hover:underline">{book.title}</h3>
        <p className="text-xs text-zinc-500 mt-1">{book.author}</p>
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium mt-2 ${
          book.access_type === 'free' ? 'bg-green-100 text-green-700' :
          book.access_type === 'paid' ? 'bg-purple-100 text-purple-700' :
          'bg-blue-100 text-blue-700'
        }`}>
          {book.access_type}
        </span>
      </div>
    </Link>
  )
}
