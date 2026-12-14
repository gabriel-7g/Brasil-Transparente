
import { useQuery } from '@tanstack/react-query'
import { getDespesas } from '../services/camara'

export function useDespesas(id: string, ano: number) {
  return useQuery({
    queryKey: ['despesas', id, ano],
    queryFn: () => getDespesas(id, ano),
    enabled: !!id,
    staleTime: 5 * 60 * 1000
  })
}
