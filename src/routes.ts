import {
  LayoutDashboard, Scale, FileText, Vote, Users, Landmark,
  ChartPie, Wallet, ChartNoAxesColumn, Flag, BookOpen, Info,
  Receipt
} from 'lucide-react'

export const routeGroups = [
  {
    title: 'Leis',
    routes: [
      { path: '/', title: 'Começo', icon: LayoutDashboard },
      { path: '/leis', title: 'Leis aprovadas', icon: Scale },
      { path: '/projetos', title: 'Ideias em discussão', icon: FileText },
      { path: '/votacoes', title: 'Como eles votaram', icon: Vote }
    ]
  },
  {
    title: 'Políticos e dinheiro',
    routes: [
      { path: '/parlamentares', title: 'Deputados', icon: Users },
      { path: '/senadores', title: 'Senadores', icon: Landmark },
      { path: '/bolso', title: 'O que afeta seu bolso', icon: Receipt },
      { path: '/despesas/visao-geral', title: 'Gastos em gráficos', icon: ChartPie },
      { path: '/despesas', title: 'Gastos dos deputados', icon: Wallet },
      { path: '/comparador', title: 'Comparar deputados', icon: ChartNoAxesColumn },
      { path: '/partidos', title: 'Partidos', icon: Flag }
    ]
  },
  {
    title: 'Ajuda',
    routes: [
      { path: '/glossario', title: 'Palavras difíceis', icon: BookOpen },
      { path: '/sobre', title: 'Sobre o projeto', icon: Info }
    ]
  }
]

export const routes = routeGroups.flatMap(group => group.routes)