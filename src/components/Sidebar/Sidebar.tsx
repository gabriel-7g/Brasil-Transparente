
import { useState } from 'react'
import { Landmark, Menu, X } from 'lucide-react'
import { NavLink } from 'react-router'
import { routeGroups } from '../../routes'
import './sidebar.css'

export default function Sidebar() {
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <div className="mobile-bar">
        <button type="button"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls="sidebar"
          onClick={() => setAberto(valor => !valor)}>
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
          {routeGroups.map(group => (
            <section className="sidebar-group" key={group.title}
              aria-label={group.title}>
              <small>{group.title}</small>

              {group.routes.map(({ path, title, icon: Icon }) => (
                <NavLink key={path} to={path}
                  end={path === '/' || path === '/despesas'}
                  onClick={() => setAberto(false)}>
                  <Icon size={20} />
                  {title}
                </NavLink>
              ))}
            </section>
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
