'use client'

import { useEffect, useState } from 'react'
import { useReveal } from './useReveal'
import { getLandingFAQs, getLandingRecommendations, getLandingFeaturedCategories, getSiteSettings } from '@/lib/db'

export function FeaturedPublicationsSection({ featuredCats }: { featuredCats?: string[] }) {
  const { ref, visible } = useReveal()
  const cats = featuredCats ?? [
    'Theology', 'Christian Living', 'Discipleship', 'Church History',
    'Family', 'Missions', 'Evangelism', 'Devotionals', 'Children\'s Resources',
  ]

  return (
    <section ref={ref} className="relative py-32 px-6 bg-white">
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">Featured Publications</p>
          <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            A Growing Collection
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto font-body leading-relaxed">
            Explore a growing collection of books, booklets, and biblical resources designed to encourage
            spiritual maturity and faithful Christian living.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {cats.map((cat) => (
            <div
              key={cat}
              className="bg-white border-b-4 border-accent rounded-xl px-6 py-3 text-sm text-primary font-medium shadow-sm hover:scale-[1.02] transition-all cursor-default"
            >
              {cat}
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <a
            href="/library"
            className="bg-primary text-white rounded-full px-10 py-4 text-sm transition-transform duration-200 hover:scale-[1.03] inline-block cursor-pointer"
          >
            Browse All Publications →
          </a>
        </div>
      </div>
    </section>
  )
}

export function LibraryExperienceSection() {
  const { ref, visible } = useReveal()

  const discoverBy = [
    'Subject', 'Author', 'Category', 'Reading Level', 'Audience', 'Publication Type',
  ]

  return (
    <section ref={ref} className="relative py-32 px-6 bg-[#F6F6F6]">
      <div className={`max-w-4xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body text-center">The Library Experience</p>
        <h2 className="font-display text-4xl sm:text-6xl text-primary text-center font-bold mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          Thoughtful Reading, Lifelong Learning
        </h2>
        <p className="text-muted-foreground text-center max-w-2xl mx-auto font-body mb-16 leading-relaxed">
          Our library is designed to encourage thoughtful reading and lifelong learning. Readers can
          discover resources in multiple ways.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {discoverBy.map((item) => (
            <div
              key={item}
              className="bg-white border-b-4 border-accent rounded-xl p-6 text-center text-primary font-medium shadow-sm hover:scale-[1.02] transition-all"
            >
              {item}
            </div>
          ))}
        </div>

        <p className="text-muted-foreground text-center mt-12 font-body leading-relaxed max-w-2xl mx-auto">
          Whether you are preparing to teach, studying theology, or simply looking for your next book, we
          hope the library becomes a valuable companion in your spiritual journey.
        </p>
      </div>
    </section>
  )
}

export function PublishingPurposeSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const data = content?.publishing_purpose

  return (
    <section ref={ref} className="relative py-32 px-6 bg-white">
      <div className={`max-w-3xl mx-auto text-center reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">{data?.eyebrow ?? 'Publishing With Purpose'}</p>
        <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold mb-10" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {data?.title ?? 'Every Resource Serves the Church'}
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed font-body max-w-2xl mx-auto">
          {data?.body ?? 'Rather than pursuing trends, we seek to publish materials that remain biblically faithful, spiritually enriching, and useful for generations to come. Our editorial process values theological accuracy, clarity, and practical usefulness.'}
        </p>
      </div>
    </section>
  )
}

export function ReadingRecommendationsSection({ recommendations }: { recommendations?: string[] }) {
  const { ref, visible } = useReveal()
  const audiences = recommendations ?? [
    'New Believers', 'Church Leaders', 'Bible Study Groups', 'Families',
    'Youth', 'Children', 'Pastors', 'Teachers', 'Seminary Students',
  ]

  return (
    <section ref={ref} className="relative py-32 px-6 bg-[#F6F6F6]">
      <div className={`max-w-5xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">Reading Recommendations</p>
          <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Not Sure Where to Begin?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {audiences.map((aud) => (
            <div
              key={aud}
              className="bg-white border-b-4 border-accent rounded-xl p-6 text-center text-primary font-medium shadow-sm hover:scale-[1.02] transition-all cursor-default"
            >
              {aud}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function CommitmentSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()

  const pillars = [
    { key: 'commitment_faithfulness', title: 'Biblical Faithfulness', body: 'Every resource should faithfully reflect the teaching of Scripture.' },
    { key: 'commitment_growth', title: 'Spiritual Growth', body: 'Every publication should encourage believers toward greater maturity in Christ.' },
    { key: 'commitment_service', title: 'Service to the Church', body: 'Everything we do exists to strengthen local churches and serve God\'s people.' },
  ].map((p) => {
    const c = content?.[p.key]
    return { ...p, title: c?.title ?? p.title, body: c?.body ?? p.body }
  })

  return (
    <section ref={ref} className="relative py-32 px-6 bg-white">
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="text-center mb-20">
          <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">Our Commitment</p>
          <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Guided by Three Commitments
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {pillars.map((pillar, i) => (
            <div key={pillar.title} className="bg-white border-b-8 border-accent rounded-t-2xl p-10 shadow-sm text-center">
              <div className="text-xs text-accent mb-6 font-body tracking-widest font-semibold">0{i + 1}</div>
              <h3 className="font-display text-3xl text-primary font-bold mb-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                {pillar.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed font-body">{pillar.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FAQSection({ faqs }: { faqs?: { question: string; answer: string }[] }) {
  const { ref, visible } = useReveal()
  const defaultFaqs = [
    { question: 'Can I borrow books from the library?', answer: 'Library borrowing policies will be available through the online library portal.' },
    { question: 'Can I purchase books online?', answer: 'Yes. Selected books and ministry publications will be available through our online bookstore.' },
    { question: 'Do you publish original works?', answer: 'Yes. The ministry publishes original materials as well as carefully selected biblical resources.' },
    { question: 'Can churches partner with the ministry?', answer: 'We welcome opportunities to serve churches and ministries through trusted biblical resources.' },
  ]
  const data = faqs ?? defaultFaqs

  return (
    <section ref={ref} className="relative py-32 px-6 bg-[#F6F6F6]">
      <div className={`max-w-3xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">FAQ</p>
          <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {data.map((faq, i) => (
            <details key={i} className="bg-white border-b-4 border-accent rounded-xl p-8 shadow-sm group">
              <summary className="cursor-pointer flex items-center justify-between text-primary text-lg font-body font-bold list-none">
                {faq.question}
                <span className="text-accent group-open:rotate-45 transition-transform text-2xl">+</span>
              </summary>
              <p className="text-muted-foreground mt-4 leading-relaxed font-body">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function NewsletterSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const data = content?.newsletter

  return (
    <section ref={ref} className="relative py-32 px-6 bg-white">
      <div className={`max-w-3xl mx-auto text-center reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">{data?.eyebrow ?? 'Stay Connected'}</p>
        <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {data?.title ?? 'Receive Updates'}
        </h2>
        <p className="text-muted-foreground mb-10 max-w-xl mx-auto font-body leading-relaxed">
          {data?.body ?? 'Get updates about new publications, recommended reading, ministry news, and upcoming releases.'}
        </p>

        <form className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="your@email.com"
            className="flex-1 rounded-full px-6 py-4 text-primary placeholder-muted-foreground outline-none text-sm font-body border border-border focus:border-primary transition-colors"
          />
          <button
            type="submit"
            className="bg-primary text-white rounded-full px-8 py-4 text-sm transition-transform duration-200 hover:scale-[1.03] shrink-0"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  )
}

export function ContactSection({ contactEmail, content }: { contactEmail?: string; content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const data = content?.contact

  return (
    <section ref={ref} className="relative py-32 px-6 bg-[#F6F6F6]">
      <div className={`max-w-3xl mx-auto text-center reveal ${visible ? 'visible' : ''}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-accent font-semibold mb-6 font-body">{data?.eyebrow ?? 'Contact'}</p>
        <h2 className="font-display text-4xl sm:text-6xl text-primary font-bold mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {data?.title ?? "We'd Love to Hear From You"}
        </h2>
        <p className="text-muted-foreground mb-10 max-w-xl mx-auto font-body leading-relaxed">
          {data?.body ?? 'Whether you have questions about our publications, library, bookstore, or ministry resources, our team is available to assist you.'}
        </p>
        <a
          href={`mailto:${contactEmail ?? 'hello@sovereigngracebooks.org'}`}
          className="bg-primary text-white rounded-full px-10 py-4 text-sm transition-transform duration-200 hover:scale-[1.03] inline-block cursor-pointer"
        >
          Get in Touch →
        </a>
      </div>
    </section>
  )
}

export function ClosingSection({ content }: { content?: Record<string, any> }) {
  const { ref, visible } = useReveal()
  const data = content?.closing

  return (
    <section ref={ref} className="relative py-40 px-6 bg-[#3F4648]">
      <div className={`max-w-4xl mx-auto text-center reveal ${visible ? 'visible' : ''}`}>
        <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl text-white leading-[1.05] font-bold mb-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {data?.title ?? 'Serving the Church Through'}{' '}
          <em className="not-italic text-accent">{'Faithful Christian Literature'}</em>
        </h2>

        <div className="space-y-6 text-white/70 text-lg leading-relaxed font-body max-w-2xl mx-auto">
          {data?.body ? (
            <p className="text-white/80">
              {data.body}
            </p>
          ) : (
            <>
              <p>Our desire is simple:</p>
              <p className="text-white/80">
                To make sound biblical resources readily available so that believers may continue to grow in
                grace and in the knowledge of our Lord and Saviour Jesus Christ.
              </p>
            </>
          )}
        </div>

        <div className="mt-20 pt-12 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <a
              href="/library"
              className="bg-accent text-white rounded-full px-10 py-4 text-sm transition-transform duration-200 hover:scale-[1.03] cursor-pointer"
            >
              Explore Our Resources
            </a>
            <a
              href="/auth"
              className="rounded-full px-10 py-4 text-sm text-white/70 hover:text-white border border-white/30 transition-colors cursor-pointer"
            >
              Create an Account
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="relative py-12 px-6 border-t border-white/10 bg-[#282C2E]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="font-display text-2xl text-white font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Sovereign Grace Book Ministries<sup className="text-xs text-accent">®</sup>
            </p>
            <p className="text-white/40 text-sm mt-1 font-body">Preserving Biblical Truth for Every Generation</p>
          </div>
          <div className="flex items-center gap-6 text-sm text-white/50">
            <a href="/library" className="hover:text-white transition-colors">Library</a>
            <a href="/bible" className="hover:text-white transition-colors">Bible Plan</a>
            <a href="/auth" className="hover:text-white transition-colors">Sign In</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
