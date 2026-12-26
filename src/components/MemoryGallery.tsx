import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, ImagePlus } from 'lucide-react'
import { Lightbox } from './Lightbox'
import { PhotoPicker } from './PhotoPicker'
import { AddMemoryModal } from './AddMemoryModal'
import { formatShortDate } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { Memory } from '../types'

const TILT = [-2.2, 1.6, 1.1, -1.5, 2, -1]

function Polaroid({ m, i, onOpen }: { m: Memory; i: number; onOpen: () => void }) {
  return (
    <motion.button
      layout
      onClick={onOpen}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.97, rotate: 0 }}
      style={{ rotate: TILT[i % TILT.length] }}
      className="block bg-white p-2 pb-3 text-left shadow-[0_14px_28px_-14px_rgba(60,20,90,0.55)] ring-1 ring-plum-100"
      aria-label={m.caption ?? `Фото от ${formatShortDate(m.taken_at)}`}
    >
      <img
        src={m.image_url}
        alt={m.caption ?? ''}
        loading="lazy"
        draggable={false}
        className="aspect-square w-full bg-plum-100 object-cover"
      />
      <p className="mt-2 truncate px-0.5 font-hand text-[19px] leading-none text-plum-700">
        {m.caption || formatShortDate(m.taken_at)}
      </p>
    </motion.button>
  )
}

/** Галерея воспоминаний. Если передан dateId — показывает только фото этого свидания */
export function MemoryGallery({ dateId, compact }: { dateId?: string; compact?: boolean }) {
  const all = useStore((s) => s.memories)
  const items = dateId ? all.filter((m) => m.date_id === dateId) : all
  const [files, setFiles] = useState<File[] | null>(null)
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div>
      {items.length === 0 && compact ? (
        <PhotoPicker
          multiple
          label="Добавить фото"
          onFiles={setFiles}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-orchid/40 bg-white/70 py-3 text-sm font-semibold text-orchid-deep"
        >
          <ImagePlus className="h-4 w-4" /> Добавить фото со свидания
        </PhotoPicker>
      ) : items.length === 0 ? (
        <PhotoPicker
          multiple
          label="Добавить фото"
          onFiles={setFiles}
          className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-orchid/30 bg-lilac/70 px-6 py-8 text-center transition hover:bg-white"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-orchid-deep shadow-sm">
            <Camera className="h-6 w-6" />
          </span>
          <span className="font-display text-lg font-semibold">Сохраните первое воспоминание</span>
          <span className="max-w-[16rem] text-sm text-plum-500">
            Загрузите фото со свидания — они появятся у вас обоих.
          </span>
        </PhotoPicker>
      ) : (
        <>
          <div className={compact ? 'grid grid-cols-3 gap-2.5' : 'grid grid-cols-2 gap-x-4 gap-y-5 px-1'}>
            {items.map((m, i) => (
              <Polaroid key={m.id} m={m} i={i} onOpen={() => setOpen(i)} />
            ))}
          </div>
          <PhotoPicker
            multiple
            label="Добавить ещё фото"
            onFiles={setFiles}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white/80 py-3 text-sm font-semibold text-orchid-deep ring-1 ring-orchid/25 transition active:scale-[0.98]"
          >
            <ImagePlus className="h-4 w-4" /> Добавить фото
          </PhotoPicker>
        </>
      )}

      <AddMemoryModal files={files} onClose={() => setFiles(null)} dateId={dateId ?? null} />
      <Lightbox items={items} index={open} onIndex={setOpen} />
    </div>
  )
}
