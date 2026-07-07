'use client'

import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ChevronDown, ArrowRight, BookOpen, Calendar, Users } from 'lucide-react'

const CinematicScene = lazy(() => import('@/components/scene/CinematicScene'))

interface SceneOverlay {
  id: string
  range: [number, number]
  eyebrow: string
  title: string
  subtitle: string
  cta?: { label: string; href: string }
}

const SCENES: SceneOverlay[] = [
  {
    id: 'darkness',
    range: [0.0, 0.12],
    eyebrow: '',
    title: 'In the beginning...',
    subtitle: 'A single beam of light. An old book. A story waiting to be opened.',
  },
  {
    id: 'book-opens',
    range: [0.12, 0.28],
    eyebrow: 'Chapter One',
    title: 'The Book Opens',
    subtitle: 'Pages begin to turn. Truth spills into the light. Every word preserved for generations.',
  },
  {
    id: 'pages-fly',
    range: [0.28, 0.45],
    eyebrow: 'Chapter Two',
    title: 'Pages Become Books',
    subtitle: 'One page becomes many. Many become a library. Knowledge multiplies.',
  },
  {
    id: 'library-rises',
    range: [0.45, 0.65],
    eyebrow: 'Chapter Three',
    title: 'A Library Forms',
    subtitle: 'Shelves rise from the floor. Books find their places. A sanctuary of truth takes shape.',
  },
  {
    id: 'travel',
    range: [0.65, 0.85],
    eyebrow: 'Chapter Four',
    title: 'You Travel Through',
    subtitle: 'You are not scrolling. You are moving through rooms of wisdom, corridors of faith.',
  },
  {
    id: 'desk',
    range: [0.85, 1.0],
    eyebrow: 'The Reading Desk',
    title: 'Faith comes by hearing,',
    subtitle: 'and hearing through the word of Christ. — Romans 10:17',
    cta: { label: 'Enter the Library', href: '/library' },
  },
]

function getActiveScene(progress: number): SceneOverlay | null {
  for (const scene of SCENES) {
    if (progress >= scene.range[0] && progress < scene.range[1] + 0.05) {
      return scene
    }
  }
  return SCENES[SCENES.length - 1]
}

