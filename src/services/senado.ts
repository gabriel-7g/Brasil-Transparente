import type { Senador } from '../types/senador'

// Usa o proxy do Vite (/senado-api) para evitar CORS no navegador.
// O proxy reescreve para https://legis.senado.leg.br/dadosabertos
const BASE_URL = '/senado-api'

export async function getSenadores(signal?: AbortSignal): Promise<Senador[]> {
  const resposta = await fetch(
    `${BASE_URL}/senador/lista/atual.json`,
    { headers: { Accept: 'application/json' }, signal }
  )

  if (!resposta.ok)
    throw new Error(`Erro ao consultar o Senado (${resposta.status})`)

  const json = await resposta.json() as {
    ListaParlamentarEmExercicio?: {
      Parlamentares?: { Parlamentar?: unknown }
    }
  }

  const registros =
    json.ListaParlamentarEmExercicio?.Parlamentares?.Parlamentar

  if (!Array.isArray(registros))
    throw new Error('Resposta inválida da API do Senado')

  const senadores = new Map<string, Senador>()

  for (const registro of registros) {
    const p = (registro as any)?.IdentificacaoParlamentar
    const id = String(p?.CodigoParlamentar ?? '')

    if (!p || !/^\d+$/.test(id)) continue

    const mandato = (registro as any)?.Mandato
    senadores.set(id, {
      id,
      nome: p.NomeParlamentar || 'Não informado',
      nomeCompleto: p.NomeCompletoParlamentar || '',
      partido: p.SiglaPartidoParlamentar || 'Não informado',
      uf: p.UfParlamentar || mandato?.UfParlamentar || '',
      foto: String(p.UrlFotoParlamentar || '').replace(/^http:/, 'https:') || '',
      email: p.EmailParlamentar || '',
      participacao: mandato?.DescricaoParticipacao || 'Não informada'
    })
  }

  return [...senadores.values()].sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR')
  )
}

export function resumirSenadores(senadores: Senador[]) {
  const grupos = new Map<string, number>()

  for (const senador of senadores)
    grupos.set(senador.partido, (grupos.get(senador.partido) ?? 0) + 1)

  return [...grupos].map(([sigla, quantidade]) => ({
    sigla,
    quantidade,
    percentual: quantidade / senadores.length * 100
  })).sort((a, b) => b.quantidade - a.quantidade)
}