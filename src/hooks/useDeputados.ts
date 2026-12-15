
import { useQuery } from '@tanstack/react-query'
import { getDeputados } from '../services/camara'

export function useDeputados(legislatura?: number) {
  return useQuery({
    queryKey: ['deputados', legislatura],
    queryFn: () => getDeputados(legislatura),
    staleTime: legislatura ? 30 * 60 * 1000 : 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false
  })
}
