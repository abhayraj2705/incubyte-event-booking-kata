// Prices are shown in Indian rupees; the brief does not name a currency.
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const longDateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short' })

export function formatPrice(amount: number): string {
  return priceFormat.format(amount)
}

/** A date-time in the visitor's time zone, e.g. "1 Jul 2030, 11:30 pm". */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso))
}

/** e.g. "Mon, 1 Jul 2030". */
export function formatDate(iso: string): string {
  return longDateFormat.format(new Date(iso))
}

/** e.g. "11:30 pm". */
export function formatTime(iso: string): string {
  return timeFormat.format(new Date(iso))
}

/** Month and day for calendar-style date badges, e.g. { month: "Jul", day: "1" }. */
export function calendarParts(iso: string): { month: string; day: string } {
  const date = new Date(iso)
  return { month: monthFormat.format(date), day: String(date.getDate()) }
}
