import { useQuery } from '@tanstack/react-query'
import {
  getSenadorPerfil, getMandatosSenador, getFiliacoesSenador
} from '../services/senadorPerfil'

const cache = {
  staleTime: 10 * 60 * 1000,
  gcTime: 60 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: 1
}

export function useSenadorPerfil(id: string) {
  return useQuery({
    ...cache,
    queryKey: ['senado', 'perfil', id],
    queryFn: ({ signal }) => getSenadorPerfil(id, signal),
    enabled: /^\d+$/.test(id)
  })
}

export function useMandatosSenador(id: string) {
  return useQuery({
    ...cache,
    queryKey: ['senado', 'mandatos', id],
    queryFn: ({ signal }) => getMandatosSenador(id, signal),
    enabled: /^\d+$/.test(id)
  })
}

export function useFiliacoesSenador(id: string) {
  return useQuery({
    ...cache,
    queryKey: ['senado', 'filiacoes', id],
    queryFn: ({ signal }) => getFiliacoesSenador(id, signal),
    enabled: /^\d+$/.test(id)
  })
}
