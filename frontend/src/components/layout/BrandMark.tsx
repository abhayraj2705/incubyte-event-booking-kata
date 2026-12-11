import { TicketIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The product logo: a ticket glyph on a gradient tile, with an optional wordmark. */
export function BrandMark({ inverted = false, showName = true }: { inverted?: boolean; showName?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={cn(
          'flex size-8 items-center justify-center rounded-lg shadow-sm',
          inverted ? 'bg-white/15 text-white ring-1 ring-white/25' : 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white',
        )}
      >
        <TicketIcon className="size-4" aria-hidden="true" />
      </span>
      {showName && (
        <span className={cn('text-base font-semibold tracking-tight', inverted ? 'text-white' : 'text-foreground')}>
          Event Booking
        </span>
      )}
    </span>
  )
}
