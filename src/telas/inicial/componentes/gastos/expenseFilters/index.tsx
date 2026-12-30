import { useMemo, useState } from 'react'
import Icone from '../../../../../componentes/compartilhado/icone'
import ModalFiltro from '../modalFiltro'
import SearchBar from '../searchBar'
import type { Category, ExpenseFilters as Filters } from '../../../../../types/gastos'
import { sortCategoriesByName } from '../../../../../utils/categoryUtils'
import { formatMonthLabel } from '../../../../../utils/dateUtils'
import './styles.css'

type Props = {
  categories: Category[]
  filters: Filters
  onAdd: () => void
  onChange: (field: keyof Filters, value: string) => void
  onClear: () => void
}

type ActiveFilter = {
  field: keyof Filters
  emptyValue: string
  label: string
  value: string
}

// Barra de pesquisa no modelo do winged-lion: novo gasto, busca e filtro.
function ExpenseFilters({ categories, filters, onAdd, onChange, onClear }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const sortedCategories = useMemo(() => sortCategoriesByName(categories), [categories])
  const activeFilters: ActiveFilter[] = [
    filters.categoryId !== 'todos' ? {
      field: 'categoryId' as const,
      emptyValue: 'todos',
      label: 'Categoria',
      value: categories.find((category) => category.id === filters.categoryId)?.nome ?? '-',
    } : null,
    filters.monthKey ? {
      field: 'monthKey' as const,
      emptyValue: '',
      label: 'Mês',
      value: formatMonthLabel(filters.monthKey),
    } : null,
  ].filter((filter) => filter !== null)

  return (
    <section className="expense-filters" aria-label="Pesquisa de gastos">
      <div className="expense-filters__bar" role="search">
        <button
          className="expense-filters__action expense-filters__add"
          type="button"
          title="Novo gasto"
          aria-label="Novo gasto"
          aria-haspopup="dialog"
          onClick={onAdd}
        >
          <Icone nome="adicionar" tamanho={20} />
        </button>

        <SearchBar value={filters.search} onChange={(value) => onChange('search', value)} />

        <button
          className="expense-filters__action expense-filters__button"
          type="button"
          title="Filtro"
          aria-label={activeFilters.length ? `Filtro, ${activeFilters.length} em uso` : 'Filtro'}
          aria-haspopup="dialog"
          onClick={() => setIsOpen(true)}
        >
          <Icone nome="filtrar" tamanho={20} />
          {activeFilters.length ? (
            <span className="expense-filters__count">{activeFilters.length}</span>
          ) : null}
        </button>
      </div>

      {activeFilters.length ? (
        <ul className="expense-filters__active" aria-label="Filtros em uso">
          {activeFilters.map(({ field, emptyValue, label, value }) => (
            <li className="expense-filters__tag" key={field}>
              <span>
                {label}: <strong>{value}</strong>
              </span>
              <button
                type="button"
                aria-label={`Remover filtro ${label}`}
                onClick={() => onChange(field, emptyValue)}
              >
                <Icone nome="fechar" tamanho={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {isOpen ? (
        <ModalFiltro
          categorias={sortedCategories}
          categoria={filters.categoryId}
          mes={filters.monthKey}
          aoMudarCategoria={(value) => onChange('categoryId', value)}
          aoMudarMes={(value) => onChange('monthKey', value)}
          aoLimpar={onClear}
          aoFechar={() => setIsOpen(false)}
        />
      ) : null}
    </section>
  )
}

export default ExpenseFilters
