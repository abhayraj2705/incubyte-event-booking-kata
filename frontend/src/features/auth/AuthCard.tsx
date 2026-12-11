import type { ReactNode } from 'react'

/** Centered card shared by the login and registration pages. */
export function AuthCard({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-sm">
        <p className="text-center text-sm font-semibold tracking-wide text-indigo-600 uppercase">Event Ticket Booking</p>
        <h1 className="mt-2 text-center text-2xl font-bold text-slate-900">{title}</h1>
        <div className="mt-6 rounded-lg bg-white p-6 shadow">{children}</div>
        <p className="mt-4 text-center text-sm text-slate-600">{footer}</p>
      </div>
    </main>
  )
}
