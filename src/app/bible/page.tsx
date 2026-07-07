'use client'

import { useEffect, useState } from 'react'
import { getChurchReadingPlan, getUserReadingPlan, upsertUserReadingPlan } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getBiblePassage } from '@/lib/bible'
import {
  HiOutlineCalendar,
  HiOutlineBookOpen,
  HiOutlineCheckCircle,
  HiOutlinePlus,
  HiOutlineChevronDown,
  HiOutlineChevronRight,
  HiOutlineSparkles,
} from 'react-icons/hi'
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
    <div className="pt-20 lg:pt-24 min-h-screen bg-zinc-50/50">
      {/* Header */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary-dark text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white px-3 py-1 rounded-full text-sm font-medium mb-4">
            <HiOutlineSparkles className="w-4 h-4" />
            Daily Scripture
          </div>
          <h1 className="font-heading text-3xl lg:text-4xl font-bold mb-3">Bible Reading Plan</h1>
          <p className="text-primary-light max-w-xl">
            Follow the church-wide plan or create your own. Click any reference to read the passage.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab toggle */}
        <div className="bg-white rounded-2xl border border-zinc-100 p-1.5 inline-flex mb-8 shadow-sm">
          {(['church', 'personal'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {tab === 'church' ? 'Church Plan' : 'My Plan'}
            </button>
          ))}
        </div>

        {activeTab === 'church' && (
          <div className="space-y-6">
            {churchPlan ? (
              <>
                {/* Today's Reading */}
                {todayEntry && (
                  <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-accent font-semibold mb-2">
                      Today&apos;s Reading
                    </p>
                    <button
                      onClick={() => loadPassage(todayEntry.reference)}
                      className="font-heading text-xl font-bold text-zinc-900 hover:text-primary transition-colors"
                    >
                      {todayEntry.reference}
                    </button>
                    <div className="mt-4 bg-purple-bg rounded-xl p-4">
                      <p className="text-sm text-zinc-600">
                        <span className="font-medium text-zinc-800">{churchPlan.title}</span> —{' '}
                        {churchPlan.entries.length} days
                      </p>
                    </div>
                  </div>
                )}

                {/* All readings */}
                <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-sm">
                  <div className="px-5 py-4 border-b border-zinc-100">
                    <h3 className="font-heading font-semibold text-zinc-900">All Readings</h3>
                  </div>
                  <div className="divide-y divide-zinc-50">
                    {churchPlan.entries.map((entry, i) => (
                      <div key={i}>
                        <button
                          onClick={() => {
                            setExpandedDay(expandedDay === entry.day ? null : entry.day)
                            loadPassage(entry.reference)
                          }}
                          className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-purple-bg transition-colors text-left"
                        >
                          <span className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-xs font-bold text-zinc-500 font-heading">
                            {entry.day}
                          </span>
                          <span className="flex-1 text-sm font-medium text-zinc-900">{entry.reference}</span>
                          {entry.date && (
                            <span className="text-xs text-zinc-400">{entry.date}</span>
                          )}
                          {expandedDay === entry.day ? (
                            <HiOutlineChevronDown className="w-4 h-4 text-zinc-400" />
                          ) : (
                            <HiOutlineChevronRight className="w-4 h-4 text-zinc-400" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center shadow-sm">
                <HiOutlineCalendar className="w-12 h-12 text-primary/30 mx-auto mb-4" />
                <h3 className="font-heading text-lg font-semibold text-zinc-900 mb-1">No church plan yet</h3>
                <p className="text-sm text-zinc-500">The admin hasn&apos;t set up a reading plan yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'personal' && (
          <div className="space-y-6">
            {personalPlan ? (
              <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
                  <h3 className="font-heading font-semibold text-zinc-900">{personalPlan.title}</h3>
                  <span className="text-xs text-zinc-400 bg-zinc-100 px-2 py-1 rounded-full">
                    {personalPlan.entries.filter((e) => e.completed).length}/{personalPlan.entries.length}
                  </span>
                </div>
                <div className="divide-y divide-zinc-50 max-h-96 overflow-y-auto">
                  {personalPlan.entries.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => loadPassage(entry.reference)}
                      className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-purple-bg transition-colors text-left"
                    >
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-heading ${
                        entry.completed
                          ? 'bg-green-100 text-green-700'
                          : 'bg-zinc-100 text-zinc-500'
                      }`}>
                        {entry.day}
                      </span>
                      <span className="flex-1 text-sm font-medium text-zinc-900">{entry.reference}</span>
                      {entry.date && (
                        <span className="text-xs text-zinc-400">{entry.date}</span>
                      )}
                      {entry.completed && <HiOutlineCheckCircle className="w-4 h-4 text-green-500" />}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center shadow-sm">
                <HiOutlineBookOpen className="w-12 h-12 text-primary/30 mx-auto mb-4" />
                <h3 className="font-heading text-lg font-semibold text-zinc-900 mb-1">No personal plan</h3>
                <p className="text-sm text-zinc-500 mb-6">
                  {user
                    ? 'Create your own reading plan to get started.'
                    : 'Sign in to create a personal plan.'}
                </p>
                {user && !showCreatePlan && (
                  <button
                    onClick={() => setShowCreatePlan(true)}
                    className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-dark transition-all shadow-sm"
                  >
                    <HiOutlinePlus className="w-4 h-4" />
                    Create Plan
                  </button>
                )}
              </div>
            )}

            {showCreatePlan && (
              <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
                <h3 className="font-heading text-lg font-semibold text-zinc-900 mb-4">Create Reading Plan</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Plan Title</label>
                    <input
                      type="text"
                      value={planTitle}
                      onChange={(e) => setPlanTitle(e.target.value)}
                      className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">Duration (days)</label>
                    <input
                      type="number"
                      value={planDays}
                      onChange={(e) => setPlanDays(parseInt(e.target.value) || 30)}
                      min={1}
                      max={365}
                      className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <button
                    onClick={handleCreatePlan}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-dark transition-all shadow-sm"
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
          <div className="mt-8 bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-zinc-100">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold text-zinc-900">{selectedRef}</h2>
                <span className="text-xs text-zinc-400">{passage?.translation_name}</span>
              </div>
            </div>
            <div className="px-6 py-6">
              {loadingPassage ? (
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                  <p className="text-sm text-zinc-400">Loading passage...</p>
                </div>
              ) : passage ? (
                <>
                  <div className="text-zinc-700 leading-relaxed whitespace-pre-line text-[15px] font-body">
                    {passage.text}
                  </div>
                  <p className="text-xs text-zinc-400 mt-6 pt-4 border-t border-zinc-100">
                    {passage.translation_name} — {passage.translation_note}
                  </p>
                </>
              ) : (
                <p className="text-sm text-red-500">Failed to load passage. Please try again.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
