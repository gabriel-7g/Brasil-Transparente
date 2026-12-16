export interface Senador {
  id: string
  nome: string
  nomeCompleto: string
  partido: string
  uf: string
  foto: string
  email: string
  participacao: string
}

export interface RegistroSenado {
  IdentificacaoParlamentar?: {
    CodigoParlamentar: string
    NomeParlamentar?: string
    NomeCompletoParlamentar?: string
    SiglaPartidoParlamentar?: string
    UfParlamentar?: string
    UrlFotoParlamentar?: string
    EmailParlamentar?: string
  }
  Mandato?: {
    DescricaoParticipacao?: string
    UfParlamentar?: string
  }
}

export interface RespostaSenado {
  ListaParlamentarEmExercicio: {
    Parlamentares: {
      Parlamentar: RegistroSenado[]
    }
  }
}
