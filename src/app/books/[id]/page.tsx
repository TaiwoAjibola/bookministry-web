'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getBook, borrowBook } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getGuestId, getLocalProgress } from '@/lib/localStorage'
import {
  HiOutlineBookOpen,
  HiOutlineArrowLeft,
  HiOutlineEye,
  HiOutlineDownload,
  HiOutlineClock,
  HiOutlineTag,
} from 'react-icons/hi'
import type { Book } from '@/types'

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [borrowing, setBorrowing] = useState(false)
  const [borrowed, setBorrowed] = useState(false)
  const [localProgress, setLocalProgress] = useState<{
    currentPage: number
    currentChapter: string
    totalPages: number
  } | null>(null)

  useEffect(() => {
    getBook(id).then((b) => {
      setBook(b)
      const prog = getLocalProgress(id)
      if (prog) setLocalProgress(prog)
      setLoading(false)
    })
  }, [id])

  const handleBorrow = async () => {
    if (!book) return
    setBorrowing(true)
    try {
      const guestId = getGuestId()
      await borrowBook({
        book_id: book.id,
        userId: user?.id ?? null,
        guestId: user ? null : guestId,
      })
      setBorrowed(true)
    } catch (err) {
      console.error(err)
      alert('Failed to borrow book.')
    } finally {
      setBorrowing(false)
    }
  }

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center">
          <h1 className="font-heading text-2xl font-bold text-zinc-900 mb-2">Book not found</h1>
          <Link href="/library" className="text-primary hover:text-primary-dark">Back to library</Link>
        </div>
      </div>
    )
  }

  const canReadFull = book.access_type === 'free' || book.access_type === 'paid'
  const canPreview = book.access_type === 'preview'
  const isSummary = book.access_type === 'summary'

  const continueLink = localProgress
    ? `/reader/${book.id}?page=${localProgress.currentPage}`
    : `/reader/${book.id}`

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-zinc-50/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/library"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-primary mb-6 transition-colors"
        >
          <HiOutlineArrowLeft className="w-4 h-4" />
          Back to Library
        </Link>

        <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-sm">
          <div className="lg:flex">
            {/* Cover */}
            <div className="lg:w-96 bg-gradient-to-br from-purple-bg to-zinc-100 flex items-center justify-center p-8 lg:p-10">
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={book.title}
                  className="w-full max-w-[280px] shadow-xl rounded-2xl"
                />
              ) : (
                <HiOutlineBookOpen className="w-32 h-32 text-primary/20" />
              )}
            </div>

            {/* Details */}
            <div className="flex-1 p-6 lg:p-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="font-heading text-2xl lg:text-3xl font-bold text-zinc-900">
                    {book.title}
                  </h1>
                  <p className="text-zinc-500 mt-1.5 text-lg">by {book.author}</p>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium shrink-0 ${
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

              {book.tags && book.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {book.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-purple-bg text-primary-dark"
                    >
                      <HiOutlineTag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {book.description && (
                <p className="text-zinc-600 leading-relaxed mb-6">{book.description}</p>
              )}

              {isSummary && book.summary && (
                <div className="bg-warm-bg border border-accent-light rounded-xl p-5 mb-6">
                  <h3 className="font-heading font-semibold text-accent mb-2 flex items-center gap-2">
                    <HiOutlineBookOpen className="w-4 h-4" />
                    Summary
                  </h3>
                  <p className="text-sm text-zinc-700 leading-relaxed">{book.summary}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {canReadFull && (
                  <Link
                    href={continueLink}
                    className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-dark transition-all shadow-sm"
                  >
                    <HiOutlineEye className="w-5 h-5" />
                    {localProgress ? 'Continue Reading' : 'Start Reading'}
                  </Link>
                )}
                {canPreview && (
                  <Link
                    href={`/reader/${book.id}?preview=true`}
                    className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-dark transition-all shadow-sm"
                  >
                    <HiOutlineEye className="w-5 h-5" />
                    Preview ({book.preview_pages} pages)
                  </Link>
                )}
                {book.access_type === 'paid' && !canReadFull && (
                  <button className="inline-flex items-center gap-2 bg-accent text-white px-6 py-3 rounded-xl font-medium hover:bg-amber-600 transition-all shadow-sm">
                    Purchase — ${book.price}
                  </button>
                )}
                <Link
                  href={`/reader/${book.id}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium border border-zinc-200 text-zinc-600 hover:border-primary/30 hover:text-primary transition-all"
                >
                  <HiOutlineDownload className="w-5 h-5" />
                  Open Reader
                </Link>
              </div>

              {localProgress && (
                <div className="mt-6 flex items-center gap-2 text-sm text-zinc-500 bg-purple-bg rounded-xl px-4 py-3">
                  <HiOutlineClock className="w-4 h-4 text-primary" />
                  <span>
                    You read up to page {localProgress.currentPage}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
