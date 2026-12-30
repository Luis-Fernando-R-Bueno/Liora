import { useState } from 'react'
import EstadoVazio from '../../componentes/compartilhado/estadoVazio'
import type { HistoricalMonth } from '../../types/gastos'
import { formatMonthLabel } from '../../utils/dateUtils'
import { formatCurrency } from '../../utils/formatCurrency'
import './styles.css'

type Props = {
  months: HistoricalMonth[]
  onOpenMonth: (monthKey: string) => void
}

function sortCategoriesByTotal(categories: HistoricalMonth['categories']) {
  return Object.values(categories).sort((a, b) => b.total - a.total)
}

function Historico({ months, onOpenMonth }: Props) {
  const [openMonthId, setOpenMonthId] = useState<string | null>(null)

  return (
    <section className="historico" aria-label="Histórico mensal">
      <section className="historico__section">
        {months.length > 0 ? (
          <h2>Meses anteriores</h2>
        ) : (
          <EstadoVazio tipo="historico" />
        )}

        <div className="historico__cards">
          {months.map((month, index) => {
            const isOpen = openMonthId === month.id

            return (
              <article
                className={isOpen ? 'historico__card historico__card--aberto' : 'historico__card'}
                key={month.id}
              >
                <button
                  className="historico__cabecalho"
                  type="button"
                  onClick={() => setOpenMonthId(isOpen ? null : month.id)}
                  aria-expanded={isOpen}
                  aria-controls={`mes-${month.id}`}
                >
                  <span className="historico__avatar">{months.length - index}</span>
                  <strong className="historico__titulo">{formatMonthLabel(month.label)}</strong>
                  <span className="historico__total">{formatCurrency(month.total)}</span>
                  <span className="historico__seta" aria-hidden="true" />
                </button>

                <div className="historico__dobra" id={`mes-${month.id}`} inert={!isOpen}>
                  <div className="historico__dobra-interna">
                    <div className="historico__conteudo">
                      <div className="historico__detalhes">
                        <p>
                          {month.count} {month.count === 1 ? 'lançamento' : 'lançamentos'}
                        </p>
                        <ul>
                          {sortCategoriesByTotal(month.categories).map((category) => (
                            <li key={category.id}>
                              <span>{category.label}</span>
                              <span>{formatCurrency(category.total)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="historico__acoes">
                        <button type="button" onClick={() => onOpenMonth(month.id)}>
                          Ver no painel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </section>
  )
}

export default Historico
