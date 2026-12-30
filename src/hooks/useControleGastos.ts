import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  loadCategories,
  loadExpenses,
  loadMonthlySalary,
  saveCategories,
  saveExpenses,
  saveMonthlySalary,
} from '../servicos/storageService'
import type {
  Category,
  Dashboard,
  Expense,
  ExpenseFilters,
  ExpenseInput,
} from '../types/gastos'
import { createBackup, mergeBackup } from '../utils/backup'
import { getCategoryColor } from '../utils/categoryColors'
import { createId } from '../utils/createId'
import {
  compareExpensesByDate,
  getCurrentMonthKey,
  getMonthKey,
  toInputDate,
} from '../utils/dateUtils'
import {
  aggregateByCategory,
  aggregateByMonth,
  aggregateHistoricalMonths,
  calculateMonthlyAverage,
} from '../utils/expenseSummary'
import { formatCurrency, fromCents, parseCurrencyInput, toCents } from '../utils/formatCurrency'
import { normalizeText } from '../utils/normalizeText'

// Categoria de fallback para gastos cujo categoryId não existe mais (ex.:
// categoria excluída). Instância única e estável — evita recriar um objeto
// novo a cada renderização para cada gasto órfão.
const UNCATEGORIZED_CATEGORY: Category = {
  id: 'sem-categoria',
  nome: 'Sem categoria',
  cor: getCategoryColor('Sem categoria'),
  ativa: false,
}

const STORAGE_ERROR_MESSAGE =
  'Não foi possível salvar os dados neste navegador. O espaço de armazenamento pode estar cheio ou indisponível (ex.: modo de navegação privada) — suas últimas alterações podem não ter sido salvas.'

