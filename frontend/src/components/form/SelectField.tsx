import { useId, type ComponentProps } from 'react'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'

type SelectFieldProps = Omit<ComponentProps<'select'>, 'size'> & {
  label: string
  options: readonly string[]
  /** Text of the empty first option, e.g. "All categories". */
  placeholder: string
  error?: string
}

/**
 * A labelled native select whose option labels are the values, capitalised.
 * Native rather than a custom listbox: it is accessible and touch-friendly by default.
 */
export function SelectField({ label, options, placeholder, error, className, ...selectProps }: SelectFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={cn('grid min-w-0 gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full [&_select]:h-10 [&_select]:bg-background [&_select]:capitalize"
        {...selectProps}
      >
        <NativeSelectOption value="">{placeholder}</NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {error && (
        <p id={errorId} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
