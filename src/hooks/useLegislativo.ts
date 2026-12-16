import { useQuery, keepPreviousData } from '@tanstack/react-query'
import * as api from '../services/legislativo'
import type {
  FiltrosProposicoes, FiltrosVotacoes
} from '../types/legislativo'

const cache = {
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: 1
}

function useConsulta<T>(
  chave: readonly unknown[],
  buscar: (signal: AbortSignal) => Promise<T>,
  enabled = true
) {
  return useQuery({
    ...cache,
    queryKey: ['legislativo', ...chave],
    queryFn: ({ signal }) => buscar(signal),
    enabled
  })
}

export function useProposicoes(filtros: FiltrosProposicoes = {}) {
  return useQuery({
    ...cache,
    queryKey: ['legislativo', 'proposicoes', filtros],
    queryFn: ({ signal }) => api.getProposicoes(filtros, signal),
    placeholderData: keepPreviousData
  })
}

export function useProposicao(id: number) {
  return useConsulta(['proposicao', id],
    signal => api.getProposicao(id, signal), id > 0)
}

export function useTramitacoes(id: number) {
  return useConsulta(['tramitacoes', id],
    signal => api.getTramitacoes(id, signal), id > 0)
}

export function useAutores(id: number) {
  return useConsulta(['autores', id],
    signal => api.getAutores(id, signal), id > 0)
}

export function useTemasProposicao(id: number) {
  return useConsulta(['temas-proposicao', id],
    signal => api.getTemasProposicao(id, signal), id > 0)
}

export function useTemas() {
  return useQuery({
    ...cache,
    queryKey: ['legislativo', 'temas'],
    queryFn: ({ signal }) => api.getTemas(signal),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000
  })
}

export function useVotacoesProposicao(id: number) {
  return useConsulta(['votacoes-proposicao', id],
    signal => api.getVotacoesProposicao(id, signal), id > 0)
}

export function useVotacoes(filtros: FiltrosVotacoes = {}) {
  return useQuery({
    ...cache,
    queryKey: ['legislativo', 'votacoes', filtros],
    queryFn: ({ signal }) => api.getVotacoes(filtros, signal),
    placeholderData: keepPreviousData
  })
}

export function useVotacao(id: string) {
  return useConsulta(['votacao', id],
    signal => api.getVotacao(id, signal), !!id)
}

export function useVotos(id: string) {
  return useConsulta(['votos', id],
    signal => api.getVotos(id, signal), !!id)
}
