/** Живой фон: три размытых световых пятна медленно дрейфуют за интерфейсом */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -top-[12%] -left-[18%] h-[55vmax] w-[55vmax] rounded-full opacity-55 blur-[90px]"
        style={{ background: 'radial-gradient(circle, #c4b5fd 0%, transparent 68%)', animation: 'drift-a 26s ease-in-out infinite' }}
      />
      <div
        className="absolute top-[18%] -right-[22%] h-[50vmax] w-[50vmax] rounded-full opacity-50 blur-[90px]"
        style={{ background: 'radial-gradient(circle, #f9a8d4 0%, transparent 68%)', animation: 'drift-b 32s ease-in-out infinite' }}
      />
      <div
        className="absolute -bottom-[18%] left-[8%] h-[52vmax] w-[52vmax] rounded-full opacity-45 blur-[90px]"
        style={{ background: 'radial-gradient(circle, #a5b4fc 0%, transparent 68%)', animation: 'drift-c 38s ease-in-out infinite' }}
      />
    </div>
  )
}
