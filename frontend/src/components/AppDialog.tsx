import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface AppDialogProps {
  title: string
  description: ReactNode
  onClose(): void
  children: ReactNode
  className?: string
}

/** An always-open shadcn dialog: mount it to show, unmount (via onClose) to hide. Escape and backdrop clicks close it. */
export function AppDialog({ title, description, onClose, children, className }: AppDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={cn(
          // Wider padding than shadcn's default, so stretch the footer strip to match.
          'gap-5 p-6 sm:max-w-md [&_[data-slot=dialog-footer]]:-mx-6 [&_[data-slot=dialog-footer]]:-mb-6 [&_[data-slot=dialog-footer]]:px-6',
          className,
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
