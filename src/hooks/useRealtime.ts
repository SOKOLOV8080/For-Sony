import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useStore } from '../store/useStore'
import { loadCouple } from './useCouple'
import type { Coupon, Memory, PlannedDate } from '../types'

/**
 * Загружает свидания и купоны пары и подписывается на их изменения через Supabase Realtime.
 * Также следит за таблицей couples — чтобы создатель пары увидел, что партнёр присоединился.
 */
export function useRealtime() {
  const coupleId = useStore((s) => s.couple?.id)
  const userId = useStore((s) => s.user?.id)

  useEffect(() => {
    if (!coupleId || !userId) return
    let active = true
    const { setDates, setCoupons, setMemories, addMemory, removeMemory, addDate, removeDate, addCoupon, showToast } =
      useStore.getState()

    supabase
      .from('planned_dates')
      .select('*')
      .eq('couple_id', coupleId)
      .order('date', { ascending: true })
      .then(({ data }) => {
        if (active && data) setDates(data as PlannedDate[])
      })

    supabase
      .from('coupons')
      .select('*')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (active && data) setCoupons(data as Coupon[])
      })

    supabase
      .from('memories')
      .select('*')
      .eq('couple_id', coupleId)
      .then(({ data }) => {
        if (active && data) setMemories(data as Memory[])
      })

    const channel = supabase
      .channel(`couple-${coupleId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'planned_dates', filter: `couple_id=eq.${coupleId}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            removeDate((payload.old as { id: string }).id)
            return
          }
          const row = payload.new as PlannedDate
          addDate(row)
          if (payload.eventType === 'INSERT' && row.created_by !== userId) {
            showToast(
              row.idea_id
                ? `💜 Совпадение! «${row.title}» уже в календаре`
                : `📅 Партнёр добавил свидание: «${row.title}»`,
            )
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'coupons', filter: `couple_id=eq.${coupleId}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const id = (payload.old as { id: string }).id
            useStore.getState().setCoupons(useStore.getState().coupons.filter((c) => c.id !== id))
            return
          }
          const row = payload.new as Coupon
          const before = useStore.getState().coupons.find((c) => c.id === row.id)
          addCoupon(row)
          if (payload.eventType === 'INSERT' && row.created_by && row.created_by !== userId) {
            showToast(`🎟️ Новый купон от партнёра: «${row.title}»`)
          }
          if (payload.eventType === 'UPDATE' && row.is_used && !before?.is_used && row.used_by !== userId) {
            showToast(`🎉 Партнёр активировал купон: «${row.title}»`)
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'memories', filter: `couple_id=eq.${coupleId}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            removeMemory((payload.old as { id: string }).id)
            return
          }
          const row = payload.new as Memory
          addMemory(row)
          if (payload.eventType === 'INSERT' && row.created_by && row.created_by !== userId) {
            showToast('📸 Партнёр добавил фото в ваши воспоминания')
          }
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'couples', filter: `id=eq.${coupleId}` },
        () => {
          loadCouple(userId)
        },
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [coupleId, userId])
}
