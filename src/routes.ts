import {
  LayoutDashboard, Users, Wallet,
  ChartNoAxesColumn, Vote, Info
} from 'lucide-react'

export const routes = [
  { path: '/', title: 'Visão geral', icon: LayoutDashboard },
  { path: '/parlamentares', title: 'Parlamentares', icon: Users },
  { path: '/despesas', title: 'Despesas públicas', icon: Wallet },
  { path: '/comparador', title: 'Comparador', icon: ChartNoAxesColumn },
  { path: '/votacoes', title: 'Votações', icon: Vote },
  { path: '/sobre', title: 'Sobre o projeto', icon: Info }
]