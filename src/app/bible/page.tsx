'use client'

import { useEffect, useState } from 'react'
import { getChurchReadingPlan, getUserReadingPlan, upsertUserReadingPlan } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getBiblePassage } from '@/lib/bible'
import {
  Calendar,
  BookOpen,
  CheckCircle,
  Plus,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Church,
  User,
  Loader2,
} from 'lucide-react'
import type { ReadingPlan, ReadingPlanEntry } from '@/types'
import type { BibleVerseResult } from '@/lib/bible'

export default function BiblePage() {
  const { user } = useAuth()
  const [churchPlan, setChurchPlan] = useState<ReadingPlan | null>(null)
  const [personalPlan, setPersonalPlan] = useState<ReadingPlan | null>(null)
  const [activeTab, setActiveTab] = useState<'church' | 'personal'>('church')
  const [passage, setPassage] = useState<BibleVerseResult | null>(null)
  const [loadingPassage, setLoadingPassage] = useState(false)
  const [selectedRef, setSelectedRef] = useState('')
  const [showCreatePlan, setShowCreatePlan] = useState(false)
  const [planTitle, setPlanTitle] = useState('My Reading Plan')
  const [planDays, setPlanDays] = useState(30)
  const [expandedDay, setExpandedDay] = useState<number | null>(null)

  useEffect(() => {
    getChurchReadingPlan().then(setChurchPlan)
    if (user) {
      getUserReadingPlan(user.id).then(setPersonalPlan)
    }
  }, [user])

  const loadPassage = async (ref: string) => {
    setSelectedRef(ref)
    setLoadingPassage(true)
    try {
      const result = await getBiblePassage(ref)
      setPassage(result)
    } catch {
      setPassage(null)
    } finally {
      setLoadingPassage(false)
    }
  }

  const handleCreatePlan = async () => {
    if (!user) return alert('Please sign in to create a personal plan.')
    const entries: ReadingPlanEntry[] = []
    const books = ['John', 'Romans', 'Psalms', 'Proverbs', 'Acts']
    for (let i = 0; i < planDays; i++) {
      const book = books[i % books.length]
      const chapter = (i % 22) + 1
      entries.push({
        day: i + 1,
        date: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
        reference: `${book} ${chapter}`,
        completed: false,
      })
    }
    await upsertUserReadingPlan(user.id, { title: planTitle, entries })
    const plan = await getUserReadingPlan(user.id)
    setPersonalPlan(plan)
    setShowCreatePlan(false)
  }

  const todayEntry = churchPlan?.entries.find(
    (e) => e.date === new Date().toISOString().split('T')[0]
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'hsl(201 100% 9%)' }}>
      {/* Header */}
      <section className="pt-28 lg:pt-32 pb-12 px-6" style={{ backgroundColor: 'hsl(201 100% 7%)' }}>
        <div className="max-w-4xl mx-auto animate-fade-rise">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 px-4 py-1.5 rounded-full text-sm font-medium mb-5 font-body">
            <Sparkles className="w-4 h-4" />
            Daily Scripture
          </div>
          <h1 className="font-display text-5xl sm:text-6xl text-white leading-[1.05] mb-4" style={{ fontFamily: "'Instrument Serif', serif" }}>
            Bible Reading Plan
          </h1>
          <p className="text-white/40 max-w-xl font-body leading-relaxed">
            Follow the church-wide plan or create your own. Click any reference to read the passage.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-12 pb-24">
        {/* Tab toggle */}
        <div className="liquid-glass rounded-full p-1 inline-flex mb-10">
          {(['church', 'personal'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 font-body ${
                activeTab === tab
                  ? 'bg-white text-[hsl(201,100%,13%)] shadow-sm'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              {tab === 'church' ? (
                <span className="inline-flex items-center gap-2"><Church className="w-4 h-4" /> Church Plan</span>
              ) : (
                <span className="inline-flex items-center gap-2"><User className="w-4 h-4" /> My Plan</span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'church' && (
          <div className="space-y-6">
            {churchPlan ? (
              <>
                {/* Today's Reading */}
                {todayEntry && (
                  <div className="liquid-glass rounded-3xl p-8">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/30 font-semibold mb-3 font-body">
                      Today&apos;s Reading
                    </p>
                    <button
                      onClick={() => loadPassage(todayEntry.reference)}
                      className="font-display text-3xl text-white hover:text-white/70 transition-colors text-left" style={{ fontFamily: "'Instrument Serif', serif" }}
                    >
                      {todayEntry.reference}
                    </button>
                    <div className="mt-5 bg-white/5 rounded-2xl px-5 py-4">
                      <p className="text-sm text-white/40 font-body">
                        <span className="text-white/70 font-medium">{churchPlan.title}</span> —{' '}
                        {churchPlan.entries.length} days
                      </p>
                    </div>
                  </div>
                )}

                {/* All readings */}
                <div className="liquid-glass rounded-3xl overflow-hidden">
                  <div className="px-6 py-5 border-b border-white/5">
                    <h3 className="font-display text-xl text-white" style={{ fontFamily: "'Instrument Serif', serif" }}>All Readings</h3>
                  </div>
                  <div className="divide-y divide-white/5">
                    {churchPlan.entries.map((entry, i) => (
                      <div key={i}>
                        <button
                          onClick={() => {
                            setExpandedDay(expandedDay === entry.day ? null : entry.day)
                            loadPassage(entry.reference)
                          }}
                          className="w-full flex items-center gap-4 px-6 py-4 hover:bg-white/[0.03] transition-colors text-left"
                        >
                          <span className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-xs font-bold text-white/40 font-display shrink-0">
                            {entry.day}
                          </span>
                          <span className="flex-1 text-sm font-medium text-white/70 font-body">{entry.reference}</span>
                          {entry.date && (
                            <span className="text-xs text-white/30 font-body">{entry.date}</span>
                          )}
                          {expandedDay === entry.day ? (
                            <ChevronDown className="w-4 h-4 text-white/30 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-white/30 shrink-0" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="liquid-glass rounded-3xl p-16 text-center">
                <Calendar className="w-14 h-14 text-white/20 mx-auto mb-5" />
                <h3 className="font-display text-2xl text-white mb-2" style={{ fontFamily: "'Instrument Serif', serif" }}>No church plan yet</h3>
                <p className="text-sm text-white/40 font-body">The admin hasn&apos;t set up a reading plan yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'personal' && (
          <div className="space-y-6">
            {personalPlan ? (
              <div className="liquid-glass rounded-3xl overflow-hidden">
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-display text-xl text-white" style={{ fontFamily: "'Instrument Serif', serif" }}>{personalPlan.title}</h3>
                  <span className="text-xs text-white/40 bg-white/5 px-3 py-1.5 rounded-full font-body">
                    {personalPlan.entries.filter((e) => e.completed).length}/{personalPlan.entries.length}
                  </span>
                </div>
                <div className="divide-y divide-white/5 max-h-96 overflow-y-auto">
                  {personalPlan.entries.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => loadPassage(entry.reference)}
                      className="w-full flex items-center gap-4 px-6 py-4 hover:bg-white/[0.03] transition-colors text-left"
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold font-display shrink-0 ${
                        entry.completed
                          ? 'bg-white/15 text-white'
                          : 'bg-white/5 text-white/40'
                      }`}>
                        {entry.day}
                      </span>
                      <span className="flex-1 text-sm font-medium text-white/70 font-body">{entry.reference}</span>
                      {entry.date && (
                        <span className="text-xs text-white/30 font-body">{entry.date}</span>
                      )}
                      {entry.completed && <CheckCircle className="w-4 h-4 text-white/50 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="liquid-glass rounded-3xl p-16 text-center">
                <BookOpen className="w-14 h-14 text-white/20 mx-auto mb-5" />
                <h3 className="font-display text-2xl text-white mb-2" style={{ fontFamily: "'Instrument Serif', serif" }}>No personal plan</h3>
                <p className="text-sm text-white/40 mb-8 font-body">
                  {user
                    ? 'Create your own reading plan to get started.'
                    : 'Sign in to create a personal plan.'}
                </p>
                {user && !showCreatePlan && (
                  <button
                    onClick={() => setShowCreatePlan(true)}
                    className="inline-flex items-center gap-2 liquid-glass rounded-full px-8 py-3.5 text-sm text-white transition-transform duration-200 hover:scale-[1.03] font-body"
                  >
                    <Plus className="w-4 h-4" />
                    Create Plan
                  </button>
                )}
              </div>
            )}

            {showCreatePlan && (
              <div className="liquid-glass rounded-3xl p-8">
                <h3 className="font-display text-2xl text-white mb-6" style={{ fontFamily: "'Instrument Serif', serif" }}>Create Reading Plan</h3>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-white/50 mb-2 font-body">Plan Title</label>
                    <input
                      type="text"
                      value={planTitle}
                      onChange={(e) => setPlanTitle(e.target.value)}
                      className="w-full px-5 py-3.5 rounded-full text-sm text-white placeholder-white/30 bg-white/5 border border-white/10 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all font-body"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/50 mb-2 font-body">Duration (days)</label>
                    <input
                      type="number"
                      value={planDays}
                      onChange={(e) => setPlanDays(parseInt(e.target.value) || 30)}
                      min={1}
                      max={365}
                      className="w-full px-5 py-3.5 rounded-full text-sm text-white placeholder-white/30 bg-white/5 border border-white/10 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all font-body"
                    />
                  </div>
                  <button
                    onClick={handleCreatePlan}
                    className="liquid-glass rounded-full px-8 py-3.5 text-sm text-white transition-transform duration-200 hover:scale-[1.03] font-body"
                  >
                    Create {planDays}-Day Plan
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Passage Viewer */}
        {(passage || loadingPassage) && (
          <div className="mt-10 liquid-glass rounded-3xl overflow-hidden">
            <div className="px-8 py-5 border-b border-white/5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-white" style={{ fontFamily: "'Instrument Serif', serif" }}>{selectedRef}</h2>
                <span className="text-xs text-white/30 font-body">{passage?.translation_name}</span>
              </div>
            </div>
            <div className="px-8 py-8">
              {loadingPassage ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-white/40 animate-spin" />
                  <p className="text-sm text-white/30 font-body">Loading passage...</p>
                </div>
              ) : passage ? (
                <>
                  <div className="text-white/70 leading-relaxed whitespace-pre-line text-[15px] font-body">
                    {passage.text}
                  </div>
                  <p className="text-xs text-white/20 mt-8 pt-5 border-t border-white/5 font-body">
                    {passage.translation_name} — {passage.translation_note}
                  </p>
                </>
              ) : (
                <p className="text-sm text-red-400 font-body">Failed to load passage. Please try again.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
