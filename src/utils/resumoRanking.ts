import type { Ranking } from '../types/ranking'

const meses = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
]

const somar = (valores: number[]) =>
  valores.reduce((total, valor) => total + valor, 0)

function acumular(mapa: Map<string, number>, chave: string, valor: number) {
  mapa.set(chave, (mapa.get(chave) ?? 0) + valor)
}

function top10(mapa: Map<string, number>) {
  return [...mapa]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([nome, valor]) => ({ nome, valor: valor / 100 }))
}

export function resumirRanking(base: Ranking) {
  const valores = Array<number>(12).fill(0)
  const registros = Array<number>(12).fill(0)
  const estados = new Map<string, number>()
  const partidos = new Map<string, number>()
  const parlamentares = new Set<number>()

  for (const deputado of base.deputados) {
    for (const vinculo of deputado.vinculos) {
      if (somar(vinculo.registros) <= 0) continue

      parlamentares.add(deputado.id)

      const total = somar(vinculo.valores)

      acumular(estados, vinculo.uf || 'Não informado', total)
      acumular(partidos, vinculo.partido || 'Não informado', total)

      for (let i = 0; i < 12; i++) {
        valores[i] += vinculo.valores[i] ?? 0
        registros[i] += vinculo.registros[i] ?? 0
      }
    }
  }

  return {
    total: somar(valores) / 100,
    quantidade: somar(registros),
    parlamentares: parlamentares.size,
    mensal: meses.map((mes, i) => ({
      mes,
      valor: registros[i] > 0 ? valores[i] / 100 : null
    })),
    estados: top10(estados),
    partidos: top10(partidos)
  }
}
