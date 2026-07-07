'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getFeaturedBooks, getCategories, getBooks, getChurchReadingPlan } from '@/lib/db'
import { getDailyVerse } from '@/lib/bible'
import {
  HiOutlineBookOpen,
  HiOutlineCalendar,
  HiOutlineArrowRight,
  HiOutlineHeart,
  HiOutlineUsers,
  HiOutlineLightBulb,
  HiOutlineSparkles,
  HiOutlineChevronRight,
} from 'react-icons/hi'
import type { Book, Category, ReadingPlan } from '@/types'
import type { BibleVerseResult } from '@/lib/bible'

export default function HomePage() {
  const [bookOfMonth, setBookOfMonth] = useState<Book | null>(null)
  const [bookOfWeek, setBookOfWeek] = useState<Book | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [recentBooks, setRecentBooks] = useState<Book[]>([])
  const [readingPlan, setReadingPlan] = useState<ReadingPlan | null>(null)
  const [dailyVerse, setDailyVerse] = useState<BibleVerseResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      getFeaturedBooks('month'),
      getFeaturedBooks('week'),
      getCategories(),
      getBooks({ limitCount: 8 }),
      getChurchReadingPlan(),
      getDailyVerse(),
    ]).then((results) => {
      const [month, week, cats, recent, plan, verse] = results.map(
        (r) => (r.status === 'fulfilled' ? r.value : null) as any
      )
      setBookOfMonth(month?.[0] ?? null)
      setBookOfWeek(week?.[0] ?? null)
      setCategories(Array.isArray(cats) ? cats : [])
      setRecentBooks(Array.isArray(recent) ? recent : [])
      setReadingPlan(plan ?? null)
      setDailyVerse(verse ?? null)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-black relative overflow-hidden">
        <style>
          {`
            /* Layer 1 - Typography Foundation */
            .font-display {
              font-family: 'EB Garamond', 'Crimson Pro', serif;
              font-weight: 400;
              letter-spacing: -0.02em;
            }
            .font-body {
              font-family: 'Inter', 'Source Sans Pro', sans-serif;
              font-weight: 300;
              letter-spacing: 0.01em;
            }

            /* Layer 2 - Motion */
            @keyframes textFadeIn {
              0% { opacity: 0; transform: translateY(40px); filter: blur(8px); }
              100% { opacity: 1; transform: translateY(0); filter: blur(0); }
            }
            .animate-textFadeIn {
              animation: textFadeIn 2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
            }
            @keyframes textMorph {
              0% { transform: scaleX(0); transform-origin: left; }
              40% { transform: scaleX(1); transform-origin: left; }
              60% { transform: scaleX(1); transform-origin: left; }
              100% { transform: scaleX(0); transform-origin: left; }
            }
            .animate-textMorph {
              animation: textMorph 4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
              animation-delay: 2s;
            }
            @keyframes scrollStory {
              0% { transform: translateY(0); opacity: 1; }
              50% { transform: translateY(10px); opacity: 0.6; }
              100% { transform: translateY(20px); opacity: 0.3; }
            }
            .animate-scrollStory {
              animation: scrollStory 2s ease-in-out infinite;
              animation-delay: 5s;
            }
            @keyframes parallax {
              0% { transform: translate3d(0, 0, 0); }
              50% { transform: translate3d(-30px, -20px, 0); }
              100% { transform: translate3d(0, 0, 0); }
            }
            .animate-parallax {
              animation: parallax 8s ease-in-out infinite;
            }

            /* Layer 3 - Light */
            @keyframes ambientLight {
              0%, 100% { box-shadow: 0 0 60px rgba(124, 58, 237, 0.1); }
              50% { box-shadow: 0 0 120px rgba(124, 58, 237, 0.3); }
            }
            .animate-ambientLight {
              animation: ambientLight 6s ease-in-out infinite;
            }
            @keyframes spotlight {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(100vw); }
            }
            .animate-spotlight {
              animation: spotlight 4s linear infinite;
              animation-delay: 3s;
            }
            @keyframes softGlow {
              0%, 100% { filter: brightness(1) drop-shadow(0 0 40px rgba(202, 138, 4, 0.2)); }
              50% { filter: brightness(1.2) drop-shadow(0 0 80px rgba(202, 138, 4, 0.4)); }
            }
            .animate-softGlow {
              animation: softGlow 5s ease-in-out infinite;
            }

            /* Layer 4 - Shapes (Procedural) */
            @keyframes bookGeometry {
              0% { transform: perspective(1200px) rotateY(0deg) rotateX(0deg) scale(0.8); opacity: 0; }
              50% { opacity: 0.8; }
              100% { transform: perspective(1200px) rotateY(360deg) rotateX(15deg) scale(1); opacity: 1; }
            }
            .animate-bookGeometry {
              animation: bookGeometry 3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
              animation-delay: 3s;
              transform-style: preserve-3d;
            }
            @keyframes pageTurn {
              0% { transform: scaleX(1) translateZ(0); }
              50% { transform: scaleX(0.05) translateZ(20px) rotateY(80deg); }
              100% { transform: scaleX(1) translateZ(0) rotateY(0deg); }
            }
            .animate-pageTurn {
              animation: pageTurn 4s ease-in-out forwards;
              animation-delay: 4.5s;
              transform-origin: left center;
            }
            @keyframes shelfFormation {
              0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
              50% { opacity: 0.6; }
              100% { transform: translateY(0) rotate(360deg); opacity: 1; }
            }
            .animate-shelfFormation {
              animation: shelfFormation 5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
            }

            /* Camera-First Storytelling */
            .camera-viewport {
              perspective: 1000px;
              transform-style: preserve-3d;
            }

            /* Procedural Book Generator */
            .book-procedural {
              position: relative;
              background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
              border: 1px solid rgba(124, 58, 237, 0.2);
              box-shadow: inset 0 0 30px rgba(124, 58, 237, 0.1), 0 10px 30px rgba(0, 0, 0, 0.5);
              transform-style: preserve-3d;
              transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .book-procedural:hover {
              transform: translateY(-5px) rotateY(5deg) scale(1.05);
              box-shadow: inset 0 0 40px rgba(124, 58, 237, 0.3), 0 20px 40px rgba(124, 58, 237, 0.2);
            }

            /* Particle System */
            @keyframes scriptureParticles {
              0% { transform: scale(0); opacity: 0; }
              50% { transform: scale(1.5); opacity: 0.8; }
              100% { transform: scale(1); opacity: 0; }
            }
            .animate-scriptureParticles {
              animation: scriptureParticles 3s ease-out forwards;
            }
          `}
        </style>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-900/50 to-black" />
          <div className="absolute inset-0 animate-spotlight bg-gradient-to-r from-transparent via-white/5 to-transparent w-32" />
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center z-10 px-8">
            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold text-white mb-6 animate-textFadeIn tracking-tight leading-none">
              Preserving Biblical Truth
            </h1>
            
            <div className="relative mb-12">
              <p className="font-body text-lg sm:text-xl text-zinc-300 font-light tracking-wide animate-textFadeIn">
                For Every Generation
              </p>
              <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-primary to-transparent animate-textMorph" />
            </div>
            
            <div className="relative inline-block">
              <div className="w-40 h-56 book-procedural animate-bookGeometry transform -rotate-6">
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/50 animate-pageTurn origin-left" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-48 book-procedural transform rotate-3 animate-bookGeometry" style={{ animationDelay: '1s' }}>
                    <div className="absolute top-0 left-0 w-full h-1 bg-accent/50 animate-pageTurn origin-left" style={{ animationDelay: '2s' }} />
                  </div>
                </div>
              </div>
              <div className="absolute -top-6 -right-6 w-28 h-40 book-procedural animate-bookGeometry animate-softGlow" style={{ animationDelay: '0.5s' }}>
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/40 animate-pageTurn origin-left" style={{ animationDelay: '1.5s' }} />
              </div>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 animate-scrollStory">
          <div className="flex flex-col items-center gap-3">
            <p className="text-xs text-zinc-500 font-body tracking-widest uppercase animate-textFadeIn" style={{ animationDelay: '5s' }}>Begin Your Journey</p>
            <div className="w-px h-20 bg-gradient-to-b from-zinc-500/50 to-transparent" />
            <svg className="w-6 h-6 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Layer 1 - Typography Foundation */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Crimson+Pro:ital,wght@0,400;0,500;1,400&family=Inter:ital,wght@0,300;0,400;0,500;1,400&display=swap');
        
        .font-heading {
          font-family: 'EB Garamond', 'Crimson Pro', serif;
          font-weight: 500;
          letter-spacing: -0.02em;
          line-height: 1.2;
        }
        
        .font-body {
          font-family: 'Inter', 'Source Sans Pro', sans-serif;
          font-weight: 300;
          letter-spacing: 0.01em;
          line-height: 1.6;
        }
        
        /* Editorial Hierarchy */
        .display-1 {
          font-size: clamp(3rem, 8vw, 6rem);
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.03em;
        }
        
        .display-2 {
          font-size: clamp(2rem, 6vw, 4rem);
          font-weight: 500;
          line-height: 1.15;
        }
        
        .heading-1 {
          font-size: clamp(1.5rem, 4vw, 2.5rem);
          font-weight: 500;
          line-height: 1.2;
        }
        
        .heading-2 {
          font-size: clamp(1.25rem, 3vw, 2rem);
          font-weight: 400;
          line-height: 1.25;
        }
        
        .body-large {
          font-size: 1.125rem;
          line-height: 1.7;
          font-weight: 300;
        }
        
        .body-base {
          font-size: 1rem;
          line-height: 1.6;
          font-weight: 300;
        }
        
        .caption {
          font-size: 0.875rem;
          line-height: 1.4;
          font-weight: 400;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
      `}</style>
      
      {/* Color System */}
      <style jsx>{`
        :root {
          --primary: #7C3AED;
          --primary-dark: #6D28D9;
          --primary-light: #A78BFA;
          --accent: #CA8A04;
          --accent-dark: #B45309;
          --accent-light: #FACC15;
          --white: #FFFFFF;
          --black: #000000;
          --dark: #171717;
          --darker: #0A0A0A;
          --gray-100: #F5F5F5;
          --gray-200: #E5E5E5;
          --gray-300: #D4D4D4;
          --gray-400: #A3A3A3;
          --gray-500: #737373;
          --gray-600: #525252;
          --gray-700: #404040;
          --gray-800: #262626;
          --gray-900: #171717;
        }
        
        .text-primary { color: var(--primary); }
        .text-primary-dark { color: var(--primary-dark); }
        .text-primary-light { color: var(--primary-light); }
        .text-accent { color: var(--accent); }
        .text-accent-dark { color: var(--accent-dark); }
        .text-accent-light { color: var(--accent-light); }
        .text-white { color: var(--white); }
        .text-black { color: var(--black); }
        .text-dark { color: var(--dark); }
        .text-gray-100 { color: var(--gray-100); }
        .text-gray-200 { color: var(--gray-200); }
        .text-gray-300 { color: var(--gray-300); }
        .text-gray-400 { color: var(--gray-400); }
        .text-gray-500 { color: var(--gray-500); }
        .text-gray-600 { color: var(--gray-600); }
        .text-gray-700 { color: var(--gray-700); }
        .text-gray-800 { color: var(--gray-800); }
        .text-gray-900 { color: var(--gray-900); }
        
        .bg-primary { background-color: var(--primary); }
        .bg-primary-dark { background-color: var(--primary-dark); }
        .bg-primary-light { background-color: var(--primary-light); }
        .bg-accent { background-color: var(--accent); }
        .bg-accent-dark { background-color: var(--accent-dark); }
        .bg-accent-light { background-color: var(--accent-light); }
        .bg-white { background-color: var(--white); }
        .bg-black { background-color: var(--black); }
        .bg-dark { background-color: var(--dark); }
        .bg-darker { background-color: var(--darker); }
        .bg-gray-100 { background-color: var(--gray-100); }
        .bg-gray-200 { background-color: var(--gray-200); }
        .bg-gray-300 { background-color: var(--gray-300); }
        .bg-gray-400 { background-color: var(--gray-400); }
        .bg-gray-500 { background-color: var(--gray-500); }
        .bg-gray-600 { background-color: var(--gray-600); }
        .bg-gray-700 { background-color: var(--gray-700); }
        .bg-gray-800 { background-color: var(--gray-800); }
        .bg-gray-900 { background-color: var(--gray-900); }
        
        .border-primary { border-color: var(--primary); }
        .border-accent { border-color: var(--accent); }
        .border-gray-200 { border-color: var(--gray-200); }
        .border-gray-300 { border-color: var(--gray-300); }
        .border-white/20 { border-color: rgba(255, 255, 255, 0.2); }
        .border-white/10 { border-color: rgba(255, 255, 255, 0.1); }
        .border-black/10 { border-color: rgba(0, 0, 0, 0.1); }
      `}</style>
      
      {/* Screen reader content for SEO */}
      <div className="sr-only">
        <h1>Sovereign Grace Book Ministry</h1>
        <p>Preserving Biblical Truth for Every Generation</p>
      </div>
      {/* ─── Cinematic Entrance ─── */}
      <section id="entrance" className="relative min-h-screen bg-black overflow-hidden">
        <style>
          {`
            @keyframes cameraPan {
              0% { transform: translateX(-10%) scale(1.1); }
              50% { transform: translateX(0) scale(1); }
              100% { transform: translateX(10%) scale(1.05); }
            }
            .animate-cameraPan {
              animation: cameraPan 20s ease-in-out infinite;
            }
            @keyframes bookShelfFloat {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-20px); }
            }
            .animate-bookShelfFloat {
              animation: bookShelfFloat 8s ease-in-out infinite;
            }
            @keyframes bookSlideIn {
              0% { transform: translateX(-100%) rotateY(45deg); opacity: 0; }
              50% { opacity: 0.8; }
              100% { transform: translateX(0) rotateY(0deg); opacity: 1; }
            }
            .animate-bookSlideIn {
              animation: bookSlideIn 2s ease-out forwards;
            }
            @keyframes typographyReveal {
              0% { opacity: 0; transform: translateY(30px); }
              100% { opacity: 1; transform: translateY(0); }
            }
            .animate-typographyReveal {
              animation: typographyReveal 1.5s ease-out forwards;
            }
            @keyframes textGlow {
              0%, 100% { text-shadow: 0 0 30px rgba(124, 58, 237, 0.3); }
              50% { text-shadow: 0 0 50px rgba(124, 58, 237, 0.6); }
            }
            .animate-textGlow {
              animation: textGlow 4s ease-in-out infinite;
            }
          `}
        </style>
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-900 to-zinc-800 animate-cameraPan" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30" />
        </div>
        
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="max-w-6xl mx-auto px-6 lg:px-12 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="text-white space-y-8">
                <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/20">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm font-body tracking-wider uppercase">Digital Experience</span>
                </div>
                
                <h2 className="font-heading text-5xl lg:text-7xl font-bold leading-tight">
                  <span className="block mb-2">A Library Where</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-white animate-textGlow">
                    Truth Preserves Itself
                  </span>
                </h2>
                
                <p className="font-body text-lg lg:text-xl text-zinc-300 leading-relaxed max-w-lg">
                  Experience the ministry's eternal collection of biblical resources. Every generation, every study, every moment of divine truth preserved in a sacred digital sanctuary.
                </p>
                
                <div className="flex flex-wrap gap-4 pt-8">
                  <button 
                    onClick={() => document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' })}
                    className="group relative px-8 py-4 bg-primary text-white rounded-xl font-medium overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/30"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      Enter the Library
                      <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-dark to-primary-light transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
                  </button>
                  
                  <button 
                    onClick={() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' })}
                    className="px-8 py-4 bg-white/10 backdrop-blur-md text-white rounded-xl font-medium border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                  >
                    Discover the Story
                  </button>
                </div>
              </div>
              
              <div className="relative">
                <div className="relative transform perspective-1000 rotate-y-6 hover:rotate-y-12 transition-transform duration-700">
                  <div className="absolute -inset-4 bg-gradient-to-r from-primary/30 to-accent/30 rounded-2xl blur-2xl animate-pulse" />
                  <div className="relative bg-zinc-900/80 backdrop-blur-sm rounded-2xl border border-zinc-700 p-8 transform hover:scale-105 transition-transform duration-500">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-dark rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18 5.754 18 7.5 18s3.332-.477 4.5-1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.247 18 16.5 18c-1.746 0-3.332-.477-4.5-1.253" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-heading text-xl font-bold text-white">1,500+ Books</h3>
                        <p className="text-zinc-400 text-sm">Theological Works</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-300 text-sm">Progress</span>
                        <span className="text-green-400 text-sm font-medium">72%</span>
                      </div>
                      <div className="w-full bg-zinc-700 rounded-full h-2">
                        <div className="bg-gradient-to-r from-primary to-accent h-2 rounded-full w-[72%] animate-pulse" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700">
                          <div className="text-xs text-zinc-500 mb-1">Next Read</div>
                          <div className="text-sm font-medium text-white">Romans 12:1-8</div>
                        </div>
                        <div className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700">
                          <div className="text-xs text-zinc-500 mb-1">Today&apos;s Verse</div>
                          <div className="text-sm font-medium text-white">John 3:16</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 animate-subtleFloat">
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs text-zinc-500 font-body tracking-wider uppercase">Continue Your Journey</span>
            <div className="w-px h-20 bg-gradient-to-b from-zinc-500 to-transparent" />
            <svg className="w-6 h-6 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>
      {/* ─── Hero ─── */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-purple-bg via-white to-warm-bg pt-20">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary-dark px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <HiOutlineSparkles className="w-4 h-4" />
              Your Daily Devotional & Study Library
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-zinc-900 leading-[1.15] tracking-tight mb-6">
              Read, Study, and{' '}
              <span className="text-primary">Grow in Faith</span>
            </h1>
            <p className="text-lg sm:text-xl text-zinc-600 leading-relaxed mb-8 max-w-2xl">
              Explore a curated library of theological books, devotionals, and Bible reading plans.
              Whether you&apos;re a seminary student or seeking daily inspiration, find resources
              that deepen your understanding and strengthen your walk.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/library"
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3.5 rounded-xl font-medium hover:bg-primary-dark transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Browse the Library
                <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/bible"
                className="inline-flex items-center gap-2 bg-white text-zinc-700 px-6 py-3.5 rounded-xl font-medium border border-zinc-200 hover:border-primary/30 hover:text-primary transition-all duration-200"
              >
                <HiOutlineCalendar className="w-5 h-5" />
                Reading Plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ─── */}
      <section className="bg-primary-dark border-y border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'Books', icon: HiOutlineBookOpen },
              { value: '50+', label: 'Categories', icon: HiOutlineHeart },
              { value: '10K+', label: 'Active Readers', icon: HiOutlineUsers },
              { value: '365', label: 'Bible Plans', icon: HiOutlineCalendar },
            ].map((stat) => (
              <div key={stat.label} className="text-white">
                <stat.icon className="w-6 h-6 mx-auto mb-2 text-primary-light" />
                <p className="font-heading text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-primary-light mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Verse of the Day ─── */}
      {dailyVerse && (
        <section className="bg-warm-bg py-16 lg:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-accent font-semibold mb-4">
              Verse of the Day
            </p>
            <div className="relative">
              <span className="text-6xl text-accent/20 font-serif absolute -top-8 left-0">&ldquo;</span>
              <p className="font-heading text-2xl sm:text-3xl lg:text-4xl text-zinc-800 leading-relaxed font-medium italic max-w-3xl mx-auto">
                {dailyVerse.text.length > 300
                  ? dailyVerse.text.slice(0, 300) + '...'
                  : dailyVerse.text}
              </p>
              <span className="text-6xl text-accent/20 font-serif absolute -bottom-16 right-0">&rdquo;</span>
            </div>
            <p className="text-base text-zinc-500 mt-8 font-medium tracking-wide">
              — {dailyVerse.reference}
            </p>
          </div>
        </section>
      )}

      {/* ─── Featured Books ─── */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="font-heading text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">
                Featured Reading
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900">
                Picks of the Month
              </h2>
            </div>
            <Link
              href="/library"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
            >
              View all <HiOutlineChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {(bookOfMonth || bookOfWeek) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {bookOfMonth && <FeaturedCard book={bookOfMonth} label="Book of the Month" />}
              {bookOfWeek && <FeaturedCard book={bookOfWeek} label="Book of the Week" />}
            </div>
          )}
          {!bookOfMonth && !bookOfWeek && (
            <div className="bg-purple-bg rounded-2xl border border-primary/10 p-12 text-center">
              <HiOutlineBookOpen className="w-12 h-12 text-primary/30 mx-auto mb-4" />
              <p className="text-zinc-600">No featured books yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="py-16 lg:py-24 bg-zinc-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="font-heading text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">
              Browse by Topic
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900">
              Explore Categories
            </h2>
            <p className="text-zinc-600 mt-3 max-w-xl mx-auto">
              Find the perfect book for your study or devotional time, organized by category.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, i) => {
              const icons = [HiOutlineBookOpen, HiOutlineHeart, HiOutlineLightBulb, HiOutlineUsers, HiOutlineSparkles, HiOutlineCalendar]
              const Icon = icons[i % icons.length]
              return (
                <Link
                  key={cat.id}
                  href={`/library?category=${cat.id}`}
                  className="group bg-white rounded-2xl border border-zinc-100 p-6 hover:border-primary/20 hover:shadow-md transition-all duration-200"
                >
                  <div className="w-10 h-10 bg-purple-bg rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-heading font-semibold text-zinc-900 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-zinc-500 mt-1 group-hover:text-zinc-600 transition-colors">
                    Browse books in this category
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Recently Added ─── */}
      {recentBooks.length > 0 && (
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="font-heading text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2">
                  New Arrivals
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900">
                  Recently Added
                </h2>
              </div>
              <Link
                href="/library"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
              >
                View all <HiOutlineChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {recentBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Reading Plan ─── */}
      {readingPlan && readingPlan.entries.length > 0 && (
        <section className="py-16 lg:py-24 bg-gradient-to-br from-primary-dark via-primary to-primary-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-4">
                <HiOutlineCalendar className="w-4 h-4" />
                Church Reading Plan
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
                {readingPlan.title}
              </h2>
              <p className="text-primary-light mt-3 max-w-xl mx-auto">
                Follow along with the church-wide Bible reading schedule.
              </p>
            </div>
            <div className="max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                {readingPlan.entries.slice(0, 5).map((entry, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 px-5 py-3.5 border-b border-white/10 last:border-0"
                  >
                    <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white font-heading">
                      {entry.day}
                    </span>
                    <span className="text-white font-medium">{entry.reference}</span>
                    {entry.date && (
                      <span className="ml-auto text-sm text-primary-light">{entry.date}</span>
                    )}
                  </div>
                ))}
              </div>
              <Link
                href="/bible"
                className="inline-flex items-center gap-2 text-white font-medium mt-6 hover:text-primary-light transition-colors"
              >
                View Full Plan <HiOutlineArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA ─── */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <HiOutlineHeart className="w-12 h-12 text-primary/30 mx-auto mb-6" />
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-zinc-900 mb-4">
            Start Your Reading Journey
          </h2>
          <p className="text-zinc-600 text-lg mb-8 max-w-xl mx-auto">
            No account needed to browse and read. Sign up to sync your progress across devices
            and create personal reading plans.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/library"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3.5 rounded-xl font-medium hover:bg-primary-dark transition-all duration-200 shadow-md"
            >
              Start Reading Free
              <HiOutlineArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 bg-white text-zinc-700 px-6 py-3.5 rounded-xl font-medium border border-zinc-200 hover:border-primary/30 hover:text-primary transition-all duration-200"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

// ─── Sub-components ───

function FeaturedCard({ book, label }: { book: Book; label: string }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="group relative bg-white rounded-2xl border border-zinc-100 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300"
    >
      <div className="flex flex-col sm:flex-row">
        {book.cover_url && (
          <div className="sm:w-48 h-56 sm:h-auto bg-zinc-100 overflow-hidden shrink-0">
            <img
              src={book.cover_url}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
        )}
        <div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-accent/10 text-accent w-fit mb-3">
            {label}
          </span>
          <h3 className="font-heading text-xl font-bold text-zinc-900 group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="text-sm text-zinc-500 mt-1">{book.author}</p>
          {book.description && (
            <p className="text-sm text-zinc-600 mt-3 line-clamp-2 leading-relaxed">
              {book.description}
            </p>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-4 group-hover:gap-2 transition-all">
            Read more <HiOutlineArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function BookCard({ book }: { book: Book }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="group bg-white rounded-2xl border border-zinc-100 overflow-hidden hover:shadow-md hover:border-primary/20 transition-all duration-200"
    >
      <div className="aspect-[3/4] bg-gradient-to-br from-purple-bg to-zinc-100 flex items-center justify-center overflow-hidden">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        ) : (
          <HiOutlineBookOpen className="w-16 h-16 text-primary/20" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-heading font-semibold text-zinc-900 text-sm group-hover:text-primary transition-colors truncate">
          {book.title}
        </h3>
        <p className="text-xs text-zinc-500 mt-1 truncate">{book.author}</p>
        <div className="flex items-center gap-2 mt-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
              book.access_type === 'free'
                ? 'bg-green-50 text-green-700'
                : book.access_type === 'paid'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-blue-700'
            }`}
          >
            {book.access_type}
          </span>
        </div>
      </div>
    </Link>
  )
}
