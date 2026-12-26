import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Plus } from 'lucide-react'
import { Header } from '../components/Header'
import { CouponCard } from '../components/CouponCard'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'
import { cn } from '../lib/utils'
import { useStore } from '../store/useStore'
import type { Coupon } from '../types'

export function CouponsPage() {
  const user = useStore((s) => s.user)!
  const couple = useStore((s) => s.couple)!
  const coupons = useStore((s) => s.coupons)
  const addCoupon = useStore((s) => s.addCoupon)
  const showToast = useStore((s) => s.showToast)

  const [createOpen, setCreateOpen] = useState(false)
  const [confirm, setConfirm] = useState<Coupon | null>(null)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [activating, setActivating] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const active = coupons.filter((c) => !c.is_used)
  const used = coupons.filter((c) => c.is_used)

  function openCreate() {
    setTitle('')
    setDescription('')
    setError('')
    setCreateOpen(true)
  }

  async function createCoupon(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return setError('Назови купон')
    setSaving(true)
    const { data, error: err } = await supabase
      .from('coupons')
      .insert({
        couple_id: couple.id,
        title: title.trim(),
        description: description.trim() || null,
        created_by: user.id,
      })
      .select()
      .single()
    setSaving(false)
    if (err) return setError('Не удалось создать: ' + err.message)
    addCoupon(data as Coupon)
    setCreateOpen(false)
    showToast('Купон создан — партнёр его увидит')
  }

  async function activate() {
    if (!confirm) return
    setActivating(true)
    const { data, error: err } = await supabase
      .from('coupons')
      .update({ is_used: true, used_by: user.id, used_at: new Date().toISOString() })
      .eq('id', confirm.id)
      .eq('is_used', false)
      .select()
      .maybeSingle()
    setActivating(false)
    if (err || !data) {
      showToast('Не удалось активировать купон')
    } else {
      addCoupon(data as Coupon)
      showToast('🎉 Купон активирован! Партнёр получит уведомление')
    }
    setConfirm(null)
  }

  return (
    <div>
      <Header
        title="Купончики"
        right={
          <button
            onClick={openCreate}
            aria-label="Создать купон"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-pink-500 text-white shadow-[0_10px_22px_-8px_rgba(166,77,219,0.8)] active:scale-90"
          >
            <Plus className="h-5 w-5" />
          </button>
        }
      />

      <div className="px-4 pt-4">
        {active.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-6 text-center text-plum-500">
            Все купоны использованы. Создай новый — порадуй партнёра
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {active.map((c, i) => (
              <CouponCard
                key={c.id}
                coupon={c}
                index={i}
                mine={c.created_by === user.id}
                onActivate={() => setConfirm(c)}
              />
            ))}
          </div>
        )}

        <Button fullWidth className="mt-5" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Создать купон
        </Button>

        {used.length > 0 && (
          <div className="mt-6">
            <button
              onClick={() => setArchiveOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-plum-700"
            >
              Использованные ({used.length})
              <ChevronDown className={cn('h-5 w-5 transition-transform', archiveOpen && 'rotate-180')} />
            </button>
            <AnimatePresence initial={false}>
              {archiveOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-3 pt-3">
                    {used.map((c, i) => (
                      <CouponCard key={c.id} coupon={c} index={i} mine={c.created_by === user.id} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Новый купон">
        <form onSubmit={createCoupon} className="space-y-3" noValidate>
          <Input
            label="Заголовок"
            name="title"
            placeholder="Например, массаж спины"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            label="Описание"
            name="description"
            placeholder="Условия, детали, пожелания"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
          <Button type="submit" fullWidth loading={saving}>
            Создать купон
          </Button>
        </form>
      </Modal>

      <Modal open={confirm !== null} onClose={() => setConfirm(null)} title="Активировать купон?">
        <div className="text-center">
          
          <p className="mt-2 text-lg font-bold">{confirm?.title}</p>
          <p className="mt-1 text-sm text-plum-500">Купон станет использованным, а партнёр получит уведомление.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              Отмена
            </Button>
            <Button loading={activating} onClick={activate}>
              Активировать
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
