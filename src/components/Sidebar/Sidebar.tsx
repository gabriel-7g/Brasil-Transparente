import { NavLink } from 'react-router'
import { Landmark } from 'lucide-react'
import { routeGroups } from '../../routes'
import './Sidebar.css'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Landmark size={24} className="sidebar-brand-icon" />
        <div className="sidebar-brand-text">
          <strong>Brasil</strong>
          <span>Transparente</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {routeGroups.map(grupo => (
          <div key={grupo.title} className="sidebar-group">
            <span className="sidebar-group-title">{grupo.title}</span>
            {grupo.routes.map(({ path, title, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end
                className={({ isActive }: { isActive: boolean }) =>
                  `sidebar-link${isActive ? ' active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{title}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}