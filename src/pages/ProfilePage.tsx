import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Camera, Check, Loader2, LogOut, Share2 } from 'lucide-react'
import { Header } from '../components/Header'
import { Avatar } from '../components/Avatar'
import { Button } from '../components/ui/Button'
import { MemoryGallery } from '../components/MemoryGallery'
import { PhotoPicker } from '../components/PhotoPicker'
import { loadCouple, refreshMe } from '../hooks/useCouple'
import { pathFromUrl, removeFile, uploadImage } from '../lib/images'
import { supabase } from '../lib/supabase'
import { fieldClass } from '../components/ui/Input'
import { pluralRu, timeTogether, toDayKey } from '../lib/utils'
import { useStore } from '../store/useStore'

function Counter({ start }: { start: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const t = timeTogether(start, now)

  const small = [
    { value: t.hours, label: pluralRu(t.hours, ['час', 'часа', 'часов']) },
    { value: t.minutes, label: pluralRu(t.minutes, ['минута', 'минуты', 'минут']) },
    { value: t.seconds, label: pluralRu(t.seconds, ['секунда', 'секунды', 'секунд']) },
  ]

  return (
    <div className="text-center">
      <p className="text-sm font-semibold text-plum-500">Мы вместе уже</p>
      <p className="mt-1 flex items-baseline justify-center gap-2">
        <span className="bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 bg-clip-text font-display text-7xl leading-none font-semibold text-transparent tabular-nums">
          {t.days}
        </span>
        <span className="font-display text-2xl text-plum-700">{pluralRu(t.days, ['день', 'дня', 'дней'])}</span>
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {small.map((c) => (
          <div key={c.label} className="rounded-2xl bg-lilac py-2.5">
            <div className="font-display text-2xl font-semibold tabular-nums">{String(c.value).padStart(2, '0')}</div>
            <div className="text-[11px] text-plum-500">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProfilePage() {
  const user = useStore((s) => s.user)!
  const me = useStore((s) => s.me)
  const couple = useStore((s) => s.couple)!
  const partner = useStore((s) => s.partner)
  const showToast = useStore((s) => s.showToast)
  const [copied, setCopied] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)
  const [busy, setBusy] = useState<'avatar' | 'cover' | null>(null)

  async function updateStart(value: string) {
    if (!value) return
    const { error } = await supabase.from('couples').update({ relationship_start: value }).eq('id', couple.id)
    if (error) showToast('Не удалось сохранить дату')
    else {
      await loadCouple(user.id)
      showToast('Дата обновлена')
    }
  }

  async function copy(text: string, setter: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(text)
      setter(true)
      setTimeout(() => setter(false), 1800)
    } catch {
      showToast('Не удалось скопировать')
    }
  }

  async function changeAvatar(files: File[]) {
    setBusy('avatar')
    try {
      const old = pathFromUrl('avatars', me?.avatar_url)
      const { url } = await uploadImage('avatars', user.id, files[0], { maxSide: 640 })
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id)
      if (error) throw new Error(error.message)
      if (old) removeFile('avatars', old)
      await refreshMe(user.id)
      showToast('Аватарка обновлена')
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Не удалось загрузить аватарку')
    } finally {
      setBusy(null)
    }
  }

  async function changeCover(files: File[]) {
    setBusy('cover')
    try {
      const old = pathFromUrl('memories', couple.cover_url)
      const { url } = await uploadImage('memories', couple.id, files[0], { maxSide: 1600, name: 'cover' })
      const { error } = await supabase.from('couples').update({ cover_url: url }).eq('id', couple.id)
      if (error) throw new Error(error.message)
      if (old) removeFile('memories', old)
      await loadCouple(user.id)
      showToast('Фото пары обновлено')
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Не удалось загрузить фото')
    } finally {
      setBusy(null)
    }
  }

  const myName = me?.name || user.name
  const partnerName = partner?.name || (couple.partner2_id ? 'Партнёр' : 'Ждём партнёра')

  return (
    <div>
      <Header title="Мы)" />

      <div className="space-y-5 px-5 pt-5">
        {/* обложка + аватарки */}
        <div className="relative pb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-linear-to-br from-rose via-orchid to-indigo-500 shadow-[0_30px_60px_-28px_rgba(90,30,130,0.7)]"
          >
            {couple.cover_url ? (
              <img src={couple.cover_url} alt="Наше фото" className="h-full w-full object-cover" />
            ) : (
              <>
                <div className="absolute -top-10 -left-10 h-56 w-56 rounded-full bg-white/25 blur-3xl" />
                <div className="absolute -right-10 -bottom-12 h-64 w-64 rounded-full bg-fuchsia-300/40 blur-3xl" />
              </>
            )}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-plum-950/40 to-transparent" />
            <PhotoPicker
              label="Сменить фото пары"
              onFiles={changeCover}
              disabled={busy !== null}
              className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-2 text-sm font-semibold text-plum-900 shadow backdrop-blur transition active:scale-95"
            >
              {busy === 'cover' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              {couple.cover_url ? 'Сменить' : 'Добавить фото пары'}
            </PhotoPicker>
          </motion.div>

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center">
            <div className="relative">
              <Avatar
                name={myName}
                url={me?.avatar_url}
                className="h-24 w-24 -mr-3 text-4xl ring-4 ring-[#f9f1fb]"
              />
              <PhotoPicker
                label="Загрузить аватарку"
                onFiles={changeAvatar}
                disabled={busy !== null}
                className="absolute right-1 bottom-0 flex h-8 w-8 items-center justify-center rounded-full bg-plum-900 text-white ring-2 ring-[#f9f1fb] transition active:scale-90"
              >
                {busy === 'avatar' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              </PhotoPicker>
            </div>
            <Avatar
              name={partnerName}
              url={partner?.avatar_url}
              className="h-24 w-24 -ml-3 text-4xl ring-4 ring-[#f9f1fb]"
            />
          </div>
        </div>

        <h2 className="text-center text-3xl leading-tight font-semibold">
          {myName} <span className="text-rose">&</span> {partnerName}
        </h2>

        <div className="surface rounded-[1.75rem] p-5">
          <Counter start={couple.relationship_start} />
        </div>

        <label className="surface block rounded-[1.75rem] p-4">
          <span className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-plum-500">
            <Calendar className="h-4 w-4" /> Дата начала отношений
          </span>
          <input
            type="date"
            value={couple.relationship_start}
            max={toDayKey(new Date())}
            onChange={(e) => updateStart(e.target.value)}
            className={fieldClass}
          />
        </label>

        <section>
          <div className="mb-3 px-1">
            <h2 className="text-2xl font-semibold">Воспоминания</h2>
            <p className="text-sm text-plum-500">Фото со свиданий, которые видите только вы двое</p>
          </div>
          <MemoryGallery />
        </section>

        {!couple.partner2_id && (
          <div className="surface rounded-[1.75rem] p-5 text-center">
            <p className="text-sm text-plum-500">Код для партнёра</p>
            <p className="my-1 font-display text-5xl font-semibold tracking-[0.12em] text-orchid-deep">
              {couple.invite_code}
            </p>
            <Button variant="secondary" className="mx-auto mt-2" onClick={() => copy(couple.invite_code, setCodeCopied)}>
              {codeCopied ? <Check className="h-4 w-4" /> : null}
              {codeCopied ? 'Скопировано' : 'Скопировать код'}
            </Button>
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          <Button fullWidth onClick={() => copy(window.location.origin, setCopied)}>
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? 'Ссылка скопирована' : 'Пригласить друзей'}
          </Button>
          <Button variant="danger" fullWidth onClick={() => supabase.auth.signOut()}>
            <LogOut className="h-4 w-4" /> Выйти из аккаунта
          </Button>
        </div>
      </div>
    </div>
  )
}
