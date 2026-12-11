import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { EVENT_CATEGORIES } from '../../types/api'
import type { EventFilters } from './api'
import { toEventFilters, type FilterFormValues } from './filters'

/** Search form for events; filters apply when the form is submitted, not on every keystroke. */
export function FilterBar({ onSearch }: { onSearch(filters: EventFilters): void }) {
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget)) as unknown as FilterFormValues
    onSearch(toEventFilters(values))
  }

  return (
    <form
      onSubmit={onSubmit}
      onReset={() => onSearch({})}
      aria-label="Search events"
      className="grid gap-4 rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Field label="Name" name="name" placeholder="e.g. Rock Night" />
      <Field label="Venue" name="venue" placeholder="e.g. City Arena" />
      <div>
        <label htmlFor="filter-category" className="block text-sm font-medium text-slate-700">
          Category
        </label>
        <select
          id="filter-category"
          name="category"
          defaultValue=""
          className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category} className="capitalize">
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Min price" name="minPrice" type="number" min={0} step="0.01" />
        <Field label="Max price" name="maxPrice" type="number" min={0} step="0.01" />
      </div>
      <Field label="From" name="fromDate" type="date" />
      <Field label="To" name="toDate" type="date" />
      <div className="flex items-end gap-3 sm:col-span-2">
        <Button type="submit">Search</Button>
        <Button type="reset" variant="secondary">
          Reset
        </Button>
      </div>
    </form>
  )
}
