import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from './hooks/useAuth'
import { useCouple } from './hooks/useCouple'
import { useRealtime } from './hooks/useRealtime'
import { isSupabaseConfigured } from './lib/supabase'
import { useStore } from './store/useStore'
import { AuthScreen } from './pages/AuthScreen'
import { CoupleSetup } from './pages/CoupleSetup'
import { Layout } from './components/Layout'
import { Toast } from './components/Toast'
import { BrandMark } from './components/BrandMark'
import { Backdrop } from './components/Backdrop'

function Splash() {
  return (
    <div className="flex h-full items-center justify-center">
      <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>
        <BrandMark className="h-16 w-16" />
      </motion.div>
    </div>
  )
}

function NotConfigured() {
  return (
    <div className="mx-auto flex h-full max-w-md flex-col justify-center px-6">
      <div className="surface rounded-[1.75rem] p-6">
        <h1 className="mb-2 text-2xl font-semibold">Нужно подключить Supabase</h1>
        <p className="mb-3 text-sm text-plum-700">
          Создай файл <code className="rounded bg-plum-100 px-1">.env</code> по образцу{' '}
          <code className="rounded bg-plum-100 px-1">.env.example</code> и укажи:
        </p>
        <pre className="overflow-x-auto rounded-xl bg-gray-900 p-3 text-xs text-green-300">
          {`VITE_SUPABASE_URL=...\nVITE_SUPABASE_ANON_KEY=...`}
        </pre>
        <p className="mt-3 text-sm text-plum-700">
          Затем перезапусти <code className="rounded bg-plum-100 px-1">npm run dev</code>. Подробности — в README.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  useAuth()
  useCouple()
  useRealtime()

  const user = useStore((s) => s.user)
  const authReady = useStore((s) => s.authReady)
  const couple = useStore((s) => s.couple)
  const coupleReady = useStore((s) => s.coupleReady)
  const [skipWaiting, setSkipWaiting] = useState(false)

  let screen: 'config' | 'loading' | 'auth' | 'setup' | 'main'
  if (!isSupabaseConfigured) screen = 'config'
  else if (!authReady) screen = 'loading'
  else if (!user) screen = 'auth'
  else if (!coupleReady) screen = 'loading'
  else if (!couple || (!couple.partner2_id && !skipWaiting)) screen = 'setup'
  else screen = 'main'

  return (
    <>
      <Backdrop />
      <div className="h-full">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={screen}
            className="h-full overflow-y-auto"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
          >
            {screen === 'config' && <NotConfigured />}
            {screen === 'loading' && <Splash />}
            {screen === 'auth' && <AuthScreen />}
            {screen === 'setup' && <CoupleSetup onSkip={() => setSkipWaiting(true)} />}
            {screen === 'main' && <Layout />}
          </motion.div>
        </AnimatePresence>
      </div>
      <Toast />
    </>
  )
}
