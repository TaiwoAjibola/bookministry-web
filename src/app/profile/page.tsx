'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { getUserBorrows, getBook, getUserReadingPlan } from '@/lib/db'
import { getAllLocalProgress } from '@/lib/localStorage'
import { HiOutlineBookOpen, HiOutlineCalendar, HiOutlineArrowRight } from 'react-icons/hi'
import type { Borrow, Book, ReadingPlan } from '@/types'

export default function ProfilePage() {
  const { user, profile, loading: authLoading, logout } = useAuth()
  const router = useRouter()
  const [borrows, setBorrows] = useState<Borrow[]>([])
  const [localBooks, setLocalBooks] = useState<string[]>([])
  const [personalPlan, setPersonalPlan] = useState<ReadingPlan | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      // Show local progress for guests
      const local = getAllLocalProgress()
      setLocalBooks(Object.keys(local))
      setLoading(false)
      return
    }
    Promise.all([
      getUserBorrows(user.id),
      getUserReadingPlan(user.id),
    ]).then(([b, p]) => {
      setBorrows(b)
      setPersonalPlan(p)
      setLoading(false)
    })
  }, [user, authLoading])

  if (authLoading || loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><p className="text-zinc-500">Loading...</p></div>
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {user ? profile?.display_name || 'Profile' : 'Guest'}
          </h1>
          <p className="text-sm text-zinc-500">
            {user ? profile?.email : 'Reading progress is saved on this device.'}
          </p>
        </div>
        {user ? (
          <button
            onClick={logout}
            className="text-sm text-zinc-600 hover:text-zinc-900"
          >
            Sign Out
          </button>
        ) : (
          <Link
            href="/auth"
            className="bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* For signed-in users: borrows */}
        {user && (
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 flex items-center gap-2">
              <HiOutlineBookOpen className="w-5 h-5" />
              Borrowed Books
            </h2>
            {borrows.length === 0 ? (
              <p className="text-sm text-zinc-500">No books borrowed yet.</p>
            ) : (
              <ul className="space-y-3">
                {borrows.map((b) => (
                  <li key={b.id} className="flex items-center justify-between text-sm">
                    <span className="text-zinc-700">{b.book_id}</span>
                    <span className={`text-xs ${
                      b.status === 'active' ? 'text-green-600' : 'text-zinc-400'
                    }`}>
                      {b.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Personal reading plan */}
        {user && (
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 flex items-center gap-2">
              <HiOutlineCalendar className="w-5 h-5" />
              Reading Plan
            </h2>
            {personalPlan ? (
              <div>
                <p className="text-sm font-medium text-zinc-900 mb-2">{personalPlan.title}</p>
                <p className="text-xs text-zinc-500 mb-3">
                  {personalPlan.entries.filter((e) => e.completed).length} of {personalPlan.entries.length} days complete
                </p>
                <Link
                  href="/bible"
                  className="text-sm font-medium text-zinc-900 hover:text-zinc-600 flex items-center gap-1"
                >
                  View Plan <HiOutlineArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-sm text-zinc-500 mb-3">No personal plan yet.</p>
                <Link
                  href="/bible"
                  className="text-sm font-medium text-zinc-900 hover:text-zinc-600"
                >
                  Create one
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Guest: local progress */}
        {!user && (
          <>
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 mb-4">Local Progress</h2>
              {localBooks.length === 0 ? (
                <p className="text-sm text-zinc-500">No reading progress saved on this device.</p>
              ) : (
                <ul className="space-y-2">
                  {localBooks.map((bookId) => (
                    <li key={bookId} className="text-sm">
                      <Link
                        href={`/reader/${bookId}`}
                        className="text-zinc-700 hover:text-zinc-900 hover:underline"
                      >
                        Continue reading →
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 mb-4">Sync Your Progress</h2>
              <p className="text-sm text-zinc-500 mb-4">
                Sign in to sync your reading progress across devices.
              </p>
              <Link
                href="/auth"
                className="inline-flex bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Sign In / Create Account
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
