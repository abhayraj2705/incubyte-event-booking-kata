// Prices are shown in Indian rupees; the brief does not name a currency.
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export function formatPrice(amount: number): string {
  return priceFormat.format(amount)
}

/** A date-time in the visitor's time zone, e.g. "1 Jul 2030, 11:30 pm". */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso))
}
