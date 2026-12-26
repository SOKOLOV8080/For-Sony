import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react'
import { removeFile } from '../lib/images'
import { supabase } from '../lib/supabase'
import { formatLongDate, parseDayKey } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { Memory } from '../types'

interface Props {
  items: Memory[]
  index: number | null
  onIndex: (i: number | null) => void
}

export function Lightbox({ items, index, onIndex }: Props) {
  const removeMemory = useStore((s) => s.removeMemory)
  const showToast = useStore((s) => s.showToast)
  const [deleting, setDeleting] = useState(false)
  const item = index !== null ? items[index] : undefined

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onIndex(null)
      if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1)
      if (e.key === 'ArrowRight' && index < items.length - 1) onIndex(index + 1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [index, items.length, onIndex])

  async function remove(m: Memory) {
    if (!window.confirm('Удалить это фото из воспоминаний?')) return
    setDeleting(true)
    const { error } = await supabase.from('memories').delete().eq('id', m.id)
    setDeleting(false)
    if (error) return showToast('Не удалось удалить фото')
    await removeFile('memories', m.storage_path)
    removeMemory(m.id)
    if (items.length <= 1) onIndex(null)
    else onIndex(Math.min(index ?? 0, items.length - 2))
  }

  return createPortal(
    <AnimatePresence>
      {item && index !== null && (
        <motion.div
          className="fixed inset-0 z-[60] flex flex-col bg-plum-950/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="flex items-center justify-between p-4 pt-[calc(1rem+env(safe-area-inset-top))]">
            <button
              onClick={() => onIndex(null)}
              aria-label="Закрыть"
              className="rounded-full bg-white/10 p-2.5 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="text-sm text-white/60">
              {index + 1} из {items.length}
            </span>
            <button
              onClick={() => remove(item)}
              disabled={deleting}
              aria-label="Удалить фото"
              className="rounded-full bg-white/10 p-2.5 text-white disabled:opacity-50"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={item.id}
                src={item.image_url}
                alt={item.caption ?? 'Воспоминание'}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80 && index < items.length - 1) onIndex(index + 1)
                  else if (info.offset.x > 80 && index > 0) onIndex(index - 1)
                }}
                className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                draggable={false}
              />
            </AnimatePresence>
            {index > 0 && (
              <button
                onClick={() => onIndex(index - 1)}
                aria-label="Предыдущее фото"
                className="absolute left-2 hidden rounded-full bg-white/10 p-3 text-white sm:block"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            {index < items.length - 1 && (
              <button
                onClick={() => onIndex(index + 1)}
                aria-label="Следующее фото"
                className="absolute right-2 hidden rounded-full bg-white/10 p-3 text-white sm:block"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-center text-white">
            {item.caption && <p className="font-hand text-3xl">{item.caption}</p>}
            <p className="mt-1 text-sm text-white/60">{formatLongDate(parseDayKey(item.taken_at))}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
