import type {
  Deputado, DeputadoDetalhes, HistoricoParlamentar
} from '../types/deputado'
import type { Despesa } from '../types/despesa'

// API oficial de Dados Abertos da Câmara dos Deputados.
// Funciona no build estático do Vite sem servidor proxy.
const API_URL = 'https://dadosabertos.camara.leg.br/api/v2'

const headers = { Accept: 'application/json' }

async function getPaginado<T>(endpoint: string): Promise<T[]> {
  const registros: T[] = []
  let pagina = 1

  while (true) {
    const separador = endpoint.includes('?') ? '&' : '?'
    const response = await fetch(
      `${API_URL}${endpoint}${separador}pagina=${pagina}`,
      { headers }
    )

    if (!response.ok)
      throw new Error(`Erro HTTP ${response.status} na página ${pagina}`)

    const { dados, links } = await response.json() as {
      dados: T[]
      links: { rel: string }[]
    }
    registros.push(...dados)

    if (!links.some(link => link.rel === 'next')) break
    pagina++
  }

  return registros
}

async function getLegislaturaLocal(id: number): Promise<Deputado[] | null> {
  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}data/legislatura-${id}.json`
    )

    if (!response.ok) return null

    const dados = await response.json()
    return Array.isArray(dados) && dados.length ? dados : null
  } catch {
    return null
  }
}

export async function getDeputados(legislatura?: number): Promise<Deputado[]> {
  if (legislatura) {
    const dados = await getLegislaturaLocal(legislatura)
    if (dados) return dados
  }

  const filtro = legislatura ? `&idLegislatura=${legislatura}` : ''
  const dados = await getPaginado<Deputado>(`/deputados?itens=100${filtro}`)

  return dados.map(d => ({
    ...d,
    nome: d.nome?.trim() || 'Nome não informado',
    siglaPartido: d.siglaPartido || 'Não informado',
    siglaUf: d.siglaUf || 'Não informada',
    urlFoto: d.urlFoto || ''
  }))
}

export async function getDeputado(id: string): Promise<DeputadoDetalhes> {
  const response = await fetch(`${API_URL}/deputados/${id}`, { headers })

  if (!response.ok) throw new Error('Erro ao buscar deputado')

  const { dados } = await response.json() as { dados: DeputadoDetalhes }
  return dados
}

export function getDespesas(id: string, ano: number) {
  return getPaginado<Despesa>(
    `/deputados/${id}/despesas?ano=${ano}&itens=100`
  )
}

export async function getHistorico(id: string): Promise<HistoricoParlamentar[]> {
  const response = await fetch(
    `${API_URL}/deputados/${id}/historico`,
    { headers }
  )

  if (!response.ok)
    throw new Error('Erro ao buscar histórico parlamentar')

  const { dados } = await response.json() as { dados: HistoricoParlamentar[] }
  return dados
}