'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getBook, borrowBook } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getGuestId, getLocalProgress } from '@/lib/localStorage'
import { HiOutlineBookOpen, HiOutlineArrowLeft, HiOutlineEye, HiOutlineDownload } from 'react-icons/hi'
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
    return <div className="flex items-center justify-center min-h-[60vh]"><p className="text-zinc-500">Loading...</p></div>
  }

  if (!book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">Book not found</h1>
        <Link href="/library" className="text-zinc-600 hover:text-zinc-900">Back to library</Link>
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/library"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-6 transition-colors"
      >
        <HiOutlineArrowLeft className="w-4 h-4" />
        Back to Library
      </Link>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="md:flex">
          <div className="md:w-80 bg-zinc-50 flex items-center justify-center p-8">
            {book.cover_url ? (
              <img src={book.cover_url} alt={book.title} className="w-full max-w-[200px] shadow-lg rounded-lg" />
            ) : (
              <HiOutlineBookOpen className="w-32 h-32 text-zinc-300" />
            )}
          </div>
          <div className="flex-1 p-6 md:p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-zinc-900">{book.title}</h1>
                <p className="text-zinc-500 mt-1">{book.author}</p>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                book.access_type === 'free' ? 'bg-green-100 text-green-700' :
                book.access_type === 'paid' ? 'bg-purple-100 text-purple-700' :
                book.access_type === 'preview' ? 'bg-blue-100 text-blue-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {book.access_type}
              </span>
            </div>

            {book.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {book.tags.map((tag, i) => (
                  <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-zinc-100 text-zinc-600">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {book.description && (
              <p className="text-zinc-700 text-sm leading-relaxed mb-6">{book.description}</p>
            )}

            {isSummary && book.summary && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <h3 className="text-sm font-semibold text-amber-800 mb-2">Summary</h3>
                <p className="text-sm text-amber-700 leading-relaxed">{book.summary}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {canReadFull && (
                <Link
                  href={continueLink}
                  className="inline-flex items-center gap-2 bg-zinc-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  <HiOutlineEye className="w-4 h-4" />
                  {localProgress ? 'Continue Reading' : 'Start Reading'}
                </Link>
              )}
              {canPreview && (
                <Link
                  href={`/reader/${book.id}?preview=true`}
                  className="inline-flex items-center gap-2 bg-zinc-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  <HiOutlineEye className="w-4 h-4" />
                  Preview ({book.preview_pages} pages)
                </Link>
              )}
              {book.access_type === 'paid' && !canReadFull && (
                <button className="inline-flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors">
                  Purchase — ${book.price}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
