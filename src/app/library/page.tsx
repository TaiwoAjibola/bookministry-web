'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getBooks, getCategories, getSubcategories, searchBooks } from '@/lib/db'
import { HiOutlineBookOpen, HiOutlineSearch } from 'react-icons/hi'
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-zinc-900 mb-6">Library</h1>

      <div className="bg-white rounded-xl border border-zinc-200 p-4 mb-8 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by title, author, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => { setFilterCat(e.target.value); setFilterSub('') }}
          className="px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filterSub}
          onChange={(e) => setFilterSub(e.target.value)}
          className="px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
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
          className="px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
        >
          <option value="">All Access</option>
          <option value="free">Free</option>
          <option value="preview">Preview</option>
          <option value="summary">Summary</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-zinc-500">Loading...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-20">
          <HiOutlineBookOpen className="w-16 h-16 mx-auto text-zinc-300 mb-4" />
          <p className="text-lg font-medium text-zinc-900 mb-1">No books found</p>
          <p className="text-sm text-zinc-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {books.map((book) => (
            <Link
              key={book.id}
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
              <div className="p-3">
                <h3 className="font-semibold text-zinc-900 text-sm truncate group-hover:underline">
                  {book.title}
                </h3>
                <p className="text-xs text-zinc-500 mt-1 truncate">{book.author}</p>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium mt-2 ${
                  book.access_type === 'free' ? 'bg-green-100 text-green-700' :
                  book.access_type === 'paid' ? 'bg-purple-100 text-purple-700' :
                  book.access_type === 'preview' ? 'bg-blue-100 text-blue-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {book.access_type}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><p className="text-zinc-500">Loading library...</p></div>}>
      <LibraryContent />
    </Suspense>
  )
}
