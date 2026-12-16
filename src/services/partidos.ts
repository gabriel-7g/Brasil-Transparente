export interface Partido {
  id: number
  sigla: string
  nome: string
  uri: string
}

interface RespostaPartidos {
  dados: Partido[]
  links: { rel: string; href: string }[]
}

export async function getPartidos(signal?: AbortSignal) {
  const partidos: Partido[] = []
  let pagina = 1

  while (true) {
    const resposta = await fetch(
      `/api/v2/partidos?itens=100&pagina=${pagina}`,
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

  return [...new Map(partidos.map(p => [p.id, p])).values()]
}
