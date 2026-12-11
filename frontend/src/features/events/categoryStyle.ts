import { DramaIcon, MusicIcon, PresentationIcon, TrophyIcon, type LucideIcon } from 'lucide-react'
import type { EventCategory } from '@/types/api'

interface CategoryStyle {
  icon: LucideIcon
  /** Tailwind gradient classes for the card banner. */
  gradient: string
}

export const CATEGORY_STYLES: Record<EventCategory, CategoryStyle> = {
  concert: { icon: MusicIcon, gradient: 'from-fuchsia-500 via-purple-500 to-indigo-600' },
  conference: { icon: PresentationIcon, gradient: 'from-sky-500 via-blue-500 to-indigo-600' },
  sports: { icon: TrophyIcon, gradient: 'from-emerald-500 via-teal-500 to-cyan-600' },
  theatre: { icon: DramaIcon, gradient: 'from-amber-500 via-orange-500 to-rose-600' },
}
