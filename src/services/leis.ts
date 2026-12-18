import type { LeisPublicadas } from '../types/lei'

export interface FiltrosLeis {
  tipo?: string
  numero?: number
  ano?: number
}

async function consultar(
  recurso: string,
  parametros: Record<string, string> = {},
  signal?: AbortSignal
): Promise<unknown> {
  const busca = new URLSearchParams(parametros)

  const resposta = await fetch(
    `/senado-api/legislacao/${recurso}.json?${busca}`,
    { headers: { Accept: 'application/json' }, signal }
  )

  if (!resposta.ok)
    throw new Error(`Erro ao consultar legislação (${resposta.status})`)

  return resposta.json()
}

export function getLeis(
  filtros: FiltrosLeis = {}, signal?: AbortSignal
) {
  const parametros: Record<string, string> = {
    ano: String(filtros.ano ?? new Date().getFullYear()),
    v: '3'
  }

  if (filtros.tipo) parametros.tipo = filtros.tipo
  if (filtros.numero) parametros.numero = String(filtros.numero)

  return consultar('lista', parametros, signal)
}

export function getLei(codigo: string, signal?: AbortSignal) {
  if (!/^\d+$/.test(codigo))
    throw new Error('Código de norma inválido')

  return consultar(codigo, { v: '3' }, signal)
}

export function getTiposNorma(signal?: AbortSignal) {
  return consultar('tiposNorma', {}, signal)
}

export async function getLeisPublicadas(
  signal?: AbortSignal
): Promise<LeisPublicadas> {
  const resposta = await fetch(
    `${import.meta.env.BASE_URL}data/leis.json`,
    { headers: { Accept: 'application/json' }, cache: 'no-cache', signal }
  )

  if (!resposta.ok)
    throw new Error(`Erro ao carregar as leis publicadas (${resposta.status})`)

  const json = await resposta.json()

  if (!json || !Array.isArray(json.leis))
    throw new Error('Arquivo de leis publicadas inválido')

  return json as LeisPublicadas
}