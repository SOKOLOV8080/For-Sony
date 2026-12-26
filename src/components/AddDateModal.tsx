import { useEffect, useState, type FormEvent } from 'react'
import { Modal } from './ui/Modal'
import { Input } from './ui/Input'
import { Button } from './ui/Button'
import { supabase } from '../lib/supabase'
import { useStore } from '../store/useStore'
import type { PlannedDate } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  /** YYYY-MM-DD — предзаполненная дата */
  initialDay: string
}

export function AddDateModal({ open, onClose, initialDay }: Props) {
  const user = useStore((s) => s.user)!
  const couple = useStore((s) => s.couple)!
  const addDate = useStore((s) => s.addDate)
  const showToast = useStore((s) => s.showToast)

  const [title, setTitle] = useState('')
  const [day, setDay] = useState(initialDay)
  const [time, setTime] = useState('19:00')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setDay(initialDay)
      setTitle('')
      setLocation('')
      setDescription('')
      setTime('19:00')
      setError('')
    }
  }, [open, initialDay])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return setError('Назови свидание')
    if (!day || !time) return setError('Выбери дату и время')
    const when = new Date(`${day}T${time}`)
    if (Number.isNaN(when.getTime())) return setError('Некорректная дата')

    setLoading(true)
    setError('')
    const { data, error: err } = await supabase
      .from('planned_dates')
      .insert({
        couple_id: couple.id,
        title: title.trim(),
        description: description.trim() || null,
        location: location.trim() || null,
        date: when.toISOString(),
        created_by: user.id,
      })
      .select()
      .single()
    setLoading(false)

    if (err) {
      setError('Не удалось сохранить: ' + err.message)
      return
    }
    addDate(data as PlannedDate)
    showToast('Свидание добавлено')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Новое свидание">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <Input
          label="Название"
          name="title"
          placeholder="Например, ужин при свечах"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Дата" name="day" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          <Input label="Время" name="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Input
          label="Место"
          name="location"
          placeholder="Где встречаемся?"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-plum-500">Описание</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Что планируем?"
            className="w-full resize-none rounded-xl border border-plum-100 bg-white px-4 py-3 outline-none transition focus:border-orchid/60 focus:ring-4 focus:ring-orchid/15"
          />
        </label>
        {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          Добавить в календарь
        </Button>
      </form>
    </Modal>
  )
}
