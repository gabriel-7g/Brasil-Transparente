export interface LinkAPI {
  rel: string
  href: string
}

export interface RespostaAPI<T> {
  dados: T
  links: LinkAPI[]
}

export interface Pagina<T> {
  dados: T[]
  pagina: number
  temProxima: boolean
  temAnterior: boolean
}

export interface Proposicao {
  id: number
  uri: string
  siglaTipo: string
  codTipo?: number | null
  numero: number
  ano: number
  ementa: string | null
}

export interface Tramitacao {
  dataHora: string | null
  sequencia?: number | null
  siglaOrgao?: string | null
  regime?: string | null
  descricaoTramitacao?: string | null
  descricaoSituacao?: string | null
  codSituacao?: number | null
  despacho?: string | null
  url?: string | null
}

export interface ProposicaoDetalhes extends Proposicao {
  dataApresentacao?: string | null
  statusProposicao?: Tramitacao | null
  descricaoTipo?: string | null
  ementaDetalhada?: string | null
  keywords?: string | null
  urlInteiroTeor?: string | null
  justificativa?: string | null
  urnFinal?: string | null
}

export interface AutorProposicao {
  uri?: string | null
  nome: string
  tipo?: string | null
  proponente?: number | null
  ordemAssinatura?: number | null
}

export interface TemaProposicao {
  codTema: number
  tema: string
}

export interface ReferenciaTema {
  cod: string | number
  nome?: string | null
  descricao?: string | null
  sigla?: string | null
}

export interface Votacao {
  id: string
  uri: string
  data: string | null
  dataHoraRegistro?: string | null
  siglaOrgao?: string | null
  uriOrgao?: string | null
  uriEvento?: string | null
  aprovacao?: number | null
  descricao?: string | null
  uriProposicaoObjeto?: string | null
}

export interface VotacaoDetalhes extends Votacao {
  proposicoesAfetadas?: Proposicao[] | null
  objetosPossiveis?: Proposicao[] | null
}

export interface DeputadoVoto {
  id: number
  nome: string | null
  siglaPartido?: string | null
  siglaUf?: string | null
  idLegislatura?: number | null
  urlFoto?: string | null
  uri?: string | null
}

export interface VotoParlamentar {
  tipoVoto: string
  dataRegistroVoto?: string | null
  deputado_: DeputadoVoto
}

export interface FiltrosProposicoes {
  pagina?: number
  itens?: number
  siglaTipo?: string
  ano?: number
  numero?: number
  keywords?: string
  codTema?: number
  codSituacao?: number
}

export interface FiltrosVotacoes {
  pagina?: number
  itens?: number
  dataInicio?: string
  dataFim?: string
  idProposicao?: number
  idOrgao?: number
}
