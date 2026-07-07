import type { Metadata } from 'next'
import { EB_Garamond, Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth'
import Navbar from '@/components/Navbar'

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
  style: ['normal', 'italic'],
  weight: ['400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'Sovereign Grace Book Ministry — Preserving Biblical Truth',
  description:
    'A digital library preserving biblical truth for every generation. Explore theological books, devotionals, and Bible reading plans.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ebGaramond.variable} ${inter.variable}`}>
      <body className="font-body antialiased">
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="border-t border-zinc-100 py-12 text-center text-sm text-zinc-400 bg-zinc-50">
            <div className="max-w-6xl mx-auto px-4">
              <p className="font-heading text-base font-semibold text-zinc-800 mb-1">Sovereign Grace Book Ministry</p>
              <p>Preserving Biblical Truth for Every Generation</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  )
}
