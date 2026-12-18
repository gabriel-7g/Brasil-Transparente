import type { Lei } from '../types/lei'

const base = 'https://www2.camara.leg.br/legin/fed'

export const leis: Lei[] = [
  {
    id: 'lei-15580-2026',
    tipo: 'Lei ordinária',
    numero: 15580,
    ano: 2026,
    titulo: 'Combate à violência e ao racismo contra as mulheres',
    tema: 'Direitos humanos',
    resumo: 'Institui uma mobilização nacional anual de prevenção e enfrentamento da violência e do racismo contra as mulheres, realizada entre 20 de novembro e 10 de dezembro.',
    dataNorma: '2026-12-09',
    dataPublicacao: '2026-12-10',
    vigencia: 'Na data da publicação, conforme o artigo 11.',
    projeto: { id: 2593723, nome: 'PL 6222/2025' },
    fonte: `${base}/lei/2026/lei-15580-9-dezembro-2026-800452-norma-pl.html`,
    textoOficial: `${base}/lei/2026/lei-15580-9-dezembro-2026-800452-publicacaooriginal-182462-pl.html`
  },
  {
    id: 'lei-15570-2026',
    tipo: 'Lei ordinária',
    numero: 15570,
    ano: 2026,
    titulo: 'Compartilhamento de postes e infraestrutura',
    tema: 'Telecomunicações',
    resumo: 'Estabelece regras para o compartilhamento da infraestrutura aérea das distribuidoras de energia elétrica com empresas de telecomunicações.',
    dataNorma: '2026-12-04',
    dataPublicacao: '2026-12-07',
    vigencia: 'Após 180 dias da publicação oficial, conforme o artigo 17.',
    projeto: { id: 2617269, nome: 'PL 3220/2019' },
    fonte: `${base}/lei/2026/lei-15570-4-dezembro-2026-800383-norma-pl.html`,
    textoOficial: `${base}/lei/2026/lei-15570-4-dezembro-2026-800383-publicacaooriginal-182346-pl.html`
  },
  {
    id: 'lc-239-2026',
    tipo: 'Lei complementar',
    numero: 239,
    ano: 2026,
    titulo: 'Alterações nas regras de gestão fiscal',
    tema: 'Economia',
    resumo: 'Modifica normas fiscais e orçamentárias federais, incluindo instrumentos de gestão das despesas públicas e mecanismos de controle fiscal.',
    dataNorma: '2026-11-24',
    dataPublicacao: '2026-11-24',
    projeto: { id: 2655570, nome: 'PLP 299/2026' },
    fonte: `${base}/leicom/2026/leicomplementar-239-24-novembro-2026-800224-norma-pl.html`,
    textoOficial: `${base}/leicom/2026/leicomplementar-239-24-novembro-2026-800224-publicacaooriginal-182117-pl.html`
  },
  {
    id: 'lei-15100-2025',
    tipo: 'Lei ordinária',
    numero: 15100,
    ano: 2025,
    titulo: 'Uso de celulares nas escolas',
    tema: 'Educação',
    resumo: 'Disciplina a utilização de aparelhos eletrônicos portáteis pessoais por estudantes nas instituições públicas e privadas de educação básica.',
    dataNorma: '2025-01-13',
    dataPublicacao: '2025-01-14',
    projeto: { id: 945492, nome: 'PL 104/2015' },
    fonte: `${base}/lei/2025/lei-15100-13-janeiro-2025-796892-norma-pl.html`,
    textoOficial: `${base}/lei/2025/lei-15100-13-janeiro-2025-796892-publicacaooriginal-174094-pl.html`
  }
]

export const listarTemas = (lista: Lei[]) =>
  [...new Set(lista.map(lei => lei.tema))].sort()

export const listarAnos = (lista: Lei[]) =>
  [...new Set(lista.map(lei => lei.ano))].sort((a, b) => b - a)

export const formatarData = (data: string) =>
  data.split('-').reverse().join('/')

export const identificarLei = (lei: Lei) =>
  `${lei.tipo} nº ${lei.numero.toLocaleString('pt-BR')}/${lei.ano}`