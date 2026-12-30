import { useState } from 'react'
import ExpenseFilters from './expenseFilters'
import ExpenseForm from './expenseForm'
import ExpenseList from './expenseList'
import type {
  Category,
  ExpenseFilters as Filters,
  ExpenseInput,
  ExpenseWithCategory,
} from '../../../../types/gastos'

type Props = {
  categories: Category[]
  expenses: ExpenseWithCategory[]
  filteredExpenses: ExpenseWithCategory[]
  filters: Filters
  onAddExpense: (expense: ExpenseInput) => boolean
  onClearFilters: () => void
  onDeleteExpense: (id: string) => void
  onFilterChange: (field: keyof Filters, value: string) => void
  onUpdateExpense: (id: string, expense: ExpenseInput) => boolean
}

function Gastos({
  categories,
  expenses,
  filteredExpenses,
  filters,
  onAddExpense,
  onClearFilters,
  onDeleteExpense,
  onFilterChange,
  onUpdateExpense,
}: Props) {
  // null = fechado; { expense: null } = novo gasto; { expense } = edição.
  const [form, setForm] = useState<{ expense: ExpenseWithCategory | null } | null>(null)

  return (
    <>
      <ExpenseFilters
        categories={categories}
        filters={filters}
        onAdd={() => setForm({ expense: null })}
        onChange={onFilterChange}
        onClear={onClearFilters}
      />

      <ExpenseList
        expenses={filteredExpenses}
        hasAnyExpense={expenses.length > 0}
        onDeleteExpense={onDeleteExpense}
        onEditExpense={(expense) => setForm({ expense })}
      />

      {form ? (
        <ExpenseForm
          categories={categories}
          editingExpense={form.expense}
          expenses={expenses}
          onAddExpense={onAddExpense}
          onClose={() => setForm(null)}
          onUpdateExpense={onUpdateExpense}
        />
      ) : null}
    </>
  )
}

export default Gastos
