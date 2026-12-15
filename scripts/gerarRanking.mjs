import { mkdir, writeFile } from 'node:fs/promises'
import { unzipSync } from 'fflate'
import { parse } from 'csv-parse/sync'

const anoAtual = new Date().getFullYear()
const argumentos = process.argv.slice(2).map(Number)
const anos = argumentos.length ? [...new Set(argumentos)] : [anoAtual]

async function gerarRanking(ano) {
  const url = `https://www.camara.leg.br/cotas/Ano-${ano}.csv.zip`
  const response = await fetch(url)

  if (!response.ok) throw new Error(`Erro HTTP ${response.status}: ${ano}`)

  const arquivos = unzipSync(new Uint8Array(await response.arrayBuffer()))
  const csv = Object.entries(arquivos).find(([nome]) =>
    nome.toLowerCase().endsWith('.csv')
  )

  if (!csv) throw new Error('Arquivo CSV não encontrado')

  const texto = new TextDecoder().decode(csv[1])
  const registros = parse(texto, {
    columns: true,
    delimiter: texto.split('\n')[0].includes(';') ? ';' : ',',
    bom: true,
    skip_empty_lines: true
  })

  const deputados = new Map()

  for (const d of registros) {
    const id = Number(d.ideCadastro)
    const mes = Number(d.numMes) - 1

    if (!id || Number(d.numAno) !== ano) continue
    if (mes < 0 || mes > 11 || !Number.isInteger(mes))
      throw new Error('Mês inválido na base de despesas')

    const valor = Number(String(d.vlrLiquido).replace(',', '.'))

    if (!Number.isFinite(valor))
      throw new Error('Valor líquido inválido')

    if (!deputados.has(id)) {
      deputados.set(id, {
        id,
        nome: d.txNomeParlamentar,
        partido: d.sgPartido,
        uf: d.sgUF,
        valores: Array(12).fill(0),
        registros: Array(12).fill(0)
      })
    }

    const deputado = deputados.get(id)
    deputado.valores[mes] += Math.round(valor * 100)
    deputado.registros[mes]++
  }

  if (!deputados.size) throw new Error(`Nenhum parlamentar encontrado: ${ano}`)

  return {
    ano,
    atualizadoEm: new Date().toISOString(),
    deputados: [...deputados.values()]
  }
}

const ranking = []

for (const ano of anos.sort((a, b) => b - a)) {
  if (!Number.isInteger(ano) || ano < 2008 || ano > anoAtual)
    throw new Error(`Ano inválido: ${ano}`)

  console.log(`Processando despesas de ${ano}...`)
  ranking.push(await gerarRanking(ano))
}

await mkdir('public/data', { recursive: true })
await writeFile('public/data/ranking.json', JSON.stringify(ranking))

console.log('Ranking gerado com sucesso.')
