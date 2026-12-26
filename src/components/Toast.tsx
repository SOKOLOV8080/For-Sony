import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../store/useStore'

export function Toast() {
  const toast = useStore((s) => s.toast)
  const clearToast = useStore((s) => s.clearToast)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clearToast, 4500)
    return () => clearTimeout(t)
  }, [toast, clearToast])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <AnimatePresence>
        {toast && (
          <motion.button
            key={toast.id}
            onClick={clearToast}
            role="status"
            initial={{ y: -40, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -40, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="pointer-events-auto max-w-md rounded-2xl bg-plum-950/92 px-4 py-3 text-left text-sm font-medium text-white shadow-2xl backdrop-blur-xl"
          >
            {toast.text}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
