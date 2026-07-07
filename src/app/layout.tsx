import type { Metadata } from 'next'
import { Outfit, Work_Sans } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth'
import Navbar from '@/components/Navbar'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
})

const workSans = Work_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Book Ministry — Read, Grow, and Study',
  description:
    'Browse our library of theological books, devotionals, and Bible reading plans. Grow in faith through daily scripture and curated ministry resources.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${workSans.variable}`}>
      <body className="font-body antialiased">
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="border-t border-zinc-100 py-12 text-center text-sm text-zinc-400 bg-zinc-50">
            <div className="max-w-6xl mx-auto px-4">
              <p className="font-heading text-base font-semibold text-zinc-800 mb-1">Book Ministry</p>
              <p>Read. Grow. Share.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  )
}
