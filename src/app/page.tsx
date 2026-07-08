'use client'

import { useEffect, useState } from 'react'
import { Hero, AboutSection, MissionVisionSection, WhatWeDoSection, WhyMattersSection } from '@/components/home/Hero'
import {
  FeaturedPublicationsSection,
  LibraryExperienceSection,
  PublishingPurposeSection,
  ReadingRecommendationsSection,
  CommitmentSection,
  FAQSection,
  NewsletterSection,
  ContactSection,
  ClosingSection,
  Footer,
} from '@/components/home/Sections'
import { getLandingContent, getLandingFAQs, getLandingRecommendations, getLandingFeaturedCategories, getSiteSettings } from '@/lib/db'

export default function HomePage() {
  const [content, setContent] = useState<Record<string, any>>({})
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([])
  const [recommendations, setRecommendations] = useState<string[]>([])
  const [featuredCats, setFeaturedCats] = useState<string[]>([])
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getLandingContent(),
      getLandingFAQs(),
      getLandingRecommendations(),
      getLandingFeaturedCategories(),
      getSiteSettings(),
    ]).then(([c, f, r, fc, s]) => {
      setContent(c)
      setFaqs(f)
      setRecommendations(r)
      setFeaturedCats(fc)
      setSettings(s)
      setLoading(false)
    })
  }, [])

  return (
    <div className="landing-nav relative">
      <div className="sr-only">
        <h1>Sovereign Grace Book Ministries</h1>
        <p>Preserving Biblical Truth. Publishing Resources That Strengthen the Church.</p>
      </div>

      <Hero />
      <AboutSection content={content} />
      <MissionVisionSection content={content} />
      <WhatWeDoSection content={content} />
      <WhyMattersSection content={content} />
      <FeaturedPublicationsSection featuredCats={featuredCats} />
      <LibraryExperienceSection />
      <PublishingPurposeSection content={content} />
      <ReadingRecommendationsSection recommendations={recommendations} />
      <CommitmentSection content={content} />
      <FAQSection faqs={faqs} />
      <NewsletterSection content={content} />
      <ContactSection contactEmail={settings.contact_email} content={content} />
      <ClosingSection content={content} />
      <Footer />
    </div>
  )
}