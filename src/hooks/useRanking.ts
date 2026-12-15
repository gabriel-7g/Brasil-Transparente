import { useQuery } from '@tanstack/react-query'
import type { Ranking } from '../types/ranking'

async function buscarJSON<T>(arquivo: string): Promise<T> {
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/ranking/${arquivo}`
  )

  if (!response.ok)
    throw new Error('Erro ao carregar dados históricos')

  return response.json()
}

export function useAnosRanking() {
  return useQuery({
    queryKey: ['ranking-anos'],
    queryFn: () => buscarJSON<number[]>('anos.json'),
    staleTime: 30 * 60 * 1000
  })
}

export function useRanking(ano: number) {
  return useQuery({
    queryKey: ['ranking', ano],
    queryFn: () => buscarJSON<Ranking>(`ranking-${ano}.json`),
    enabled: ano > 0,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false
  })
}
