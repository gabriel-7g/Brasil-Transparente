type Registro = Record<string, unknown>

export interface AtividadeSenado {
  id: string
  identificacao: string
  descricao: string
  data: string
  autoria?: string
  voto?: string
  url?: string
}

// Usa o proxy do Vite (/senado-api) para evitar CORS no navegador.
const BASE_URL = '/senado-api'

const objeto = (valor: unknown): Registro =>
  valor && typeof valor === 'object' && !Array.isArray(valor)
    ? valor as Registro : {}

const texto = (valor: unknown) =>
  typeof valor === 'string' || typeof valor === 'number'
    ? String(valor).trim() : ''

const lista = (valor: unknown): Registro[] =>
  Array.isArray(valor) ? valor.map(objeto)
    : valor && typeof valor === 'object' ? [objeto(valor)] : []

async function consultar(
  recurso: string,
  parametros: Record<string, string>,
  signal?: AbortSignal
): Promise<Registro[]> {
  const busca = new URLSearchParams(parametros)

  const resposta = await fetch(
    `${BASE_URL}/${recurso}?${busca}`,
    { headers: { Accept: 'application/json' }, signal }
  )

  if (!resposta.ok)
    throw new Error(`Erro na API do Senado (${resposta.status})`)

  const json: unknown = await resposta.json()

  if (!Array.isArray(json))
    throw new Error('Formato de resposta não reconhecido')

  return json.map(objeto)
}

export async function getProposicoesSenador(
  id: string, ano: number, signal?: AbortSignal
): Promise<AtividadeSenado[]> {
  const registros = await consultar('processo', {
    codigoParlamentarAutor: id,
    ano: String(ano)
  }, signal)

  return registros.map((p, i) => {
    const codigo = texto(p.id ?? p.idProcesso)

    return {
      id: codigo || `registro-${i}`,
      identificacao: texto(p.identificacao) || 'Proposição não identificada',
      descricao: texto(p.ementa) || 'Ementa não disponibilizada.',
      data: texto(p.dataApresentacao),
      autoria: texto(p.autoria),
      url: /^\d+$/.test(codigo)
        ? `${BASE_URL}/processo/${codigo}.json` : undefined
    }
  }).sort((a, b) => b.data.localeCompare(a.data))
}

export async function getVotacoesSenador(
  id: string, ano: number, signal?: AbortSignal
): Promise<AtividadeSenado[]> {
  const parametros = {
    codigoParlamentar: id,
    dataInicio: `${ano}-01-01`,
    dataFim: `${ano}-12-31`
  }

  const registros = await consultar('votacao', parametros, signal)

  return registros.map((v, i) => {
    const votos = lista(v.votos ?? v.votosParlamentares ?? v.votoParlamentar)

    const individual = votos.find(item =>
      texto(item.codigoParlamentar ??
        objeto(item.identificacaoParlamentar).codigoParlamentar) === id
    )

    const direto = texto(v.codigoParlamentar) === id ? v : undefined
    const registro = individual ?? direto

    const voto = registro
      ? texto(registro.siglaVoto ?? registro.siglaVotoParlamentar ??
        registro.descricaoVoto ?? registro.voto)
      : ''

    const secreta = ['s', 'sim', 'true'].includes(
      texto(v.secreta ?? v.indicadorVotacaoSecreta ??
        v.indicadorSecreta).toLowerCase()
    ) || v.secreta === true

    const sessao = texto(v.codigoSessao)

    return {
      id: texto(v.codigoSessaoVotacao) || `votacao-${i}`,
      identificacao: texto(v.identificacao) || 'Votação legislativa',
      descricao: texto(v.descricaoVotacao) || 'Descrição não disponibilizada.',
      data: texto(v.dataSessao ?? v.dataVotacao),
      voto: secreta
        ? 'Votação secreta — direção não divulgada'
        : voto || 'Voto individual não identificado',
      url: /^\d+$/.test(sessao)
        ? `${BASE_URL}/votacao?codigoSessao=${sessao}`
        : `${BASE_URL}/votacao?${new URLSearchParams(parametros)}`
    }
  }).sort((a, b) => b.data.localeCompare(a.data))
}