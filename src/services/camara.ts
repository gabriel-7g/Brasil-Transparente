
import type { Deputado, DeputadoDetalhes } from '../types/deputado'
import type { Despesa } from '../types/despesa'

const API_URL = '/api/v2'
const headers = { Accept: 'application/json' }

async function getPaginado<T>(endpoint: string): Promise<T[]> {
  const registros: T[] = []
  let pagina = 1

  while (true) {
    const response = await fetch(
      `${API_URL}${endpoint}&pagina=${pagina}`, { headers }
    )

    if (!response.ok)
      throw new Error(`Erro HTTP ${response.status} na página ${pagina}`)

    const { dados, links } = await response.json()
    registros.push(...dados)

    if (!links.some((link: { rel: string }) => link.rel === 'next')) break
    pagina++
  }

  return registros
}

export function getDeputados() {
  return getPaginado<Deputado>('/deputados?itens=100')
}

export async function getDeputado(id: string): Promise<DeputadoDetalhes> {
  const response = await fetch(`${API_URL}/deputados/${id}`, { headers })

  if (!response.ok) throw new Error('Erro ao buscar deputado')

  const { dados } = await response.json()
  return dados
}

export function getDespesas(id: string, ano: number) {
  return getPaginado<Despesa>(
    `/deputados/${id}/despesas?ano=${ano}&itens=100`
  )
}
