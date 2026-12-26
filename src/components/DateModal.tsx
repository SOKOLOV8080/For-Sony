import { useMemo, useState } from 'react'
import { CalendarPlus, Check, CheckCircle2, Circle, Clock, MapPin, Plus, Trash2, XCircle } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { MemoryGallery } from './MemoryGallery'
import { supabase } from '../lib/supabase'
import { cn, formatLongDate, formatTime, parseDayKey, toDayKey, uid } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { ChecklistItem, PlannedDate } from '../types'

interface Props {
  /** YYYY-MM-DD; null — модалка закрыта */
  day: string | null
  onClose: () => void
  onAdd: (day: string) => void
}

function DateDetails({ item }: { item: PlannedDate }) {
  const addDate = useStore((s) => s.addDate)
  const removeDate = useStore((s) => s.removeDate)
  const showToast = useStore((s) => s.showToast)
  const [newItem, setNewItem] = useState('')
  const [notes, setNotes] = useState(item.notes ?? '')

  async function patch(fields: Partial<PlannedDate>) {
    const { data, error } = await supabase
      .from('planned_dates')
      .update(fields)
      .eq('id', item.id)
      .select()
      .single()
    if (error) showToast('Не удалось сохранить изменения')
    else addDate(data as PlannedDate)
  }

  function toggle(id: string) {
    patch({ checklist: item.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) })
  }

  function addItem() {
    const text = newItem.trim()
    if (!text) return
    const next: ChecklistItem[] = [...item.checklist, { id: uid(), text, done: false }]
    setNewItem('')
    patch({ checklist: next })
  }

  async function remove() {
    if (!window.confirm('Удалить это свидание?')) return
    const { error } = await supabase.from('planned_dates').delete().eq('id', item.id)
    if (error) showToast('Не удалось удалить')
    else removeDate(item.id)
  }

  const done = item.status === 'completed'
  const cancelled = item.status === 'cancelled'

  return (
    <div className="rounded-2xl border border-plum-100 bg-lilac/60 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className={cn("text-xl font-semibold leading-tight", (done || cancelled) && 'opacity-60')}>
          {item.title}
        </h3>
        {done && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">Было</span>}
        {cancelled && <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-semibold text-plum-700">Отменено</span>}
      </div>

      <div className="mt-2 space-y-1 text-sm text-plum-700">
        <p className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-orchid" /> {formatTime(item.date)}
        </p>
        {item.location && (
          <p className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-orchid" /> {item.location}
          </p>
        )}
        {item.description && <p className="pt-1 text-plum-500">{item.description}</p>}
      </div>

      <label className="mt-3 block">
        <span className="mb-1 block text-xs font-medium text-plum-500">Заметки</span>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => notes !== (item.notes ?? '') && patch({ notes: notes.trim() || null })}
          placeholder="Что взять, о чём не забыть…"
          className="w-full resize-none rounded-2xl border border-plum-100 bg-white px-3 py-2 text-[15px] outline-none focus:border-orchid/60 focus:ring-4 focus:ring-orchid/15"
        />
      </label>

      <div className="mt-3">
        <p className="mb-1 text-xs font-medium text-plum-500">Чек-лист</p>
        <ul className="space-y-1">
          {item.checklist.map((c) => (
            <li key={c.id}>
              <button onClick={() => toggle(c.id)} className="flex w-full items-center gap-2 py-1 text-left text-[15px]">
                {c.done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-orchid" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-gray-300" />
                )}
                <span className={cn(c.done && 'text-plum-300 line-through')}>{c.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-1 flex gap-2">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem())}
            placeholder="Добавить пункт"
            className="min-w-0 flex-1 rounded-2xl border border-plum-100 bg-white px-3 py-2 text-[15px] outline-none focus:border-orchid/60 focus:ring-4 focus:ring-orchid/15"
          />
          <button
            onClick={addItem}
            aria-label="Добавить пункт"
            className="rounded-xl bg-plum-100 px-3 text-orchid-deep active:scale-95"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium text-plum-500">Фото</p>
        <MemoryGallery dateId={item.id} compact />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {item.status === 'planned' ? (
          <>
            <Button variant="secondary" className="!px-3 !py-2 text-sm" onClick={() => patch({ status: 'completed' })}>
              <Check className="h-4 w-4" /> Состоялось
            </Button>
            <Button variant="ghost" className="!px-3 !py-2 text-sm" onClick={() => patch({ status: 'cancelled' })}>
              <XCircle className="h-4 w-4" /> Отменить
            </Button>
          </>
        ) : (
          <Button variant="ghost" className="!px-3 !py-2 text-sm" onClick={() => patch({ status: 'planned' })}>
            Вернуть в планы
          </Button>
        )}
        <Button variant="danger" className="ml-auto !px-3 !py-2 text-sm" onClick={remove}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

export function DateModal({ day, onClose, onAdd }: Props) {
  const dates = useStore((s) => s.dates)
  const items = useMemo(
    () => (day ? dates.filter((d) => toDayKey(new Date(d.date)) === day) : []),
    [dates, day],
  )

  // при закрытии day становится null — запоминаем последнее значение для анимации выхода
  const [lastDay, setLastDay] = useState(day)
  if (day && day !== lastDay) setLastDay(day)
  const shown = day ?? lastDay

  return (
    <Modal
      open={day !== null}
      onClose={onClose}
      title={shown ? formatLongDate(parseDayKey(shown)) : ''}
    >
      <div className="space-y-3">
        {items.length === 0 && (
          <p className="py-4 text-center text-plum-500">На этот день ничего не запланировано 🌙</p>
        )}
        {items.map((item) => (
          <DateDetails key={item.id} item={item} />
        ))}
        {day && (
          <Button variant="secondary" fullWidth onClick={() => onAdd(day)}>
            <CalendarPlus className="h-4 w-4" /> Добавить на этот день
          </Button>
        )}
      </div>
    </Modal>
  )
}
