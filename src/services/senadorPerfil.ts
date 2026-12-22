type Lista<T> = T | T[] | null | undefined

interface Legislatura {
  NumeroLegislatura?: string
  DataInicio?: string
  DataFim?: string
}

interface Exercicio {
  CodigoExercicio?: string
  DataInicio?: string
  DataFim?: string
  DescricaoCausaAfastamento?: string
}

interface Suplente {
  CodigoParlamentar?: string
  NomeParlamentar?: string
  DescricaoParticipacao?: string
}

export interface MandatoSenador {
  CodigoMandato?: string
  UfParlamentar?: string
  DescricaoParticipacao?: string
  PrimeiraLegislaturaDoMandato?: Legislatura
  SegundaLegislaturaDoMandato?: Legislatura
  Exercicios?: { Exercicio?: Lista<Exercicio> }
  Suplentes?: { Suplente?: Lista<Suplente> }
}

export interface FiliacaoSenador {
  Partido?: {
    SiglaPartido?: string
    NomePartido?: string
  }
  DataFiliacao?: string
  DataDesfiliacao?: string
}

interface PerfilSenador {
  IdentificacaoParlamentar?: {
    CodigoParlamentar?: string
    NomeParlamentar?: string
    NomeCompletoParlamentar?: string
    SiglaPartidoParlamentar?: string
    UfParlamentar?: string
    UrlFotoParlamentar?: string
    EmailParlamentar?: string
  }
  DadosBasicosParlamentar?: {
    DataNascimento?: string
    Naturalidade?: string
    UfNaturalidade?: string
    EnderecoParlamentar?: string
  }
  Telefones?: {
    Telefone?: Lista<{
      NumeroTelefone?: string
      IndicadorFax?: string
    }>
  }
}

// Usa o proxy do Vite (/senado-api) para evitar CORS no navegador.
const BASE_URL = '/senado-api'

export function comoLista<T>(valor: Lista<T>): T[] {
  return Array.isArray(valor) ? valor : valor ? [valor] : []
}

async function consultar<T>(id: string, recurso = '', signal?: AbortSignal) {
  if (!/^\d+$/.test(id)) throw new Error('Identificador inválido')

  const resposta = await fetch(
    `${BASE_URL}/senador/${id}${recurso}.json`,
    { headers: { Accept: 'application/json' }, signal }
  )

  if (!resposta.ok)
    throw new Error(`Erro ao consultar o Senado (${resposta.status})`)

  return await resposta.json() as T
}

export async function getSenadorPerfil(id: string, signal?: AbortSignal) {
  const json = await consultar<{
    DetalheParlamentar?: { Parlamentar?: PerfilSenador }
  }>(id, '', signal)

  const perfil = json.DetalheParlamentar?.Parlamentar

  if (String(perfil?.IdentificacaoParlamentar?.CodigoParlamentar) !== id)
    throw new Error('Perfil inválido ou não encontrado')

  return perfil!
}

export async function getMandatosSenador(id: string, signal?: AbortSignal) {
  const json = await consultar<{
    MandatoParlamentar?: {
      Parlamentar?: {
        Mandatos?: { Mandato?: Lista<MandatoSenador> }
      }
    }
  }>(id, '/mandatos', signal)

  const parlamentar = json.MandatoParlamentar?.Parlamentar

  if (!parlamentar) throw new Error('Resposta de mandatos inválida')

  return comoLista(parlamentar.Mandatos?.Mandato).sort((a, b) =>
    (b.PrimeiraLegislaturaDoMandato?.DataInicio ?? '').localeCompare(
      a.PrimeiraLegislaturaDoMandato?.DataInicio ?? ''
    )
  )
}

export async function getFiliacoesSenador(id: string, signal?: AbortSignal) {
  const json = await consultar<{
    FiliacaoParlamentar?: {
      Parlamentar?: {
        Filiacoes?: { Filiacao?: Lista<FiliacaoSenador> }
      }
    }
  }>(id, '/filiacoes', signal)

  const parlamentar = json.FiliacaoParlamentar?.Parlamentar

  if (!parlamentar) throw new Error('Resposta de filiações inválida')

  return comoLista(parlamentar.Filiacoes?.Filiacao).sort((a, b) =>
    (b.DataFiliacao ?? '').localeCompare(a.DataFiliacao ?? '')
  )
}