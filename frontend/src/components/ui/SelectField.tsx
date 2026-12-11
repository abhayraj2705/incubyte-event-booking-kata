import { useId, type ComponentProps } from 'react'

type SelectFieldProps = ComponentProps<'select'> & {
  label: string
  options: readonly string[]
  /** Text of the empty first option, e.g. "All categories". */
  placeholder: string
  error?: string
}

/** A labelled select whose option labels are the values, capitalised. */
export function SelectField({ label, options, placeholder, error, className = '', ...selectProps }: SelectFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 capitalize shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none aria-[invalid]:border-red-500"
        {...selectProps}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
