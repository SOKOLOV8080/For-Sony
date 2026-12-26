import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const fieldClass =
  'w-full rounded-2xl border border-plum-100 bg-white px-4 py-3 text-plum-900 placeholder:text-plum-300 outline-none transition focus:border-orchid/60 focus:ring-4 focus:ring-orchid/15'

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, error, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name
  return (
    <label htmlFor={inputId} className="block">
      {label && <span className="mb-1.5 block text-[13px] font-semibold text-plum-500">{label}</span>}
      <input
        ref={ref}
        id={inputId}
        className={cn(fieldClass, error && 'border-rose-300 focus:ring-rose-400/20', className)}
        {...rest}
      />
      {error && <span className="mt-1 block text-[13px] text-rose-500">{error}</span>}
    </label>
  )
})
