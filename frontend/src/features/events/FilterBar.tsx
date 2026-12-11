import { MapPinIcon, RotateCcwIcon, SearchIcon } from 'lucide-react'
import type { FormEvent } from 'react'
import { FormField } from '@/components/form/FormField'
import { SelectField } from '@/components/form/SelectField'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EVENT_CATEGORIES } from '@/types/api'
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
    <Card className="p-5">
      <form onSubmit={onSubmit} onReset={() => onSearch({})} aria-label="Search events" className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-[2fr_1.4fr_1fr]">
          <FormField label="Name" name="name" icon={SearchIcon} placeholder="Search by event name" />
          <FormField label="Venue" name="venue" icon={MapPinIcon} placeholder="Any venue" />
          <SelectField label="Category" name="category" defaultValue="" placeholder="All categories" options={EVENT_CATEGORIES} />
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <FormField label="From" name="fromDate" type="date" className="max-sm:col-span-2" />
          <FormField label="To" name="toDate" type="date" className="max-sm:col-span-2" />
          <FormField label="Min price" name="minPrice" type="number" min={0} step="0.01" placeholder="₹ 0" />
          <FormField label="Max price" name="maxPrice" type="number" min={0} step="0.01" placeholder="Any" />
          <div className="col-span-2 flex items-end gap-2 lg:col-span-1">
            <Button type="submit" className="h-10 flex-1 px-4 lg:flex-none">
              <SearchIcon aria-hidden="true" />
              Search
            </Button>
            <Button type="reset" variant="ghost" className="h-10 px-3 text-muted-foreground">
              <RotateCcwIcon aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>
      </form>
    </Card>
  )
}
