import { useQuery } from '@tanstack/react-query'
import {
  getProposicoesSenador, getVotacoesSenador
} from '../services/atividadeSenador'

const cache = {
  staleTime: 10 * 60 * 1000,
  gcTime: 60 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: 1
}

export function useProposicoesSenador(
  id: string, ano: number, ativo: boolean
) {
  return useQuery({
    ...cache,
    queryKey: ['senado', 'proposicoes', id, ano],
    queryFn: ({ signal }) => getProposicoesSenador(id, ano, signal),
    enabled: ativo && /^\d+$/.test(id)
  })
}

export function useVotacoesSenador(
  id: string, ano: number, ativo: boolean
) {
  return useQuery({
    ...cache,
    queryKey: ['senado', 'votacoes', id, ano],
    queryFn: ({ signal }) => getVotacoesSenador(id, ano, signal),
    enabled: ativo && /^\d+$/.test(id)
  })
}
