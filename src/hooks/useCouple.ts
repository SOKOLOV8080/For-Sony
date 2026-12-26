import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useStore } from '../store/useStore'
import type { Couple, Profile } from '../types'

export function partnerIdOf(couple: Couple, userId: string) {
  return couple.partner1_id === userId ? couple.partner2_id : couple.partner1_id
}

/** Загружает пару текущего пользователя и профиль партнёра в store */
export async function refreshMe(userId: string) {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  useStore.getState().setMe((data as Profile | null) ?? null)
}

export async function loadCouple(userId: string) {
  const { setCouple, setPartner, setCoupleReady } = useStore.getState()
  refreshMe(userId)

  const { data, error } = await supabase
    .from('couples')
    .select('*')
    .or(`partner1_id.eq.${userId},partner2_id.eq.${userId}`)
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('loadCouple', error)
    setCoupleReady(true)
    return
  }

  const couple = (data as Couple | null) ?? null
  setCouple(couple)

  if (couple) {
    const pid = partnerIdOf(couple, userId)
    if (pid) {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', pid).maybeSingle()
      setPartner((profile as Profile | null) ?? null)
    } else {
      setPartner(null)
    }
  } else {
    setPartner(null)
  }
  setCoupleReady(true)
}

export async function createCouple() {
  const user = useStore.getState().user
  if (!user) throw new Error('Нужно войти в аккаунт')
  const { error } = await supabase.rpc('create_couple')
  if (error) throw new Error(error.message)
  await loadCouple(user.id)
}

export async function joinCouple(code: string) {
  const user = useStore.getState().user
  if (!user) throw new Error('Нужно войти в аккаунт')
  const { error } = await supabase.rpc('join_couple', { p_code: code.trim() })
  if (error) throw new Error(error.message)
  await loadCouple(user.id)
}

/** Загрузка пары при появлении пользователя */
export function useCouple() {
  const userId = useStore((s) => s.user?.id)

  useEffect(() => {
    const { setCoupleReady, setCouple, setPartner } = useStore.getState()
    if (!userId) {
      setCouple(null)
      setPartner(null)
      setCoupleReady(false)
      return
    }
    setCoupleReady(false)
    loadCouple(userId)
  }, [userId])
}
