export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const formatarData = (data?: string | null) =>
  data ? data.slice(0, 10).split('-').reverse().join('/') : 'Não informada'

export const resultadoVotacao = (aprovacao?: number | null) =>
  aprovacao === 1 ? 'Aprovado'
    : aprovacao === 0 ? 'Não aprovado'
      : 'Consultar resultado'

export function classeVoto(voto: string) {
  const valor = normalizar(voto.trim())

  if (['sim', 'favoravel'].includes(valor)) return 'voto-sim'
  if (['nao', 'contrario'].includes(valor)) return 'voto-nao'

  return 'voto-outros'
}

export function periodoMes(mes: string) {
  const [ano, numero] = mes.split('-').map(Number)
  const ultimoDia = new Date(ano, numero, 0).getDate()

  return {
    dataInicio: `${mes}-01`,
    dataFim: `${mes}-${ultimoDia}`
  }
}

export function mesAtual() {
  const data = new Date()

  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`
}
