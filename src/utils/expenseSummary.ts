import type { ExpenseWithCategory, HistoricalMonth, SummaryItem } from '../types/gastos'
import { getCurrentMonthKey, getMonthKey } from './dateUtils'
import { fromCents, toCents } from './formatCurrency'

// Arredonda percentuais de forma que a soma dê exatamente 100 (método dos
// maiores restos): arredonda todos para baixo e distribui os pontos que
// faltam para os itens com a maior parte fracionária descartada.
export function distributeIntegerPercentages(values: number[]): number[] {
  const total = values.reduce((sum, value) => sum + value, 0)

  if (total <= 0) {
    return values.map(() => 0)
  }

  const exact = values.map((value) => (value / total) * 100)
  const base = exact.map((value) => Math.floor(value))
  const missingPoints = 100 - base.reduce((sum, value) => sum + value, 0)
  const byRemainderDesc = exact
    .map((value, index) => ({ index, remainder: value - base[index] }))
    .sort((a, b) => b.remainder - a.remainder)

  const result = [...base]

  for (let i = 0; i < missingPoints; i += 1) {
    result[byRemainderDesc[i % byRemainderDesc.length].index] += 1
  }

  return result
}

// Os totais são acumulados em centavos (inteiros) e só convertidos de volta
// para reais no fim de cada agregação, evitando que a soma de muitos
// valores decimais em ponto flutuante gere diferenças de centavos no total
// exibido (ex.: 0.1 + 0.2 !== 0.3 em JavaScript).
export function aggregateByCategory(expenses: ExpenseWithCategory[]): SummaryItem[] {
  const grouped = expenses.reduce((acc, expense) => {
    const key = expense.category.id

    if (!acc[key]) {
      acc[key] = {
        id: key,
        label: expense.category.nome,
        color: expense.category.cor,
        totalCents: 0,
        count: 0,
      }
    }

    acc[key].totalCents += toCents(expense.value)
    acc[key].count += 1
    return acc
  }, {} as Record<string, { id: string; label: string; color: string; totalCents: number; count: number }>)

  const items = Object.values(grouped)
  // Percentuais de categoria representam partes de um todo (o total do
  // período), então precisam somar exatamente 100.
  const percentages = distributeIntegerPercentages(items.map((item) => item.totalCents))

  return items
    .map((item, index) => ({
      id: item.id,
      label: item.label,
      color: item.color,
      count: item.count,
      total: fromCents(item.totalCents),
      percent: percentages[index],
    }))
    .sort((a, b) => b.total - a.total)
}

export function aggregateByMonth(expenses: ExpenseWithCategory[]): SummaryItem[] {
  const grouped = expenses.reduce((acc, expense) => {
    const monthKey = getMonthKey(expense.date)

    if (!acc[monthKey]) {
      acc[monthKey] = {
        id: monthKey,
        label: monthKey,
        totalCents: 0,
        count: 0,
      }
    }

    acc[monthKey].totalCents += toCents(expense.value)
    acc[monthKey].count += 1
    return acc
  }, {} as Record<string, { id: string; label: string; totalCents: number; count: number }>)

  const groupedMonths = Object.values(grouped)
  const highestTotalCents = Math.max(...groupedMonths.map((item) => item.totalCents), 0)

  // Aqui o percentual é relativo ao maior mês (para a largura da barra no
  // "Resumo por mês"), não uma fatia de um total — não faz sentido somar
  // 100, então o arredondamento simples é suficiente.
  return groupedMonths
    .map((item) => ({
      id: item.id,
      label: item.label,
      count: item.count,
      total: fromCents(item.totalCents),
      percent:
        highestTotalCents > 0 ? Math.round((item.totalCents / highestTotalCents) * 100) : 0,
    }))
    .sort((a, b) => String(b.id).localeCompare(String(a.id)))
}

export function aggregateHistoricalMonths(
  expenses: ExpenseWithCategory[],
  currentMonthKey = getCurrentMonthKey(),
): HistoricalMonth[] {
  const grouped = expenses.reduce((acc, expense) => {
    const monthKey = getMonthKey(expense.date)

    if (!monthKey || monthKey >= currentMonthKey) {
      return acc
    }

    if (!acc[monthKey]) {
      acc[monthKey] = {
        id: monthKey,
        label: monthKey,
        totalCents: 0,
        count: 0,
        categories: {},
      }
    }

    const categoryId = expense.category.id
    const expenseCents = toCents(expense.value)

    acc[monthKey].totalCents += expenseCents
    acc[monthKey].count += 1

    if (!acc[monthKey].categories[categoryId]) {
      acc[monthKey].categories[categoryId] = {
        id: categoryId,
        label: expense.category.nome,
        color: expense.category.cor,
        totalCents: 0,
        count: 0,
      }
    }

    acc[monthKey].categories[categoryId].totalCents += expenseCents
    acc[monthKey].categories[categoryId].count += 1

    return acc
  }, {} as Record<
    string,
    {
      id: string
      label: string
      totalCents: number
      count: number
      categories: Record<string, { id: string; label: string; color: string; totalCents: number; count: number }>
    }
  >)

  return Object.values(grouped)
    .map((month) => {
      const categories = Object.entries(month.categories).reduce(
        (acc, [categoryId, category]) => {
          acc[categoryId] = {
            id: category.id,
            label: category.label,
            color: category.color,
            count: category.count,
            total: fromCents(category.totalCents),
          }
          return acc
        },
        {} as HistoricalMonth['categories'],
      )

      return {
        id: month.id,
        label: month.label,
        count: month.count,
        total: fromCents(month.totalCents),
        categories,
        topCategory: Object.values(categories).sort((a, b) => b.total - a.total)[0] ?? null,
      }
    })
    .sort((a, b) => String(b.id).localeCompare(String(a.id)))
}

// A média considera apenas meses já encerrados: o mês corrente está
// incompleto e gastos com data futura ainda não aconteceram, então
// incluí-los distorceria a média para baixo ou para cima.
export function calculateMonthlyAverage(months: SummaryItem[], currentMonthKey: string) {
  const closedMonths = months.filter((month) => month.id < currentMonthKey)

  if (closedMonths.length === 0) {
    return 0
  }

  const totalCents = closedMonths.reduce((sum, month) => sum + toCents(month.total), 0)
  return fromCents(Math.round(totalCents / closedMonths.length))
}
