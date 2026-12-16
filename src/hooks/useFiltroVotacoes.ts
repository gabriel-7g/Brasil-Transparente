import { useQuery } from '@tanstack/react-query'
import { getVotacoesProposicao, getVotos } from '../services/legislativo'

export type ModoVotacao = 'todos' | 'votacoes' | 'individuais'

type Disponibilidade = 'sim' | 'nao' | 'erro'

async function verificar(
  id: number,
  modo: ModoVotacao,
  signal: AbortSignal
): Promise<Disponibilidade> {
  try {
    const votacoes = await getVotacoesProposicao(id, signal)

    if (!Array.isArray(votacoes)) return 'erro'
    if (!votacoes.length) return 'nao'
    if (modo === 'votacoes') return 'sim'

    let falhou = false

    for (const votacao of votacoes) {
      signal.throwIfAborted()

      try {
        const votos = await getVotos(votacao.id, signal)

        if (!Array.isArray(votos)) {
          falhou = true
          continue
        }

        if (votos.some(v => v.deputado_?.id && v.tipoVoto?.trim()))
          return 'sim'
      } catch {
        signal.throwIfAborted()
        falhou = true
      }
    }

    return falhou ? 'erro' : 'nao'
  } catch {
    signal.throwIfAborted()
    return 'erro'
  }
}

export function useFiltroVotacoes(ids: number[], modo: ModoVotacao) {
  const codigos = [...new Set(ids)]
    .filter(id => Number.isSafeInteger(id) && id > 0)
    .sort((a, b) => a - b)

  const ativo = modo !== 'todos' && codigos.length > 0

  const consulta = useQuery({
    queryKey: ['disponibilidade-votacoes', modo, codigos],
    enabled: ativo,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,

    queryFn: async ({ signal }) => {
      const resultado: Record<number, Disponibilidade> = {}

      for (let i = 0; i < codigos.length; i += 3) {
        signal.throwIfAborted()

        await Promise.all(
          codigos.slice(i, i + 3).map(async id => {
            resultado[id] = await verificar(id, modo, signal)
          })
        )
      }

      return resultado
    }
  })

  return {
    pendente: ativo && consulta.isPending,
    atualizando: ativo && consulta.isFetching,
    erro: ativo && consulta.isError,
    falhas: ativo
      ? Object.values(consulta.data ?? {}).filter(v => v === 'erro').length
      : 0,
    inclui: (id: number) =>
      modo === 'todos' || consulta.data?.[id] === 'sim',
    refetch: consulta.refetch
  }
}