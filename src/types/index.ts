export type AccessType = 'free' | 'preview' | 'summary' | 'paid'
export type FileType = 'pdf' | 'epub'
export type BorrowStatus = 'active' | 'returned' | 'expired'
export type PlanType = 'church' | 'personal'
export type NotificationType = 'new_book' | 'other'

export interface Category {
  id: string
  name: string
  slug: string
  sort_order: number
  created_at: string
}

export interface Subcategory {
  id: string
  name: string
  slug: string
  category_id: string
  sort_order: number
  created_at: string
}

export interface Book {
  id: string
  title: string
  author: string
  description: string
  summary: string
  category_id: string
  subcategory_id: string | null
  tags: string[]
  cover_url: string
  file_url: string
  file_type: FileType
  access_type: AccessType
  preview_pages: number
  price: number
  is_book_of_month: boolean
  is_book_of_week: boolean
  book_of_month_date: string | null
  book_of_week_date: string | null
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  email: string
  display_name: string
  is_admin: boolean
  created_at: string
}

export interface Borrow {
  id: string
  book_id: string
  user_id: string | null
  guest_id: string | null
  student_id: string | null
  student_name: string | null
  student_program: string | null
  borrowed_at: string
  due_at: string | null
  returned_at: string | null
  status: BorrowStatus
}

export interface ReadingProgress {
  id: string
  book_id: string
  user_id: string | null
  guest_id: string | null
  current_page: number
  current_chapter: string
  total_pages: number
  last_read_at: string
  completed: boolean
}

export interface ReadingPlan {
  id: string
  title: string
  type: PlanType
  user_id: string | null
  entries: ReadingPlanEntry[]
  created_at: string
}

export interface ReadingPlanEntry {
  id?: string
  day: number
  date: string
  reference: string
  completed: boolean
}

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  book_id: string | null
  created_at: string
}

export interface Transaction {
  id: string
  book_id: string
  user_id: string
  amount: number
  currency: string
  status: string
  payment_ref: string
  created_at: string
}
