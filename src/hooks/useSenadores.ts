import { useQuery } from '@tanstack/react-query'
import { getSenadores } from '../services/senado'

export function useSenadores() {
  return useQuery({
    queryKey: ['senado', 'senadores'],
    queryFn: ({ signal }) => getSenadores(signal),
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1
  })
}
