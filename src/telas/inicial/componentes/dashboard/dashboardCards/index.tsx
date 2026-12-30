import type { Dashboard } from '../../../../../types/gastos'
import { formatCurrency } from '../../../../../utils/formatCurrency'
import './styles.css'

type Props = {
  dashboard: Dashboard & { salaryRemaining: number }
}

function DashboardCards({ dashboard }: Props) {
  const cards = [
    {
      id: 'total',
      label: 'Total do mês',
      value: formatCurrency(dashboard.totalMonth),
    },
    {
      id: 'count',
      label: 'Sobra do salário',
      value: formatCurrency(dashboard.salaryRemaining),
    },
    {
      id: 'top',
      label: 'Maior categoria',
      value: dashboard.topCategory?.label ?? 'Sem dados',
      detail: dashboard.topCategory ? formatCurrency(dashboard.topCategory.total) : undefined,
      categoryColor: dashboard.topCategory?.color,
    },
    {
      id: 'average',
      label: 'Média mensal',
      value: formatCurrency(dashboard.averageMonthlyTotal),
    },
  ]

  return (
    <section className="dashboard-cards" aria-label="Resumo financeiro">
      {cards.map(({ id, label, value, detail, categoryColor }) => {
        const valueClassName =
          id === 'top'
            ? 'dashboard-card__value dashboard-card__value--text'
            : 'dashboard-card__value dashboard-card__value--number'

        return (
          <article
            className="dashboard-card"
            key={id}
            style={categoryColor ? { '--category-color': categoryColor } : undefined}
          >
            <div className="dashboard-card__content">
              <span>{label}</span>
              {categoryColor ? (
                <strong className="category-badge dashboard-card__category">
                  {value}
                </strong>
              ) : (
                <strong className={valueClassName}>{value}</strong>
              )}
              {detail ? <small>{detail}</small> : null}
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default DashboardCards
