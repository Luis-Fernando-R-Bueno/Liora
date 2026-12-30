import { normalizeText } from './normalizeText'

export const categoryColors = {
  'Cartão de Crédito': 'var(--category-credit-card)',
  Alimentação: 'var(--category-food)',
  Transporte: 'var(--category-transport)',
  'Corrida/Esportes': 'var(--category-sports)',
  Lazer: 'var(--category-leisure)',
  Dízimo: 'var(--category-tithe)',
  Presentes: 'var(--category-gifts)',
  Itens: 'var(--category-items)',
  Outros: 'var(--category-other)',
  Estética: 'var(--category-beauty)',
  'Sem categoria': 'var(--category-uncategorized)',
}

const fallbackCategoryColors = [
  'var(--category-fallback-sage)',
  'var(--category-fallback-rose)',
  'var(--category-fallback-clay)',
  'var(--category-fallback-green)',
  'var(--category-fallback-lilac)',
  'var(--category-fallback-amber)',
  'var(--category-fallback-caramel)',
  'var(--category-fallback-mint)',
]

function hashCategoryName(name: string) {
  return normalizeText(name)
    .split('')
    .reduce((hash, char) => hash + char.charCodeAt(0), 0)
}

const normalizedCategoryColors = new Map(
  Object.entries(categoryColors).map(([name, color]) => [normalizeText(name), color]),
)

export function getCategoryColor(name: string, fallbackIndex = 0) {
  const normalizedName = normalizeText(name)
  const mappedColor = normalizedCategoryColors.get(normalizedName)

  if (mappedColor) {
    return mappedColor
  }

  const colorIndex =
    normalizedName.length > 0
      ? hashCategoryName(normalizedName) % fallbackCategoryColors.length
      : fallbackIndex % fallbackCategoryColors.length

  return fallbackCategoryColors[colorIndex]
}
