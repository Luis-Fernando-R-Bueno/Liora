import type { Backup, Category, Expense, ImportResult } from '../types/gastos'
import { getCategoryColor } from './categoryColors'
import { createId } from './createId'
import { isValidDate } from './dateUtils'
import { fromCents, parseCurrencyInput, toCents } from './formatCurrency'
import { normalizeText } from './normalizeText'

type AppData = {
  categories: Category[]
  expenses: Expense[]
  monthlySalary: number
}

type RawRecord = Record<string, unknown>

function toRecord(value: unknown): RawRecord {
  return value && typeof value === 'object' ? (value as RawRecord) : {}
}

function extractRecords(data: unknown): unknown[] {
  if (Array.isArray(data)) {
    return data
  }

  const { expenses, registros } = toRecord(data)

  if (Array.isArray(expenses)) {
    return expenses
  }

  return Array.isArray(registros) ? registros : []
}

function getContentKey(expense: Expense) {
  return JSON.stringify([
    expense.date,
    expense.categoryId,
    toCents(expense.value),
    expense.description.trim(),
  ])
}

function normalizeImportedExpense(expense: RawRecord, categoryId: string): Expense | null {
  const date = String(expense.date ?? expense.data ?? '').slice(0, 10)
  const rawValue = expense.value ?? expense.valor
  const value = fromCents(
    toCents(parseCurrencyInput(typeof rawValue === 'number' ? rawValue : String(rawValue ?? ''))),
  )

  if (!isValidDate(date) || !categoryId || value <= 0) {
    return null
  }

  const createdAt = expense.createdAt ? String(expense.createdAt) : new Date().toISOString()

  return {
    id: expense.id ? String(expense.id) : createId('gasto'),
    date,
    categoryId,
    value,
    description: String(expense.description ?? expense.descricao ?? '').trim(),
    createdAt,
    updatedAt: expense.updatedAt ? String(expense.updatedAt) : createdAt,
  }
}

// A cor não vai no arquivo: ela é sempre calculada a partir do nome da categoria.
export function createBackup({ categories, expenses, monthlySalary }: AppData): Backup {
  return {
    type: 'controle-gastos-registros',
    version: 2,
    exportedAt: new Date().toISOString(),
    monthlySalary,
    categories: categories.map(({ id, nome, ativa }) => ({ id, nome, ativa })),
    expenses,
    recordsCount: expenses.length,
  }
}

/**
 * Junta um backup aos dados atuais, sem apagar nem alterar o que já existe:
 * - o salário do arquivo só é usado se ainda não houver um;
 * - o status (ativa/inativa) das categorias que já existem só é restaurado
 *   quando ainda não há gastos, como em um navegador novo.
 */
export function mergeBackup(data: unknown, current: AppData): AppData & { result: ImportResult } {
  const file = toRecord(data)
  const records = extractRecords(data)
  const isFreshInstall = current.expenses.length === 0

  // O id de categoria é local a cada instalação (não é portável entre
  // dispositivos). Por isso as categorias são casadas pelo nome.
  let categories = current.categories
  const categoryIdByFileId = new Map<string, string>()

  for (const rawCategory of Array.isArray(file.categories) ? file.categories : []) {
    const category = toRecord(rawCategory)
    const nome = String(category.nome ?? category.name ?? '').trim()

    if (!nome) {
      continue
    }

    const existing = categories.find((item) => normalizeText(item.nome) === normalizeText(nome))

    if (!existing) {
      const newCategory = {
        id: createId('categoria'),
        nome,
        cor: getCategoryColor(nome, categories.length),
        ativa: category.ativa !== false,
        createdAt: new Date().toISOString(),
      }

      categories = [...categories, newCategory]
      categoryIdByFileId.set(String(category.id ?? ''), newCategory.id)
      continue
    }

    categoryIdByFileId.set(String(category.id ?? ''), existing.id)

    if (
      isFreshInstall &&
      typeof category.ativa === 'boolean' &&
      category.ativa !== existing.ativa
    ) {
      const { ativa } = category
      categories = categories.map((item) => (item.id === existing.id ? { ...item, ativa } : item))
    }
  }

  // Um gasto é repetido se tiver o mesmo id ou, vindo de outra origem, o mesmo
  // conteúdo de um gasto atual. Cada gasto atual só anula um do arquivo: duas
  // passagens de ônibus iguais no mesmo dia são dois gastos.
  const knownIds = new Set(current.expenses.map((expense) => expense.id))
  const fileIds = new Set(records.map((record) => String(toRecord(record).id ?? '')))
  const contentCounts = new Map<string, number>()

  for (const expense of current.expenses) {
    if (!fileIds.has(expense.id)) {
      const key = getContentKey(expense)
      contentCounts.set(key, (contentCounts.get(key) ?? 0) + 1)
    }
  }

  const imported: Expense[] = []
  let invalidCount = 0
  let skippedCount = 0

  for (const rawRecord of records) {
    const record = toRecord(rawRecord)
    const fileCategoryId = String(record.categoryId ?? record.categoriaId ?? '')
    const expense = normalizeImportedExpense(
      record,
      categoryIdByFileId.get(fileCategoryId) ?? fileCategoryId,
    )

    if (!expense) {
      invalidCount += 1
      continue
    }

    if (knownIds.has(expense.id)) {
      skippedCount += 1
      continue
    }

    const key = getContentKey(expense)
    const sameContent = contentCounts.get(key) ?? 0

    if (sameContent > 0) {
      contentCounts.set(key, sameContent - 1)
      skippedCount += 1
      continue
    }

    knownIds.add(expense.id)
    imported.push(expense)
  }

  const fileSalary = fromCents(toCents(file.monthlySalary))
  const salaryRestored = current.monthlySalary <= 0 && fileSalary > 0

  return {
    categories,
    expenses: imported.length > 0 ? [...imported, ...current.expenses] : current.expenses,
    monthlySalary: salaryRestored ? fileSalary : current.monthlySalary,
    result: {
      importedCount: imported.length,
      skippedCount,
      invalidCount,
      totalCount: records.length,
      categoriesChanged: categories !== current.categories,
      salaryRestored,
    },
  }
}
