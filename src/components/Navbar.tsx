'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { getNotifications } from '@/lib/db'
import { HiOutlineBookOpen, HiOutlineBell, HiOutlineUser, HiOutlineLogout, HiOutlineMenu, HiOutlineX } from 'react-icons/hi'
import type { Notification } from '@/types'

export default function Navbar() {
  const { user, profile, logout, loading } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showNotif, setShowNotif] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    getNotifications().then(setNotifications)
  }, [])

  const unreadCount = notifications.length

  const navLinks = [
    { href: '/library', label: 'Library' },
    { href: '/bible', label: 'Bible Plan' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <HiOutlineBookOpen className="w-6 h-6 text-zinc-900" />
              <span className="font-bold text-lg text-zinc-900">Book Ministry</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                <HiOutlineBell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-zinc-200 overflow-hidden">
                  <div className="p-3 border-b border-zinc-100">
                    <p className="text-sm font-semibold text-zinc-900">Notifications</p>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-4 text-sm text-zinc-500 text-center">No notifications yet.</div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-3 border-b border-zinc-50 hover:bg-zinc-50">
                          <p className="text-sm font-medium text-zinc-900">{n.title}</p>
                          <p className="text-xs text-zinc-500 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {loading ? null : user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <HiOutlineUser className="w-5 h-5" />
                  {profile?.display_name || 'Profile'}
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <HiOutlineLogout className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="hidden md:inline-flex bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-zinc-600"
            >
              {mobileOpen ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/profile" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-zinc-600 hover:text-zinc-900">
                Profile
              </Link>
              <button onClick={logout} className="block text-sm font-medium text-red-600">Sign Out</button>
            </>
          ) : (
            <Link href="/auth" onClick={() => setMobileOpen(false)} className="block text-sm font-medium bg-zinc-900 text-white text-center px-4 py-2 rounded-lg">
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
