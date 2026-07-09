'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getBook, borrowBook } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getGuestId, getLocalProgress } from '@/lib/localStorage'
import {
  BookOpen,
  ArrowLeft,
  Eye,
  Download,
  Clock,
  Tag,
  Loader2,
} from 'lucide-react'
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
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
        <Loader2 className="w-8 h-8 text-white/40 animate-spin" />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
        <div className="text-center">
          <h1 className="font-display text-3xl text-white mb-3" style={{ fontFamily: "'Instrument Serif', serif" }}>Book not found</h1>
          <Link href="/library" className="text-white/40 hover:text-white transition-colors text-sm font-body">Back to library</Link>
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
    <div className="min-h-screen" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
      <div className="max-w-5xl mx-auto px-6 pt-28 lg:pt-32 pb-20">
        <Link
          href="/library"
          className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors mb-8 font-body"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Library
        </Link>

        <div className="liquid-glass rounded-3xl overflow-hidden">
          <div className="lg:flex">
            {/* Cover */}
            <div className="lg:w-96 bg-white/5 flex items-center justify-center p-10 lg:p-12">
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={book.title}
                  className="w-full max-w-[280px] shadow-2xl rounded-2xl"
                />
              ) : (
                <BookOpen className="w-32 h-32 text-white/10" />
              )}
            </div>

            {/* Details */}
            <div className="flex-1 p-8 lg:p-10">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="font-display text-3xl lg:text-4xl text-white leading-[1.1]" style={{ fontFamily: "'Instrument Serif', serif" }}>
                    {book.title}
                  </h1>
                  <p className="text-white/40 mt-2 font-body">by {book.author}</p>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium shrink-0 font-body ${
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

              {book.tags && book.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {book.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-white/5 text-white/50 font-body"
                    >
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {book.description && (
                <p className="text-white/50 leading-relaxed mb-6 font-body">{book.description}</p>
              )}

              {isSummary && book.summary && (
                <div className="bg-white/5 rounded-2xl p-6 mb-6">
                  <h3 className="font-display text-lg text-white mb-3 flex items-center gap-2" style={{ fontFamily: "'Instrument Serif', serif" }}>
                    <BookOpen className="w-4 h-4 text-white/50" />
                    Summary
                  </h3>
                  <p className="text-sm text-white/40 leading-relaxed font-body">{book.summary}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {canReadFull && (
                  <Link
                    href={continueLink}
                    className="inline-flex items-center gap-2 liquid-glass rounded-full px-7 py-3 text-sm text-white transition-transform duration-200 hover:scale-[1.03] font-body"
                  >
                    <Eye className="w-4 h-4" />
                    {localProgress ? 'Continue Reading' : 'Start Reading'}
                  </Link>
                )}
                {canPreview && (
                  <Link
                    href={`/reader/${book.id}?preview=true`}
                    className="inline-flex items-center gap-2 liquid-glass rounded-full px-7 py-3 text-sm text-white transition-transform duration-200 hover:scale-[1.03] font-body"
                  >
                    <Eye className="w-4 h-4" />
                    Preview ({book.preview_pages} pages)
                  </Link>
                )}
                {book.access_type === 'paid' && !canReadFull && (
                  <button className="inline-flex items-center gap-2 liquid-glass rounded-full px-7 py-3 text-sm text-white transition-transform duration-200 hover:scale-[1.03] font-body">
                    Purchase — ${book.price}
                  </button>
                )}
                <Link
                  href={`/reader/${book.id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm text-white/40 hover:text-white border border-white/10 hover:border-white/30 transition-all font-body"
                >
                  <Download className="w-4 h-4" />
                  Open Reader
                </Link>
              </div>

              {localProgress && (
                <div className="mt-6 flex items-center gap-3 text-sm text-white/50 bg-white/5 rounded-2xl px-5 py-4 font-body">
                  <Clock className="w-4 h-4 text-white/40" />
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
