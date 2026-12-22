interface RespostaPartidos {
  dados: { id: number; sigla: string; nome: string; uri: string }[]
  links: { rel: string; href: string }[]
}

// API oficial de Dados Abertos da Câmara dos Deputados.
// Funciona no build estático do Vite sem servidor proxy.
const API_URL = 'https://dadosabertos.camara.leg.br/api/v2'

export interface Partido {
  id: number
  sigla: string
  nome: string
  uri: string
}

export async function getPartidos(signal?: AbortSignal): Promise<Partido[]> {
  const partidos: Partido[] = []
  let pagina = 1

  while (true) {
    const resposta = await fetch(
      `${API_URL}/partidos?itens=100&pagina=${pagina}`,
      { headers: { Accept: 'application/json' }, signal }
    )

    if (!resposta.ok)
      throw new Error(`Erro ao consultar partidos (${resposta.status})`)

    const { dados, links } = await resposta.json() as RespostaPartidos

    if (!Array.isArray(dados))
      throw new Error('Resposta inválida da API')

    partidos.push(...dados)

    if (!links?.some(link => link.rel === 'next')) break
    if (!dados.length) throw new Error('Paginação inválida')

    pagina++
  }

  const unicos = new Map<number, Partido>()
  for (const p of partidos) unicos.set(p.id, p)
  return [...unicos.values()]
}
