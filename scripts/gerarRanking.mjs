
import { mkdir, writeFile, readdir, rename } from 'node:fs/promises'
import { unzipSync } from 'fflate'
import { parse } from 'csv-parse/sync'

const pasta = 'public/data/ranking'
const anoAtual = new Date().getFullYear()

const campos = [
  'ideCadastro', 'txNomeParlamentar', 'sgPartido',
  'sgUF', 'numAno', 'numMes', 'vlrLiquido'
]

async function salvarJSON(arquivo, dados) {
  const destino = `${pasta}/${arquivo}`
  await writeFile(`${destino}.tmp`, JSON.stringify(dados))
  await rename(`${destino}.tmp`, destino)
}

async function gerarRanking(ano) {
  const url = `https://www.camara.leg.br/cotas/Ano-${ano}.csv.zip`

  const response = await fetch(url, {
    signal: AbortSignal.timeout(180000)
  })

  if (!response.ok)
    throw new Error(`Erro HTTP ${response.status}`)

  const arquivos = unzipSync(new Uint8Array(await response.arrayBuffer()))
  const arquivo = Object.keys(arquivos).find(a => a.toLowerCase().endsWith('.csv'))

  if (!arquivo) throw new Error('Arquivo de despesas não encontrado')

  const csv = new TextDecoder('utf-8').decode(arquivos[arquivo])
  const deputados = new Map()

  let semIdentificador = 0
  let invalidos = 0
  let processados = 0

  parse(csv, {
    bom: true,
    delimiter: ';',
    skip_empty_lines: true,
    columns: colunas => {
      const nomes = colunas.map(c => c.trim())

      if (!campos.every(c => nomes.includes(c)))
        throw new Error('Estrutura inesperada no arquivo oficial')

      return nomes
    },

    on_record: d => {
      const id = Number(d.ideCadastro)
      const mes = Number(d.numMes)
      const bruto = d.vlrLiquido.trim().replace(',', '.')
      const valor = Number(bruto)

      if (!Number.isSafeInteger(id) || id <= 0) {
        semIdentificador++
        return null
      }

      if (
        Number(d.numAno) !== ano ||
        !Number.isInteger(mes) || mes < 1 || mes > 12 ||
        !/^-?\d+(\.\d{1,2})?$/.test(bruto) ||
        !Number.isFinite(valor)
      ) {
        invalidos++
        return null
      }

      if (!deputados.has(id)) {
        deputados.set(id, {
          id,
          nome: d.txNomeParlamentar.trim() || 'Nome não informado',
          vinculos: new Map()
        })
      }

      const deputado = deputados.get(id)
      const partido = d.sgPartido.trim() || 'Não informado'
      const uf = d.sgUF.trim() || 'Não informada'
      const chave = JSON.stringify([partido, uf])

      if (!deputado.vinculos.has(chave)) {
        deputado.vinculos.set(chave, {
          partido,
          uf,
          valores: Array(12).fill(0),
          registros: Array(12).fill(0)
        })
      }

      const vinculo = deputado.vinculos.get(chave)

      vinculo.valores[mes - 1] += Math.round(valor * 100)
      vinculo.registros[mes - 1]++

      processados++

      return null
    }
  })

  const dados = [...deputados.values()].map(d => ({
    ...d,
    vinculos: [...d.vinculos.values()]
  }))

  if (!dados.length)
    throw new Error('Nenhum parlamentar válido encontrado')

  await salvarJSON(`ranking-${ano}.json`, {
    ano,
    atualizadoEm: new Date().toISOString(),
    processados,
    semIdentificador,
    invalidos,
    deputados: dados
  })

  console.log(`${ano}: ${dados.length} parlamentares`)
  console.log(`Registros processados: ${processados}`)
  console.log(`Sem identificador válido: ${semIdentificador}`)
  console.log(`Registros inválidos: ${invalidos}`)
}

await mkdir(pasta, { recursive: true })

const anos = process.argv.length > 2
  ? [...new Set(process.argv.slice(2).map(Number))]
  : Array.from({ length: anoAtual - 2007 }, (_, i) => anoAtual - i)

if (anos.some(a => !Number.isInteger(a) || a < 2008 || a > anoAtual))
  throw new Error('Ano inválido')

for (const ano of anos) {
  console.log(`Processando ${ano}...`)

  try {
    await gerarRanking(ano)
  } catch (erro) {
    console.error(`Falha em ${ano}: ${erro.message}`)
    process.exitCode = 1
  }
}

const arquivos = await readdir(pasta)

const disponiveis = arquivos
  .filter(a => /^ranking-\d{4}\.json$/.test(a))
  .map(a => Number(a.match(/\d{4}/)[0]))
  .sort((a, b) => b - a)

await salvarJSON('anos.json', disponiveis)

console.log('Anos disponíveis:', disponiveis.join(', '))
