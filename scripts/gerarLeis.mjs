import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = 'https://dadosabertos.camara.leg.br/api/v2'
const arquivo = 'public/data/leis.json'
const DIAS_PADRAO = 45
const LIMITE_POR_EXECUCAO = 200
const CONCORRENCIA = 4

const normalizar = texto =>
  String(texto ?? '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase()

const esperar = ms => new Promise(resolve => setTimeout(resolve, ms))

async function consultar(caminho, tentativas = 4) {
  let ultimo

  for (let i = 0; i < tentativas; i++) {
    try {
      const resposta = await fetch(`${API}${caminho}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(30000)
      })

      if (resposta.status === 429 || resposta.status >= 500)
        throw new Error(`HTTP ${resposta.status}`)

      if (!resposta.ok)
        throw Object.assign(new Error(`HTTP ${resposta.status}`), { fatal: true })

      return await resposta.json()
    } catch (erro) {
      ultimo = erro
      if (erro.fatal) break
      await esperar(1500 * 2 ** i)
    }
  }

  throw new Error(`Falha em ${caminho}: ${ultimo?.message}`)
}

async function paginar(caminho) {
  const registros = []

  for (let pagina = 1; pagina <= 20; pagina++) {
    const separador = caminho.includes('?') ? '&' : '?'
    const { dados, links = [] } =
      await consultar(`${caminho}${separador}itens=100&pagina=${pagina}`)

    if (!Array.isArray(dados)) throw new Error('Listagem inválida')

    registros.push(...dados)
    if (!links.some(link => link.rel === 'next')) break
  }

  return registros
}

/**
 * Lê textos como "Transformado na Lei Ordinária 14.133/2021" ou
 * "Transformada na Lei nº 15.100, de 13/01/2025".
 * Retorna null quando o texto não permite identificar a norma.
 */
export function extrairNorma(texto) {
  const padrao = /transformad[oa]\s+(?:na|em)\s+(lei\s+complementar|lei\s+ordin[aá]ria|lei)\s*(?:n[ºo°.]*\s*)?(\d{1,3}(?:\.\d{3})*|\d+)\s*(?:\/\s*(\d{4})|,?\s*de\s+(\d{1,2})\/(\d{1,2})\/(\d{4}))?/i
  const achado = String(texto ?? '').match(padrao)

  if (!achado) return null

  const [, rotulo, bruto, anoBarra, dia, mes, anoData] = achado
  const numero = Number(bruto.replace(/\./g, ''))
  const ano = Number(anoBarra ?? anoData)

  if (!Number.isSafeInteger(numero) || numero <= 0) return null
  if (!Number.isInteger(ano) || ano < 1988) return null

  return {
    complementar: /complementar/i.test(rotulo),
    numero,
    ano,
    dataNorma: dia
      ? `${anoData}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
      : null
  }
}

function resumir(ementa) {
  const texto = String(ementa ?? '').replace(/\s+/g, ' ').trim()
  if (!texto) return 'Ementa não disponível.'
  return texto
}

function titular(ementa) {
  const texto = resumir(ementa)
  if (texto.length <= 110) return texto

  const corte = texto.slice(0, 110)
  return `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[,;:\s]+$/, '')}…`
}

async function montarLei(proposicao) {
  const { dados: detalhes } = await consultar(`/proposicoes/${proposicao.id}`)
  const status = detalhes?.statusProposicao ?? {}

  let norma = extrairNorma(
    [status.despacho, status.descricaoTramitacao, status.descricaoSituacao]
      .filter(Boolean).join(' | ')
  )

  if (!norma) {
    const { dados: tramitacoes } =
      await consultar(`/proposicoes/${proposicao.id}/tramitacoes`)

    for (const item of [...(tramitacoes ?? [])].reverse()) {
      norma = extrairNorma(`${item.despacho ?? ''} ${item.descricaoTramitacao ?? ''}`)
      if (norma) break
    }
  }

  if (!norma) return { motivo: 'sem-norma', proposicao }

  let tema = 'Não classificado'

  try {
    const { dados: temas } = await consultar(`/proposicoes/${proposicao.id}/temas`)
    if (temas?.[0]?.tema) tema = temas[0].tema
  } catch {
    // o tema é complementar; a lei continua válida sem ele
  }

  const dataTramitacao = String(status.dataHora ?? '').slice(0, 10)
  const dataPublicacao = /^\d{4}-\d{2}-\d{2}$/.test(dataTramitacao)
    ? dataTramitacao
    : norma.dataNorma

  if (!dataPublicacao) return { motivo: 'sem-data', proposicao }

  const prefixo = norma.complementar ? 'lc' : 'lei'

  return {
    lei: {
      id: `${prefixo}-${norma.numero}-${norma.ano}`,
      tipo: norma.complementar ? 'Lei complementar' : 'Lei ordinária',
      numero: norma.numero,
      ano: norma.ano,
      titulo: titular(detalhes.ementa),
      tema,
      resumo: resumir(detalhes.ementa),
      dataNorma: norma.dataNorma ?? dataPublicacao,
      dataPublicacao,
      projeto: {
        id: proposicao.id,
        nome: `${detalhes.siglaTipo} ${detalhes.numero}/${detalhes.ano}`
      },
      fonte: `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${proposicao.id}`,
      origem: 'automatica'
    }
  }
}

async function emLotes(itens, tamanho, funcao) {
  const resultados = []

  for (let i = 0; i < itens.length; i += tamanho) {
    const lote = itens.slice(i, i + tamanho)
    resultados.push(...await Promise.all(lote.map(funcao)))
  }

  return resultados
}

async function lerAtual() {
  try {
    const json = JSON.parse(await readFile(arquivo, 'utf-8'))
    if (!Array.isArray(json.leis)) throw new Error('formato inválido')
    return json
  } catch (erro) {
    if (erro.code === 'ENOENT') return { leis: [] }
    throw new Error(`Não foi possível ler ${arquivo}: ${erro.message}`)
  }
}

function argumento(nome) {
  const item = process.argv.find(a => a.startsWith(`--${nome}=`))
  return item?.split('=')[1]
}

async function principal() {
  const dias = Number(argumento('dias') ?? DIAS_PADRAO)
  const fim = new Date()
  const inicio = new Date(fim.getTime() - dias * 86400000)
  const dia = data => data.toISOString().slice(0, 10)

  const atual = await lerAtual()
  const existentes = new Map(atual.leis.map(lei => [lei.id, lei]))

  const { dados: situacoes } = await consultar('/referencias/situacoesProposicao')
  const situacao = (situacoes ?? []).find(s =>
    normalizar(s.nome ?? s.descricao).includes('transformado em norma juridica')
  )

  if (!situacao)
    throw new Error('Situação "Transformado em Norma Jurídica" não encontrada')

  const candidatas = await paginar(
    `/proposicoes?codSituacao=${situacao.cod}` +
    `&dataInicio=${dia(inicio)}&dataFim=${dia(fim)}` +
    '&ordem=DESC&ordenarPor=id'
  )

  console.log(`${candidatas.length} proposições transformadas em norma desde ${dia(inicio)}`)

  // projetos já ligados a uma lei curada à mão não precisam ser reprocessados
  const jaCuradas = new Set(
    atual.leis.filter(l => l.origem !== 'automatica').map(l => l.projeto?.id)
  )

  const pendentes = candidatas
    .filter(p => !jaCuradas.has(p.id))
    .slice(0, LIMITE_POR_EXECUCAO)

  const resultados = await emLotes(pendentes, CONCORRENCIA, async proposicao => {
    try {
      return await montarLei(proposicao)
    } catch (erro) {
      return { motivo: 'erro', proposicao, mensagem: erro.message }
    }
  })

  const erros = resultados.filter(r => r.motivo === 'erro')
  const semNorma = resultados.filter(r => r.motivo === 'sem-norma')

  // se a maioria falhou, é problema de fonte: não sobrescreve nada
  if (pendentes.length && erros.length / pendentes.length > 0.5)
    throw new Error(`Muitas falhas (${erros.length}/${pendentes.length}): ${erros[0].mensagem}`)

  let adicionadas = 0
  let atualizadas = 0

  for (const { lei } of resultados) {
    if (!lei) continue

    const anterior = existentes.get(lei.id)

    // leis curadas manualmente nunca são sobrescritas
    if (anterior && anterior.origem !== 'automatica') continue

    if (anterior) atualizadas++
    else adicionadas++

    existentes.set(lei.id, lei)
  }

  const leis = [...existentes.values()].sort((a, b) =>
    b.dataPublicacao.localeCompare(a.dataPublicacao) || b.numero - a.numero
  )

  const mudou = JSON.stringify(leis) !== JSON.stringify(atual.leis)

  console.log(
    `adicionadas: ${adicionadas} | reprocessadas: ${atualizadas} | ` +
    `sem número de norma identificável: ${semNorma.length} | erros: ${erros.length}`
  )

  for (const item of semNorma.slice(0, 5))
    console.log(`  sem norma identificável: proposição ${item.proposicao.id}`)

  if (!mudou) {
    console.log('Nenhuma alteração. Arquivo mantido.')
    return
  }

  await mkdir('public/data', { recursive: true })
  await writeFile(`${arquivo}.tmp`, JSON.stringify({
    geradoEm: new Date().toISOString(),
    fonte: 'Câmara dos Deputados',
    leis
  }, null, 2))
  await rename(`${arquivo}.tmp`, arquivo)

  console.log(`${arquivo} atualizado com ${leis.length} leis.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  principal().catch(erro => {
    console.error(erro.message)
    process.exit(1)
  })
}