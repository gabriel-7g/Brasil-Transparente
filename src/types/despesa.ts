export interface Despesa {
  ano: number
  mes: number
  tipoDespesa: string
  codDocumento: number
  tipoDocumento: string
  dataDocumento: string | null
  numDocumento: string
  valorDocumento: number
  valorLiquido: number
  valorGlosa: number
  nomeFornecedor: string
  cnpjCpfFornecedor: string | null
  urlDocumento: string | null
}