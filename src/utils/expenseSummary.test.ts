import { describe, expect, it } from 'vitest'
import type { ExpenseWithCategory } from '../types/gastos'
import {
  aggregateByCategory,
  aggregateByMonth,
  aggregateHistoricalMonths,
  calculateMonthlyAverage,
  distributeIntegerPercentages,
} from './expenseSummary'

const expense = (date: string, categoryId: string, value: number): ExpenseWithCategory => ({
  id: `${date}-${categoryId}-${value}`,
  date,
  categoryId,
  value,
  description: '',
  createdAt: '',
  updatedAt: '',
  category: { id: categoryId, nome: categoryId, cor: '', ativa: true },
})

const expenses = [
  expense('2026-03-01', 'a', 0.1),
  expense('2026-03-02', 'a', 0.2),
  expense('2026-04-01', 'b', 10),
  expense('2026-04-01', 'a', 5),
  expense('2026-05-01', 'a', 100),
]

describe('totais', () => {
  it('distribui percentuais que somam 100', () => {
    expect(distributeIntegerPercentages([1, 1, 1])).toEqual([34, 33, 33])
    expect(distributeIntegerPercentages([0, 0])).toEqual([0, 0])
  })

  it('soma centavos sem erro de ponto flutuante', () => {
    expect(aggregateByCategory(expenses.slice(0, 2))[0]).toMatchObject({ total: 0.3, count: 2, percent: 100 })
  })

  it('ordena categorias pelo total e meses do mais novo ao mais antigo', () => {
    expect(aggregateByCategory(expenses).map((item) => item.id)).toEqual(['a', 'b'])
    expect(aggregateByMonth(expenses).map((item) => item.id)).toEqual(['2026-05', '2026-04', '2026-03'])
  })

  it('deixa o mês atual fora da média e do histórico', () => {
    expect(calculateMonthlyAverage(aggregateByMonth(expenses), '2026-05')).toBe(7.65)
    expect(calculateMonthlyAverage([], '2026-05')).toBe(0)

    const history = aggregateHistoricalMonths(expenses, '2026-05')
    expect(history.map((month) => month.id)).toEqual(['2026-04', '2026-03'])
    expect(history[0].topCategory?.id).toBe('b')
  })
})
