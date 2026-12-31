import { useEffect, useState } from 'react'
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

// Rolagem mínima, em px, para contar como subir ou descer (e não um tremor do dedo).
const ROLAGEM_MINIMA = 8

/** Aberto no topo da página e ao rolar para cima; fechado ao rolar para baixo. */
function useMenuAberto() {
  const [aberto, setAberto] = useState(() => window.scrollY <= ROLAGEM_MINIMA)

  useEffect(() => {
    let anterior = window.scrollY

    function atualizar() {
      // Sem o limite, o efeito elástico do fim da página contaria como subir.
      const fim = document.documentElement.scrollHeight - window.innerHeight
      const atual = Math.min(window.scrollY, fim)

      if (atual <= ROLAGEM_MINIMA) {
        setAberto(true)
        anterior = atual
      } else if (Math.abs(atual - anterior) >= ROLAGEM_MINIMA) {
        setAberto(atual < anterior)
        anterior = atual
      }
    }

    window.addEventListener('scroll', atualizar, { passive: true })
    return () => window.removeEventListener('scroll', atualizar)
  }, [])

  return aberto
}

function Menu() {
  const aberto = useMenuAberto()
  const location = useLocation()
  const currentMenuIndex = getCurrentMenuIndex(location.pathname)

  return (
    <header className={aberto ? 'menu' : 'menu menu--fechado'}>
      <div className="menu__barra">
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
      </div>
    </header>
  )
}

export default Menu
