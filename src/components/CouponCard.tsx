import { motion } from 'framer-motion'
import { Check, Gift } from 'lucide-react'
import { cn } from '../lib/utils'
import { iconFor } from './IdeaArt'
import { Button } from './ui/Button'
import type { Coupon } from '../types'

const GRADIENTS = [
  'from-violet-500 via-purple-500 to-pink-500',
  'from-fuchsia-500 to-rose-400',
  'from-indigo-500 to-violet-500',
  'from-pink-500 to-rose-400',
  'from-violet-500 to-fuchsia-400',
]

interface Props {
  coupon: Coupon
  index: number
  /** создан мной — значит, активировать его должен партнёр */
  mine: boolean
  onActivate?: () => void
}

export function CouponCard({ coupon, index, mine, onActivate }: Props) {
  const used = coupon.is_used
  const Icon = iconFor(coupon)
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className={cn(
        'relative flex min-h-52 flex-col overflow-hidden rounded-[1.5rem] p-4 text-white',
        used
          ? 'bg-plum-300/50 text-plum-700'
          : `bg-linear-to-br ${GRADIENTS[index % GRADIENTS.length]} shadow-[0_18px_34px_-16px_rgba(120,40,170,0.7)]`,
      )}
    >
      {!used && <div className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-white/20 blur-2xl" />}
      {/* «вырезы» купона */}
      <span className="absolute top-[58%] -left-2.5 h-5 w-5 rounded-full bg-[#f6ecfa]" />
      <span className="absolute top-[58%] -right-2.5 h-5 w-5 rounded-full bg-[#f6ecfa]" />

      <div
        className={cn(
          'relative flex h-12 w-12 items-center justify-center rounded-2xl backdrop-blur',
          used ? 'bg-white/50' : 'bg-white/25 ring-1 ring-white/40',
        )}
      >
        <Icon className="h-6 w-6" strokeWidth={1.7} />
      </div>
      <h3 className="relative mt-3 font-display text-[1.05rem] leading-tight font-semibold">{coupon.title}</h3>
      {coupon.description && (
        <p className={cn('relative mt-1 text-xs leading-snug', used ? 'text-plum-500' : 'text-white/85')}>
          {coupon.description}
        </p>
      )}

      <div className="relative mt-auto border-t border-dashed border-current/30 pt-3">
        {used ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/60 px-2.5 py-1 text-xs font-semibold">
            <Check className="h-3.5 w-3.5" /> Использован
          </span>
        ) : mine ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-2.5 py-1 text-xs font-semibold">
            <Gift className="h-3.5 w-3.5" /> Твой подарок
          </span>
        ) : (
          <Button
            variant="secondary"
            onClick={onActivate}
            className="w-full !bg-white !px-3 !py-2 text-sm !text-orchid-deep !ring-0"
          >
            Активировать
          </Button>
        )}
      </div>
    </motion.div>
  )
}
