import { useState } from 'react'
import ExpenseFilters from './expenseFilters'
import ExpenseForm from './expenseForm'
import ExpenseList from './expenseList'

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
}) {
  // null = fechado; { expense: null } = novo gasto; { expense } = edição.
  const [form, setForm] = useState(null)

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
