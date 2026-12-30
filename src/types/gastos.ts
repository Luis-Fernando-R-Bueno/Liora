export type Category = {
  id: string
  nome: string
  cor: string
  ativa: boolean
  createdAt?: string
}

export type Expense = {
  id: string
  date: string
  categoryId: string
  value: number
  description: string
  createdAt: string
  updatedAt: string
}

export type ExpenseWithCategory = Expense & {
  category: Category
}

export type ExpenseInput = {
  date: string
  categoryId: string
  value: string | number
}

export type ExpenseFilters = {
  search: string
  // 'todos' e '' significam sem filtro.
  categoryId: string
  monthKey: string
}

export type SummaryItem = {
  id: string
  label: string
  color?: string
  total: number
  count: number
  percent: number
}

export type HistoricalMonth = Omit<SummaryItem, 'percent' | 'color'> & {
  categories: Record<string, Omit<SummaryItem, 'percent'>>
  topCategory: Omit<SummaryItem, 'percent'> | null
}

export type Dashboard = {
  totalMonth: number
  countMonth: number
  averageMonthlyTotal: number
  topCategory: SummaryItem | null
  recentExpenses: ExpenseWithCategory[]
  categorySummary: SummaryItem[]
  monthSummary: SummaryItem[]
  selectedMonth: string
}

export type Backup = {
  type: 'controle-gastos-registros'
  version: number
  exportedAt: string
  monthlySalary: number
  categories: Pick<Category, 'id' | 'nome' | 'ativa'>[]
  expenses: Expense[]
  recordsCount: number
}

export type ImportResult = {
  importedCount: number
  skippedCount: number
  invalidCount: number
  totalCount: number
  categoriesChanged: boolean
  salaryRestored: boolean
}
