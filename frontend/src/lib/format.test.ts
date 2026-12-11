import { formatDateTime, formatPrice } from './format'

describe('formatPrice', () => {
  it('shows rupees with two decimals', () => {
    expect(formatPrice(49.99)).toBe('₹49.99')
    expect(formatPrice(0)).toBe('₹0.00')
  })

  it('groups thousands', () => {
    expect(formatPrice(1500)).toBe('₹1,500.00')
  })
})

describe('formatDateTime', () => {
  it('shows the date including the year', () => {
    expect(formatDateTime('2030-01-15T10:30:00.000Z')).toContain('2030')
  })
})
