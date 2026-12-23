import {
  LayoutDashboard, Scale, FileText, Vote, Users, Landmark,
  ChartPie, Wallet, ChartNoAxesColumn, Flag, BookOpen, Info,
  Receipt
} from 'lucide-react'

export const routeGroups = [
  {
    title: 'Acompanhamento legislativo',
    routes: [
      { path: '/', title: 'Visão geral', icon: LayoutDashboard },
      { path: '/leis', title: 'Leis publicadas', icon: Scale },
      { path: '/projetos', title: 'Projetos e tramitação', icon: FileText },
      { path: '/votacoes', title: 'Votações parlamentares', icon: Vote }
    ]
  },
  {
    title: 'Transparência pública',
    routes: [
      { path: '/parlamentares', title: 'Deputados federais', icon: Users },
      { path: '/senadores', title: 'Senadores', icon: Landmark },
      { path: '/bolso', title: 'Mexe no bolso', icon: Receipt },
      { path: '/despesas/visao-geral', title: 'Painel de despesas', icon: ChartPie },
      { path: '/despesas', title: 'Despesas públicas', icon: Wallet },
      { path: '/comparador', title: 'Comparador', icon: ChartNoAxesColumn },
      { path: '/partidos', title: 'Partidos políticos', icon: Flag }
    ]
  },
  {
    title: 'Informação',
    routes: [
      { path: '/glossario', title: 'Glossário político', icon: BookOpen },
      { path: '/sobre', title: 'Sobre o projeto', icon: Info }
    ]
  }
]

export const routes = routeGroups.flatMap(group => group.routes)