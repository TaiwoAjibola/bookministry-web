import { supabase } from './supabase'
import type {
  Book,
  Category,
  Subcategory,
  Borrow,
  ReadingProgress,
  ReadingPlan,
  ReadingPlanEntry,
  Notification,
  Profile,
} from '@/types'

// ─── Categories ───────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await supabase!
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
    return data ?? []
  } catch { return [] }
}

export async function getSubcategories(categoryId?: string): Promise<Subcategory[]> {
  try {
    let query = supabase!.from('subcategories').select('*').order('sort_order', { ascending: true })
    if (categoryId) query = query.eq('category_id', categoryId)
    const { data } = await query
    return data ?? []
  } catch { return [] }
}

// ─── Books ────────────────────────────────────────────────────

export async function getBooks(options?: {
  categoryId?: string
  subcategoryId?: string
  accessType?: string
  limitCount?: number
}): Promise<Book[]> {
  try {
    let query = supabase!.from('books').select('*').order('created_at', { ascending: false })
    if (options?.categoryId) query = query.eq('category_id', options.categoryId)
    if (options?.subcategoryId) query = query.eq('subcategory_id', options.subcategoryId)
    if (options?.accessType) query = query.eq('access_type', options.accessType)
    if (options?.limitCount) query = query.limit(options.limitCount)
    const { data } = await query
    return data ?? []
  } catch { return [] }
}

export async function getBook(id: string): Promise<Book | null> {
  try {
    const { data } = await supabase!.from('books').select('*').eq('id', id).maybeSingle()
    return data
  } catch { return null }
}

export async function getFeaturedBooks(type: 'month' | 'week'): Promise<Book[]> {
  try {
    const field = type === 'month' ? 'is_book_of_month' : 'is_book_of_week'
    const { data } = await supabase!.from('books').select('*').eq(field, true).limit(1)
    return data ?? []
  } catch { return [] }
}

export async function searchBooks(searchTerm: string): Promise<Book[]> {
  try {
    const term = `%${searchTerm.toLowerCase()}%`
    const { data } = await supabase!
      .from('books')
      .select('*')
      .or(`title.ilike.${term},author.ilike.${term},tags.cs.{${searchTerm.toLowerCase()}}`)
      .order('created_at', { ascending: false })
      .limit(50)
    return data ?? []
  } catch { return [] }
}

// ─── Borrowing ────────────────────────────────────────────────

export async function borrowBook(data: {
  book_id: string
  userId?: string | null
  guestId?: string | null
  studentId?: string | null
  studentName?: string | null
  studentProgram?: string | null
}) {
  return supabase!.from('borrows').insert({
    book_id: data.book_id,
    user_id: data.userId ?? null,
    guest_id: data.guestId ?? null,
    student_id: data.studentId ?? null,
    student_name: data.studentName ?? null,
    student_program: data.studentProgram ?? null,
    status: 'active',
  })
}

export async function returnBook(borrowId: string) {
  return supabase!
    .from('borrows')
    .update({ returned_at: new Date().toISOString(), status: 'returned' })
    .eq('id', borrowId)
}

export async function getUserBorrows(userId: string): Promise<Borrow[]> {
  const { data } = await supabase!
    .from('borrows')
    .select('*')
    .eq('user_id', userId)
    .order('borrowed_at', { ascending: false })
  return data ?? []
}

// ─── Reading Progress ─────────────────────────────────────────

export async function saveReadingProgress(data: {
  book_id: string
  userId?: string | null
  guestId?: string | null
  currentPage: number
  currentChapter: string
  totalPages: number
}) {
  let query = supabase!
    .from('reading_progress')
    .select('id')
    .eq('book_id', data.book_id)
    .limit(1)
  if (data.userId) {
    query = query.eq('user_id', data.userId)
  } else if (data.guestId) {
    query = query.eq('guest_id', data.guestId)
  } else {
    return
  }
  const { data: existing } = await query.maybeSingle()
  if (existing) {
    return supabase!
      .from('reading_progress')
      .update({
        current_page: data.currentPage,
        current_chapter: data.currentChapter,
        total_pages: data.totalPages,
        last_read_at: new Date().toISOString(),
        completed: data.currentPage >= data.totalPages,
      })
      .eq('id', existing.id)
  }
  return supabase!.from('reading_progress').insert({
    book_id: data.book_id,
    user_id: data.userId ?? null,
    guest_id: data.guestId ?? null,
    current_page: data.currentPage,
    current_chapter: data.currentChapter,
    total_pages: data.totalPages,
    last_read_at: new Date().toISOString(),
    completed: data.currentPage >= data.totalPages,
  })
}

