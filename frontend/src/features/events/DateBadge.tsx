import { calendarParts } from '@/lib/format'
import { cn } from '@/lib/utils'

/** A small calendar leaf showing month and day. Decorative: the full date is shown next to it. */
export function DateBadge({ iso, className }: { iso: string; className?: string }) {
  const { month, day } = calendarParts(iso)
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-background text-center shadow-sm ring-1 ring-foreground/10',
        className,
      )}
    >
      <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">{month}</span>
      <span className="text-xl leading-none font-bold">{day}</span>
    </div>
  )
}
