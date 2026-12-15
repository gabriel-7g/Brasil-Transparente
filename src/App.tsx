
import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import MainLayout from './layouts/MainLayout'
import PlaceholderPage from './pages/PlaceholderPage'
import DeputadosPage from './pages/DeputadosPage'
import DeputadoPerfil from './pages/DeputadoPerfil'
import ComparadorPage from './pages/ComparadorPage'
import DespesasPage from './pages/DespesasPage'
import { routes } from './routes'
import './App.css'

const paginas: Record<string, ReactNode> = {
  '/parlamentares': <DeputadosPage />,
  '/comparador': <ComparadorPage />,
  '/despesas': <DespesasPage />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          {routes.map(({ path, title }) => (
            <Route key={path} path={path}
              element={paginas[path] ?? <PlaceholderPage title={title} />}
            />
          ))}

          <Route path="/parlamentares/:id" element={<DeputadoPerfil />} />

          <Route path="*" element={
            <main className="page-content">
              <h1>Página não encontrada</h1>
            </main>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
