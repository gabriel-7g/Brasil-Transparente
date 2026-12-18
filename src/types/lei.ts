export interface Lei {
  id: string
  tipo: 'Lei ordinária' | 'Lei complementar'
  numero: number
  ano: number
  titulo: string
  tema: string
  resumo: string
  dataNorma: string
  dataPublicacao: string
  vigencia?: string
  projeto: {
    id: number
    nome: string
  }
  fonte: string
  textoOficial?: string
  origem?: 'curada' | 'automatica'
}

export interface LeisPublicadas {
  geradoEm: string
  fonte: string
  leis: Lei[]
}