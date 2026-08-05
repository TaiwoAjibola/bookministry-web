'use client'

import { useEffect, useState } from 'react'
import { useReveal } from './useReveal'
import { getLandingContent, getSiteSettings } from '@/lib/db'

export function Hero() {
  const [content, setContent] = useState<Record<string, any>>({})
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getLandingContent(), getSiteSettings()]).then(([c, s]) => {
      setContent(c)
      setSettings(s)
      setLoading(false)
    })
  }, [])

  const hero = content.hero
  const heroCta = content.hero_cta
  const videoUrl = settings.hero_video_url ?? 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4'

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-32 pb-40 overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'%3E%3Crect width='100%25' height='100%25' fill='%233F4648'/%3E%3C/svg%3E"
      >
        <source src={videoUrl} type="video/mp4" />
      </video>

      {/* Dark slate overlay for GTS feel */}
      <div className="absolute inset-0 z-0 bg-[#282C2E]/60" />

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-7xl mx-auto">
        <h1
          className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-[-2.46px] max-w-7xl font-bold text-white animate-fade-rise"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {hero?.title ?? 'Preserving Biblical Truth.'}
        </h1>
        {hero?.subtitle && (
          <h1
            className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-[-2.46px] max-w-7xl font-bold text-accent animate-fade-rise delay-100"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            {hero.subtitle}
          </h1>
        )}

        <p className="text-white/70 text-base sm:text-lg max-w-2xl mt-8 leading-relaxed animate-fade-rise-delay font-body">
          {hero?.body ?? 'Sovereign Grace Book Ministries exists to source, publish, and distribute biblically sound literature that equips believers, strengthens local churches, and encourages spiritual growth through faithful Christian teaching.'}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mt-12 animate-fade-rise-delay-2">
          <a
            href="/library"
            className="bg-accent rounded-full px-14 py-5 text-base text-white transition-transform duration-200 hover:scale-[1.03] cursor-pointer"
          >
            {heroCta?.title ?? 'Explore Our Resources'}
          </a>
          <a
            href="#about"
            className="rounded-full px-14 py-5 text-base text-white/70 hover:text-white border border-white/30 transition-colors duration-200 cursor-pointer"
          >
            {heroCta?.subtitle ?? 'Learn About the Ministry'}
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-fade-rise-delay-3">
        <div className="flex flex-col items-center gap-3">
          <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
          <span className="text-xs text-white/50 uppercase tracking-[0.2em] font-body">Scroll</span>
        </div>
      </div>
    </section>
  )
}

export function AboutSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const about = content?.about

  return (
    <section id="about" ref={ref} className="relative py-32 px-6 bg-white">
      <div className={`max-w-4xl mx-auto text-center reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">{about?.eyebrow ?? 'About the Ministry'}</p>
        <h2 className="font-display text-4xl sm:text-6xl leading-[1.05] text-primary font-bold mb-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {about?.title ?? 'More Than Books'}
        </h2>
        <div className="w-24 h-1.5 bg-accent mx-auto mb-10" />

        <div className="space-y-6 text-muted-foreground text-lg leading-relaxed font-body">
          <p>{about?.body ?? 'Books have shaped the Church for centuries.'}</p>
          {about?.body_secondary && (
            <p className="text-primary">
              {about.body_secondary}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export function MissionVisionSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const mission = content?.mission
  const vision = content?.vision

  return (
    <section ref={ref} className="relative py-32 px-6 bg-[#F6F6F6]">
      <div className={`max-w-5xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-white border-b-8 border-accent rounded-t-2xl p-10 shadow-sm text-center md:text-left">
            <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">{mission?.eyebrow ?? 'Our Mission'}</p>
            <p className="font-display text-2xl sm:text-3xl leading-[1.15] text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              {mission?.title ?? 'To glorify God by making sound biblical literature readily available for the spiritual growth, discipleship, and edification of His Church.'}
            </p>
          </div>
          <div className="bg-white border-b-8 border-accent rounded-t-2xl p-10 shadow-sm text-center md:text-left">
            <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">{vision?.eyebrow ?? 'Our Vision'}</p>
            <p className="font-display text-2xl sm:text-3xl leading-[1.15] text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              {vision?.title ?? 'To become a trusted source of biblically faithful publications that strengthen believers, equip leaders, and preserve theological truth for future generations.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function WhatWeDoSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()

  const sections = ['what_we_do_publishing', 'what_we_do_library', 'what_we_do_bookshop', 'what_we_do_resources']
  const defaultItems = [
    { key: 'what_we_do_publishing', title: 'Publishing', body: 'We publish and distribute books, booklets, study guides, discipleship materials, tracts, and other resources that faithfully communicate biblical truth.' },
    { key: 'what_we_do_library', title: 'Library', body: 'Our library provides carefully selected books for readers of all ages and levels of spiritual maturity.' },
    { key: 'what_we_do_bookshop', title: 'Christian Bookshop', body: 'The ministry operates a Christian bookshop where believers can obtain carefully selected biblical resources.' },
    { key: 'what_we_do_resources', title: 'Ministry Resources', body: 'Beyond books, we provide practical resources that assist churches, families, and individuals in discipleship, teaching, evangelism, and Christian living.' },
  ]

  const items = sections.map((key) => {
    const c = content?.[key]
    return {
      key,
      title: c?.title ?? defaultItems.find((d) => d.key === key)?.title ?? key,
      body: c?.body ?? defaultItems.find((d) => d.key === key)?.body ?? '',
    }
  })

  return (
    <section ref={ref} className="relative py-32 px-6 bg-white">
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="text-center mb-20">
          <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">What We Do</p>
          <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Serving the Church Through Literature
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {items.map((item, i) => (
            <div
              key={item.key}
              className="bg-white border-b-8 border-accent rounded-t-2xl p-10 shadow-sm transition-transform duration-300 hover:scale-[1.02]"
            >
              <div className="text-xs text-accent mb-4 font-body tracking-widest font-semibold">0{i + 1}</div>
              <h3 className="font-display text-3xl text-primary font-bold mb-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                {item.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed font-body">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function WhyMattersSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const data = content?.why_matters

  return (
    <section ref={ref} className="relative py-32 px-6 bg-[#F6F6F6]">
      <div className={`max-w-4xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body text-center">{data?.eyebrow ?? 'Why It Matters'}</p>
        <h2 className="font-display text-4xl sm:text-6xl text-primary text-center font-bold mb-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {data?.title ?? 'Sound Biblical Literature Matters'}
        </h2>
        <div className="w-24 h-1.5 bg-accent mx-auto mb-16" />

        <div className="space-y-8">
          {[
            'Healthy churches are built upon faithful teaching.',
            'Faithful teaching depends upon faithful doctrine.',
            'Faithful doctrine is preserved and passed from one generation to another through the careful teaching and publication of God\'s truth.',
            'Books remain one of God\'s ordinary means of shaping believers, strengthening churches, and preserving truth across generations.',
          ].map((line, i) => (
            <div key={i} className="flex items-start gap-6">
              <div className="w-12 h-px bg-accent mt-4 shrink-0" />
              <p className="font-display text-2xl sm:text-3xl text-gray-600 leading-snug font-medium" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                {line}
              </p>
            </div>
          ))}
        </div>

        <p className="font-display text-2xl sm:text-3xl text-primary font-bold leading-snug mt-16 text-center" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {data?.body ?? 'We believe that investing in sound Christian literature is an investment in the spiritual health of the Church.'}
        </p>
      </div>
    </section>
  )
}