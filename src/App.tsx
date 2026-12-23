import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import MainLayout from './layouts/MainLayout'
import PlaceholderPage from './pages/PlaceholderPage'
import InicioPage from './pages/InicioPage'
import DeputadosPage from './pages/DeputadosPage'
import DeputadoPerfil from './pages/DeputadoPerfil'
import ComparadorPage from './pages/ComparadorPage'
import DespesasPage from './pages/DespesasPage'
import DashboardPage from './pages/DashboardPage'
import ProjetosPage from './pages/ProjetosPage'
import ProjetoDetalhesPage from './pages/ProjetoDetalhesPage'
import LeisPage from './pages/LeisPage'
import LeiDetalhesPage from './pages/LeiDetalhesPage'
import VotacoesPage from './pages/VotacoesPage'
import VotacaoDetalhesPage from './pages/VotacaoDetalhesPage'
import PartidosPage from './pages/PartidosPage'
import SenadoresPage from './pages/SenadoresPage'
import SenadorPerfil from './pages/SenadorPerfil'
import BolsoPage from './pages/BolsoPage'
import GlossarioPage from './pages/GlossarioPage'
import SobrePage from './pages/SobrePage'
import { routes } from './routes'
import './App.css'
import './styles/LegacyDark.css'

const paginas: Record<string, ReactNode> = {
  '/': <InicioPage />,
  '/parlamentares': <DeputadosPage />,
  '/senadores': <SenadoresPage />,
  '/bolso': <BolsoPage />,
  '/comparador': <ComparadorPage />,
  '/despesas': <DespesasPage />,
  '/despesas/visao-geral': <DashboardPage />,
  '/projetos': <ProjetosPage />,
  '/leis': <LeisPage />,
  '/votacoes': <VotacoesPage />,
  '/partidos': <PartidosPage />,
  '/glossario': <GlossarioPage />,
  '/sobre': <SobrePage />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          {routes.map(({ path, title }) => (
            <Route
              key={path}
              path={path}
              element={paginas[path] ?? <PlaceholderPage title={title} />}
            />
          ))}

          <Route path="/bolso" element={<BolsoPage />} />
          <Route path="/parlamentares/:id" element={<DeputadoPerfil />} />
          <Route path="/senadores/:id" element={<SenadorPerfil />} />
          <Route path="/projetos/:id" element={<ProjetoDetalhesPage />} />
          <Route path="/leis/:id" element={<LeiDetalhesPage />} />
          <Route path="/votacoes/:id" element={<VotacaoDetalhesPage />} />

          <Route
            path="*"
            element={
              <main className="page-content">
                <h1>Página não encontrada</h1>
              </main>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}