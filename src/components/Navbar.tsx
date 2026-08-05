'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { getNotifications } from '@/lib/db'
import { Menu, X, Bell, User, LogOut, BookOpen, Library, Calendar } from 'lucide-react'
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

  useEffect(() => {
    getNotifications().then(setNotifications)
  }, [])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-2xl tracking-tight text-foreground">
              Sovereign Grace<sup className="text-xs text-accent">®</sup>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors font-medium ${
                  i === 0
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2.5 text-muted-foreground hover:text-primary rounded-lg transition-all duration-200"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
                )}
              </button>
              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-border overflow-hidden shadow-lg">
                  <div className="p-4 border-b border-border">
                    <p className="font-body text-sm font-medium text-foreground">Notifications</p>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-6 text-sm text-muted-foreground text-center">No notifications yet.</div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-4 border-b border-border/50 hover:bg-muted transition-colors">
                          <p className="text-sm font-medium text-foreground">{n.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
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
                  className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-primary rounded-lg transition-all duration-200"
                >
                  <User className="w-4 h-4" />
                  {profile?.display_name || 'Profile'}
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 text-muted-foreground hover:text-primary rounded-lg transition-all duration-200"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="hidden md:inline-flex rounded-full px-6 py-2.5 text-sm text-white bg-primary transition-transform duration-200 hover:scale-[1.03]"
              >
                Begin Journey
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2.5 text-foreground rounded-lg transition-all duration-200"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white px-4 py-4 space-y-1 mx-4 mt-2 rounded-2xl border border-border shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-muted-foreground hover:text-primary rounded-lg transition-colors"
            >
              {link.label === 'Library' && <Library className="w-4 h-4" />}
              {link.label === 'Bible Plan' && <Calendar className="w-4 h-4" />}
              {link.label === 'Home' && <BookOpen className="w-4 h-4" />}
              {link.label}
            </Link>
          ))}
          <hr className="my-2 border-border" />
          {user ? (
            <>
              <Link href="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm text-muted-foreground hover:text-primary rounded-lg">
                Profile
              </Link>
              <button onClick={logout} className="w-full text-left px-3 py-2.5 text-sm text-muted-foreground hover:text-primary rounded-lg">
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/auth" onClick={() => setMobileOpen(false)} className="block text-center rounded-full px-4 py-2.5 text-sm text-white bg-primary">
              Begin Journey
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
