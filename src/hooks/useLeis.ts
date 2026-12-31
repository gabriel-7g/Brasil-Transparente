import { useQuery } from '@tanstack/react-query'
import { getLeisPublicadas } from '../services/leis'
import { leis as leisIniciais } from '../data/leis'

const cache = {
  staleTime: 15 * 60 * 1000,
  gcTime: 60 * 60 * 1000,
  refetchOnWindowFocus: true,
  retry: 1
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