export async function getReadingProgress(
  bookId: string,
  userId?: string | null,
  guestId?: string | null
): Promise<ReadingProgress | null> {
  let query = supabase!
    .from('reading_progress')
    .select('*')
    .eq('book_id', bookId)
    .limit(1)
  if (userId) {
    query = query.eq('user_id', userId)
  } else if (guestId) {
    query = query.eq('guest_id', guestId)
  } else {
    return null
  }
  const { data } = await query.maybeSingle()
  return data
}

// ─── Reading Plans ────────────────────────────────────────────

export async function getChurchReadingPlan(): Promise<ReadingPlan | null> {
  try {
    const { data } = await supabase!
      .from('reading_plans')
      .select('*, reading_plan_entries(*)')
      .eq('type', 'church')
      .limit(1)
      .maybeSingle()
    if (!data) return null
    return {
      ...data,
      entries: (data as any).reading_plan_entries ?? [],
    }
  } catch { return null }
}

export async function getUserReadingPlan(userId: string): Promise<ReadingPlan | null> {
  const { data } = await supabase!
    .from('reading_plans')
    .select('*, reading_plan_entries(*)')
    .eq('type', 'personal')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle()
  if (!data) return null
  return {
    ...data,
    entries: (data as any).reading_plan_entries ?? [],
  }
}

export async function upsertUserReadingPlan(
  userId: string,
  data: { title: string; entries: ReadingPlanEntry[] }
) {
  const existing = await getUserReadingPlan(userId)
  if (existing) {
    await supabase!.from('reading_plans').update({ title: data.title }).eq('id', existing.id)
    await supabase!.from('reading_plan_entries').delete().eq('plan_id', existing.id)
    if (data.entries.length > 0) {
      await supabase!.from('reading_plan_entries').insert(
        data.entries.map((e) => ({ ...e, plan_id: existing.id }))
      )
    }
    return existing.id
  }
  const { data: plan } = await supabase!
    .from('reading_plans')
    .insert({ title: data.title, type: 'personal', user_id: userId })
    .select()
    .single()
  if (!plan) throw new Error('Failed to create plan')
  if (data.entries.length > 0) {
    await supabase!.from('reading_plan_entries').insert(
      data.entries.map((e) => ({ ...e, plan_id: plan.id }))
    )
  }
  return plan.id
}

// ─── User Profile ─────────────────────────────────────────────

export async function getUserProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase!.from('profiles').select('*').eq('id', userId).maybeSingle()
  return data
}

export async function createUserProfile(data: {
  id: string
  email: string
  display_name: string
  is_admin?: boolean
}) {
  return supabase!.from('profiles').insert({
    id: data.id,
    email: data.email,
    display_name: data.display_name,
    is_admin: data.is_admin ?? false,
  })
}

// ─── Notifications ────────────────────────────────────────────

export async function getNotifications(): Promise<Notification[]> {
  const { data } = await supabase!
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20)
  return data ?? []
}

// ─── Landing Content ────────────────────────────────────────────

export async function getLandingContent(): Promise<Record<string, any>> {
  try {
    const { data } = await supabase!
      .from('landing_content')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
    const map: Record<string, any> = {}
    for (const row of data ?? []) {
      map[row.section] = row
    }
    return map
  } catch { return {} }
}

export async function getLandingFAQs(): Promise<{ question: string; answer: string }[]> {
  try {
    const { data } = await supabase!
      .from('landing_faqs')
      .select('question, answer')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
    return data ?? []
  } catch { return [] }
}

export async function getLandingRecommendations(): Promise<string[]> {
  try {
    const { data } = await supabase!
      .from('landing_recommendations')
      .select('audience')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
    return (data ?? []).map((r) => r.audience)
  } catch { return [] }
}

export async function getLandingFeaturedCategories(): Promise<string[]> {
  try {
    const { data } = await supabase!
      .from('landing_featured_categories')
      .select('label')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
    return (data ?? []).map((c) => c.label)
  } catch { return [] }
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const { data } = await supabase!
      .from('site_settings')
      .select('key, value')
    const map: Record<string, string> = {}
    for (const row of data ?? []) {
      if (row.value) map[row.key] = row.value
    }
    return map
  } catch { return {} }
}
