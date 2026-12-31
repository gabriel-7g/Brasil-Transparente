export type Orientacao =
  'Esquerda' | 'Centro' | 'Direita' | 'Não classificado'

export type Casa = 'camara' | 'senado'

export const orientacoes: Orientacao[] = [
  'Esquerda', 'Centro', 'Direita', 'Não classificado'
]

export const fontePartidos =
  'https://inesc.org.br/wp-content/uploads/2024/08/eleicoes-2024-candidaturas-unicas-duplas.pdf#page=6'

const grupos = {
  Esquerda: [
    'CIDADANIA', 'MOBILIZA', 'PCB', 'PCDOB', 'PCO', 'PDT',
    'PSB', 'PSOL', 'PSTU', 'PT', 'PV', 'REDE', 'UP'
  ],
  Centro: [
    'AVANTE', 'MDB', 'PSDB', 'SOLIDARIEDADE', 'SD'
  ],
  Direita: [
    'AGIR', 'DC', 'NOVO', 'PL', 'PMB', 'PODE', 'PODEMOS',
    'PP', 'PRD', 'PRTB', 'PSD', 'REPUBLICANOS', 'UNIAO'
  ]
}

const partidos = new Map<string, Orientacao>()

for (const [orientacao, siglas] of Object.entries(grupos)) {
  for (const sigla of siglas)
    partidos.set(sigla, orientacao as Orientacao)
}

export function orientacaoPartido(sigla?: string | null): Orientacao {
  const chave = (sigla ?? '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').trim().toUpperCase()

  return partidos.get(chave) ?? 'Não classificado'
}

interface Declaracao {
  orientacao: Orientacao
  data: string
  fonte: string
}

const declaracoes: Partial<Record<string, Declaracao>> = {
  'camara:220582': {
    orientacao: 'Esquerda',
    data: '13/03/2024',
    fonte: 'https://escriba.camara.leg.br/escriba-servicosweb/html/72051'
  },
  'camara:209787': {
    orientacao: 'Direita',
    data: '11/06/2025',
    fonte: 'https://www.camara.leg.br/internet/SitaqWeb/TextoHTML.asp?Data=11%2F06%2F2025&dtHoraQuarto=19%3A08&dtHorarioQuarto=19%3A08&etapa=5&nuDiscurso=1&nuInsercao=1&nuOrador=1&nuQuarto=4423790&nuSessao=103.2025&sgFaseSessao=OD&txApelido=Nikolas+Ferreira&txEtapa=&txFaseSessao=Ordem+do+Dia&txTipoSessao=Ordin%C3%A1ria+-+CD'
  },
  'senado:5976': {
    orientacao: 'Direita',
    data: '16/06/2023',
    fonte: 'https://www25.senado.leg.br/web/atividade/pronunciamentos/-/p/pronunciamento/498341'
  },
  'senado:475': {
    orientacao: 'Centro',
    data: '06/10/2026',
    fonte: 'https://www25.senado.leg.br/web/atividade/pronunciamentos/-/p/pronunciamento/524254'
  }
}

export function declaracaoParlamentar(casa: Casa, id: string | number) {
  return declaracoes[`${casa}:${id}`]
}

export function orientacaoParlamentar(
  casa: Casa, id: string | number
): Orientacao {
  return declaracaoParlamentar(casa, id)?.orientacao ?? 'Não classificado'
}

export const coresOrientacao = {
  Esquerda: { fundo: 'var(--color-danger-soft)', texto: 'var(--color-danger-text)' },
  Centro: { fundo: 'var(--color-warning-soft)', texto: 'var(--color-warning-text)' },
  Direita: { fundo: 'var(--color-info-soft)', texto: 'var(--color-info-text)' },
  'Não classificado': { fundo: 'var(--color-surface-3)', texto: 'var(--color-text-2)' }
}