export type CategoryKey = 'home' | 'city' | 'romantic' | 'crazy'

export interface CategoryMeta {
  key: string
  label: string
  /** градиент-фон иллюстрации */
  from: string
  via: string
  to: string
  /** цвет бейджа поверх картинки */
  tint: string
}

export const CATEGORIES: (CategoryMeta & { key: CategoryKey })[] = [
  { key: 'home', label: 'Дома', from: '#fda4af', via: '#c084fc', to: '#7c3aed', tint: '#ffe4e6' },
  { key: 'city', label: 'В городе', from: '#a5b4fc', via: '#8b5cf6', to: '#c026d3', tint: '#e0e7ff' },
  { key: 'romantic', label: 'Романтичность', from: '#f9a8d4', via: '#ec4899', to: '#7c3aed', tint: '#fce7f3' },
  { key: 'crazy', label: 'Завозность', from: '#fbcfe8', via: '#d946ef', to: '#6366f1', tint: '#fae8ff' },
]

const FALLBACK: CategoryMeta = {
  key: 'general',
  label: 'Разное',
  from: '#c084fc',
  via: '#a855f7',
  to: '#4f46e5',
  tint: '#ead7ff',
}

export function categoryMeta(key: string): CategoryMeta {
  return CATEGORIES.find((c) => c.key === key) ?? FALLBACK
}
