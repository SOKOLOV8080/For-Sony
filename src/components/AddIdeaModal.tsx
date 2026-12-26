import { useEffect, useState, type FormEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Input, fieldClass } from './ui/Input'
import { Button } from './ui/Button'
import { PhotoPicker } from './PhotoPicker'
import { CATEGORIES } from '../lib/categories'
import { uploadImage } from '../lib/images'
import { supabase } from '../lib/supabase'
import { cn } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { DateIdea } from '../types'

export function AddIdeaModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useStore((s) => s.user)!
  const couple = useStore((s) => s.couple)!
  const ideas = useStore((s) => s.ideas)
  const setIdeas = useStore((s) => s.setIdeas)
  const showToast = useStore((s) => s.showToast)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<string>('home')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setTitle('')
      setDescription('')
      setCategory('home')
      setFile(null)
      setError('')
    }
  }, [open])

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return setError('Назови идею')
    setLoading(true)
    setError('')
    try {
      let image_url: string | null = null
      if (file) image_url = (await uploadImage('ideas', couple.id, file, { maxSide: 1400 })).url

      const { data, error: err } = await supabase
        .from('date_ideas')
        .insert({
          couple_id: couple.id,
          title: title.trim(),
          description: description.trim() || null,
          category,
          image_url,
          created_by: user.id,
        })
        .select()
        .single()
      if (err) throw new Error(err.message)
      setIdeas([...ideas, data as DateIdea])
      showToast('Идея добавлена в колоду')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить идею')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Новая идея">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <div>
          {preview ? (
            <div className="relative h-40 overflow-hidden rounded-2xl">
              <img src={preview} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="Убрать фото"
                className="absolute top-2 right-2 rounded-full bg-plum-950/60 p-1.5 text-white backdrop-blur"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <PhotoPicker
              label="Добавить фото к идее"
              onFiles={(f) => setFile(f[0])}
              className="flex h-28 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-orchid/30 bg-lilac text-orchid-deep transition hover:bg-white"
            >
              <ImagePlus className="h-6 w-6" />
              <span className="text-sm font-semibold">Фото для обложки</span>
              <span className="text-xs text-plum-500">Без фото сделаем красивую иллюстрацию</span>
            </PhotoPicker>
          )}
        </div>

        <Input
          label="Название"
          name="title"
          placeholder="Например, вечер в боулинге"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-plum-500">Описание</span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Что будем делать?"
            className={cn(fieldClass, 'resize-none')}
          />
        </label>

        <div>
          <span className="mb-1.5 block text-[13px] font-semibold text-plum-500">Категория</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold transition',
                  category === c.key ? 'bg-plum-900 text-white' : 'bg-white text-plum-700 ring-1 ring-plum-100',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          Добавить в колоду
        </Button>
      </form>
    </Modal>
  )
}
