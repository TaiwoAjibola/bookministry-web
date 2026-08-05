'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { getUserBorrows, getUserReadingPlan } from '@/lib/db'
import { getAllLocalProgress } from '@/lib/localStorage'
import {
  BookOpen,
  Calendar,
  ArrowRight,
  User,
  LogOut,
  Clock,
  CheckCircle,
  Loader2,
} from 'lucide-react'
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
      <div className="pt-20 min-h-screen flex items-center justify-center bg-[#F6F6F6]">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    )
  }

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-[#F6F6F6]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-white border-b-8 border-accent rounded-2xl p-6 sm:p-8 shadow-sm mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center">
                <User className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-primary" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  {user ? profile?.display_name || 'Reader' : 'Guest Reader'}
                </h1>
                <p className="text-sm text-muted-foreground font-body">
                  {user ? profile?.email : 'Progress saved on this device'}
                </p>
              </div>
            </div>
            {user ? (
              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-4 py-2 text-sm text-muted-foreground hover:text-red-500 rounded-xl hover:bg-red-50 transition-all font-body"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <Link
                href="/auth"
                className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:scale-[1.03] transition-all shadow-sm font-body"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Borrowed Books */}
          {user && (
            <div className="bg-white border-b-4 border-accent rounded-2xl p-6 shadow-sm">
              <h2 className="font-display font-bold text-primary mb-4 flex items-center gap-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                <BookOpen className="w-5 h-5 text-accent" />
                Borrowed Books
              </h2>
              {borrows.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="w-10 h-10 text-primary/20 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground font-body">No books borrowed yet.</p>
                  <Link href="/library" className="text-sm text-accent hover:text-primary mt-2 inline-block font-body">
                    Browse library
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {borrows.map((b) => (
                    <li key={b.id} className="flex items-center justify-between text-sm p-3 bg-muted rounded-xl font-body">
                      <div>
                        <p className="font-medium text-primary truncate max-w-[180px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>{b.book_id}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(b.borrowed_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        b.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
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
            <div className="bg-white border-b-4 border-accent rounded-2xl p-6 shadow-sm">
              <h2 className="font-display font-bold text-primary mb-4 flex items-center gap-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                <Calendar className="w-5 h-5 text-accent" />
                Reading Plan
              </h2>
              {personalPlan ? (
                <div>
                  <p className="font-medium text-primary mb-1 font-body">{personalPlan.title}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 font-body">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    {personalPlan.entries.filter((e) => e.completed).length} of{' '}
                    {personalPlan.entries.length} days complete
                  </div>
                  <Link
                    href="/bible"
                    className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-primary transition-colors font-body"
                  >
                    View Plan <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-10 h-10 text-primary/20 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-3 font-body">No personal plan yet.</p>
                  <Link
                    href="/bible"
                    className="text-sm text-accent hover:text-primary font-body"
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
              <div className="bg-white border-b-4 border-accent rounded-2xl p-6 shadow-sm">
                <h2 className="font-display font-bold text-primary mb-4 flex items-center gap-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  <Clock className="w-5 h-5 text-accent" />
                  Local Progress
                </h2>
                {localBooks.length === 0 ? (
                  <div className="text-center py-8">
                    <BookOpen className="w-10 h-10 text-primary/20 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground font-body">No reading progress yet.</p>
                    <Link href="/library" className="text-sm text-accent hover:text-primary mt-2 inline-block font-body">
                      Start reading
                    </Link>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {localBooks.map((bookId) => (
                      <li key={bookId}>
                        <Link
                          href={`/reader/${bookId}`}
                          className="flex items-center gap-2 text-sm text-gray-700 hover:text-primary p-2 hover:bg-muted rounded-xl transition-all font-body"
                        >
                          <BookOpen className="w-4 h-4 text-accent" />
                          Continue reading
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-[#3F4648] border-b-8 border-accent rounded-2xl p-6 shadow-sm text-white">
                <h2 className="font-display font-bold text-lg mb-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>Sync Your Progress</h2>
                <p className="text-sm text-white/70 mb-5 font-body">
                  Sign in to keep your reading progress synced across all your devices.
                </p>
                <Link
                  href="/auth"
                  className="inline-flex bg-white text-primary px-5 py-2.5 rounded-xl text-sm font-medium hover:scale-[1.03] transition-all font-body"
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