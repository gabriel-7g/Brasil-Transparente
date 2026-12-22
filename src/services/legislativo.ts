import type {
  RespostaAPI, Pagina, Proposicao, ProposicaoDetalhes,
  Tramitacao, AutorProposicao, TemaProposicao, ReferenciaTema,
  Votacao, VotacaoDetalhes, VotoParlamentar,
  FiltrosProposicoes, FiltrosVotacoes
} from '../types/legislativo'

// API oficial de Dados Abertos da Câmara dos Deputados.
// Funciona no build estático do Vite sem servidor proxy.
const API_URL = 'https://dadosabertos.camara.leg.br/api/v2'

type Parametros = Record<string, string | number | undefined>

async function consultar<T>(
  endpoint: string,
  parametros: Parametros = {},
  signal?: AbortSignal
): Promise<RespostaAPI<T>> {
  const query = new URLSearchParams()

  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== '')
      query.set(chave, String(valor))
  }

  const sufixo = query.size ? `?${query}` : ''
  const resposta = await fetch(
    `${API_URL}${endpoint}${sufixo}`,
    { headers: { Accept: 'application/json' }, signal }
  )

  if (!resposta.ok)
    throw new Error(`Erro na API da Câmara (${resposta.status})`)

  const resultado = await resposta.json() as RespostaAPI<T>

  if (!resultado || resultado.dados == null)
    throw new Error('Resposta inválida da API da Câmara')

  return resultado
}

async function obter<T>(endpoint: string, signal?: AbortSignal) {
  return (await consultar<T>(endpoint, {}, signal)).dados
}

async function paginar<T>(
  endpoint: string,
  parametros: Parametros,
  signal?: AbortSignal
): Promise<Pagina<T>> {
  const pagina = Math.max(1, Math.trunc(Number(parametros.pagina) || 1))
  const itens = Math.min(100, Math.max(1, Math.trunc(Number(parametros.itens) || 20)))

  const { dados, links = [] } = await consultar<T[]>(
    endpoint, { ...parametros, pagina, itens }, signal
  )

  if (!Array.isArray(dados))
    throw new Error('Listagem inválida da API da Câmara')

  return {
    dados,
    pagina,
    temProxima: links.some(link => link.rel === 'next'),
    temAnterior: pagina > 1
  }
}

export const getProposicoes = (
  filtros: FiltrosProposicoes = {}, signal?: AbortSignal
) => paginar<Proposicao>('/proposicoes', {
  ordem: 'DESC', ordenarPor: 'id', ...filtros
}, signal)

export const getProposicao = (id: number, signal?: AbortSignal) =>
  obter<ProposicaoDetalhes>(`/proposicoes/${id}`, signal)

export const getTramitacoes = (id: number, signal?: AbortSignal) =>
  obter<Tramitacao[]>(`/proposicoes/${id}/tramitacoes`, signal)

export const getAutores = (id: number, signal?: AbortSignal) =>
  obter<AutorProposicao[]>(`/proposicoes/${id}/autores`, signal)

export const getTemasProposicao = (id: number, signal?: AbortSignal) =>
  obter<TemaProposicao[]>(`/proposicoes/${id}/temas`, signal)

export const getTemas = (signal?: AbortSignal) =>
  obter<ReferenciaTema[]>('/referencias/proposicoes/codTema', signal)

export const getVotacoesProposicao = (id: number, signal?: AbortSignal) =>
  obter<Votacao[]>(`/proposicoes/${id}/votacoes`, signal)

export const getVotacoes = (
  filtros: FiltrosVotacoes = {}, signal?: AbortSignal
) => paginar<Votacao>('/votacoes', {
  ordem: 'DESC', ordenarPor: 'dataHoraRegistro', ...filtros
}, signal)

export const getVotacao = (id: string, signal?: AbortSignal) =>
  obter<VotacaoDetalhes>(`/votacoes/${encodeURIComponent(id)}`, signal)

export const getVotos = (id: string, signal?: AbortSignal) =>
  obter<VotoParlamentar[]>(`/votacoes/${encodeURIComponent(id)}/votos`, signal)