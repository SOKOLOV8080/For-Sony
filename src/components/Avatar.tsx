import { cn } from '../lib/utils'

interface Props {
  name?: string | null
  url?: string | null
  className?: string
}

const GRADS = [
  'from-fuchsia-400 to-purple-600',
  'from-rose-400 to-fuchsia-600',
  'from-violet-400 to-indigo-600',
  'from-pink-400 to-rose-600',
]

export function Avatar({ name, url, className }: Props) {
  const letter = (name?.trim()[0] ?? '♥').toUpperCase()
  const grad = GRADS[(name?.charCodeAt(0) ?? 0) % GRADS.length]
  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br font-display font-semibold text-white',
        grad,
        className,
      )}
    >
      {url ? (
        <img src={url} alt={name ?? ''} className="h-full w-full object-cover" draggable={false} />
      ) : (
        <span>{letter}</span>
      )}
    </div>
  )
}
