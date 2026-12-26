import { create } from 'zustand'
import type { AppUser, Couple, Coupon, DateIdea, Memory, PlannedDate, Profile } from '../types'

interface ToastData {
  id: number
  text: string
}

interface State {
  user: AppUser | null
  authReady: boolean
  couple: Couple | null
  coupleReady: boolean
  partner: Profile | null
  me: Profile | null
  memories: Memory[]
  activeTab: number
  dates: PlannedDate[]
  coupons: Coupon[]
  ideas: DateIdea[]
  swipes: Record<string, 'left' | 'right'>
  toast: ToastData | null

  setUser: (user: AppUser | null) => void
  setAuthReady: (v: boolean) => void
  setCouple: (couple: Couple | null) => void
  setCoupleReady: (v: boolean) => void
  setPartner: (p: Profile | null) => void
  setMe: (p: Profile | null) => void
  setMemories: (m: Memory[]) => void
  addMemory: (m: Memory) => void
  removeMemory: (id: string) => void
  setActiveTab: (tab: number) => void
  setDates: (dates: PlannedDate[]) => void
  addDate: (date: PlannedDate) => void
  removeDate: (id: string) => void
  setCoupons: (coupons: Coupon[]) => void
  addCoupon: (coupon: Coupon) => void
  setIdeas: (ideas: DateIdea[]) => void
  setSwipes: (swipes: Record<string, 'left' | 'right'>) => void
  addSwipe: (ideaId: string, direction: 'left' | 'right') => void
  showToast: (text: string) => void
  clearToast: () => void
  reset: () => void
}

const sortDates = (list: PlannedDate[]) =>
  [...list].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

const sortCoupons = (list: Coupon[]) =>
  [...list].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

const sortMemories = (list: Memory[]) =>
  [...list].sort(
    (a, b) =>
      b.taken_at.localeCompare(a.taken_at) ||
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )

let toastId = 0

export const useStore = create<State>((set) => ({
  user: null,
  authReady: false,
  couple: null,
  coupleReady: false,
  partner: null,
  me: null,
  memories: [],
  activeTab: 0,
  dates: [],
  coupons: [],
  ideas: [],
  swipes: {},
  toast: null,

  setUser: (user) => set({ user }),
  setAuthReady: (authReady) => set({ authReady }),
  setCouple: (couple) => set({ couple }),
  setCoupleReady: (coupleReady) => set({ coupleReady }),
  setPartner: (partner) => set({ partner }),
  setMe: (me) => set({ me }),
  setMemories: (memories) => set({ memories: sortMemories(memories) }),
  addMemory: (m) =>
    set((s) => ({ memories: sortMemories([...s.memories.filter((x) => x.id !== m.id), m]) })),
  removeMemory: (id) => set((s) => ({ memories: s.memories.filter((m) => m.id !== id) })),
  setActiveTab: (activeTab) => set({ activeTab }),
  setDates: (dates) => set({ dates: sortDates(dates) }),
  addDate: (date) =>
    set((s) => ({ dates: sortDates([...s.dates.filter((d) => d.id !== date.id), date]) })),
  removeDate: (id) => set((s) => ({ dates: s.dates.filter((d) => d.id !== id) })),
  setCoupons: (coupons) => set({ coupons: sortCoupons(coupons) }),
  addCoupon: (coupon) =>
    set((s) => ({ coupons: sortCoupons([...s.coupons.filter((c) => c.id !== coupon.id), coupon]) })),
  setIdeas: (ideas) => set({ ideas }),
  setSwipes: (swipes) => set({ swipes }),
  addSwipe: (ideaId, direction) => set((s) => ({ swipes: { ...s.swipes, [ideaId]: direction } })),
  showToast: (text) => set({ toast: { id: ++toastId, text } }),
  clearToast: () => set({ toast: null }),
  reset: () =>
    set({
      user: null,
      couple: null,
      coupleReady: false,
      partner: null,
      me: null,
      memories: [],
      activeTab: 0,
      dates: [],
      coupons: [],
      ideas: [],
      swipes: {},
      toast: null,
    }),
}))
