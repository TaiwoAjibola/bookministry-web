'use client'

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

export default function HomePage() {
  return (
    <div className="landing-nav relative">
      {/* Screen reader content */}
      <div className="sr-only">
        <h1>Sovereign Grace Book Ministries</h1>
        <p>Preserving Biblical Truth. Publishing Resources That Strengthen the Church.</p>
      </div>

      {/* Hero with video background */}
      <Hero />

      {/* Content sections — all following the same glassmorphic, cinematic language */}
      <AboutSection />
      <MissionVisionSection />
      <WhatWeDoSection />
      <WhyMattersSection />
      <FeaturedPublicationsSection />
      <LibraryExperienceSection />
      <PublishingPurposeSection />
      <ReadingRecommendationsSection />
      <CommitmentSection />
      <FAQSection />
      <NewsletterSection />
      <ContactSection />
      <ClosingSection />
      <Footer />
    </div>
  )
}