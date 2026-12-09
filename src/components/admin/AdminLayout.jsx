import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from '../Icon'
import logo from '../../assets/skillspardha-logo.png'

const navigation = [
  {
    label: 'Main',
    items: [
      { label: 'Home', path: '/dashboard', icon: 'home' },
      { label: 'Courses', path: '/courses', icon: 'courses' },
      { label: 'Categories', path: '/categories', icon: 'categories' },
    ],
  },
  {
    label: 'Learning',
    items: [
      { label: 'Students', path: '/students', icon: 'students' },
      { label: 'Instructors', path: '/instructors', icon: 'instructors' },
      { label: 'Certificates', path: '/certificates', icon: 'certificates' },
      { label: 'Assessments', path: '/assessments', icon: 'dashboard' },
    ],
  },
  {
    label: 'Engagement',
    items: [
      { label: 'Live Sessions', path: '/sessions', icon: 'sessions' },
      { label: 'Workshops', path: '/workshops', icon: 'workshops' },
      { label: 'Messages', path: '/messages', icon: 'messages' },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { label: 'Analytics', path: '/analytics', icon: 'analytics' },
      { label: 'Reports', path: '/reports', icon: 'columnsOutline' },
      { label: 'Payments', path: '/payments', icon: 'wallet' },
      { label: 'Team & Roles', path: '/team-roles', icon: 'instructors' },
      { label: 'Settings', path: '/settings', icon: 'settings' },
    ],
  },
]

function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const location = useLocation()
  const currentPage = navigation.flatMap((group) => group.items).find((item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`))

  useEffect(() => {
    setIsMobileNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMobileNavOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className={`admin-shell${isCollapsed ? ' sidebar-collapsed' : ''}`}>
      {isMobileNavOpen && (
        <button
          aria-label="Close navigation"
          className="mobile-nav-backdrop is-visible"
          onClick={() => setIsMobileNavOpen(false)}
          type="button"
        />
      )}
      <aside className={`sidebar${isMobileNavOpen ? ' is-mobile-open' : ''}`}>
        <div className="sidebar-header">
          <NavLink className="brand" to="/dashboard" aria-label="Skillspardha home">
            <img alt="Skillspardha" className="brand-logo" src={logo} />
          </NavLink>
          <button
            aria-label={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            className="sidebar-collapse-button"
            onClick={() => setIsCollapsed((collapsed) => !collapsed)}
            type="button"
          >
            <Icon name={isCollapsed ? 'expand' : 'collapse'} />
          </button>
          <button
            aria-label="Close navigation"
            className="icon-button sidebar-close-button"
            onClick={() => setIsMobileNavOpen(false)}
            type="button"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="primary-nav">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              {group.label !== 'Main' && <p className="nav-group-label">{group.label}</p>}
              <div className="nav-group-items">
                {group.items.map((item) => (
                  <NavLink
                    className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
                    key={item.path}
                    title={isCollapsed ? item.label : undefined}
                    to={item.path}
                  >
                    <Icon name={item.icon} />
                    <span className="nav-item-label">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

      </aside>

      <div className="shell-content">
        <header className="topbar">
          <div className="topbar-leading">
            <button
              aria-label="Open navigation"
              className="icon-button mobile-menu-button"
              onClick={() => setIsMobileNavOpen(true)}
              type="button"
            >
              <Icon name="menu" size={21} />
            </button>
            <div>
              <h1 className="topbar-title">{currentPage?.label ?? 'Home'}</h1>
            </div>
          </div>
        </header>

        <main className="main-content" tabIndex="-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
