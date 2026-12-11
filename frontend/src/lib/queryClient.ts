import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Seat counts change as others book; refetch when the user comes back to the tab.
      refetchOnWindowFocus: true,
      staleTime: 10_000,
      // A 4xx will not fix itself; retry only once for flaky networks.
      retry: 1,
    },
  },
})
