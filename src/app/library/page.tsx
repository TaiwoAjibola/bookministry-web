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
    <div className="min-h-screen bg-[#F6F6F6]">
      {/* Header */}
      <section className="pt-28 lg:pt-32 pb-12 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="animate-fade-rise">
              <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-4 font-body">Library</p>
              <h1 className="font-display text-5xl sm:text-6xl text-primary leading-[1.05] font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                Browse Our Collection
              </h1>
              <p className="text-muted-foreground mt-4 font-body max-w-xl">
                Discover books, booklets, and biblical resources for your spiritual journey.
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-2 bg-primary text-white rounded-full px-5 py-3 text-sm hover:scale-[1.03] transition-transform sm:hidden shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters {activeFilters > 0 && `(${activeFilters})`}
            </button>
          </div>

          {/* Search + Filters */}
          <div className="mt-10 flex flex-col gap-3 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
              <input
                type="text"
                placeholder="Search by title, author, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-14 pr-5 py-4 rounded-full text-sm text-primary placeholder-muted-foreground bg-white border border-border focus:outline-none focus:border-primary transition-all font-body"
              />
            </div>
            <div className={`flex flex-wrap gap-2 ${showFilters ? 'flex' : 'hidden sm:flex'}`}>
              <select
                value={filterCat}
                onChange={(e) => { setFilterCat(e.target.value); setFilterSub('') }}
                className="px-5 py-3 rounded-full text-sm text-primary bg-white border border-border focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer font-body"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={filterSub}
                onChange={(e) => setFilterSub(e.target.value)}
                className="px-5 py-3 rounded-full text-sm text-primary bg-white border border-border focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer font-body disabled:opacity-30"
                disabled={!filterCat}
              >
                <option value="">All Subcategories</option>
                {allSubs.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select
                value={filterAccess}
                onChange={(e) => setFilterAccess(e.target.value)}
                className="px-5 py-3 rounded-full text-sm text-primary bg-white border border-border focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer font-body"
              >
                <option value="">All Access</option>
                <option value="free">Free</option>
                <option value="preview">Preview</option>
                <option value="summary">Summary</option>
                <option value="paid">Paid</option>
              </select>
              {activeFilters > 0 && (
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-4 py-3 text-sm text-muted-foreground hover:text-primary transition-colors font-body"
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
              <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-muted-foreground font-body">Searching...</p>
            </div>
          </div>
        ) : books.length === 0 ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="text-center max-w-sm">
              <div className="w-20 h-20 bg-white border-b-8 border-accent rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                <BookMarked className="w-10 h-10 text-primary/30" />
              </div>
              <h3 className="font-display text-2xl text-primary font-bold mb-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>No books found</h3>
              <p className="text-sm text-muted-foreground font-body">
                Try adjusting your search or filters to find what you&apos;re looking for.
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-8 font-body">
              Showing <span className="text-primary font-bold">{books.length}</span> book{books.length !== 1 && 's'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {books.map((book) => (
                <Link
                  key={book.id}
                  href={`/books/${book.id}`}
                  className="group bg-white rounded-2xl overflow-hidden border-b-8 border-accent shadow-sm transition-transform duration-300 hover:scale-[1.02]"
                >
                  <div className="aspect-[3/4] bg-[#F6F6F6] flex items-center justify-center overflow-hidden">
                    {book.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    ) : (
                      <BookOpen className="w-12 h-12 text-primary/20" />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base text-primary font-bold truncate" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                      {book.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 truncate font-body">{book.author}</p>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium mt-3 font-body ${
                        book.access_type === 'free'
                          ? 'bg-emerald-50 text-emerald-700'
                          : book.access_type === 'paid'
                            ? 'bg-amber-50 text-amber-700'
                            : book.access_type === 'preview'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-zinc-100 text-zinc-600'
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
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F6]">
        <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    }>
      <LibraryContent />
    </Suspense>
  )
}