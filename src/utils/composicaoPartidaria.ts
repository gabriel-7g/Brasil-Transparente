import type { Deputado } from '../types/deputado'

export function resumirPartidos(deputados: Deputado[]) {
  const unicos = new Map<number, Deputado>()
  const divergentes = new Set<number>()
  const grupos = new Map<string, Deputado[]>()

  for (const deputado of deputados) {
    const anterior = unicos.get(deputado.id)

    if (!anterior) unicos.set(deputado.id, deputado)
    else if (anterior.siglaPartido !== deputado.siglaPartido)
      divergentes.add(deputado.id)
  }

  for (const deputado of unicos.values()) {
    const sigla = divergentes.has(deputado.id)
      ? 'Não informado' : deputado.siglaPartido?.trim() || 'Não informado'

    const grupo = grupos.get(sigla) ?? []

    grupo.push(deputado)
    grupos.set(sigla, grupo)
  }

  const total = unicos.size

  const partidos = [...grupos].map(([sigla, membros]) => ({
    sigla,
    membros,
    quantidade: membros.length,
    percentual: total ? membros.length / total * 100 : 0
  })).sort((a, b) => b.quantidade - a.quantidade ||
    a.sigla.localeCompare(b.sigla))

  return { total, partidos }
}
