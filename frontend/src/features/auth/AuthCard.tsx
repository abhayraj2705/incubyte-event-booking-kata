import { CalendarCheckIcon, ShieldCheckIcon, ZapIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandMark } from '@/components/layout/BrandMark'

const HIGHLIGHTS = [
  { icon: ZapIcon, title: 'Live seat availability', text: 'Seat counts update as others book, so what you see is what you get.' },
  { icon: CalendarCheckIcon, title: 'Instant confirmation', text: 'Seats are reserved for you the moment you book — no waiting lists.' },
  { icon: ShieldCheckIcon, title: 'Cancel with confidence', text: 'Changed plans? Cancel any time before the event starts.' },
]

interface AuthCardProps {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

/** Split-screen frame shared by the login and registration pages. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-20 size-96 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <BrandMark inverted />
        <div className="relative my-auto max-w-md">
          <p className="text-sm font-medium text-indigo-200">Concerts · Conferences · Sports · Theatre</p>
          <h2 className="mt-3 text-4xl leading-tight font-semibold">Book the best seats for the events you love.</h2>
          <ul className="mt-10 space-y-6">
            {HIGHLIGHTS.map(({ icon: Icon, title: heading, text }) => (
              <li key={heading} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-medium">{heading}</span>
                  <span className="block text-sm text-indigo-100/80">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-indigo-200/80">Event Booking · Built with React, Express and MongoDB</p>
      </aside>

      <main className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <BrandMark />
          </div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </main>
    </div>
  )
}
