'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getBooks, getCategories, getSubcategories, searchBooks } from '@/lib/db'
import {
  HiOutlineBookOpen,
  HiOutlineSearch,
  HiOutlineAdjustments,
  HiOutlineX,
} from 'react-icons/hi'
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
    <div className="pt-20 lg:pt-24 min-h-screen bg-zinc-50/50">
      {/* Header */}
      <section className="bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl lg:text-4xl font-bold text-zinc-900">Library</h1>
              <p className="text-zinc-500 mt-1">Browse, search, and discover books for your journey.</p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-100 text-zinc-700 rounded-xl text-sm font-medium hover:bg-zinc-200 transition-colors sm:hidden"
            >
              <HiOutlineAdjustments className="w-4 h-4" />
              Filters {activeFilters > 0 && `(${activeFilters})`}
            </button>
          </div>

          {/* Search + Filters */}
          <div className="mt-6 flex flex-col gap-3">
            <div className="relative max-w-xl">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by title, author, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            <div className={`flex flex-wrap gap-2 ${showFilters ? 'flex' : 'hidden sm:flex'}`}>
              <select
                value={filterCat}
                onChange={(e) => { setFilterCat(e.target.value); setFilterSub('') }}
                className="px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={filterSub}
                onChange={(e) => setFilterSub(e.target.value)}
                className="px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50"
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
                className="px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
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
                  className="inline-flex items-center gap-1 px-3 py-2.5 text-sm text-zinc-500 hover:text-zinc-700 transition-colors"
                >
                  <HiOutlineX className="w-4 h-4" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Book Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-zinc-400">Searching...</p>
            </div>
          </div>
        ) : books.length === 0 ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="text-center max-w-sm">
              <div className="w-16 h-16 bg-purple-bg rounded-2xl flex items-center justify-center mx-auto mb-4">
                <HiOutlineBookOpen className="w-8 h-8 text-primary/40" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-zinc-900 mb-1">No books found</h3>
              <p className="text-sm text-zinc-500">
                Try adjusting your search or filters to find what you&apos;re looking for.
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-zinc-500 mb-6">
              Showing <span className="font-medium text-zinc-700">{books.length}</span> book{books.length !== 1 && 's'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {books.map((book) => (
                <Link
                  key={book.id}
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
                      <HiOutlineBookOpen className="w-12 h-12 text-primary/20" />
                    )}
                  </div>
                  <div className="p-3.5">
                    <h3 className="font-heading font-semibold text-zinc-900 text-sm group-hover:text-primary transition-colors truncate">
                      {book.title}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5 truncate">{book.author}</p>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium mt-2 ${
                        book.access_type === 'free'
                          ? 'bg-green-50 text-green-700'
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
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    }>
      <LibraryContent />
    </Suspense>
  )
}
