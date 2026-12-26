import type { ReactNode } from 'react'

export function Header({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 glass-bar border-x-0 border-t-0 border-b-plum-100/80 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-16 items-center justify-between gap-3 px-5 py-2">
        <div className="min-w-0">
          <h1 className="truncate text-[1.7rem] leading-none font-bold">{title}</h1>
          {subtitle && <p className="mt-1 truncate text-[13px] text-plum-500">{subtitle}</p>}
        </div>
        {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
      </div>
    </header>
  )
}

export function RoundButton({
  onClick,
  label,
  children,
  accent,
}: {
  onClick: () => void
  label: string
  children: ReactNode
  accent?: boolean
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={
        accent
          ? 'flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 text-white shadow-[0_10px_22px_-8px_rgba(166,77,219,0.8)] transition active:scale-90'
          : 'flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-plum-700 ring-1 ring-plum-100 transition active:scale-90'
      }
    >
      {children}
    </button>
  )
}
