export function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value) || 0)
}

// Valor decimal com ponto (ex.: "86.5"), como o que sai de um
// <input type="number">. Não deve receber texto com separador de milhar.
export function parseCurrencyInput(value: string | number) {
  if (typeof value === 'number') {
    return value
  }

  const rawValue = String(value).trim()
  const normalizedValue = rawValue.includes(',')
    ? rawValue.replace(/\./g, '').replace(',', '.')
    : rawValue

  return Number(normalizedValue)
}

// Texto no formato brasileiro (ex.: "3.500" ou "3.500,00"), onde o ponto é
// sempre separador de milhar e a vírgula é sempre o separador decimal.
// Use para campos de texto formatados manualmente (ex.: salário), nunca
// para o valor bruto de um <input type="number">.
export function parseLocalizedCurrencyInput(value: string | number) {
  if (typeof value === 'number') {
    return value
  }

  const normalizedValue = String(value).trim().replace(/\./g, '').replace(',', '.')

  return Number(normalizedValue)
}

// Valor pronto para um campo de texto (ex.: "3.500,00"); zero fica vazio.
export function formatCurrencyInput(value: number) {
  const numericValue = Number(value) || 0

  if (numericValue <= 0) {
    return ''
  }

  return numericValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Põe os pontos de milhar enquanto a pessoa digita. Um ponto digitado no fim vale
// como vírgula, senão "86.5" viraria 865.
export function formatCurrencyTyping(value: string) {
  const rawValue = String(value).replace(/\.$/, ',').replace(/[^\d,]/g, '')
  const [integerPart = '', decimalPart] = rawValue.split(',', 2)
  const integerDigits = integerPart.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  const formattedInteger = integerDigits
    ? integerDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    : decimalPart !== undefined
      ? '0'
      : ''

  if (decimalPart === undefined) {
    return formattedInteger
  }

  return `${formattedInteger},${decimalPart.replace(/\D/g, '').slice(0, 2)}`
}

export function toCents(value: unknown) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? Math.round(numericValue * 100) : 0
}

export function fromCents(cents: number) {
  return cents / 100
}
