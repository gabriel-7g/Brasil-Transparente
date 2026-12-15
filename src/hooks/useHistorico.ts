
import { useQuery } from '@tanstack/react-query'
import { getHistorico } from '../services/camara'

export function useHistorico(id: string) {
  return useQuery({
    queryKey: ['historico', id],
    queryFn: () => getHistorico(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000
  })
}