export default function HomeExperience() {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeScene, setActiveScene] = useState<SceneOverlay | null>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [sceneMounted, setSceneMounted] = useState(false)
  const [showSkipButton, setShowSkipButton] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Check reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const handler = () => setPrefersReducedMotion(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Initialize Lenis smooth scroll
  useEffect(() => {
    let lenis: any

    async function initLenis() {
      const Lenis = (await import('lenis')).default
      lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      })

      function raf(time: number) {
        lenis.raf(time)
        requestAnimationFrame(raf)
      }
      requestAnimationFrame(raf)
    }

    initLenis()
    setSceneMounted(true)

    return () => {
      if (lenis) lenis.destroy()
    }
  }, [])

  // Track scroll progress
  useEffect(() => {
    function onScroll() {
      if (!scrollRef.current) return
      const el = scrollRef.current
      const max = el.scrollHeight - window.innerHeight
      const progress = max > 0 ? window.scrollY / max : 0
      setScrollProgress(Math.min(1, Math.max(0, progress)))
      setActiveScene(getActiveScene(progress))
      if (progress > 0.05) setShowSkipButton(true)
      else setShowSkipButton(false)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="relative">
      {/* Screen reader content */}
      <div className="sr-only">
        <h1>Sovereign Grace Book Ministry</h1>
        <p>Preserving Biblical Truth for Every Generation</p>
        <p>A digital library of theological books, devotionals, and Bible reading plans.</p>
      </div>

      {/* Fixed 3D Canvas */}
      <div className="fixed inset-0 z-0">
        {sceneMounted && (
          <Suspense fallback={<div className="w-full h-full bg-black" />}>
            <CinematicScene
              scrollProgress={scrollProgress}
              prefersReducedMotion={prefersReducedMotion}
            />
          </Suspense>
        )}
      </div>

      {/* Skip to content button */}
      <AnimatePresence>
        {showSkipButton && scrollProgress < 0.9 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Link
              href="/library"
              className="px-5 py-2.5 bg-white/10 backdrop-blur-md text-white rounded-xl text-sm font-medium border border-white/20 hover:bg-white/20 transition-all"
            >
              Skip to Library
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HTML Overlays */}
      <div className="relative z-10 pointer-events-none">
        {SCENES.map((scene) => (
          <SceneOverlaySection key={scene.id} scene={scene} activeScene={activeScene} />
        ))}
      </div>

      {/* Scroll spacer (creates scrollable height for the 3D experience) */}
      <div ref={scrollRef} style={{ height: '600vh' }} className="relative">
        {/* Each scene marker takes 100vh of scroll */}
        {SCENES.map((scene, i) => (
          <div
            key={scene.id}
            id={`scene-${scene.id}`}
            style={{ height: '100vh' }}
            className="flex items-center justify-center"
          >
            {/* Intentionally empty — overlays are fixed above */}
          </div>
        ))}
      </div>

      {/* After the cinematic: the actual application */}
      <div className="relative z-20 bg-white">
        <AppTransition progress={scrollProgress} />
      </div>
    </div>
  )
}

function SceneOverlaySection({
  scene,
  activeScene,
}: {
  scene: SceneOverlay
  activeScene: SceneOverlay | null
}) {
  const isActive = activeScene?.id === scene.id

  return (
    <AnimatePresence mode="wait">
      {isActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 flex items-center justify-center px-6 pointer-events-none"
          style={{ top: '25vh' }}
        >
          <div className="text-center max-w-2xl">
            {scene.eyebrow && (
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="font-body text-sm uppercase tracking-[0.3em] text-amber-400/70 mb-6"
              >
                {scene.eyebrow}
              </motion.p>
            )}
            <motion.h2
              initial={{ y: 30, opacity: 0, filter: 'blur(10px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              transition={{ delay: 0.5, duration: 1, ease: [0.4, 0, 0.2, 1] }}
              className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-white tight leading-tight"
              style={{ textShadow: '0 2px 40px rgba(0,0,0,0.5)' }}
            >
              {scene.title}
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 0.8 }}
              transition={{ delay: 0.8, duration: 0.9 }}
              className="font-body text-base sm:text-lg text-white/70 mt-6 leading-relaxed max-w-xl mx-auto"
            >
              {scene.subtitle}
            </motion.p>
            {scene.cta && (
              <motion.div
                initial={{ y: 20, opacity: 0, pointerEvents: 'auto' }}
                animate={{ y: 0, opacity: 1, pointerEvents: 'auto' }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className="mt-10 pointer-events-auto"
              >
                <Link
                  href={scene.cta.href}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-white text-black rounded-xl font-body text-base font-medium hover:bg-amber-100 transition-all duration-300 hover:scale-105 shadow-2xl"
                >
                  {scene.cta.label}
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function AppTransition({ progress }: { progress: number }) {
  if (progress < 0.85) return null

  // After the cinematic, show the real app sections
  return (
    <>
      {/* Featured resources section */}
      <FeaturedSection />
      {/* Categories */}
      <CategoriesSection />
      {/* Reading plan */}
      <ReadingPlanSection />
      {/* CTA */}
      <CTASection />
    </>
  )
}

function FeaturedSection() {
  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <p className="font-body text-sm uppercase tracking-[0.25em] text-violet-600 mb-4">Featured Reading</p>
      <h2 className="font-heading text-4xl sm:text-5xl font-medium text-zinc-900 mb-12">
        Curated for your journey
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map((i) => (
          <Link
            key={i}
            href="/library"
            className="group bg-zinc-50 rounded-2xl border border-zinc-100 overflow-hidden hover:shadow-xl transition-all duration-500"
          >
            <div className="aspect-[3/4] bg-gradient-to-br from-violet-50 to-amber-50/30 flex items-center justify-center">
              <BookOpen className="w-16 h-16 text-violet-300" />
            </div>
            <div className="p-5">
              <h3 className="font-heading font-medium text-zinc-900 group-hover:text-violet-600 transition-colors">
                Featured Book {i}
              </h3>
              <p className="text-sm text-zinc-500 mt-1 font-body">Theological study resource</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function CategoriesSection() {
  const cats = [
    'Systematic Theology', 'Biblical Studies', 'Church History',
    'Devotionals', 'Commentaries', 'Christian Living',
  ]
  return (
    <section className="py-24 px-6 bg-zinc-50/50">
      <div className="max-w-7xl mx-auto">
        <p className="font-body text-sm uppercase tracking-[0.25em] text-violet-600 mb-4 text-center">Browse by Topic</p>
        <h2 className="font-heading text-4xl sm:text-5xl font-medium text-zinc-900 mb-12 text-center">
          Explore Categories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cats.map((cat) => (
            <Link
              key={cat}
              href="/library"
              className="group bg-white rounded-2xl border border-zinc-100 p-8 hover:border-violet-200 hover:shadow-lg transition-all duration-300"
            >
              <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center mb-5 group-hover:bg-violet-100 transition-colors">
                <BookOpen className="w-6 h-6 text-violet-600" />
              </div>
              <h3 className="font-heading font-medium text-zinc-900 group-hover:text-violet-600 transition-colors">
                {cat}
              </h3>
              <p className="text-sm text-zinc-500 mt-2 font-body">Browse {cat.toLowerCase()} books</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function ReadingPlanSection() {
  return (
    <section className="py-24 px-6 bg-gradient-to-br from-violet-900 via-violet-700 to-violet-900 text-white">
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm mb-4">
          <Calendar className="w-4 h-4" />
          Church Reading Plan
        </div>
        <h2 className="font-heading text-4xl sm:text-5xl font-medium mb-4">
          Walk through Scripture together
        </h2>
        <p className="text-violet-200 mb-12 font-body">
          Follow along with the church-wide Bible reading schedule.
        </p>
        <Link
          href="/bible"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-violet-700 rounded-xl font-body font-medium hover:bg-amber-50 transition-all"
        >
          View Full Plan
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="py-32 px-6 text-center">
      <div className="max-w-3xl mx-auto">
        <Users className="w-12 h-12 text-violet-300 mx-auto mb-6" />
        <h2 className="font-heading text-4xl sm:text-5xl font-medium text-zinc-900 mb-4">
          Start Your Reading Journey
        </h2>
        <p className="text-zinc-500 text-lg mb-10 font-body">
          No account needed to browse and read. Sign up to sync your progress across devices.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/library"
            className="inline-flex items-center gap-2 bg-violet-600 text-white px-7 py-3.5 rounded-xl font-body font-medium hover:bg-violet-700 transition-all"
          >
            Start Reading
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 bg-white text-zinc-700 px-7 py-3.5 rounded-xl font-body font-medium border border-zinc-200 hover:border-violet-200 hover:text-violet-600 transition-all"
          >
            Create Account
          </Link>
        </div>
      </div>
    </section>
  )
}