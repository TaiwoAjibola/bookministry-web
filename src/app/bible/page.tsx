'use client'

import { useEffect, useState } from 'react'
import { getChurchReadingPlan, getUserReadingPlan, upsertUserReadingPlan } from '@/lib/db'
import { useAuth } from '@/lib/auth'
import { getBiblePassage } from '@/lib/bible'
import { HiOutlineCalendar, HiOutlineBookOpen, HiOutlineCheckCircle, HiOutlinePlus } from 'react-icons/hi'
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
    } catch (err) {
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
        reference: `${book} ${chapter}:1-${Math.min(chapter * 5, 30)}`,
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-zinc-900 mb-6">Bible Reading Plan</h1>

      {/* Tab toggle */}
      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab('church')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'church'
              ? 'bg-zinc-900 text-white'
              : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'
          }`}
        >
          Church Plan
        </button>
        <button
          onClick={() => setActiveTab('personal')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'personal'
              ? 'bg-zinc-900 text-white'
              : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'
          }`}
        >
          My Plan
        </button>
      </div>

      {activeTab === 'church' && (
        <div className="space-y-6">
          {churchPlan ? (
            <>
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <HiOutlineCalendar className="w-6 h-6 text-zinc-900" />
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-900">{churchPlan.title}</h2>
                    <p className="text-sm text-zinc-500">{churchPlan.entries.length} days</p>
                  </div>
                </div>

                {todayEntry && (
                  <div className="bg-zinc-50 rounded-lg p-4 mb-4 border border-zinc-200">
                    <p className="text-xs uppercase tracking-wider text-zinc-400 mb-1">Today&apos;s Reading</p>
                    <button
                      onClick={() => loadPassage(todayEntry.reference)}
                      className="text-lg font-semibold text-zinc-900 hover:text-zinc-600 transition-colors"
                    >
                      {todayEntry.reference}
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-zinc-100">
                  <h3 className="text-sm font-semibold text-zinc-900">All Readings</h3>
                </div>
                <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto">
                  {churchPlan.entries.map((entry, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 cursor-pointer"
                      onClick={() => loadPassage(entry.reference)}
                    >
                      <span className="w-8 text-xs text-zinc-400 font-mono">#{entry.day}</span>
                      <span className="flex-1 text-sm text-zinc-900 font-medium">{entry.reference}</span>
                      {entry.date && (
                        <span className="text-xs text-zinc-400">{entry.date}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
              <HiOutlineCalendar className="w-12 h-12 mx-auto text-zinc-300 mb-4" />
              <p className="text-lg font-medium text-zinc-900 mb-1">No church reading plan yet</p>
              <p className="text-sm text-zinc-500">The admin hasn&apos;t set up a reading plan yet.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'personal' && (
        <div className="space-y-6">
          {personalPlan ? (
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900">{personalPlan.title}</h3>
                <span className="text-xs text-zinc-400">{personalPlan.entries.length} days</span>
              </div>
              <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto">
                {personalPlan.entries.map((entry, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 cursor-pointer"
                    onClick={() => loadPassage(entry.reference)}
                  >
                    <span className="w-8 text-xs text-zinc-400 font-mono">#{entry.day}</span>
                    <span className="flex-1 text-sm text-zinc-900 font-medium">{entry.reference}</span>
                    {entry.date && (
                      <span className="text-xs text-zinc-400">{entry.date}</span>
                    )}
                    {entry.completed && (
                      <HiOutlineCheckCircle className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
              <HiOutlineBookOpen className="w-12 h-12 mx-auto text-zinc-300 mb-4" />
              <p className="text-lg font-medium text-zinc-900 mb-1">No personal plan yet</p>
              <p className="text-sm text-zinc-500 mb-6">
                {user ? 'Create your own reading plan to get started.' : 'Sign in to create a personal plan.'}
              </p>
              {user && !showCreatePlan && (
                <button
                  onClick={() => setShowCreatePlan(true)}
                  className="inline-flex items-center gap-2 bg-zinc-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  <HiOutlinePlus className="w-4 h-4" />
                  Create Plan
                </button>
              )}
            </div>
          )}

          {showCreatePlan && (
            <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-4">
              <h3 className="text-lg font-semibold text-zinc-900">Create Reading Plan</h3>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Plan Title</label>
                <input
                  type="text"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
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
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
              <button
                onClick={handleCreatePlan}
                className="bg-zinc-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Create Plan ({planDays} days)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bible passage viewer */}
      {(passage || loadingPassage) && (
        <div className="mt-8 bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-100">
            <h2 className="text-lg font-semibold text-zinc-900">{selectedRef}</h2>
          </div>
          <div className="px-6 py-6">
            {loadingPassage ? (
              <p className="text-zinc-500">Loading passage...</p>
            ) : passage ? (
              <>
                <div className="text-zinc-700 leading-relaxed whitespace-pre-line text-[15px]">
                  {passage.text}
                </div>
                <p className="text-xs text-zinc-400 mt-4">
                  {passage.translation_name} — {passage.translation_note}
                </p>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
