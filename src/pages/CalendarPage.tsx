import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Heart, Plus } from 'lucide-react'
import { Header } from '../components/Header'
import { DateModal } from '../components/DateModal'
import { AddDateModal } from '../components/AddDateModal'
import { Button } from '../components/ui/Button'
import { cn, formatShortDate, formatTime, toDayKey } from '../lib/utils'
import { useStore } from '../store/useStore'

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function CalendarPage() {
  const dates = useStore((s) => s.dates)
  const today = new Date()
  const todayKey = toDayKey(today)

  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [addDay, setAddDay] = useState<string | null>(null)
  const [direction, setDirection] = useState(1)

  const byDay = useMemo(() => {
    const map = new Map<string, number>()
    for (const d of dates) {
      if (d.status === 'cancelled') continue
      const key = toDayKey(new Date(d.date))
      map.set(key, (map.get(key) ?? 0) + 1)
    }
    return map
  }, [dates])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7 // неделя с понедельника
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const monthTitle = cursor.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })

  function shift(delta: number) {
    setDirection(delta)
    setCursor(new Date(year, month + delta, 1))
  }

  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const upcoming = dates
    .filter((d) => d.status === 'planned' && new Date(d.date).getTime() >= startOfToday)
    .slice(0, 5)

  return (
    <div>
      <Header
        title="Календарь"
        right={
          <button
            onClick={() => setAddDay(todayKey)}
            aria-label="Добавить свидание"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 text-white shadow-[0_10px_22px_-8px_rgba(166,77,219,0.8)] active:scale-90"
          >
            <Plus className="h-5 w-5" />
          </button>
        }
      />

      <div className="px-4 pt-4">
        <div className="surface rounded-[1.75rem] p-4">
          <div className="mb-3 flex items-center justify-between">
            <button onClick={() => shift(-1)} aria-label="Предыдущий месяц" className="rounded-full p-2 text-orchid-deep hover:bg-lilac">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-semibold capitalize">{monthTitle}</h2>
            <button onClick={() => shift(1)} aria-label="Следующий месяц" className="rounded-full p-2 text-orchid-deep hover:bg-lilac">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-plum-300">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <motion.div
            key={`${year}-${month}`}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-7 gap-y-1"
          >
            {cells.map((day, i) => {
              if (day === null) return <div key={`e${i}`} />
              const key = toDayKey(new Date(year, month, day))
              const count = byDay.get(key) ?? 0
              const isToday = key === todayKey
              return (
                <button
                  key={key}
                  onClick={() => setSelectedDay(key)}
                  className={cn(
                    'relative mx-auto flex h-11 w-11 flex-col items-center justify-center rounded-full text-[15px] transition active:scale-90',
                    isToday ? 'bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 font-bold text-white shadow-[0_8px_18px_-8px_rgba(166,77,219,0.9)]' : 'text-plum-900 hover:bg-lilac',
                    count > 0 && !isToday && 'bg-lilac font-semibold',
                  )}
                >
                  <span className={cn(count > 0 && 'leading-none')}>{day}</span>
                  {count > 0 && <Heart className={cn("mt-0.5 h-2.5 w-2.5", isToday ? "text-white" : "text-rose")} fill="currentColor" strokeWidth={0} />}
                </button>
              )
            })}
          </motion.div>
        </div>

        <h3 className="mt-6 mb-2 px-1 text-sm font-semibold text-plum-500">Ближайшие свидания</h3>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-4 text-center text-sm text-plum-500">
            Пока ничего не запланировано. Свайпайте идеи или добавьте свидание вручную.
          </p>
        ) : (
          <ul className="space-y-2">
            {upcoming.map((d) => (
              <li key={d.id}>
                <button
                  onClick={() => setSelectedDay(toDayKey(new Date(d.date)))}
                  className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm active:scale-[0.99]"
                >
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-lilac text-orchid-deep">
                    <span className="text-sm font-bold leading-none">{new Date(d.date).getDate()}</span>
                    <span className="text-[10px] uppercase">
                      {formatShortDate(d.date).split(' ')[1]?.replace('.', '')}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{d.title}</p>
                    <p className="text-xs text-plum-500">
                      {formatTime(d.date)}
                      {d.location ? ` · ${d.location}` : ''}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}

        <Button variant="secondary" fullWidth className="mt-5" onClick={() => setAddDay(selectedDay ?? todayKey)}>
          <Plus className="h-4 w-4" /> Добавить свидание вручную
        </Button>
      </div>

      <DateModal
        day={selectedDay}
        onClose={() => setSelectedDay(null)}
        onAdd={(day) => {
          setSelectedDay(null)
          setAddDay(day)
        }}
      />
      <AddDateModal open={addDay !== null} onClose={() => setAddDay(null)} initialDay={addDay ?? todayKey} />
    </div>
  )
}
