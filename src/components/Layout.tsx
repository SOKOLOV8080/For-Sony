import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TabBar } from './TabBar'
import { useStore } from '../store/useStore'
import { GeneratorPage } from '../pages/GeneratorPage'
import { CalendarPage } from '../pages/CalendarPage'
import { CouponsPage } from '../pages/CouponsPage'
import { ProfilePage } from '../pages/ProfilePage'

const PAGES = [GeneratorPage, CalendarPage, CouponsPage, ProfilePage]

export function Layout() {
  const activeTab = useStore((s) => s.activeTab)
  const prevTab = useRef(activeTab)
  const direction = activeTab >= prevTab.current ? 1 : -1
  prevTab.current = activeTab
  const Page = PAGES[activeTab]

  return (
    <div className="mx-auto h-full max-w-md">
      <main className="h-full overflow-x-hidden overflow-y-auto pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={activeTab}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 40 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -40 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Page />
          </motion.div>
        </AnimatePresence>
      </main>
      <TabBar />
    </div>
  )
}
