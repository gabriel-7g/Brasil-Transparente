import { Outlet } from 'react-router'
import Sidebar from '../components/Sidebar/Sidebar'

export default function MainLayout() {
  return (
    <>
      <Sidebar />

      <div className="main-content">
        <Outlet />
      </div>
    </>
  )
}