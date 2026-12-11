import type { LucideIcon } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type FormFieldProps = ComponentProps<'input'> & {
  label: string
  error?: string
  /** Optional icon shown inside the input, on the left. */
  icon?: LucideIcon
  hint?: string
}

/** A labelled input with its validation message; works with react-hook-form's register(). */
export function FormField({ label, error, icon: Icon, hint, className, id: idProp, ...inputProps }: FormFieldProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className={cn('grid min-w-0 gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        )}
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn('h-10 bg-background', Icon && 'pl-9')}
          {...inputProps}
        />
      </div>
      {message && (
        <p id={messageId} className={cn('text-xs', error ? 'font-medium text-destructive' : 'text-muted-foreground')}>
          {message}
        </p>
      )}
    </div>
  )
}
