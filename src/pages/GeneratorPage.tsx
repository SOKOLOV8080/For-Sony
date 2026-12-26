import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, History, Plus, RotateCcw, X } from 'lucide-react'
import { Header, RoundButton } from '../components/Header'
import { DateCard } from '../components/DateCard'
import { IdeaArt } from '../components/IdeaArt'
import { HeartsBurst } from '../components/HeartsBurst'
import { SkippedSheet } from '../components/SkippedSheet'
import { AddIdeaModal } from '../components/AddIdeaModal'
import { Button } from '../components/ui/Button'
import { CATEGORIES, type CategoryKey } from '../lib/categories'
import { supabase } from '../lib/supabase'
import { cn } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { DateIdea, Swipe } from '../types'

export function GeneratorPage() {
  const user = useStore((s) => s.user)!
  const partner = useStore((s) => s.partner)
  const ideas = useStore((s) => s.ideas)
  const swipes = useStore((s) => s.swipes)
  const setIdeas = useStore((s) => s.setIdeas)
  const setSwipes = useStore((s) => s.setSwipes)
  const addSwipe = useStore((s) => s.addSwipe)
  const setActiveTab = useStore((s) => s.setActiveTab)
  const showToast = useStore((s) => s.showToast)

  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<CategoryKey | 'all'>('all')
  const [exitDir, setExitDir] = useState(1)
  const [matchIdea, setMatchIdea] = useState<DateIdea | null>(null)
  const [skippedOpen, setSkippedOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      const [ideasRes, swipesRes] = await Promise.all([
        supabase.from('date_ideas').select('*').order('created_at', { ascending: true }),
        supabase.from('swipes').select('*').eq('user_id', user.id),
      ])
      if (!active) return
      if (ideasRes.error || swipesRes.error) {
        showToast('Не удалось загрузить идеи')
      } else {
        setIdeas(ideasRes.data as DateIdea[])
        const map: Record<string, 'left' | 'right'> = {}
        for (const s of swipesRes.data as Swipe[]) map[s.idea_id] = s.direction
        setSwipes(map)
      }
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [user.id, setIdeas, setSwipes, showToast])

  const deck = useMemo(
    () => ideas.filter((i) => !swipes[i.id] && (filter === 'all' || i.category === filter)),
    [ideas, swipes, filter],
  )
  const skippedCount = useMemo(() => ideas.filter((i) => swipes[i.id] === 'left').length, [ideas, swipes])
  const visible = deck.slice(0, 3)
  const top = visible[0]

  const handleSwipe = useCallback(
    async (idea: DateIdea, dir: 'left' | 'right') => {
      setExitDir(dir === 'right' ? 1 : -1)
      addSwipe(idea.id, dir)

      const { error } = await supabase
        .from('swipes')
        .insert({ idea_id: idea.id, user_id: user.id, direction: dir })
      if (error && error.code !== '23505') {
        showToast('Не удалось сохранить свайп')
        return
      }

      if (dir === 'right' && partner) {
        const { data } = await supabase
          .from('swipes')
          .select('id')
          .eq('idea_id', idea.id)
          .eq('user_id', partner.id)
          .eq('direction', 'right')
          .maybeSingle()
        if (data) setMatchIdea(idea)
      }
    },
    [addSwipe, partner, showToast, user.id],
  )

  async function restoreSkipped() {
    const ids = ideas.filter((i) => swipes[i.id] === 'left').map((i) => i.id)
    if (!ids.length) return
    const { error } = await supabase.from('swipes').delete().eq('user_id', user.id).in('idea_id', ids)
    if (error) return showToast('Не удалось вернуть пропущенные')
    const next = { ...swipes }
    for (const id of ids) delete next[id]
    setSwipes(next)
  }

  return (
    <div>
      <Header
        title="Че делаем?"
        subtitle="Крестик - скип, сердечко - газ"
        right={
          <>
            <div className="relative">
              <RoundButton label="Пропущенные и понравившиеся идеи" onClick={() => setSkippedOpen(true)}>
                <History className="h-5 w-5" />
              </RoundButton>
              {skippedCount > 0 && (
                <span className="pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1 text-[11px] font-bold text-white">
                  {skippedCount}
                </span>
              )}
            </div>
            <RoundButton label="Добавить идею" accent onClick={() => setAddOpen(true)}>
              <Plus className="h-5 w-5" />
            </RoundButton>
          </>
        }
      />

      <div className="flex gap-2 overflow-x-auto px-5 py-3">
        {[{ key: 'all' as const, label: 'Все' }, ...CATEGORIES].map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition',
              filter === c.key
                ? 'bg-plum-900 text-white shadow-lg shadow-plum-900/25'
                : 'bg-white/80 text-plum-700 ring-1 ring-plum-100',
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="px-5 pt-1">
        <div className="relative h-[min(28rem,58dvh)] w-full">
          {loading ? (
            <div className="surface flex h-full items-center justify-center rounded-[2rem] text-plum-500">
              Загружаем идеи…
            </div>
          ) : (
            <>
              {!top && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="surface absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] p-8 text-center"
                >
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 text-white">
                    <Heart className="h-8 w-8" fill="currentColor" />
                  </div>
                  <p className="font-display text-2xl font-semibold">Все идеи просмотрены</p>
                  <p className="mt-2 mb-5 text-sm text-plum-500">
                    {skippedCount > 0
                      ? 'Пропущенные идеи можно вернуть в колоду, вдруг теперь захочется.'
                      : 'Добавь свою идею — она сразу появится в колоде у вас обоих.'}
                  </p>
                  {skippedCount > 0 ? (
                    <div className="flex flex-col gap-2">
                      <Button onClick={restoreSkipped}>
                        <RotateCcw className="h-4 w-4" /> Вернуть все пропущенные ({skippedCount})
                      </Button>
                      <Button variant="ghost" onClick={() => setSkippedOpen(true)}>
                        Выбрать, какие вернуть
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={() => setAddOpen(true)}>
                      <Plus className="h-4 w-4" /> Добавить идею
                    </Button>
                  )}
                </motion.div>
              )}
              <AnimatePresence custom={exitDir}>
                {[...visible].reverse().map((idea) => (
                  <DateCard
                    key={idea.id}
                    idea={idea}
                    depth={visible.indexOf(idea)}
                    exitDir={exitDir}
                    onSwipe={(dir) => handleSwipe(idea, dir)}
                  />
                ))}
              </AnimatePresence>
            </>
          )}
        </div>

        <div className="mt-7 flex items-center justify-center gap-7">
          <button
            aria-label="Пропустить"
            disabled={!top}
            onClick={() => top && handleSwipe(top, 'left')}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-plum-500 shadow-[0_14px_30px_-12px_rgba(90,30,130,0.45)] ring-1 ring-plum-100 transition active:scale-90 disabled:opacity-40"
          >
            <X className="h-7 w-7" strokeWidth={2.4} />
          </button>
          <button
            aria-label="Хочу"
            disabled={!top}
            onClick={() => top && handleSwipe(top, 'right')}
            className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 text-white shadow-[0_18px_36px_-12px_rgba(240,80,143,0.8)] transition active:scale-90 disabled:opacity-40"
          >
            <Heart className="h-8 w-8" fill="currentColor" />
          </button>
        </div>
        {!partner && !loading && (
          <p className="mt-5 text-center text-xs text-plum-500">
            Совпадения появятся, когда партнёр присоединится к паре
          </p>
        )}
      </div>

      <SkippedSheet open={skippedOpen} onClose={() => setSkippedOpen(false)} />
      <AddIdeaModal open={addOpen} onClose={() => setAddOpen(false)} />

      {createPortal(
      <AnimatePresence>
        {matchIdea && (
          <motion.div
            className="fixed inset-0 z-[55] flex items-center justify-center bg-plum-950/70 p-6 backdrop-blur-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <HeartsBurst />
            <motion.div
              initial={{ scale: 0.7, rotate: -4, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', damping: 15, stiffness: 220 }}
              className="relative z-10 w-full max-w-sm overflow-hidden rounded-[2rem] bg-blush text-center shadow-2xl"
            >
              <div className="relative">
                <IdeaArt idea={matchIdea} className="h-52 w-full" />
                <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30">
                  <Check className="h-4 w-4" strokeWidth={3} /> Совпадение
                </span>
              </div>
              <div className="p-6">
                <h2 className="bg-linear-to-r from-violet-500 via-purple-500 to-pink-500 bg-clip-text text-3xl font-semibold text-transparent">
                  Вам обоим хочется
                </h2>
                <p className="mt-3 font-display text-xl leading-tight font-semibold">{matchIdea.title}</p>
                <p className="mt-2 text-sm text-plum-500">Свидание уже добавлено в календарь</p>
                <div className="mt-5 space-y-2">
                  <Button
                    fullWidth
                    onClick={() => {
                      setMatchIdea(null)
                      setActiveTab(1)
                    }}
                  >
                    Открыть календарь
                  </Button>
                  <Button variant="ghost" fullWidth onClick={() => setMatchIdea(null)}>
                    Продолжить
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </div>
  )
}
