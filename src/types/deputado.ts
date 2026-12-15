export interface Deputado {
  id: number
  nome: string
  siglaPartido: string
  siglaUf: string
  urlFoto: string
  email: string | null
}
export interface DeputadoDetalhes {
  id: number
  nomeCivil: string
  dataNascimento: string | null
  municipioNascimento: string | null
  ufNascimento: string | null
  escolaridade: string | null
  ultimoStatus: Deputado & {
    situacao: string
    gabinete: {
      telefone: string | null
      email: string | null
    } | null
  }
}

export interface HistoricoParlamentar {
  dataHora: string | null
  data?: string | null
  nome: string | null
  siglaPartido: string | null
  siglaUf: string | null
  idLegislatura: number | null
  situacao: string | null
  condicaoEleitoral: string | null
  descricaoStatus: string | null
}