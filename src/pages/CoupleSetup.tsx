import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, LogOut } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { createCouple, joinCouple } from '../hooks/useCouple'
import { supabase } from '../lib/supabase'
import { BrandMark } from '../components/BrandMark'
import { useStore } from '../store/useStore'

export function CoupleSetup({ onSkip }: { onSkip: () => void }) {
  const user = useStore((s) => s.user)
  const couple = useStore((s) => s.couple)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState<'create' | 'join' | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleCreate() {
    setError('')
    setLoading('create')
    try {
      await createCouple()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось создать пару')
    } finally {
      setLoading(null)
    }
  }

  async function handleJoin() {
    setError('')
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Код состоит из 6 цифр')
      return
    }
    setLoading('join')
    try {
      await joinCouple(code)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось присоединиться')
    } finally {
      setLoading(null)
    }
  }

  async function copyCode() {
    if (!couple) return
    try {
      await navigator.clipboard.writeText(couple.invite_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* буфер обмена недоступен — игнорируем */
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-6 py-10 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 text-center"
      >
        <BrandMark className="mx-auto mb-4 h-16 w-16" />
        <h1 className="text-3xl font-semibold">
          {couple ? 'Ждём вашу половинку' : `Привет, ${user?.name ?? ''}!`}
        </h1>
        <p className="mt-1 text-plum-500">
          {couple ? 'Отправь код партнёру — он введёт его при входе' : 'Создай пару или присоединись к уже созданной'}
        </p>
      </motion.div>

      {couple ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="surface rounded-[1.75rem] p-6 text-center"
        >
          <p className="text-sm font-medium text-plum-500">Код приглашения</p>
          <p className="my-3 bg-linear-to-r from-violet-500 via-purple-500 to-pink-500 bg-clip-text text-6xl font-extrabold tracking-[0.15em] text-transparent">
            {couple.invite_code}
          </p>
          <Button variant="secondary" onClick={copyCode} className="mx-auto">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Скопировано' : 'Скопировать код'}
          </Button>
          <p className="mt-4 text-sm text-plum-500">
            Как только партнёр введёт код, приложение откроется автоматически ✨
          </p>
          <Button variant="ghost" fullWidth className="mt-3" onClick={onSkip}>
            Продолжить пока без партнёра
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="surface rounded-[1.75rem] p-5">
            <h2 className="mb-1 font-bold">Создать пару</h2>
            <p className="mb-3 text-sm text-plum-500">Мы сгенерируем 6-значный код для партнёра</p>
            <Button fullWidth loading={loading === 'create'} onClick={handleCreate}>
              Создать пару
            </Button>
          </div>

          <div className="surface rounded-[1.75rem] p-5">
            <h2 className="mb-1 font-bold">Ввести код партнёра</h2>
            <p className="mb-3 text-sm text-plum-500">Партнёр уже создал пару? Введи его код</p>
            <Input
              name="code"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className="mb-3 text-center text-2xl font-bold tracking-[0.3em]"
            />
            <Button
              variant="secondary"
              fullWidth
              loading={loading === 'join'}
              onClick={handleJoin}
              disabled={code.length !== 6}
            >
              Присоединиться
            </Button>
          </div>
        </motion.div>
      )}

      {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-center text-sm text-rose-600">{error}</p>}

      <button
        onClick={() => supabase.auth.signOut()}
        className="mx-auto mt-6 flex items-center gap-1.5 text-sm text-plum-300 hover:text-plum-700"
      >
        <LogOut className="h-4 w-4" /> Выйти из аккаунта
      </button>
    </div>
  )
}
