export interface VinculoRanking {
  partido: string
  uf: string
  valores: number[]
  registros: number[]
}

export interface ParlamentarRanking {
  id: number
  nome: string
  vinculos: VinculoRanking[]
}

export interface Ranking {
  ano: number
  atualizadoEm: string
  processados: number
  semIdentificador: number
  invalidos: number
  deputados: ParlamentarRanking[]
}
