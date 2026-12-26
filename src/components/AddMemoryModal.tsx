import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Input, fieldClass } from './ui/Input'
import { Button } from './ui/Button'
import { uploadImage, removeFile } from '../lib/images'
import { supabase } from '../lib/supabase'
import { formatShortDate, toDayKey } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { Memory } from '../types'

interface Props {
  /** выбранные файлы; null — окно закрыто */
  files: File[] | null
  onClose: () => void
  /** предвыбранное свидание (если открыто из карточки свидания) */
  dateId?: string | null
  /** предзаполненный день YYYY-MM-DD */
  defaultDay?: string
}

export function AddMemoryModal({ files, onClose, dateId = null, defaultDay }: Props) {
  const user = useStore((s) => s.user)!
  const couple = useStore((s) => s.couple)!
  const dates = useStore((s) => s.dates)
  const addMemory = useStore((s) => s.addMemory)
  const showToast = useStore((s) => s.showToast)

  const [list, setList] = useState<File[]>([])
  const [day, setDay] = useState(defaultDay ?? toDayKey(new Date()))
  const [linked, setLinked] = useState<string>(dateId ?? '')
  const [caption, setCaption] = useState('')
  const [progress, setProgress] = useState<string>('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (files) {
      setList(files)
      setDay(defaultDay ?? toDayKey(new Date()))
      setLinked(dateId ?? '')
      setCaption('')
      setError('')
      setProgress('')
    }
  }, [files, dateId, defaultDay])

  const previews = useMemo(() => list.map((f) => URL.createObjectURL(f)), [list])
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews])

  const pastDates = useMemo(
    () => [...dates].filter((d) => d.status !== 'cancelled').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30),
    [dates],
  )

  function onPickDate(id: string) {
    setLinked(id)
    const d = dates.find((x) => x.id === id)
    if (d) setDay(toDayKey(new Date(d.date)))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!list.length) return
    setLoading(true)
    setError('')
    let done = 0
    try {
      for (const file of list) {
        setProgress(`Загружаем ${done + 1} из ${list.length}…`)
        const { url, path } = await uploadImage('memories', couple.id, file, { maxSide: 1800 })
        const { data, error: err } = await supabase
          .from('memories')
          .insert({
            couple_id: couple.id,
            date_id: linked || null,
            image_url: url,
            storage_path: path,
            caption: caption.trim() || null,
            taken_at: day,
            created_by: user.id,
          })
          .select()
          .single()
        if (err) {
          await removeFile('memories', path)
          throw new Error(err.message)
        }
        addMemory(data as Memory)
        done++
      }
      showToast(done === 1 ? 'Фото добавлено в воспоминания' : `Добавлено ${done} фото`)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить фото')
    } finally {
      setLoading(false)
      setProgress('')
    }
  }

  return (
    <Modal open={files !== null} onClose={loading ? () => {} : onClose} title="Новое воспоминание">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {previews.map((src, i) => (
            <div key={src} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
              <img src={src} alt="" className="h-full w-full object-cover" />
              {list.length > 1 && !loading && (
                <button
                  type="button"
                  aria-label="Убрать фото"
                  onClick={() => setList((l) => l.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 rounded-full bg-plum-950/60 p-1 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <Input label="Дата" name="day" type="date" value={day} max={toDayKey(new Date())} onChange={(e) => setDay(e.target.value)} />

        {pastDates.length > 0 && (
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-plum-500">Со свидания</span>
            <select value={linked} onChange={(e) => onPickDate(e.target.value)} className={fieldClass}>
              <option value="">Без привязки</option>
              {pastDates.map((d) => (
                <option key={d.id} value={d.id}>
                  {formatShortDate(d.date)} · {d.title}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-plum-500">Подпись</span>
          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Чем запомнился этот день?"
            className={fieldClass + ' resize-none'}
          />
        </label>

        {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          {loading ? progress : list.length > 1 ? `Сохранить ${list.length} фото` : 'Сохранить фото'}
        </Button>
      </form>
    </Modal>
  )
}
