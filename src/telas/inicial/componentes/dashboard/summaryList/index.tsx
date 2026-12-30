import type { SummaryItem } from '../../../../../types/gastos'
import { formatMonthLabel } from '../../../../../utils/dateUtils'
import { formatCurrency } from '../../../../../utils/formatCurrency'
import './styles.css'

// Quantos itens aparecem antes de rolar a lista (a altura está no styles.css).
const VISIBLE_ITEMS = 3

type Props = {
  items: SummaryItem[]
  type: 'category' | 'month'
}

function SummaryList({ items, type }: Props) {
  const word = type === 'month' ? 'Mês' : 'Categoria'
  const isScrollable = items.length > VISIBLE_ITEMS

  return (
    <section className="summary-list">
      <h2 className="visually-hidden">Resumo por {word.toLowerCase()}</h2>

      <div className="summary-list__heading" aria-hidden="true">
        <span className="summary-list__pill">Resumo por</span>
        <span className="summary-list__word">{word}</span>
      </div>

      {items.length > 0 ? (
        <ul
          className={
            isScrollable ? 'summary-list__items summary-list__items--scroll' : 'summary-list__items'
          }
          aria-label={`Resumo por ${word.toLowerCase()}`}
          // Permite rolar pelas setas do teclado.
          tabIndex={isScrollable ? 0 : undefined}
        >
          {items.map((item) => (
            <li className="summary-list__item" key={item.id}>
              <div className="summary-list__topline">
                <span className="summary-list__label">
                  {type === 'month' ? formatMonthLabel(item.label) : item.label}
                </span>
                <strong>{formatCurrency(item.total)}</strong>
              </div>
              <div className="summary-list__track" aria-hidden="true">
                <span
                  style={{
                    '--summary-color': item.color ?? 'var(--color-primary)',
                    width: `${Math.max(item.percent, 4)}%`,
                  }}
                />
              </div>
              <small>
                {item.count} {item.count === 1 ? 'lançamento' : 'lançamentos'}
              </small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="summary-list__empty">Sem gastos para resumir.</p>
      )}
    </section>
  )
}

export default SummaryList
