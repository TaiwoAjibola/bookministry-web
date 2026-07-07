'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getBook, saveReadingProgress } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getGuestId, getLocalProgress, saveLocalProgress } from '@/lib/localStorage'
import { HiOutlineArrowLeft, HiOutlineBookOpen } from 'react-icons/hi'
import type { Book } from '@/types'

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null)

  const isPreview = searchParams.get('preview') === 'true'

  useEffect(() => {
    getBook(id).then((b) => {
      setBook(b)
      // Restore progress
      const saved = getLocalProgress(id)
      if (saved) {
        setCurrentPage(saved.currentPage)
        setTotalPages(saved.totalPages)
      }
      setLoading(false)
    })
  }, [id])

  const persistProgress = useCallback(
    (page: number, total: number) => {
      const guestId = getGuestId()
      saveLocalProgress(id, { currentPage: page, currentChapter: `Page ${page}`, totalPages: total })
      if (user) {
        saveReadingProgress({
          book_id: id,
          userId: user.id,
          guestId: null,
          currentPage: page,
          currentChapter: `Page ${page}`,
          totalPages: total,
        })
      }
    },
    [id, user]
  )

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => persistProgress(page, totalPages), 1000)
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-zinc-500">Loading...</p></div>
  }

  if (!book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">Book not found</h1>
        <Link href="/library" className="text-zinc-600 hover:text-zinc-900">Back to library</Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Reader toolbar */}
      <div className="sticky top-0 z-40 bg-white border-b border-zinc-200 px-4 py-3 flex items-center gap-4">
        <Link
          href={`/books/${book.id}`}
          className="p-2 text-zinc-500 hover:text-zinc-900 transition-colors"
        >
          <HiOutlineArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-zinc-900 truncate">{book.title}</h1>
          <p className="text-xs text-zinc-500 truncate">{book.author}</p>
        </div>
        {totalPages > 0 && (
          <div className="flex items-center gap-2 text-sm text-zinc-600">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="px-2 py-1 rounded border border-zinc-200 hover:bg-zinc-50 disabled:opacity-30 text-xs"
            >
              Prev
            </button>
            <span className="text-xs">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              className="px-2 py-1 rounded border border-zinc-200 hover:bg-zinc-50 disabled:opacity-30 text-xs"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Book content */}
      <div className="flex-1 bg-zinc-100">
        {book.file_type === 'pdf' ? (
          <iframe
            ref={iframeRef}
            src={`${book.file_url}#page=${currentPage}`}
            className="w-full h-full"
            title={book.title}
            onLoad={() => {
              // Attempt to get page count from PDF (limited via iframe)
              // In production, use PDF.js for full control
            }}
          />
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="bg-white rounded-xl border border-zinc-200 p-8 text-center">
              <HiOutlineBookOpen className="w-16 h-16 mx-auto text-zinc-300 mb-4" />
              <h2 className="text-lg font-semibold text-zinc-900 mb-2">EPUB Reader</h2>
              <p className="text-sm text-zinc-500 mb-4">
                EPUB files are best read by downloading the file.
              </p>
              <a
                href={book.file_url}
                download
                className="inline-flex items-center gap-2 bg-zinc-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Download EPUB
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Progress bar at bottom */}
      {totalPages > 0 && (
        <div className="sticky bottom-0 bg-white border-t border-zinc-200 px-4 py-2">
          <div className="max-w-4xl mx-auto">
            <div className="w-full bg-zinc-200 rounded-full h-1.5">
              <div
                className="bg-zinc-900 h-1.5 rounded-full transition-all"
                style={{ width: `${(currentPage / totalPages) * 100}%` }}
              />
            </div>
            <p className="text-[10px] text-zinc-400 mt-1 text-center">
              {Math.round((currentPage / totalPages) * 100)}% complete
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
