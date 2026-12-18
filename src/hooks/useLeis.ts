import { useQuery } from '@tanstack/react-query'
import { getLeis, getLei, getTiposNorma, getLeisPublicadas } from '../services/leis'
import { leis as leisIniciais } from '../data/leis'
import type { FiltrosLeis } from '../services/leis'

const cache = {
  staleTime: 15 * 60 * 1000,
  gcTime: 60 * 60 * 1000,
  refetchOnWindowFocus: true,
  retry: 1
}

export function useLeis(filtros: FiltrosLeis = {}) {
  return useQuery({
    ...cache,
    queryKey: ['leis', 'lista', filtros],
    queryFn: ({ signal }) => getLeis(filtros, signal)
  })
}

export function useLei(codigo: string) {
  return useQuery({
    ...cache,
    queryKey: ['leis', 'detalhes', codigo],
    queryFn: ({ signal }) => getLei(codigo, signal),
    enabled: /^\d+$/.test(codigo)
  })
}

export function useTiposNorma() {
  return useQuery({
    ...cache,
    staleTime: 24 * 60 * 60 * 1000,
    queryKey: ['leis', 'tipos'],
    queryFn: ({ signal }) => getTiposNorma(signal)
  })
}

export function useLeisPublicadas() {
  const consulta = useQuery({
    ...cache,
    queryKey: ['leis', 'publicadas'],
    queryFn: ({ signal }) => getLeisPublicadas(signal)
  })

  return {
    leis: consulta.data?.leis ?? leisIniciais,
    geradoEm: consulta.data?.geradoEm,
    carregando: consulta.isPending,
    erro: consulta.isError,
    refetch: consulta.refetch
  }
}