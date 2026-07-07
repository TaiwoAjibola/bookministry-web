'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getFeaturedBooks, getCategories, getBooks, getChurchReadingPlan } from '@/lib/db'
import { getDailyVerse } from '@/lib/bible'
import {
  HiOutlineBookOpen,
  HiOutlineCalendar,
  HiOutlineArrowRight,
  HiOutlineHeart,
  HiOutlineUsers,
  HiOutlineLightBulb,
  HiOutlineSparkles,
  HiOutlineChevronRight,
} from 'react-icons/hi'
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
    Promise.allSettled([
      getFeaturedBooks('month'),
      getFeaturedBooks('week'),
      getCategories(),
      getBooks({ limitCount: 8 }),
      getChurchReadingPlan(),
      getDailyVerse(),
    ]).then((results) => {
      const [month, week, cats, recent, plan, verse] = results.map(
        (r) => (r.status === 'fulfilled' ? r.value : null) as any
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-bg">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-500 font-body">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden">
      {/* ─── Hero ─── */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-purple-bg via-white to-warm-bg pt-20">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary-dark px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <HiOutlineSparkles className="w-4 h-4" />
              Your Daily Devotional & Study Library
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-zinc-900 leading-[1.15] tracking-tight mb-6">
              Read, Study, and{' '}
              <span className="text-primary">Grow in Faith</span>
            </h1>
            <p className="text-lg sm:text-xl text-zinc-600 leading-relaxed mb-8 max-w-2xl">
              Explore a curated library of theological books, devotionals, and Bible reading plans.
              Whether you&apos;re a seminary student or seeking daily inspiration, find resources
              that deepen your understanding and strengthen your walk.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/library"
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3.5 rounded-xl font-medium hover:bg-primary-dark transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Browse the Library
                <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/bible"
                className="inline-flex items-center gap-2 bg-white text-zinc-700 px-6 py-3.5 rounded-xl font-medium border border-zinc-200 hover:border-primary/30 hover:text-primary transition-all duration-200"
              >
                <HiOutlineCalendar className="w-5 h-5" />
                Reading Plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ─── */}
      <section className="bg-primary-dark border-y border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'Books', icon: HiOutlineBookOpen },
              { value: '50+', label: 'Categories', icon: HiOutlineHeart },
              { value: '10K+', label: 'Active Readers', icon: HiOutlineUsers },
              { value: '365', label: 'Bible Plans', icon: HiOutlineCalendar },
            ].map((stat) => (
              <div key={stat.label} className="text-white">
                <stat.icon className="w-6 h-6 mx-auto mb-2 text-primary-light" />
                <p className="font-heading text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-primary-light mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Verse of the Day ─── */}
      {dailyVerse && (
        <section className="bg-warm-bg py-16 lg:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent font-semibold mb-4">
              Verse of the Day
            </p>
            <div className="relative">
              <span className="text-6xl text-accent/20 font-serif absolute -top-8 left-0">&ldquo;</span>
              <p className="font-heading text-2xl sm:text-3xl lg:text-4xl text-zinc-800 leading-relaxed font-medium italic max-w-3xl mx-auto">
                {dailyVerse.text.length > 300
                  ? dailyVerse.text.slice(0, 300) + '...'
                  : dailyVerse.text}
              </p>
              <span className="text-6xl text-accent/20 font-serif absolute -bottom-16 right-0">&rdquo;</span>
            </div>
            <p className="text-base text-zinc-500 mt-8 font-medium tracking-wide">
              — {dailyVerse.reference}
            </p>
          </div>
        </section>
      )}

      {/* ─── Featured Books ─── */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="font-heading text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">
                Featured Reading
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900">
                Picks of the Month
              </h2>
            </div>
            <Link
              href="/library"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
            >
              View all <HiOutlineChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {(bookOfMonth || bookOfWeek) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {bookOfMonth && <FeaturedCard book={bookOfMonth} label="Book of the Month" />}
              {bookOfWeek && <FeaturedCard book={bookOfWeek} label="Book of the Week" />}
            </div>
          )}
          {!bookOfMonth && !bookOfWeek && (
            <div className="bg-purple-bg rounded-2xl border border-primary/10 p-12 text-center">
              <HiOutlineBookOpen className="w-12 h-12 text-primary/30 mx-auto mb-4" />
              <p className="text-zinc-600">No featured books yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="py-16 lg:py-24 bg-zinc-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">
              Browse by Topic
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900">
              Explore Categories
            </h2>
            <p className="text-zinc-600 mt-3 max-w-xl mx-auto">
              Find the perfect book for your study or devotional time, organized by category.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, i) => {
              const icons = [HiOutlineBookOpen, HiOutlineHeart, HiOutlineLightBulb, HiOutlineUsers, HiOutlineSparkles, HiOutlineCalendar]
              const Icon = icons[i % icons.length]
              return (
                <Link
                  key={cat.id}
                  href={`/library?category=${cat.id}`}
                  className="group bg-white rounded-2xl border border-zinc-100 p-6 hover:border-primary/20 hover:shadow-md transition-all duration-200"
                >
                  <div className="w-10 h-10 bg-purple-bg rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-heading font-semibold text-zinc-900 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-zinc-500 mt-1 group-hover:text-zinc-600 transition-colors">
                    Browse books in this category
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Recently Added ─── */}
      {recentBooks.length > 0 && (
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="font-heading text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">
                  New Arrivals
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900">
                  Recently Added
                </h2>
              </div>
              <Link
                href="/library"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
              >
                View all <HiOutlineChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {recentBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Reading Plan ─── */}
      {readingPlan && readingPlan.entries.length > 0 && (
        <section className="py-16 lg:py-24 bg-gradient-to-br from-primary-dark via-primary to-primary-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-4">
                <HiOutlineCalendar className="w-4 h-4" />
                Church Reading Plan
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
                {readingPlan.title}
              </h2>
              <p className="text-primary-light mt-3 max-w-xl mx-auto">
                Follow along with the church-wide Bible reading schedule.
              </p>
            </div>
            <div className="max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                {readingPlan.entries.slice(0, 5).map((entry, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 px-5 py-3.5 border-b border-white/10 last:border-0"
                  >
                    <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white font-heading">
                      {entry.day}
                    </span>
                    <span className="text-white font-medium">{entry.reference}</span>
                    {entry.date && (
                      <span className="ml-auto text-sm text-primary-light">{entry.date}</span>
                    )}
                  </div>
                ))}
              </div>
              <Link
                href="/bible"
                className="inline-flex items-center gap-2 text-white font-medium mt-6 hover:text-primary-light transition-colors"
              >
                View Full Plan <HiOutlineArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA ─── */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <HiOutlineHeart className="w-12 h-12 text-primary/30 mx-auto mb-6" />
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900 mb-4">
            Start Your Reading Journey
          </h2>
          <p className="text-zinc-600 text-lg mb-8 max-w-xl mx-auto">
            No account needed to browse and read. Sign up to sync your progress across devices
            and create personal reading plans.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/library"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3.5 rounded-xl font-medium hover:bg-primary-dark transition-all duration-200 shadow-md"
            >
              Start Reading Free
              <HiOutlineArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 bg-white text-zinc-700 px-6 py-3.5 rounded-xl font-medium border border-zinc-200 hover:border-primary/30 hover:text-primary transition-all duration-200"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

// ─── Sub-components ───

function FeaturedCard({ book, label }: { book: Book; label: string }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="group relative bg-white rounded-2xl border border-zinc-100 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300"
    >
      <div className="flex flex-col sm:flex-row">
        {book.cover_url && (
          <div className="sm:w-48 h-56 sm:h-auto bg-zinc-100 overflow-hidden shrink-0">
            <img
              src={book.cover_url}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
        )}
        <div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-accent/10 text-accent w-fit mb-3">
            {label}
          </span>
          <h3 className="font-heading text-xl font-bold text-zinc-900 group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="text-sm text-zinc-500 mt-1">{book.author}</p>
          {book.description && (
            <p className="text-sm text-zinc-600 mt-3 line-clamp-2 leading-relaxed">
              {book.description}
            </p>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4 group-hover:gap-2 transition-all">
            Read more <HiOutlineArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function BookCard({ book }: { book: Book }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="group bg-white rounded-2xl border border-zinc-100 overflow-hidden hover:shadow-md hover:border-primary/20 transition-all duration-200"
    >
      <div className="aspect-[3/4] bg-gradient-to-br from-purple-bg to-zinc-100 flex items-center justify-center overflow-hidden">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        ) : (
          <HiOutlineBookOpen className="w-16 h-16 text-primary/20" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-heading font-semibold text-zinc-900 text-sm group-hover:text-primary transition-colors truncate">
          {book.title}
        </h3>
        <p className="text-xs text-zinc-500 mt-1 truncate">{book.author}</p>
        <div className="flex items-center gap-2 mt-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
              book.access_type === 'free'
                ? 'bg-green-50 text-green-700'
                : book.access_type === 'paid'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-blue-700'
            }`}
          >
            {book.access_type}
          </span>
        </div>
      </div>
    </Link>
  )
}
