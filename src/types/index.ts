export interface Profile {
  id: string
  email: string | null
  name: string | null
  avatar_url: string | null
  created_at: string
}

export interface Couple {
  id: string
  partner1_id: string
  partner2_id: string | null
  invite_code: string
  relationship_start: string
  cover_url: string | null
  created_at: string
}

export interface DateIdea {
  id: string
  couple_id: string | null
  title: string
  description: string | null
  category: string
  emoji: string | null
  image_url: string | null
  created_by: string | null
  created_at: string
}

export interface Swipe {
  id: string
  idea_id: string
  user_id: string
  direction: 'left' | 'right'
  created_at: string
}

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
}

export interface PlannedDate {
  id: string
  couple_id: string
  idea_id: string | null
  title: string
  description: string | null
  date: string
  location: string | null
  notes: string | null
  checklist: ChecklistItem[]
  status: 'planned' | 'completed' | 'cancelled'
  created_by: string | null
  created_at: string
}

export interface Coupon {
  id: string
  couple_id: string
  title: string
  description: string | null
  emoji: string | null
  is_used: boolean
  used_by: string | null
  used_at: string | null
  created_by: string | null
  created_at: string
}

export interface AppUser {
  id: string
  email: string
  name: string
}

export interface Memory {
  id: string
  couple_id: string
  date_id: string | null
  image_url: string
  storage_path: string
  caption: string | null
  taken_at: string
  created_by: string | null
  created_at: string
}
