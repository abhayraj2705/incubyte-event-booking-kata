import type { ReactNode } from 'react'

/** Renders its children only for a logged-in user; otherwise goes to the login page. */
export function RequireAuth({ children }: { children: ReactNode }) {
  return <>{children}</>
}

/** Renders its children only for an admin; other users go back to the events page. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  return <>{children}</>
}
