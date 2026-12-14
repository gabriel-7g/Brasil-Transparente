import { useQuery } from '@tanstack/react-query'
import { getDeputado } from '../services/camara'

export function useDeputado(id: string) {
  return useQuery({
    queryKey: ['deputado', id],
    queryFn: () => getDeputado(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000
  })
}