export function useControleGastos(dashboardMonthKey = getCurrentMonthKey()) {
  const [categories, setCategories] = useState<Category[]>(loadCategories)
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)
  const [monthlySalary, setMonthlySalary] = useState(loadMonthlySalary)
  // Um registro por item: o sucesso de um não pode esconder a falha de outro.
  const [failedSaves, setFailedSaves] = useState({
    categories: false,
    expenses: false,
    salary: false,
  })
  const storageError = Object.values(failedSaves).some(Boolean) ? STORAGE_ERROR_MESSAGE : ''

  useEffect(() => {
    const success = saveCategories(categories)
    // Adiado para fora do corpo síncrono do efeito: o próprio efeito já
    // sincroniza `categories` com o localStorage (um sistema externo); o
    // aviso de falha é uma reação a esse resultado, não parte da mesma
    // sincronização.
    queueMicrotask(() => setFailedSaves((current) => ({ ...current, categories: !success })))
  }, [categories])

  useEffect(() => {
    const success = saveExpenses(expenses)
    queueMicrotask(() => setFailedSaves((current) => ({ ...current, expenses: !success })))
  }, [expenses])

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )

  const expensesWithCategory = useMemo(
    () =>
      expenses
        .map((expense) => ({
          ...expense,
          category: categoryMap.get(expense.categoryId) ?? UNCATEGORIZED_CATEGORY,
        }))
        .sort(compareExpensesByDate),
    [categoryMap, expenses],
  )

  const dashboard = useMemo((): Dashboard => {
    const selectedMonth = dashboardMonthKey || getCurrentMonthKey()
    const today = toInputDate()
    const currentMonthExpenses = expensesWithCategory.filter(
      (expense) => getMonthKey(expense.date) === selectedMonth,
    )
    const recentExpenses = expensesWithCategory.filter(
      (expense) =>
        getMonthKey(expense.date) === selectedMonth && String(expense.date) <= today,
    )
    const categorySummary = aggregateByCategory(currentMonthExpenses)
    const allMonthSummary = aggregateByMonth(expensesWithCategory)
    const averageMonthlyTotal = calculateMonthlyAverage(allMonthSummary, getCurrentMonthKey())
    const monthSummary = allMonthSummary.slice(0, 8)
    const totalMonth = fromCents(
      currentMonthExpenses.reduce((sum, expense) => sum + toCents(expense.value), 0),
    )

    return {
      totalMonth,
      countMonth: currentMonthExpenses.length,
      averageMonthlyTotal,
      topCategory: categorySummary[0] ?? null,
      recentExpenses: recentExpenses.slice(0, 5),
      categorySummary,
      monthSummary,
      selectedMonth,
    }
  }, [dashboardMonthKey, expensesWithCategory])

  const historicalMonths = useMemo(
    () => aggregateHistoricalMonths(expensesWithCategory),
    [expensesWithCategory],
  )

  const addExpense = useCallback((expenseData: ExpenseInput) => {
    const value = fromCents(toCents(parseCurrencyInput(expenseData.value)))

    if (!expenseData.date || !expenseData.categoryId || !Number.isFinite(value) || value <= 0) {
      return false
    }

    const now = new Date().toISOString()
    const newExpense = {
      id: createId('gasto'),
      date: expenseData.date,
      categoryId: expenseData.categoryId,
      value,
      description: '',
      createdAt: now,
      updatedAt: now,
    }

    setExpenses((currentExpenses) => [newExpense, ...currentExpenses])
    return true
  }, [])

  const updateExpense = useCallback((expenseId: string, expenseData: ExpenseInput) => {
    const value = fromCents(toCents(parseCurrencyInput(expenseData.value)))

    if (!expenseData.date || !expenseData.categoryId || !Number.isFinite(value) || value <= 0) {
      return false
    }

    setExpenses((currentExpenses) =>
      currentExpenses.map((expense) =>
        expense.id === expenseId
          ? {
              ...expense,
              date: expenseData.date,
              categoryId: expenseData.categoryId,
              value,
              updatedAt: new Date().toISOString(),
            }
          : expense,
      ),
    )
    return true
  }, [])

  const deleteExpense = useCallback((expenseId: string) => {
    setExpenses((currentExpenses) =>
      currentExpenses.filter((expense) => expense.id !== expenseId),
    )
  }, [])

  const updateMonthlySalary = useCallback((value: number) => {
    const success = saveMonthlySalary(value)
    setMonthlySalary(value)
    setFailedSaves((current) => ({ ...current, salary: !success }))
    return success
  }, [])

  const exportRecords = useCallback(
    () => createBackup({ categories, expenses, monthlySalary }),
    [categories, expenses, monthlySalary],
  )

  const importRecords = useCallback(
    (data: unknown) => {
      const merged = mergeBackup(data, { categories, expenses, monthlySalary })

      setCategories(merged.categories)
      setExpenses(merged.expenses)

      if (merged.result.salaryRestored) {
        updateMonthlySalary(merged.monthlySalary)
      }

      return merged.result
    },
    [categories, expenses, monthlySalary, updateMonthlySalary],
  )

  const addCategory = useCallback((categoryName: string) => {
    const cleanName = categoryName.trim()

    if (!cleanName) {
      return false
    }

    const exists = categories.some(
      (category) => normalizeText(category.nome) === normalizeText(cleanName),
    )

    if (exists) {
      return false
    }

    setCategories((currentCategories) => [
      ...currentCategories,
      {
        id: createId('categoria'),
        nome: cleanName,
        cor: getCategoryColor(cleanName, currentCategories.length),
        ativa: true,
        createdAt: new Date().toISOString(),
      },
    ])

    return true
  }, [categories])

  const updateCategory = useCallback((categoryId: string, categoryName: string) => {
    const cleanName = categoryName.trim()

    if (!cleanName) {
      return false
    }

    const exists = categories.some(
      (category) =>
        category.id !== categoryId && normalizeText(category.nome) === normalizeText(cleanName),
    )

    if (exists) {
      return false
    }

    setCategories((currentCategories) =>
      currentCategories.map((category) =>
        category.id === categoryId
          ? { ...category, nome: cleanName, cor: getCategoryColor(cleanName) }
          : category,
      ),
    )

    return true
  }, [categories])

  const toggleCategoryStatus = useCallback((categoryId: string) => {
    setCategories((currentCategories) =>
      currentCategories.map((category) =>
        category.id === categoryId ? { ...category, ativa: !category.ativa } : category,
      ),
    )
  }, [])

  const removeCategory = useCallback((categoryId: string) => {
    const categoryIsUsed = expenses.some((expense) => expense.categoryId === categoryId)

    if (categoryIsUsed) {
      setCategories((currentCategories) =>
        currentCategories.map((category) =>
          category.id === categoryId ? { ...category, ativa: false } : category,
        ),
      )
      return 'inactive'
    }

    setCategories((currentCategories) =>
      currentCategories.filter((category) => category.id !== categoryId),
    )
    return 'removed'
  }, [expenses])

  const filterExpenses = useCallback(
    ({ search, categoryId, monthKey }: ExpenseFilters) => {
      const normalizedSearch = normalizeText(search)

      return expensesWithCategory.filter((expense) => {
        const matchesCategory = categoryId === 'todos' || expense.categoryId === categoryId
        const matchesMonth = !monthKey || getMonthKey(expense.date) === monthKey
        const searchableText = normalizeText(
          [
            expense.category.nome,
            expense.value,
            formatCurrency(expense.value),
          ].join(' '),
        )
        const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch)

        return matchesCategory && matchesMonth && matchesSearch
      })
    },
    [expensesWithCategory],
  )

  return {
    categories,
    expenses: expensesWithCategory,
    dashboard,
    historicalMonths,
    monthlySalary,
    storageError,
    addExpense,
    updateExpense,
    deleteExpense,
    exportRecords,
    addCategory,
    updateCategory,
    toggleCategoryStatus,
    removeCategory,
    filterExpenses,
    importRecords,
    updateMonthlySalary,
  }
}
