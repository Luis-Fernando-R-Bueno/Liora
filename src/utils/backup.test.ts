import { describe, expect, it } from 'vitest'
import type { Category, Expense } from '../types/gastos'
import { createBackup, mergeBackup } from './backup'

const category = (id: string, nome: string, ativa = true): Category => ({ id, nome, ativa, cor: '' })
const expense = (id: string, data: Partial<Expense> = {}): Expense => ({
  id,
  date: '2026-05-10',
  categoryId: 'c1',
  value: 4.5,
  description: '',
  createdAt: '2026-05-10T10:00:00.000Z',
  updatedAt: '2026-05-10T10:00:00.000Z',
  ...data,
})
const empty = { categories: [], expenses: [], monthlySalary: 0 }
const throughFile = (data: unknown) => JSON.parse(JSON.stringify(data))

describe('mergeBackup', () => {
  it('restaura gastos, categorias, status e salário em um navegador novo', () => {
    const file = throughFile(
      createBackup({
        categories: [category('c1', 'Transporte', false), category('c2', 'Saúde')],
        expenses: [expense('g1')],
        monthlySalary: 3500.5,
      }),
    )
    const merged = mergeBackup(file, { ...empty, categories: [category('x1', 'transporte')] })

    expect(merged.monthlySalary).toBe(3500.5)
    expect(merged.categories.map(({ nome, ativa }) => [nome, ativa])).toEqual([
      ['transporte', false],
      ['Saúde', true],
    ])
    expect(merged.expenses).toEqual([expense('g1', { categoryId: 'x1' })])
  })

  it('não altera salário, status nem gastos que já existem', () => {
    const current = {
      categories: [category('c1', 'Transporte')],
      expenses: [expense('g1', { value: 9 })],
      monthlySalary: 2000,
    }
    const file = createBackup({
      categories: [category('c1', 'Transporte', false)],
      expenses: [expense('g1')],
      monthlySalary: 3500,
    })
    const { result, ...merged } = mergeBackup(throughFile(file), current)

    expect(merged).toEqual(current)
    expect(result).toMatchObject({ importedCount: 0, skippedCount: 1, salaryRestored: false })
  })

  it('mantém gastos iguais no mesmo dia e não duplica ao importar de novo', () => {
    const file = throughFile(
      createBackup({
        categories: [category('c1', 'Transporte')],
        expenses: [expense('g1'), expense('g2')],
        monthlySalary: 0,
      }),
    )
    const first = mergeBackup(file, empty)
    const second = mergeBackup(file, first)
    const partial = mergeBackup(file, { ...first, expenses: first.expenses.slice(0, 1) })

    expect(first.expenses).toHaveLength(2)
    expect(second.expenses).toHaveLength(2)
    expect(partial.expenses).toHaveLength(2)
  })

  it('reconhece pelo conteúdo gastos sem id', () => {
    const file = [{ data: '2026-05-10', categoriaId: 'c1', valor: '4,50' }]
    const first = mergeBackup(file, empty)

    expect(first.expenses[0]).toMatchObject({ date: '2026-05-10', value: 4.5 })
    expect(mergeBackup(file, first).result).toMatchObject({ importedCount: 0, skippedCount: 1 })
  })

  it('aceita o formato antigo, sem salário nem status', () => {
    const merged = mergeBackup(
      { version: 1, categories: [{ id: 'c1', nome: 'Pets' }], expenses: [expense('g1')] },
      empty,
    )

    expect(merged.categories[0]).toMatchObject({ nome: 'Pets', ativa: true })
    expect(merged.expenses[0].categoryId).toBe(merged.categories[0].id)
    expect(merged.monthlySalary).toBe(0)
  })

  it('ignora registros inválidos', () => {
    const { result } = mergeBackup(
      [null, {}, expense('a', { date: '2026-02-31' }), expense('b', { date: 'ontem' }), expense('c', { value: 0 })],
      empty,
    )

    expect(result).toMatchObject({ importedCount: 0, invalidCount: 5 })
  })

  it.each([null, 'texto', 42, {}])('não falha com um arquivo que não é backup: %j', (data) => {
    expect(mergeBackup(data, empty)).toMatchObject({ ...empty, result: { totalCount: 0 } })
  })
})
