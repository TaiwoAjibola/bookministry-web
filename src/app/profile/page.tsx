'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { getUserBorrows, getUserReadingPlan } from '@/lib/db'
import { getAllLocalProgress } from '@/lib/localStorage'
import {
  HiOutlineBookOpen,
  HiOutlineCalendar,
  HiOutlineArrowRight,
  HiOutlineUser,
  HiOutlineLogout,
  HiOutlineClock,
  HiOutlineCheckCircle,
} from 'react-icons/hi'
import type { Borrow, ReadingPlan } from '@/types'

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
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-zinc-50/50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl border border-zinc-100 p-6 sm:p-8 shadow-sm mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-purple-bg rounded-2xl flex items-center justify-center">
                <HiOutlineUser className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h1 className="font-heading text-xl font-bold text-zinc-900">
                  {user ? profile?.display_name || 'Reader' : 'Guest Reader'}
                </h1>
                <p className="text-sm text-zinc-500">
                  {user ? profile?.email : 'Progress saved on this device'}
                </p>
              </div>
            </div>
            {user ? (
              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-4 py-2 text-sm text-zinc-600 hover:text-red-500 rounded-xl hover:bg-red-50 transition-all"
              >
                <HiOutlineLogout className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <Link
                href="/auth"
                className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-dark transition-all shadow-sm"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Borrowed Books */}
          {user && (
            <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
              <h2 className="font-heading font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                <HiOutlineBookOpen className="w-5 h-5 text-primary" />
                Borrowed Books
              </h2>
              {borrows.length === 0 ? (
                <div className="text-center py-8">
                  <HiOutlineBookOpen className="w-10 h-10 text-zinc-200 mx-auto mb-3" />
                  <p className="text-sm text-zinc-500">No books borrowed yet.</p>
                  <Link href="/library" className="text-sm text-primary hover:text-primary-dark mt-2 inline-block">
                    Browse library
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {borrows.map((b) => (
                    <li key={b.id} className="flex items-center justify-between text-sm p-3 bg-zinc-50 rounded-xl">
                      <div>
                        <p className="font-medium text-zinc-900 truncate max-w-[180px]">{b.book_id}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {new Date(b.borrowed_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        b.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-zinc-100 text-zinc-500'
                      }`}>
                        {b.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Reading Plan */}
          {user && (
            <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
              <h2 className="font-heading font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                <HiOutlineCalendar className="w-5 h-5 text-primary" />
                Reading Plan
              </h2>
              {personalPlan ? (
                <div>
                  <p className="font-medium text-zinc-900 mb-1">{personalPlan.title}</p>
                  <div className="flex items-center gap-2 text-sm text-zinc-500 mb-4">
                    <HiOutlineCheckCircle className="w-4 h-4 text-green-500" />
                    {personalPlan.entries.filter((e) => e.completed).length} of{' '}
                    {personalPlan.entries.length} days complete
                  </div>
                  <Link
                    href="/bible"
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                  >
                    View Plan <HiOutlineArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <HiOutlineCalendar className="w-10 h-10 text-zinc-200 mx-auto mb-3" />
                  <p className="text-sm text-zinc-500 mb-3">No personal plan yet.</p>
                  <Link
                    href="/bible"
                    className="text-sm text-primary hover:text-primary-dark"
                  >
                    Create one
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Guest: Local Progress */}
          {!user && (
            <>
              <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
                <h2 className="font-heading font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                  <HiOutlineClock className="w-5 h-5 text-primary" />
                  Local Progress
                </h2>
                {localBooks.length === 0 ? (
                  <div className="text-center py-8">
                    <HiOutlineBookOpen className="w-10 h-10 text-zinc-200 mx-auto mb-3" />
                    <p className="text-sm text-zinc-500">No reading progress yet.</p>
                    <Link href="/library" className="text-sm text-primary hover:text-primary-dark mt-2 inline-block">
                      Start reading
                    </Link>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {localBooks.map((bookId) => (
                      <li key={bookId}>
                        <Link
                          href={`/reader/${bookId}`}
                          className="flex items-center gap-2 text-sm text-zinc-700 hover:text-primary p-2 hover:bg-purple-bg rounded-xl transition-all"
                        >
                          <HiOutlineBookOpen className="w-4 h-4 text-primary/50" />
                          Continue reading
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-gradient-to-br from-primary to-primary-dark rounded-2xl p-6 shadow-sm text-white">
                <h2 className="font-heading font-semibold text-lg mb-2">Sync Your Progress</h2>
                <p className="text-sm text-primary-light mb-5">
                  Sign in to keep your reading progress synced across all your devices.
                </p>
                <Link
                  href="/auth"
                  className="inline-flex bg-white text-primary px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-100 transition-all"
                >
                  Sign In / Create Account
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
