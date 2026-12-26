import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { cn } from '../lib/utils'
import { BrandMark } from '../components/BrandMark'
import { supabase } from '../lib/supabase'

type Mode = 'login' | 'signup'

function translateError(message: string) {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Неверный email или пароль'
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'Этот email уже зарегистрирован — попробуй войти'
  if (m.includes('email not confirmed')) return 'Подтверди email по ссылке из письма и войди снова'
  if (m.includes('password should be at least')) return 'Пароль должен быть не короче 6 символов'
  if (m.includes('rate limit')) return 'Слишком много попыток, попробуй чуть позже'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Нет соединения с сервером'
  return message
}

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  function validate() {
    const e: Record<string, string> = {}
    if (mode === 'signup' && !name.trim()) e.name = 'Введи своё имя'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Введи корректный email'
    if (password.length < 6) e.password = 'Минимум 6 символов'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault()
    setFormError('')
    setInfo('')
    if (!validate()) return
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim() } },
        })
        if (error) throw error
        if (!data.session) {
          setInfo('Мы отправили письмо для подтверждения. Открой ссылку из письма и войди.')
          setMode('login')
        }
      }
    } catch (err) {
      setFormError(translateError(err instanceof Error ? err.message : 'Что-то пошло не так'))
    } finally {
      setLoading(false)
    }
  }

  function switchMode(next: Mode) {
    setMode(next)
    setErrors({})
    setFormError('')
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-6 py-10 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
          className="mx-auto mb-5 h-20 w-20"
        >
          <BrandMark className="h-full w-full" />
        </motion.div>
        <h1 className="text-5xl leading-none font-semibold">For Sony</h1>
        <p className="mt-1 text-plum-500">Планировщик наших свиданий</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="surface rounded-[1.75rem] p-5"
      >
        <div className="mb-5 grid grid-cols-2 rounded-full bg-plum-100 p-1">
          {(['login', 'signup'] as const).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={cn(
                'relative rounded-full py-2 text-sm font-semibold transition-colors',
                mode === m ? 'text-orchid-deep' : 'text-plum-500',
              )}
            >
              {mode === m && (
                <motion.span
                  layoutId="auth-tab"
                  className="absolute inset-0 rounded-full bg-white shadow"
                  transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                />
              )}
              <span className="relative">{m === 'login' ? 'Войти' : 'Регистрация'}</span>
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3" noValidate>
          <AnimatePresence initial={false}>
            {mode === 'signup' && (
              <motion.div
                key="name"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <Input
                  label="Имя"
                  name="name"
                  autoComplete="name"
                  placeholder="Как тебя зовут?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={errors.name}
                />
              </motion.div>
            )}
          </AnimatePresence>
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Input
            label="Пароль"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder="Минимум 6 символов"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />

          {formError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{formError}</p>
          )}
          {info && <p className="rounded-xl bg-lilac px-3 py-2 text-sm text-orchid-deep">{info}</p>}

          <Button type="submit" fullWidth loading={loading} className="mt-2">
            {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
          </Button>
        </form>
      </motion.div>
    </div>
  )
}
