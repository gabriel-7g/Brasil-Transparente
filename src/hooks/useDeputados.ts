import { useQuery } from '@tanstack/react-query'
import { getDeputados } from '../services/camara'

export function useDeputados() {
  return useQuery({
    queryKey: ['deputados'],
    queryFn: getDeputados,
    staleTime: 5 * 60 * 1000
  })
}