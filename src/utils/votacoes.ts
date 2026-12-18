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


const ORGAOS: Record<string, string> = {
  PLEN: 'Plenário da Câmara',
  CCJC: 'Comissão de Constituição e Justiça e de Cidadania',
  CFT: 'Comissão de Finanças e Tributação',
  CE: 'Comissão de Educação',
  CSAUDE: 'Comissão de Saúde',
  CSPCCO: 'Comissão de Segurança Pública e Combate ao Crime Organizado',
  CTUR: 'Comissão de Turismo',
  CPASF: 'Comissão de Previdência, Assistência Social, Infância, Adolescência e Família',
  CMULHER: 'Comissão de Defesa dos Direitos da Mulher',
  CDC: 'Comissão de Defesa do Consumidor',
  CAPADR: 'Comissão de Agricultura, Pecuária, Abastecimento e Desenvolvimento Rural',
  CTRAB: 'Comissão de Trabalho',
  CCOM: 'Comissão de Comunicação',
  CDEICS: 'Comissão de Desenvolvimento Econômico, Indústria, Comércio e Serviços',
  CINDRE: 'Comissão de Integração Nacional e Desenvolvimento Regional',
  CREDN: 'Comissão de Relações Exteriores e de Defesa Nacional',
  CDU: 'Comissão de Desenvolvimento Urbano',
  CMADS: 'Comissão de Meio Ambiente e Desenvolvimento Sustentável',
  CPD: 'Comissão de Defesa dos Direitos das Pessoas com Deficiência',
  CIDOSO: 'Comissão de Defesa dos Direitos da Pessoa Idosa',
  CCULT: 'Comissão de Cultura',
  CESPO: 'Comissão do Esporte',
  CME: 'Comissão de Minas e Energia',
  CVT: 'Comissão de Viação e Transportes',
  CDHMIR: 'Comissão de Direitos Humanos, Minorias e Igualdade Racial',
  CLP: 'Comissão de Legislação Participativa',
  CPOVOS: 'Comissão dos Povos Originários e Tradicionais'
}

export function nomeOrgao(sigla?: string | null) {
  if (!sigla) return 'Câmara dos Deputados'

  return ORGAOS[sigla.trim().toUpperCase()] ?? `Órgão da Câmara (${sigla})`
}

const TIPOS_DE_ITEM: [string, string, string][] = [
  ['requerimento', 'Requerimento',
    'Pedido feito por deputados, por exemplo para acelerar um projeto, realizar uma audiência ou pedir informações.'],
  ['parecer', 'Parecer',
    'Opinião técnica do relator sobre um projeto. A comissão vota se aceita ou não essa opinião.'],
  ['redacao final', 'Redação final',
    'Versão final do texto de um projeto, ajustada antes de seguir para a próxima etapa.'],
  ['destaque', 'Destaque',
    'Votação separada de um trecho específico de um projeto.'],
  ['substitutivo', 'Substitutivo',
    'Novo texto que propõe substituir o projeto original.'],
  ['emenda', 'Emenda',
    'Proposta de mudança no texto de um projeto.'],
  ['medida provisoria', 'Medida provisória',
    'Norma editada pelo Presidente da República com força de lei, que precisa ser votada pelo Congresso.'],
  ['projeto', 'Projeto',
    'Proposta de lei em discussão.']
]

export function tipoDoItem(descricao?: string | null) {
  const texto = normalizar(descricao ?? '')
  const achado = TIPOS_DE_ITEM.find(([chave]) => texto.includes(chave))

  return achado ? { nome: achado[1], explicacao: achado[2] } : null
}

export function resumoResultado(aprovacao?: number | null) {
  if (aprovacao === 1) return { texto: 'Aprovada', classe: 'aprovada' }
  if (aprovacao === 0) return { texto: 'Não aprovada', classe: 'rejeitada' }

  return { texto: 'Resultado não informado', classe: 'neutra' }
}

export function idDaUri(uri?: string | null) {
  const id = Number(uri?.match(/\/(\d+)\/?$/)?.[1])

  return Number.isSafeInteger(id) && id > 0 ? id : 0
}