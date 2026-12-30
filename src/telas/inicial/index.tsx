import { useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Menu from '../../componentes/compartilhado/menu'
import { MonthField } from '../../componentes/compartilhado/calendarField'
import DashboardCards from './componentes/dashboard/dashboardCards'
import RecentExpenses from './componentes/dashboard/recentExpenses'
import SummaryList from './componentes/dashboard/summaryList'
import Gastos from './componentes/gastos'
import { useControleGastos } from '../../hooks/useControleGastos'
import Configuracoes from '../configuracoes'
import Historico from '../historico'
import { getCurrentMonthKey, shiftMonthKey } from '../../utils/dateUtils'
import { fromCents, toCents } from '../../utils/formatCurrency'
import './styles.css'

const INITIAL_FILTERS = {
  search: '',
  categoryId: 'todos',
  monthKey: '',
}

const MONTHLY_SALARY_KEY = 'controle-gastos:salario-mensal'
const MENU_ROUTE_ORDER = ['/painel', '/gastos', '/historico', '/configuracoes']

function loadMonthlySalary() {
  try {
    return Number(localStorage.getItem(MONTHLY_SALARY_KEY)) || 0
  } catch {
    return 0
  }
}

function saveMonthlySalary(value) {
  localStorage.setItem(MONTHLY_SALARY_KEY, String(Number(value) || 0))
}

function getMenuRouteIndex(pathname) {
  return MENU_ROUTE_ORDER.indexOf(pathname)
}

function getMenuAnimationDirection(location) {
  const currentMenuIndex = getMenuRouteIndex(location.pathname)
  const menuTransition = location.state?.menuTransition

  if (
    currentMenuIndex === -1 ||
    !menuTransition ||
    menuTransition.toIndex !== currentMenuIndex ||
    menuTransition.fromIndex === menuTransition.toIndex
  ) {
    return 'none'
  }

  return menuTransition.toIndex > menuTransition.fromIndex ? 'forward' : 'backward'
}

function Inicial() {
  const location = useLocation()
  const navigate = useNavigate()
  const [dashboardMonthKey, setDashboardMonthKey] = useState(getCurrentMonthKey)
  const {
    addCategory,
    addExpense,
    categories,
    dashboard,
    deleteExpense,
    expenses,
    filterExpenses,
    historicalMonths,
    removeCategory,
    storageError,
    toggleCategoryStatus,
    updateCategory,
    updateExpense,
  } = useControleGastos(dashboardMonthKey)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [monthlySalary, setMonthlySalary] = useState(loadMonthlySalary)
  const menuAnimationDirection = getMenuAnimationDirection(location)

  const filteredExpenses = useMemo(
    () => filterExpenses(filters),
    [filterExpenses, filters],
  )

  const dashboardWithSalary = useMemo(
    () => ({
      ...dashboard,
      monthlySalary,
      salaryRemaining: fromCents(toCents(monthlySalary) - toCents(dashboard.totalMonth)),
    }),
    [dashboard, monthlySalary],
  )

  function handleUpdateMonthlySalary(value) {
    setMonthlySalary(value)
    saveMonthlySalary(value)
  }

  function handleFilterChange(field, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [field]: value,
    }))
  }

  function handleShiftDashboardMonth(offset) {
    setDashboardMonthKey((currentMonthKey) => shiftMonthKey(currentMonthKey, offset))
  }

  function openDashboardMonth(monthKey) {
    setDashboardMonthKey(monthKey)
    navigate('/painel')
  }

  function renderMenuView(title, element) {
    const animationClass =
      menuAnimationDirection === 'none'
        ? ''
        : ` pagina-inicial__route-transition--${menuAnimationDirection}`

    return (
      <div
        className={`pagina-inicial__route-transition${animationClass}`}
        key={location.pathname}
      >
        <h1 className="title">{title}</h1>
        {element}
      </div>
    )
  }

  return (
    <div className="pagina-inicial">
      <Menu />

      <main className="pagina-inicial__main">
        {storageError ? (
          <p className="pagina-inicial__storage-error" role="alert">
            {storageError}
          </p>
        ) : null}

        <Routes>
          <Route path="/" element={<Navigate to="/painel" replace />} />

          <Route
            path="/painel"
            element={renderMenuView(
              'Painel',
              <section className="pagina-inicial__view" aria-label="Painel mensal">
                <div className="pagina-inicial__dashboard-toolbar">
                  <button
                    className="action-button pagina-inicial__month-nav"
                    type="button"
                    onClick={() => handleShiftDashboardMonth(-1)}
                    aria-label="Mês anterior"
                    title="Mês anterior"
                  >
                    Anterior
                  </button>

                  <MonthField
                    label=""
                    expenses={expenses}
                    value={dashboardMonthKey}
                    onChange={setDashboardMonthKey}
                  />

                  <button
                    className="action-button pagina-inicial__month-nav"
                    type="button"
                    onClick={() => handleShiftDashboardMonth(1)}
                    aria-label="Próximo mês"
                    title="Próximo mês"
                  >
                    Próximo
                  </button>
                </div>

                <DashboardCards dashboard={dashboardWithSalary} />

                <RecentExpenses expenses={dashboard.recentExpenses} />

                <div className="pagina-inicial__summary-grid">
                  <SummaryList
                    items={dashboard.categorySummary}
                    title="Resumo por categoria"
                    type="category"
                  />
                  <SummaryList
                    items={dashboard.monthSummary}
                    title="Resumo por mês"
                    type="month"
                  />
                </div>
              </section>
            )}
          />

          <Route
            path="/gastos"
            element={renderMenuView(
              'Gastos',
              <section className="pagina-inicial__view" aria-label="Histórico de gastos">
                <Gastos
                  categories={categories}
                  expenses={expenses}
                  filteredExpenses={filteredExpenses}
                  filters={filters}
                  onAddExpense={addExpense}
                  onClearFilters={() => setFilters({ ...INITIAL_FILTERS, search: filters.search })}
                  onDeleteExpense={deleteExpense}
                  onFilterChange={handleFilterChange}
                  onUpdateExpense={updateExpense}
                />
              </section>
            )}
          />

          <Route
            path="/historico"
            element={renderMenuView(
              'Histórico',
              <Historico
                months={historicalMonths}
                onOpenMonth={openDashboardMonth}
              />
            )}
          />

          <Route
            path="/configuracoes"
            element={renderMenuView(
              'Configurações',
              <Configuracoes
                categories={categories}
                monthlySalary={monthlySalary}
                onAddCategory={addCategory}
                onRemoveCategory={removeCategory}
                onToggleCategory={toggleCategoryStatus}
                onUpdateCategory={updateCategory}
                onUpdateMonthlySalary={handleUpdateMonthlySalary}
              />
            )}
          />

          <Route
            path="/configuracoes/categorias"
            element={<Navigate to="/configuracoes" replace />}
          />

          <Route path="*" element={<Navigate to="/painel" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default Inicial
