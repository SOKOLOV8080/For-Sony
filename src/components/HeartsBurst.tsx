import { useMemo } from 'react'
import { Heart } from 'lucide-react'

const COLORS = ['#8b5cf6', '#ec4899', '#f9a8d4', '#c4b5fd', '#f472b6']

/** Сердечки, поднимающиеся вверх при совпадении */
export function HeartsBurst({ count = 22 }: { count?: number }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: 4 + Math.random() * 92,
        size: 14 + Math.random() * 26,
        delay: Math.random() * 1.4,
        duration: 2.6 + Math.random() * 2.2,
        dx: `${(Math.random() - 0.5) * 120}px`,
        rot: `${(Math.random() - 0.5) * 70}deg`,
        color: COLORS[i % COLORS.length],
      })),
    [count],
  )
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {hearts.map((h) => (
        <Heart
          key={h.id}
          fill="currentColor"
          strokeWidth={0}
          style={
            {
              position: 'absolute',
              bottom: '-2rem',
              left: `${h.left}%`,
              width: h.size,
              height: h.size,
              color: h.color,
              opacity: 0,
              '--dx': h.dx,
              '--rot': h.rot,
              animation: `rise ${h.duration}s ${h.delay}s ease-out forwards`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
