import { useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useStore } from '../store/useStore'

function applyUser(user: User | null) {
  const { setUser, reset } = useStore.getState()
  if (user) {
    const email = user.email ?? ''
    const name = (user.user_metadata?.name as string | undefined) || email.split('@')[0] || 'Я'
    const current = useStore.getState().user
    // не пересоздаём объект при обновлении токена, чтобы не дёргать эффекты
    if (!current || current.id !== user.id || current.name !== name) {
      setUser({ id: user.id, email, name })
    }
  } else {
    reset()
  }
}

/** Подписка на auth-состояние Supabase + автологин из сохранённой сессии */
export function useAuth() {
  useEffect(() => {
    const { setAuthReady } = useStore.getState()
    if (!isSupabaseConfigured) {
      setAuthReady(true)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      applyUser(data.session?.user ?? null)
      setAuthReady(true)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])
}
