
import { Landmark } from 'lucide-react'
import { NavLink } from 'react-router'
import { routes } from '../../routes'
import './Sidebar.css'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Landmark size={28} />
        <h2>Brasil <span>Transparente</span></h2>
      </div>

      <nav aria-label="Menu principal">
        <small>MENU PRINCIPAL</small>

        {routes.map(({ path, title, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'}>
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
  )
}
