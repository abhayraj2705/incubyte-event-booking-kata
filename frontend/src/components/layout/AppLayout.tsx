import { CalendarDaysIcon, LogOutIcon, ShieldCheckIcon, TicketIcon, type LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/useAuth'
import { cn } from '@/lib/utils'
import { BrandMark } from './BrandMark'

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

function NavItem({ to, icon: Icon, label, end }: { to: string; icon: LucideIcon; label: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
          isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </NavLink>
  )
}

/** Navbar and page frame for every logged-in page. */
export function AppLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
          <Link to="/" className="shrink-0" aria-label="Event Booking home">
            <BrandMark />
          </Link>
          <div aria-hidden="true" className="hidden h-6 w-px bg-border sm:block" />
          <div className="order-last -mx-1 flex w-full gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:order-none sm:w-auto sm:flex-1">
            <NavItem to="/" end icon={CalendarDaysIcon} label="Events" />
            <NavItem to="/bookings" icon={TicketIcon} label="My bookings" />
            {user?.role === 'admin' && <NavItem to="/admin" icon={ShieldCheckIcon} label="Admin" />}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-2.5 md:flex">
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials(user?.name ?? '')}
                </AvatarFallback>
              </Avatar>
              <div className="leading-tight">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              {user?.role === 'admin' && (
                <Badge variant="secondary" className="ml-1">
                  Administrator
                </Badge>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOutIcon aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Log out</span>
            </Button>
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 text-xs text-muted-foreground sm:px-6">
          <span>Event Booking</span>
          <span>Seat counts update live as others book.</span>
        </div>
      </footer>
    </div>
  )
}
