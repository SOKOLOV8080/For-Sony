import { motion, useMotionValue, useTransform } from 'framer-motion'
import { categoryMeta } from '../lib/categories'
import { cn } from '../lib/utils'
import { IdeaArt } from './IdeaArt'
import type { DateIdea } from '../types'

interface Props {
  idea: DateIdea
  /** 0 — верхняя карточка, 1..n — под ней */
  depth: number
  exitDir: number
  onSwipe: (dir: 'left' | 'right') => void
}

export function DateCard({ idea, depth, exitDir, onSwipe }: Props) {
  const isTop = depth === 0
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-220, 220], [-10, 10])
  const likeOpacity = useTransform(x, [20, 120], [0, 1])
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0])
  const cat = categoryMeta(idea.category)

  return (
    <motion.div
      custom={exitDir}
      className={cn(
        'absolute inset-0 select-none overflow-hidden rounded-[2rem] bg-plum-900 shadow-[0_30px_60px_-24px_rgba(70,20,110,0.7)]',
        isTop ? 'cursor-grab touch-pan-y active:cursor-grabbing' : 'pointer-events-none',
      )}
      style={isTop ? { x, rotate } : undefined}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={(_, info) => {
        if (info.offset.x > 110 || info.velocity.x > 700) onSwipe('right')
        else if (info.offset.x < -110 || info.velocity.x < -700) onSwipe('left')
      }}
      initial={{ opacity: 0, scale: 0.92, y: 24 }}
      animate={{ opacity: 1, scale: 1 - depth * 0.05, y: depth * 16 }}
      variants={{
        exit: (dir: number) => ({
          x: dir * 600,
          rotate: dir * 20,
          opacity: 0,
          transition: { duration: 0.3 },
        }),
      }}
      exit="exit"
      transition={{ type: 'spring', damping: 24, stiffness: 280 }}
    >
      <IdeaArt idea={idea} className="absolute inset-0" />
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-plum-950/90 via-plum-950/55 to-transparent" />

      {isTop && (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-6 left-6 z-10 -rotate-12 rounded-2xl border-[3px] border-emerald-400 bg-emerald-500/20 px-4 py-1.5 font-display text-2xl font-bold text-emerald-300 backdrop-blur-sm"
          >
            Хочу
          </motion.div>
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-6 right-6 z-10 rotate-12 rounded-2xl border-[3px] border-white/80 px-4 py-1.5 font-display text-2xl font-bold text-white/90 backdrop-blur-sm"
          >
            Пропуск
          </motion.div>
        </>
      )}

      <div className="absolute inset-x-0 bottom-0 p-6">
        <span
          className="mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold text-plum-900"
          style={{ background: cat.tint }}
        >
          {cat.label}
        </span>
        <h2 className="text-[1.9rem] leading-[1.1] font-semibold text-white">{idea.title}</h2>
        {idea.description && <p className="mt-2 text-[15px] leading-snug text-white/80">{idea.description}</p>}
      </div>
    </motion.div>
  )
}
