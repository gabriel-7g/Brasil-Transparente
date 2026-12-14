
import { BrowserRouter, Routes, Route } from 'react-router'
import MainLayout from './layouts/MainLayout'
import PlaceholderPage from './pages/PlaceholderPage'
import DeputadosPage from './pages/DeputadosPage'
import DeputadoPerfil from './pages/DeputadoPerfil'
import { routes } from './routes'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          {routes.map(({ path, title }) => (
            <Route key={path} path={path} element={
              path === '/parlamentares'
                ? <DeputadosPage />
                : <PlaceholderPage title={title} />
            } />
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
