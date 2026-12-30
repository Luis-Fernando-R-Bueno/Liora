import EstadoVazio from '../../../../../componentes/compartilhado/estadoVazio'
import type { ExpenseWithCategory } from '../../../../../types/gastos'
import { formatDate } from '../../../../../utils/dateUtils'
import { formatCurrency } from '../../../../../utils/formatCurrency'
import './styles.css'

function RecentExpenses({ expenses }: { expenses: ExpenseWithCategory[] }) {
  return (
    <section className="recent-expenses">
      <div className="section-heading">
        <h2>Gastos recentes</h2>
      </div>

      {expenses.length > 0 ? (
        <ul className="recent-expenses__list">
          {expenses.map((expense) => (
            <li className="recent-expenses__item" key={expense.id}>
              <span
                className="category-dot"
                style={{ '--category-color': expense.category.cor }}
                aria-hidden="true"
              />
              <div className="recent-expenses__main">
                <strong>{expense.category.nome}</strong>
                <span>{formatDate(expense.date)}</span>
              </div>
              <b>{formatCurrency(expense.value)}</b>
            </li>
          ))}
        </ul>
      ) : (
        <EstadoVazio tipo="gastosRecentes" />
      )}
    </section>
  )
}

export default RecentExpenses
