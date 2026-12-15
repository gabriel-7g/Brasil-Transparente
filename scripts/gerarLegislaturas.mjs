import { mkdir, writeFile } from 'node:fs/promises'

const API_URL = 'https://dadosabertos.camara.leg.br/api/v2'
const headers = { Accept: 'application/json' }

async function gerarLegislatura(id) {
  const registros = new Map()
  let pagina = 1

  while (true) {
    const response = await fetch(
      `${API_URL}/deputados?idLegislatura=${id}&itens=100&pagina=${pagina}`,
      { headers, signal: AbortSignal.timeout(60000) }
    )

    if (!response.ok)
      throw new Error(`Erro HTTP ${response.status} na legislatura ${id}`)

    const { dados, links } = await response.json()

    for (const d of dados) {
      const deputado = {
        id: d.id,
        nome: d.nome?.trim() || 'Nome não informado',
        siglaPartido: d.siglaPartido || 'Não informado',
        siglaUf: d.siglaUf || 'Não informada',
        urlFoto: d.urlFoto || '',
        email: d.email ?? null
      }

      registros.set(JSON.stringify(deputado), deputado)
    }

    if (!links.some(link => link.rel === 'next')) break
    pagina++
  }

  const deputados = [...registros.values()]

  if (!deputados.length)
    throw new Error(`Nenhum registro na legislatura ${id}`)

  await writeFile(
    `public/data/legislatura-${id}.json`,
    JSON.stringify(deputados)
  )

  console.log(`Legislatura ${id}: ${deputados.length} registros processados`)
}

await mkdir('public/data', { recursive: true })

const legislaturas = process.argv.length > 2
  ? process.argv.slice(2).map(Number)
  : Array.from({ length: 7 }, (_, i) => 57 - i)

for (const id of legislaturas) {
  if (!Number.isInteger(id) || id < 51 || id > 57)
    throw new Error(`Legislatura inválida: ${id}`)

  console.log(`Processando legislatura ${id}...`)
  await gerarLegislatura(id)
}

console.log('Processamento concluído.')
