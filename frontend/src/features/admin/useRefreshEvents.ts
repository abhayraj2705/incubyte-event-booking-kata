import { useQueryClient } from '@tanstack/react-query'

/** After an admin change, refresh every view that shows event data. */
export function useRefreshEvents(): () => void {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['events'] })
    void queryClient.invalidateQueries({ queryKey: ['bookings'] })
  }
}
