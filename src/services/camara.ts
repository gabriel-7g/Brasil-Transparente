import type {
  Deputado, DeputadoDetalhes, HistoricoParlamentar
} from '../types/deputado'
import type { Despesa } from '../types/despesa'

// API oficial de Dados Abertos da Câmara dos Deputados.
// Funciona no build estático do Vite sem servidor proxy.
const API_URL = 'https://dadosabertos.camara.leg.br/api/v2'

const headers = { Accept: 'application/json' }

// Quantas páginas são pedidas ao mesmo tempo, sem sobrecarregar a API.
const PAGINAS_POR_VEZ = 3

type Pagina<T> = {
  dados: T[]
  links: { rel: string; href: string }[]
}

async function getPagina<T>(endpoint: string, pagina: number): Promise<Pagina<T>> {
  const separador = endpoint.includes('?') ? '&' : '?'
  const response = await fetch(
    `${API_URL}${endpoint}${separador}pagina=${pagina}`,
    { headers }
  )

  if (!response.ok)
    throw new Error(`Erro HTTP ${response.status} na página ${pagina}`)

  return await response.json() as Pagina<T>
}

async function getPaginado<T>(endpoint: string): Promise<T[]> {
  // A primeira resposta informa qual é a última página.
  const primeira = await getPagina<T>(endpoint, 1)
  const ultima = primeira.links.find(link => link.rel === 'last')
  const total = ultima
    ? Number(new URL(ultima.href).searchParams.get('pagina')) || 1
    : 1

  const registros = [...primeira.dados]

  for (let inicio = 2; inicio <= total; inicio += PAGINAS_POR_VEZ) {
    const quantidade = Math.min(PAGINAS_POR_VEZ, total - inicio + 1)
    const lote = await Promise.all(
      Array.from({ length: quantidade }, (_, i) =>
        getPagina<T>(endpoint, inicio + i)
      )
    )
    lote.forEach(pagina => registros.push(...pagina.dados))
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