
import { useState } from 'react'
import { Landmark, Menu, X } from 'lucide-react'
import { NavLink } from 'react-router'
import { routes } from '../../routes'
import './Sidebar.css'

export default function Sidebar() {
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <div className="mobile-bar">
        <button type="button"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls="sidebar"
          onClick={() => setAberto(!aberto)}>
          {aberto ? <X size={26} /> : <Menu size={26} />}
        </button>
        <strong>Brasil Transparente</strong>
      </div>

      <aside id="sidebar" className={`sidebar ${aberto ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <Landmark size={28} />
          <h2>Brasil <span>Transparente</span></h2>
        </div>

        <nav aria-label="Menu principal">
          <small>MENU PRINCIPAL</small>

          {routes.map(({ path, title, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'}
              onClick={() => setAberto(false)}>
              <Icon size={20} />
              {title}
            </NavLink>
          ))}
        </nav>

        <footer>
          <p>Brasil Transparente © 2026</p>
          <small>Projeto independente</small>
        </footer>
      </aside>
    </>
  )
}
