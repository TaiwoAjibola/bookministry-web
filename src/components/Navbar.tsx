'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { getNotifications } from '@/lib/db'
import {
  HiOutlineBookOpen,
  HiOutlineBell,
  HiOutlineUser,
  HiOutlineLogout,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineLibrary,
  HiOutlineCalendar,
} from 'react-icons/hi'
import type { Notification } from '@/types'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/library', label: 'Library' },
  { href: '/bible', label: 'Bible Plan' },
]

export default function Navbar() {
  const { user, profile, logout, loading } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showNotif, setShowNotif] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    getNotifications().then(setNotifications)
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <HiOutlineBookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-zinc-900">
              Book <span className="text-primary">Ministry</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-primary rounded-lg hover:bg-purple-bg transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2.5 text-zinc-500 hover:text-primary hover:bg-purple-bg rounded-xl transition-all duration-200"
              >
                <HiOutlineBell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
                )}
              </button>
              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-lg border border-zinc-100 overflow-hidden">
                  <div className="p-4 border-b border-zinc-100">
                    <p className="font-heading font-semibold text-zinc-900">Notifications</p>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-6 text-sm text-zinc-400 text-center">No notifications yet.</div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-4 border-b border-zinc-50 hover:bg-purple-bg transition-colors">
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
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-zinc-600 hover:text-primary rounded-lg hover:bg-purple-bg transition-all duration-200"
                >
                  <HiOutlineUser className="w-4 h-4" />
                  {profile?.display_name || 'Profile'}
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 text-zinc-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200"
                >
                  <HiOutlineLogout className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="hidden md:inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-dark transition-all duration-200 shadow-sm"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2.5 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200"
            >
              {mobileOpen ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-100 bg-white/95 backdrop-blur-md px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-zinc-600 hover:text-primary rounded-lg hover:bg-purple-bg transition-all"
            >
              {link.label === 'Library' && <HiOutlineLibrary className="w-4 h-4" />}
              {link.label === 'Bible Plan' && <HiOutlineCalendar className="w-4 h-4" />}
              {link.label === 'Home' && <HiOutlineBookOpen className="w-4 h-4" />}
              {link.label}
            </Link>
          ))}
          <hr className="my-2 border-zinc-100" />
          {user ? (
            <>
              <Link href="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-zinc-600 hover:text-primary rounded-lg hover:bg-purple-bg">
                Profile
              </Link>
              <button onClick={logout} className="w-full text-left px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 rounded-lg">
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/auth" onClick={() => setMobileOpen(false)} className="block text-center bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-medium">
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
