import type { Category, Expense } from '../types/gastos'
import { getCategoryColor } from '../utils/categoryColors'
import { normalizeText } from '../utils/normalizeText'

// As chaves mantêm o nome antigo do projeto: trocá-las faria sumir os dados já salvos.
const STORAGE_KEYS = {
  categories: 'controle-gastos:categories',
  categoryDefaultsVersion: 'controle-gastos:category-defaults-version',
  expenses: 'controle-gastos:expenses',
  monthlySalary: 'controle-gastos:salario-mensal',
}

const CATEGORY_DEFAULTS_VERSION = 2
const SIMULATION_DESCRIPTION_PREFIX = 'Simulação -'

export const DEFAULT_CATEGORIES: Category[] = [
  'Cartão de Crédito',
  'Alimentação',
  'Transporte',
  'Corrida/Esportes',
  'Lazer',
  'Dízimo',
  'Presentes',
  'Itens',
  'Outros',
  'Estética',
].map((name, index) => ({
  id: `categoria-${index + 1}`,
  nome: name,
  cor: getCategoryColor(name, index),
  ativa: true,
  createdAt: new Date().toISOString(),
}))

function readStorage(key: string, fallback: unknown): unknown {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function normalizeCategoryName(name: string) {
  const names: Record<string, string> = {
    Alimentacao: 'Alimentação',
    'Cartao de Credito': 'Cartão de Crédito',
    Dizimo: 'Dízimo',
  }

  return names[name] ?? name
}

function applyCategoryDefaultMigrations(categories: Category[]) {
  const currentVersion = Number(readStorage(STORAGE_KEYS.categoryDefaultsVersion, 0)) || 0

  if (currentVersion >= CATEGORY_DEFAULTS_VERSION) {
    return categories
  }

  const existingNames = new Set(
    categories.map((category) => normalizeText(category.nome)),
  )
  const existingIds = new Set(categories.map((category) => category.id))
  const categoriesToAdd = DEFAULT_CATEGORIES.filter(
    (category) =>
      category.nome === 'Estética' && !existingNames.has(normalizeText(category.nome)),
  ).map((category) => ({
    ...category,
    id: existingIds.has(category.id) ? 'categoria-padrao-estetica' : category.id,
    createdAt: new Date().toISOString(),
  }))

  writeStorage(STORAGE_KEYS.categoryDefaultsVersion, CATEGORY_DEFAULTS_VERSION)
  return [...categories, ...categoriesToAdd]
}

export function loadCategories(): Category[] {
  const storedCategories = readStorage(STORAGE_KEYS.categories, DEFAULT_CATEGORIES)

  if (!Array.isArray(storedCategories)) {
    writeStorage(STORAGE_KEYS.categoryDefaultsVersion, CATEGORY_DEFAULTS_VERSION)
    return DEFAULT_CATEGORIES
  }

  // Lista vazia salva: a pessoa removeu todas, então os padrões não voltam.
  if (storedCategories.length === 0) {
    return []
  }

  const categories = storedCategories.map((category: Partial<Category>, index) => {
    const nome = normalizeCategoryName(category.nome ?? 'Categoria')

    return {
      id: category.id ?? `categoria-${index + 1}`,
      nome,
      cor: getCategoryColor(nome, index),
      ativa: category.ativa !== false,
      createdAt: category.createdAt ?? new Date().toISOString(),
    }
  })

  return applyCategoryDefaultMigrations(categories)
}

export function saveCategories(categories: Category[]) {
  return writeStorage(STORAGE_KEYS.categories, categories)
}

export function loadExpenses(): Expense[] {
  const storedExpenses = readStorage(STORAGE_KEYS.expenses, [])

  if (!Array.isArray(storedExpenses)) {
    return []
  }

  return storedExpenses
    .map((expense) => ({
      id: expense.id,
      date: expense.date,
      categoryId: expense.categoryId,
      value: Number(expense.value) || 0,
      description: expense.description ?? '',
      createdAt: expense.createdAt ?? new Date().toISOString(),
      updatedAt: expense.updatedAt ?? expense.createdAt ?? new Date().toISOString(),
    }))
    .filter(
      (expense) =>
        !String(expense.description).startsWith(SIMULATION_DESCRIPTION_PREFIX),
    )
}

export function saveExpenses(expenses: Expense[]) {
  return writeStorage(STORAGE_KEYS.expenses, expenses)
}

export function loadMonthlySalary() {
  return Number(readStorage(STORAGE_KEYS.monthlySalary, 0)) || 0
}

export function saveMonthlySalary(value: number) {
  return writeStorage(STORAGE_KEYS.monthlySalary, value)
}
