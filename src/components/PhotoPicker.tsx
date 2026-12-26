import { useRef, type ReactNode } from 'react'

interface Props {
  onFiles: (files: File[]) => void
  multiple?: boolean
  disabled?: boolean
  className?: string
  label: string
  children: ReactNode
}

/** Скрытый <input type=file>, который открывается по нажатию на любой элемент внутри */
export function PhotoPicker({ onFiles, multiple, disabled, className, label, children }: Props) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={() => ref.current?.click()}
        className={className}
      >
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          e.target.value = ''
          if (files.length) onFiles(files)
        }}
      />
    </>
  )
}
