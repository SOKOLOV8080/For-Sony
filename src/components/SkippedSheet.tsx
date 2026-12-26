import { useMemo, useState } from 'react'
import { Heart, RotateCcw, Undo2 } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { IdeaArt } from './IdeaArt'
import { categoryMeta } from '../lib/categories'
import { supabase } from '../lib/supabase'
import { cn } from '../lib/utils'
import { useStore } from '../store/useStore'

interface Props {
  open: boolean
  onClose: () => void
}

type Tab = 'left' | 'right'

/** Шторка с пропущенными и понравившимися идеями — любую можно вернуть в колоду */
export function SkippedSheet({ open, onClose }: Props) {
  const user = useStore((s) => s.user)!
  const ideas = useStore((s) => s.ideas)
  const swipes = useStore((s) => s.swipes)
  const setSwipes = useStore((s) => s.setSwipes)
  const showToast = useStore((s) => s.showToast)
  const [tab, setTab] = useState<Tab>('left')
  const [busy, setBusy] = useState<string | null>(null)

  const list = useMemo(() => ideas.filter((i) => swipes[i.id] === tab), [ideas, swipes, tab])
  const counts = useMemo(() => {
    let left = 0
    let right = 0
    for (const i of ideas) {
      if (swipes[i.id] === 'left') left++
      else if (swipes[i.id] === 'right') right++
    }
    return { left, right }
  }, [ideas, swipes])

  async function restore(ids: string[], key: string) {
    if (!ids.length) return
    setBusy(key)
    const { error } = await supabase.from('swipes').delete().eq('user_id', user.id).in('idea_id', ids)
    setBusy(null)
    if (error) {
      showToast('Не удалось вернуть идеи, попробуй ещё раз')
      return
    }
    const next = { ...swipes }
    for (const id of ids) delete next[id]
    setSwipes(next)
    showToast(ids.length === 1 ? 'Идея снова в колоде' : `Вернули ${ids.length} идей в колоду`)
  }

  return (
    <Modal open={open} onClose={onClose} title="Твои оценки">
      <div className="mb-4 grid grid-cols-2 rounded-full bg-plum-100 p-1">
        {(
          [
            ['left', 'Пропущенные', counts.left],
            ['right', 'Понравились', counts.right],
          ] as const
        ).map(([key, label, n]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              'rounded-full py-2 text-sm font-semibold transition',
              tab === key ? 'bg-white text-orchid-deep shadow-sm' : 'text-plum-500',
            )}
          >
            {label} · {n}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="py-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-plum-100 text-plum-500">
            {tab === 'left' ? <Undo2 className="h-6 w-6" /> : <Heart className="h-6 w-6" />}
          </div>
          <p className="font-semibold">{tab === 'left' ? 'Пропущенных идей нет' : 'Пока ничего не понравилось'}</p>
          <p className="mx-auto mt-1 max-w-[16rem] text-sm text-plum-500">
            {tab === 'left'
              ? 'Всё, что ты пропустишь свайпом влево, появится здесь, и его можно вернуть.'
              : 'Идеи, которые ты свайпнешь вправо, соберутся здесь.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {list.map((idea) => (
              <li key={idea.id} className="surface flex items-center gap-3 rounded-2xl p-2">
                <IdeaArt idea={idea} size="sm" className="h-16 w-16 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[15px] leading-tight font-semibold">{idea.title}</p>
                  <p className="mt-0.5 text-xs text-plum-500">{categoryMeta(idea.category).label}</p>
                </div>
                <button
                  onClick={() => restore([idea.id], idea.id)}
                  disabled={busy !== null}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-lilac px-3.5 py-2 text-sm font-semibold text-orchid-deep transition active:scale-95 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" /> Вернуть
                </button>
              </li>
            ))}
          </ul>
          {list.length > 1 && (
            <Button
              variant="secondary"
              fullWidth
              className="mt-4"
              loading={busy === 'all'}
              onClick={() => restore(list.map((i) => i.id), 'all')}
            >
              Вернуть все ({list.length})
            </Button>
          )}
        </>
      )}
    </Modal>
  )
}
