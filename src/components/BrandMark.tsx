import { Heart } from 'lucide-react'
import { cn } from '../lib/utils'

/** Логотип: сердце в стеклянном медальоне с мягким свечением */
export function BrandMark({ className, pulse }: { className?: string; pulse?: boolean }) {
  return (
    <div className={cn('relative flex items-center justify-center', className)}>
      <div className="absolute inset-0 rounded-[32%] bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 opacity-60 blur-xl" />
      <div className="relative flex h-full w-full items-center justify-center rounded-[32%] bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
        <Heart className={cn('h-1/2 w-1/2 text-white', pulse && 'animate-pulse')} fill="currentColor" strokeWidth={0} />
      </div>
    </div>
  )
}
