'use client'

import { useReveal } from './useReveal'

export function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-32 pb-40 overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'%3E%3Crect width='100%25' height='100%25' fill='%23031b29'/%3E%3C/svg%3E"
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4"
          type="video/mp4"
        />
      </video>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-7xl mx-auto">
        <h1
          className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-[-2.46px] max-w-7xl font-normal text-white animate-fade-rise"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Preserving <em className="not-italic text-white/40">Biblical Truth.</em>
        </h1>
        <h1
          className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-[-2.46px] max-w-7xl font-normal text-white animate-fade-rise delay-100"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Publishing Resources That{' '}
          <em className="not-italic text-white/40">Strengthen the Church.</em>
        </h1>

        <p className="text-white/40 text-base sm:text-lg max-w-2xl mt-8 leading-relaxed animate-fade-rise-delay font-body">
          Sovereign Grace Book Ministries exists to source, publish, and distribute biblically sound
          literature that equips believers, strengthens local churches, and encourages spiritual growth
          through faithful Christian teaching.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mt-12 animate-fade-rise-delay-2">
          <a
            href="/library"
            className="liquid-glass rounded-full px-14 py-5 text-base text-white transition-transform duration-200 hover:scale-[1.03] cursor-pointer"
          >
            Explore Our Resources
          </a>
          <a
            href="#about"
            className="rounded-full px-14 py-5 text-base text-white/60 hover:text-white transition-colors duration-200 cursor-pointer"
          >
            Learn About the Ministry
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-fade-rise-delay-3">
        <div className="flex flex-col items-center gap-3">
          <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
          <span className="text-xs text-white/30 uppercase tracking-[0.2em] font-body">Scroll</span>
        </div>
      </div>
    </section>
  )
}

export function AboutSection() {
  const { ref, visible } = useReveal()

  return (
    <section id="about" ref={ref} className="relative py-32 px-6 overflow-hidden" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
      <div className={`max-w-4xl mx-auto text-center reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-white/30 mb-6 font-body">About the Ministry</p>
        <h2 className="font-display text-4xl sm:text-6xl leading-[1.05] text-white mb-10" style={{ fontFamily: "'Instrument Serif', serif" }}>
          More Than Books
        </h2>

        <div className="space-y-6 text-white/50 text-lg leading-relaxed font-body">
          <p>
            Books have shaped the Church for centuries. From faithful sermons and theological works to
            devotional writings and discipleship resources, God has continually used written truth to
            nurture His people.
          </p>
          <p>
            <em className="text-white/80 not-italic">
              Sovereign Grace Book Ministries exists to continue that work.
            </em>
          </p>
          <p>
            Our mission is to publish, preserve, and distribute Christ-centred, doctrinally faithful
            resources that help believers grow in grace and in the knowledge of our Lord Jesus Christ.
          </p>
          <p>
            We seek to make quality biblical literature available to individuals, families, ministries,
            and churches through publishing, library services, and a Christian bookshop.
          </p>
        </div>
      </div>
    </section>
  )
}

export function MissionVisionSection() {
  const { ref, visible } = useReveal()

  return (
    <section ref={ref} className="relative py-32 px-6" style={{ backgroundColor: 'hsl(201 100% 7%)' }}>
      <div className={`max-w-5xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="grid md:grid-cols-2 gap-16 md:gap-24">
          <div className="text-center md:text-left">
            <p className="text-sm uppercase tracking-[0.3em] text-white/30 mb-6 font-body">Our Mission</p>
            <p className="font-display text-3xl sm:text-4xl leading-[1.15] text-white" style={{ fontFamily: "'Instrument Serif', serif" }}>
              To glorify God by making sound biblical literature readily available for the spiritual
              growth, discipleship, and edification of His Church.
            </p>
          </div>
          <div className="text-center md:text-left">
            <p className="text-sm uppercase tracking-[0.3em] text-white/30 mb-6 font-body">Our Vision</p>
            <p className="font-display text-3xl sm:text-4xl leading-[1.15] text-white" style={{ fontFamily: "'Instrument Serif', serif" }}>
              To become a trusted source of biblically faithful publications that strengthen believers,
              equip leaders, and preserve theological truth for future generations.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function WhatWeDoSection() {
  const { ref, visible } = useReveal()

  const items = [
    {
      title: 'Publishing',
      body: 'We publish and distribute books, booklets, study guides, discipleship materials, tracts, and other resources that faithfully communicate biblical truth. Every publication is carefully considered to ensure that it aligns with sound Christian doctrine and serves the spiritual needs of the Church.',
    },
    {
      title: 'Library',
      body: 'Our library provides carefully selected books for readers of all ages and levels of spiritual maturity. Whether you are beginning your Christian walk or pursuing deeper theological study, our growing collection is intended to support lifelong learning and spiritual growth.',
    },
    {
      title: 'Christian Bookshop',
      body: 'The ministry operates a Christian bookshop where believers can obtain carefully selected biblical resources. The bookshop exists to make trustworthy Christian literature accessible while encouraging a culture of reading and biblical learning.',
    },
    {
      title: 'Ministry Resources',
      body: 'Beyond books, we provide practical resources that assist churches, families, and individuals in discipleship, teaching, evangelism, and Christian living.',
    },
  ]

  return (
    <section ref={ref} className="relative py-32 px-6" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="text-center mb-20">
          <p className="text-sm uppercase tracking-[0.3em] text-white/30 mb-6 font-body">What We Do</p>
          <h2 className="font-display text-4xl sm:text-6xl text-white" style={{ fontFamily: "'Instrument Serif', serif" }}>
            Serving the Church Through Literature
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {items.map((item, i) => (
            <div
              key={item.title}
              className="liquid-glass rounded-3xl p-10 transition-transform duration-300 hover:scale-[1.02]"
            >
              <div className="text-xs text-white/30 mb-4 font-body tracking-widest">0{i + 1}</div>
              <h3 className="font-display text-3xl text-white mb-4" style={{ fontFamily: "'Instrument Serif', serif" }}>
                {item.title}
              </h3>
              <p className="text-white/40 leading-relaxed font-body">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function WhyMattersSection() {
  const { ref, visible } = useReveal()

  const lines = [
    'Healthy churches are built upon faithful teaching.',
    'Faithful teaching depends upon faithful doctrine.',
    'Faithful doctrine is preserved and passed from one generation to another through the careful teaching and publication of God\'s truth.',
    'Books remain one of God\'s ordinary means of shaping believers, strengthening churches, and preserving truth across generations.',
  ]

  return (
    <section ref={ref} className="relative py-32 px-6" style={{ backgroundColor: 'hsl(201 100% 7%)' }}>
      <div className={`max-w-4xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-white/30 mb-6 font-body text-center">Why It Matters</p>
        <h2 className="font-display text-4xl sm:text-6xl text-white text-center mb-16" style={{ fontFamily: "'Instrument Serif', serif" }}>
          Sound Biblical Literature Matters
        </h2>

        <div className="space-y-8">
          {lines.map((line, i) => (
            <div key={i} className="flex items-start gap-6">
              <div className="w-12 h-px bg-white/20 mt-6 shrink-0" />
              <p className="font-display text-2xl sm:text-3xl text-white/70 leading-snug" style={{ fontFamily: "'Instrument Serif', serif" }}>
                {line}
              </p>
            </div>
          ))}
        </div>

        <p className="font-display text-2xl sm:text-3xl text-white/90 leading-snug mt-16 text-center" style={{ fontFamily: "'Instrument Serif', serif" }}>
          We believe that investing in sound Christian literature is an investment in the spiritual health
          of the Church.
        </p>
      </div>
    </section>
  )
}