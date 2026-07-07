'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getBook, saveReadingProgress } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getGuestId, getLocalProgress, saveLocalProgress } from '@/lib/localStorage'
import { HiOutlineArrowLeft, HiOutlineBookOpen, HiOutlineDownload } from 'react-icons/hi'
import type { Book } from '@/types'

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null)

  const isPreview = searchParams.get('preview') === 'true'

  useEffect(() => {
    getBook(id).then((b) => {
      setBook(b)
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center">
          <h1 className="font-heading text-2xl font-bold text-zinc-900 mb-2">Book not found</h1>
          <Link href="/library" className="text-primary hover:text-primary-dark">Back to library</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-100">
      {/* Toolbar */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200 px-4 py-3 flex items-center gap-3">
        <Link
          href={`/books/${book.id}`}
          className="p-2 text-zinc-500 hover:text-primary rounded-lg hover:bg-purple-bg transition-all"
        >
          <HiOutlineArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-zinc-900 truncate font-heading">{book.title}</h1>
          <p className="text-xs text-zinc-500 truncate">{book.author}</p>
        </div>
        {totalPages > 0 && (
          <div className="hidden sm:flex items-center gap-2 text-sm text-zinc-600">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-30 text-xs font-medium transition-all"
            >
              Prev
            </button>
            <span className="text-xs font-medium text-zinc-700">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-30 text-xs font-medium transition-all"
            >
              Next
            </button>
          </div>
        )}
        {book.file_type === 'epub' && (
          <a
            href={book.file_url}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-dark transition-all"
          >
            <HiOutlineDownload className="w-4 h-4" />
            Download
          </a>
        )}
      </div>

      {/* Content */}
      <div className="flex-1">
        {book.file_type === 'pdf' ? (
          <iframe
            src={`${book.file_url}#page=${currentPage}`}
            className="w-full h-full"
            title={book.title}
          />
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center shadow-sm">
              <HiOutlineBookOpen className="w-20 h-20 mx-auto text-primary/20 mb-6" />
              <h2 className="font-heading text-xl font-semibold text-zinc-900 mb-2">EPUB Reader</h2>
              <p className="text-zinc-500 mb-6 max-w-sm mx-auto">
                EPUB files are best viewed after downloading. Open the file in your preferred reader.
              </p>
              <a
                href={book.file_url}
                download
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-dark transition-all shadow-sm"
              >
                <HiOutlineDownload className="w-5 h-5" />
                Download EPUB
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {totalPages > 0 && (
        <div className="sticky bottom-0 bg-white/90 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="sm:hidden px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs disabled:opacity-30"
            >
              Prev
            </button>
            <div className="flex-1">
              <div className="w-full bg-zinc-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentPage / totalPages) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-xs text-zinc-500 font-medium">
              {Math.round((currentPage / totalPages) * 100)}%
            </span>
            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              className="sm:hidden px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
