import type { LucideIcon } from 'lucide-react'
import {
  Camera,
  ChefHat,
  Clapperboard,
  Coffee,
  Dices,
  Flower2,
  Gamepad2,
  Gift,
  Landmark,
  Mail,
  Map,
  Martini,
  MoonStar,
  Music,
  Pizza,
  Plane,
  Puzzle,
  Sparkles,
  Sunset,
  TreePine,
  Utensils,
  Wine,
} from 'lucide-react'
import { categoryMeta } from '../lib/categories'
import { cn } from '../lib/utils'
import type { DateIdea } from '../types'

/** Подбираем иконку по словам в названии — чтобы у каждой идеи был свой «образ» */
const KEYWORDS: [RegExp, LucideIcon][] = [
  [/пицц|пирог|выпеч/i, Pizza],
  [/кино|фильм|сериал|попкорн/i, Clapperboard],
  [/кофе|кафе|чай/i, Coffee],
  [/ночн|звезд|луна/i, MoonStar],
  [/квест|карт|маршрут|путешеств/i, Map],
  [/настольн|игр[аыу]? |карт[ыа]|шахмат/i, Dices],
  [/майн|приставк|видеоигр|гейм|играть в/i, Gamepad2],
  [/пикник|парк|лес|природ|поход/i, TreePine],
  [/готов|кух|ужин|завтрак|мастер-класс|суши/i, ChefHat],
  [/закат|рассвет|крыш/i, Sunset],
  [/спа|массаж|ванн|маск/i, Flower2],
  [/выставк|музей|галере|театр/i, Landmark],
  [/коктейл|бар/i, Martini],
  [/вино|винн/i, Wine],
  [/фот|снимк|камер|гулять/i, Camera],
  [/письм|открыт/i, Mail],
  [/пазл|собрать/i, Puzzle],
  [/танц|музык|плейлист|концерт|караоке/i, Music],
  [/поезд|самол|отпуск|выходные|город/i, Plane],
  [/подар|сюрприз/i, Gift],
  [/ресторан|поесть|ужин|еда/i, Utensils],
]

export function iconFor(idea: Pick<DateIdea, 'title' | 'description'>): LucideIcon {
  const hay = `${idea.title} ${idea.description ?? ''}`
  for (const [re, icon] of KEYWORDS) if (re.test(idea.title)) return icon
  for (const [re, icon] of KEYWORDS) if (re.test(hay)) return icon
  return Sparkles
}

interface Props {
  idea: Pick<DateIdea, 'title' | 'description' | 'category' | 'image_url'>
  className?: string
  /** размер иконки: lg для карточки, sm для превью в списке */
  size?: 'lg' | 'sm'
}

/**
 * Обложка идеи: если загружено фото — показываем его, иначе рисуем
 * градиентную иллюстрацию с иконкой по смыслу идеи.
 */
export function IdeaArt({ idea, className, size = 'lg' }: Props) {
  const cat = categoryMeta(idea.category)
  const Icon = iconFor(idea)
  const big = size === 'lg'

  if (idea.image_url) {
    return (
      <div className={cn('relative overflow-hidden bg-plum-900', className)}>
        <img src={idea.image_url} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
      </div>
    )
  }

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ background: `linear-gradient(155deg, ${cat.from} 0%, ${cat.via} 52%, ${cat.to} 100%)` }}
    >
      {/* мягкие световые пятна */}
      <div
        className="absolute -top-1/4 -left-1/4 h-3/4 w-3/4 rounded-full opacity-60 blur-2xl"
        style={{ background: cat.tint }}
      />
      <div className="absolute -right-1/4 -bottom-1/4 h-3/4 w-3/4 rounded-full bg-white/25 blur-3xl" />
      {/* кольца */}
      <div
        className={cn(
          'absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30',
          big ? 'h-64 w-64' : 'h-28 w-28',
        )}
      />
      <div
        className={cn(
          'absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20',
          big ? 'h-96 w-96' : 'h-44 w-44',
        )}
      />
      {/* иконка в стеклянном «медальоне» */}
      <div
        className={cn(
          'absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-white/20 shadow-[0_20px_60px_-10px_rgba(60,10,90,0.5)] backdrop-blur-md',
          big ? 'top-[38%] flex h-36 w-36 items-center justify-center' : 'top-1/2 flex h-12 w-12 items-center justify-center',
        )}
      >
        <Icon className={big ? 'h-16 w-16 text-white' : 'h-6 w-6 text-white'} strokeWidth={1.5} />
      </div>
    </div>
  )
}
