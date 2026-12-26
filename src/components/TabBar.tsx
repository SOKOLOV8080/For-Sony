import { motion } from 'framer-motion'
import { CalendarHeart, Heart, Layers, Ticket } from 'lucide-react'
import { cn } from '../lib/utils'
import { useStore } from '../store/useStore'

const TABS = [
  { label: 'Че делаем?', icon: Layers },
  { label: 'Календарь', icon: CalendarHeart },
  { label: 'Купончики', icon: Ticket },
  { label: 'Мы)', icon: Heart },
]

export function TabBar() {
  const activeTab = useStore((s) => s.activeTab)
  const setActiveTab = useStore((s) => s.setActiveTab)

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="glass-bar pointer-events-auto mx-auto flex max-w-sm rounded-[1.75rem] p-1.5 shadow-[0_20px_50px_-15px_rgba(90,30,130,0.5)]">
        {TABS.map((tab, i) => {
          const active = i === activeTab
          const Icon = tab.icon
          return (
            <button
              key={tab.label}
              onClick={() => setActiveTab(i)}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-1 flex-col items-center gap-0.5 rounded-[1.4rem] py-2"
            >
              {active && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-[1.4rem] bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 shadow-[0_10px_24px_-10px_rgba(166,77,219,0.9)]"
                  transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                />
              )}
              <Icon
                className={cn('relative h-5 w-5 transition-colors', active ? 'text-white' : 'text-plum-500')}
                strokeWidth={active ? 2.3 : 1.9}
              />
              <span
                className={cn(
                  'relative text-[11px] font-semibold transition-colors',
                  active ? 'text-white' : 'text-plum-500',
                )}
              >
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
