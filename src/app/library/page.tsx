'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getBooks, getCategories, getSubcategories, searchBooks } from '@/lib/db'
import { Search, SlidersHorizontal, X, BookOpen, BookMarked } from 'lucide-react'
import type { Book, Category, Subcategory } from '@/types'

function LibraryContent() {
  const searchParams = useSearchParams()
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState(searchParams.get('category') || '')
  const [filterSub, setFilterSub] = useState('')
  const [filterAccess, setFilterAccess] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const loadBooks = useCallback(async () => {
    setLoading(true)
    if (search.trim()) {
      const results = await searchBooks(search)
      setBooks(results)
    } else {
      const results = await getBooks({
        categoryId: filterCat || undefined,
        subcategoryId: filterSub || undefined,
        accessType: filterAccess || undefined,
      })
      setBooks(results)
    }
    setLoading(false)
  }, [search, filterCat, filterSub, filterAccess])

  useEffect(() => {
    getCategories().then(setCategories)
    getSubcategories().then(setSubcategories)
  }, [])

  useEffect(() => {
    loadBooks()
  }, [loadBooks])

  const allSubs = subcategories.filter((s) => s.category_id === filterCat)
  const activeFilters = [filterCat, filterSub, filterAccess].filter(Boolean).length

  const clearFilters = () => {
    setFilterCat('')
    setFilterSub('')
    setFilterAccess('')
    setSearch('')
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
      {/* Header */}
      <section className="pt-28 lg:pt-32 pb-12 px-6" style={{ backgroundColor: 'hsl(201 100% 7%)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="animate-fade-rise">
              <p className="text-sm uppercase tracking-[0.3em] text-white/30 mb-4 font-body">Library</p>
              <h1 className="font-display text-5xl sm:text-6xl text-white leading-[1.05]" style={{ fontFamily: "'Instrument Serif', serif" }}>
                Browse Our Collection
              </h1>
              <p className="text-white/40 mt-4 font-body max-w-xl">
                Discover books, booklets, and biblical resources for your spiritual journey.
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-2 liquid-glass rounded-full px-5 py-3 text-sm text-white/60 hover:text-white transition-colors sm:hidden shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters {activeFilters > 0 && `(${activeFilters})`}
            </button>
          </div>

          {/* Search + Filters */}
          <div className="mt-10 flex flex-col gap-3 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="text"
                placeholder="Search by title, author, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-14 pr-5 py-4 rounded-full text-sm text-white placeholder-white/30 bg-white/5 border border-white/10 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all font-body"
              />
            </div>
            <div className={`flex flex-wrap gap-2 ${showFilters ? 'flex' : 'hidden sm:flex'}`}>
              <select
                value={filterCat}
                onChange={(e) => { setFilterCat(e.target.value); setFilterSub('') }}
                className="px-5 py-3 rounded-full text-sm text-white/60 bg-white/5 border border-white/10 focus:outline-none focus:border-white/30 transition-all appearance-none cursor-pointer font-body"
              >
                <option value="" className="bg-[hsl(201,100%,9%)]">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[hsl(201,100%,9%)]">{c.name}</option>
                ))}
              </select>
              <select
                value={filterSub}
                onChange={(e) => setFilterSub(e.target.value)}
                className="px-5 py-3 rounded-full text-sm text-white/60 bg-white/5 border border-white/10 focus:outline-none focus:border-white/30 transition-all appearance-none cursor-pointer font-body disabled:opacity-30"
                disabled={!filterCat}
              >
                <option value="" className="bg-[hsl(201,100%,9%)]">All Subcategories</option>
                {allSubs.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[hsl(201,100%,9%)]">{s.name}</option>
                ))}
              </select>
              <select
                value={filterAccess}
                onChange={(e) => setFilterAccess(e.target.value)}
                className="px-5 py-3 rounded-full text-sm text-white/60 bg-white/5 border border-white/10 focus:outline-none focus:border-white/30 transition-all appearance-none cursor-pointer font-body"
              >
                <option value="" className="bg-[hsl(201,100%,9%)]">All Access</option>
                <option value="free" className="bg-[hsl(201,100%,9%)]">Free</option>
                <option value="preview" className="bg-[hsl(201,100%,9%)]">Preview</option>
                <option value="summary" className="bg-[hsl(201,100%,9%)]">Summary</option>
                <option value="paid" className="bg-[hsl(201,100%,9%)]">Paid</option>
              </select>
              {activeFilters > 0 && (
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-4 py-3 text-sm text-white/40 hover:text-white transition-colors font-body"
                >
                  <X className="w-4 h-4" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Book Grid */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-white/30 font-body">Searching...</p>
            </div>
          </div>
        ) : books.length === 0 ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="text-center max-w-sm">
              <div className="w-20 h-20 liquid-glass rounded-3xl flex items-center justify-center mx-auto mb-6">
                <BookMarked className="w-10 h-10 text-white/30" />
              </div>
              <h3 className="font-display text-2xl text-white mb-2" style={{ fontFamily: "'Instrument Serif', serif" }}>No books found</h3>
              <p className="text-sm text-white/40 font-body">
                Try adjusting your search or filters to find what you&apos;re looking for.
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-white/40 mb-8 font-body">
              Showing <span className="text-white/80 font-medium">{books.length}</span> book{books.length !== 1 && 's'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {books.map((book) => (
                <Link
                  key={book.id}
                  href={`/books/${book.id}`}
                  className="group liquid-glass rounded-2xl overflow-hidden transition-transform duration-300 hover:scale-[1.02]"
                >
                  <div className="aspect-[3/4] bg-white/5 flex items-center justify-center overflow-hidden">
                    {book.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    ) : (
                      <BookOpen className="w-12 h-12 text-white/10" />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base text-white group-hover:text-white/80 transition-colors truncate" style={{ fontFamily: "'Instrument Serif', serif" }}>
                      {book.title}
                    </h3>
                    <p className="text-xs text-white/30 mt-1 truncate font-body">{book.author}</p>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium mt-3 font-body ${
                        book.access_type === 'free'
                          ? 'bg-white/10 text-white/70'
                          : book.access_type === 'paid'
                            ? 'bg-amber-500/10 text-amber-400'
                            : book.access_type === 'preview'
                              ? 'bg-blue-500/10 text-blue-400'
                              : 'bg-white/5 text-white/40'
                      }`}
                    >
                      {book.access_type}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default function LibraryPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
        <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    }>
      <LibraryContent />
    </Suspense>
  )
}
