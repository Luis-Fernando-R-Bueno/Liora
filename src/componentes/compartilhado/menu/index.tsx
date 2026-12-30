import { NavLink, useLocation } from 'react-router-dom'
import './styles.css'

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Painel',
    path: '/painel',
    end: true,
  },
  {
    id: 'gastos',
    label: 'Gastos',
    path: '/gastos',
  },
  {
    id: 'historico',
    label: 'Histórico',
    path: '/historico',
  },
  {
    id: 'configuracoes',
    label: 'Configurações',
    path: '/configuracoes',
  },
]

function getCurrentMenuIndex(pathname: string) {
  const exactIndex = NAV_ITEMS.findIndex((item) => item.path === pathname)

  if (exactIndex !== -1) {
    return exactIndex
  }

  if (pathname.startsWith('/configuracoes')) {
    return NAV_ITEMS.findIndex((item) => item.path === '/configuracoes')
  }

  return -1
}

function Menu() {
  const location = useLocation()
  const currentMenuIndex = getCurrentMenuIndex(location.pathname)

  return (
    <header className="menu">
      <nav className="menu__nav" aria-label="Navegação principal">
        {NAV_ITEMS.map(({ id, label, path, end }, index) => (
          <NavLink
            key={id}
            className={({ isActive }) =>
              isActive ? 'menu__item menu__item--active' : 'menu__item'
            }
            to={path}
            state={{
              menuTransition: {
                fromIndex: currentMenuIndex,
                toIndex: index,
              },
            }}
            end={end}
            aria-label={label}
            title={label}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export default Menu
