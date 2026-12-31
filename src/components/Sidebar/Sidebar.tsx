import { useState } from 'react'
import { NavLink } from 'react-router'
import { Landmark, Menu, X } from 'lucide-react'
import { routeGroups } from '../../routes'
import './sidebar.css'

export default function Sidebar() {
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <div className="mobile-bar">
        <button
          type="button"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls="sidebar"
          onClick={() => setAberto(valor => !valor)}
        >
          {aberto ? <X size={24} /> : <Menu size={24} />}
        </button>
        <strong>Brasil Transparente</strong>
      </div>

      <aside id="sidebar" className={`sidebar ${aberto ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <Landmark size={28} />
          <strong>
            Brasil <span>Transparente</span>
          </strong>
        </div>

        <nav aria-label="Menu principal">
          {routeGroups.map(grupo => (
            <section
              key={grupo.title}
              className="sidebar-group"
              aria-label={grupo.title}
            >
              <small>{grupo.title}</small>

              {grupo.routes.map(({ path, title, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === '/' || path === '/despesas'}
                  onClick={() => setAberto(false)}
                >
                  <Icon size={18} />
                  <span>{title}</span>
                </NavLink>
              ))}
            </section>
          ))}
        </nav>

        <footer>Projeto independente · Dados públicos</footer>
      </aside>
    </>
  )
}