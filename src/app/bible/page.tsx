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
    <div className="min-h-screen bg-[#F6F6F6]">
      {/* Header */}
      <section className="pt-28 lg:pt-32 pb-12 px-6 bg-white">
        <div className="max-w-4xl mx-auto animate-fade-rise">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-5 font-body">
            <Sparkles className="w-4 h-4" />
            Daily Scripture
          </div>
          <h1 className="font-display text-5xl sm:text-6xl text-primary leading-[1.05] font-bold mb-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Bible Reading Plan
          </h1>
          <p className="text-muted-foreground max-w-xl font-body leading-relaxed">
            Follow the church-wide plan or create your own. Click any reference to read the passage.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-12 pb-24">
        {/* Tab toggle */}
        <div className="bg-white border border-border rounded-full p-1 inline-flex mb-10 shadow-sm">
          {(['church', 'personal'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 font-body ${
                activeTab === tab
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted-foreground hover:text-primary'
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
                  <div className="bg-white border-b-8 border-accent rounded-2xl p-8 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3 font-body">
                      Today&apos;s Reading
                    </p>
                    <button
                      onClick={() => loadPassage(todayEntry.reference)}
                      className="font-display text-3xl text-primary font-bold hover:text-accent transition-colors text-left" style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                      {todayEntry.reference}
                    </button>
                    <div className="mt-5 bg-muted rounded-xl px-5 py-4">
                      <p className="text-sm text-muted-foreground font-body">
                        <span className="text-primary font-bold">{churchPlan.title}</span> —{' '}
                        {churchPlan.entries.length} days
                      </p>
                    </div>
                  </div>
                )}

                {/* All readings */}
                <div className="bg-white rounded-2xl overflow-hidden border-b-8 border-accent shadow-sm">
                  <div className="px-6 py-5 border-b border-border">
                    <h3 className="font-display text-xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>All Readings</h3>
                  </div>
                  <div className="divide-y divide-border/50">
                    {churchPlan.entries.map((entry, i) => (
                      <div key={i}>
                        <button
                          onClick={() => {
                            setExpandedDay(expandedDay === entry.day ? null : entry.day)
                            loadPassage(entry.reference)
                          }}
                          className="w-full flex items-center gap-4 px-6 py-4 hover:bg-muted transition-colors text-left"
                        >
                          <span className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-xs font-bold text-primary/50 font-display shrink-0">
                            {entry.day}
                          </span>
                          <span className="flex-1 text-sm font-medium text-primary font-body">{entry.reference}</span>
                          {entry.date && (
                            <span className="text-xs text-muted-foreground font-body">{entry.date}</span>
                          )}
                          {expandedDay === entry.day ? (
                            <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white border-b-8 border-accent rounded-2xl p-16 text-center shadow-sm">
                <Calendar className="w-14 h-14 text-accent mx-auto mb-5" />
                <h3 className="font-display text-2xl text-primary font-bold mb-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>No church plan yet</h3>
                <p className="text-sm text-muted-foreground font-body">The admin hasn&apos;t set up a reading plan yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'personal' && (
          <div className="space-y-6">
            {personalPlan ? (
              <div className="bg-white rounded-2xl overflow-hidden border-b-8 border-accent shadow-sm">
                <div className="px-6 py-5 border-b border-border flex items-center justify-between">
                  <h3 className="font-display text-xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>{personalPlan.title}</h3>
                  <span className="text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full font-body">
                    {personalPlan.entries.filter((e) => e.completed).length}/{personalPlan.entries.length}
                  </span>
                </div>
                <div className="divide-y divide-border/50 max-h-96 overflow-y-auto">
                  {personalPlan.entries.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => loadPassage(entry.reference)}
                      className="w-full flex items-center gap-4 px-6 py-4 hover:bg-muted transition-colors text-left"
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold font-display shrink-0 ${
                        entry.completed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-muted text-primary/50'
                      }`}>
                        {entry.day}
                      </span>
                      <span className="flex-1 text-sm font-medium text-primary font-body">{entry.reference}</span>
                      {entry.date && (
                        <span className="text-xs text-muted-foreground font-body">{entry.date}</span>
                      )}
                      {entry.completed && <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white border-b-8 border-accent rounded-2xl p-16 text-center shadow-sm">
                <BookOpen className="w-14 h-14 text-accent mx-auto mb-5" />
                <h3 className="font-display text-2xl text-primary font-bold mb-2" style={{ fontFamily: "'DM Sans', sans-serif" }}>No personal plan</h3>
                <p className="text-sm text-muted-foreground mb-8 font-body">
                  {user
                    ? 'Create your own reading plan to get started.'
                    : 'Sign in to create a personal plan.'}
                </p>
                {user && !showCreatePlan && (
                  <button
                    onClick={() => setShowCreatePlan(true)}
                    className="inline-flex items-center gap-2 bg-primary text-white rounded-full px-8 py-3.5 text-sm transition-transform duration-200 hover:scale-[1.03] font-body"
                  >
                    <Plus className="w-4 h-4" />
                    Create Plan
                  </button>
                )}
              </div>
            )}

            {showCreatePlan && (
              <div className="bg-white border-b-8 border-accent rounded-2xl p-8 shadow-sm">
                <h3 className="font-display text-2xl text-primary font-bold mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>Create Reading Plan</h3>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2 font-body">Plan Title</label>
                    <input
                      type="text"
                      value={planTitle}
                      onChange={(e) => setPlanTitle(e.target.value)}
                      className="w-full px-5 py-3.5 rounded-full text-sm text-primary placeholder-muted-foreground bg-white border border-border focus:outline-none focus:border-primary transition-all font-body"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2 font-body">Duration (days)</label>
                    <input
                      type="number"
                      value={planDays}
                      onChange={(e) => setPlanDays(parseInt(e.target.value) || 30)}
                      min={1}
                      max={365}
                      className="w-full px-5 py-3.5 rounded-full text-sm text-primary placeholder-muted-foreground bg-white border border-border focus:outline-none focus:border-primary transition-all font-body"
                    />
                  </div>
                  <button
                    onClick={handleCreatePlan}
                    className="bg-primary text-white rounded-full px-8 py-3.5 text-sm transition-transform duration-200 hover:scale-[1.03] font-body"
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
          <div className="mt-10 bg-white border-b-8 border-accent rounded-2xl overflow-hidden shadow-sm">
            <div className="px-8 py-5 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-primary font-bold" style={{ fontFamily: "'DM Sans', sans-serif" }}>{selectedRef}</h2>
                <span className="text-xs text-muted-foreground font-body">{passage?.translation_name}</span>
              </div>
            </div>
            <div className="px-8 py-8">
              {loadingPassage ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-accent animate-spin" />
                  <p className="text-sm text-muted-foreground font-body">Loading passage...</p>
                </div>
              ) : passage ? (
                <>
                  <div className="text-gray-600 leading-relaxed whitespace-pre-line text-[15px] font-body">
                    {passage.text}
                  </div>
                  <p className="text-xs text-muted-foreground mt-8 pt-5 border-t border-border font-body">
                    {passage.translation_name} — {passage.translation_note}
                  </p>
                </>
              ) : (
                <p className="text-sm text-red-500 font-body">Failed to load passage. Please try again.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}