import { EMPTY_FILTERS, toEventFilters } from './filters'

describe('toEventFilters', () => {
  it('sends no parameters for an empty form', () => {
    expect(toEventFilters(EMPTY_FILTERS)).toEqual({})
  })

  it('trims text, keeps the category and turns prices into numbers', () => {
    const filters = toEventFilters({
      ...EMPTY_FILTERS,
      name: '  rock ',
      venue: 'arena',
      category: 'concert',
      minPrice: '10',
      maxPrice: '99.5',
    })

    expect(filters).toEqual({ name: 'rock', venue: 'arena', category: 'concert', minPrice: 10, maxPrice: 99.5 })
  })

  it('ignores text that is only spaces', () => {
    expect(toEventFilters({ ...EMPTY_FILTERS, name: '   ' })).toEqual({})
  })

  it('covers whole days in local time: from the start of the first day to the end of the last', () => {
    const filters = toEventFilters({ ...EMPTY_FILTERS, fromDate: '2030-01-01', toDate: '2030-01-31' })

    expect(filters).toEqual({
      from: new Date(2030, 0, 1).toISOString(),
      to: new Date(2030, 0, 31, 23, 59, 59, 999).toISOString(),
    })
  })
})
