import { describe, expect, it } from 'vitest'
import { isValidDate, shiftMonthKey } from './dateUtils'
import {
  formatCurrencyInput,
  formatCurrencyTyping,
  parseCurrencyInput,
  parseLocalizedCurrencyInput,
} from './formatCurrency'

describe('valores', () => {
  it('lê valores decimais e no formato brasileiro', () => {
    expect(parseCurrencyInput('86.5')).toBe(86.5)
    expect(parseCurrencyInput('1.234,56')).toBe(1234.56)
    expect(parseLocalizedCurrencyInput('3.500')).toBe(3500)
  })

  it('formata durante a digitação', () => {
    expect(formatCurrencyTyping('1234567')).toBe('1.234.567')
    expect(formatCurrencyTyping('86.')).toBe('86,')
    expect(formatCurrencyTyping(',5')).toBe('0,5')
    expect(formatCurrencyInput(3500)).toBe('3.500,00')
    expect(formatCurrencyInput(0)).toBe('')
  })
})

describe('datas', () => {
  it('troca de mês passando pela virada do ano', () => {
    expect(shiftMonthKey('2026-01', -1)).toBe('2025-12')
    expect(shiftMonthKey('2026-12', 1)).toBe('2027-01')
  })

  it('recusa datas que não existem', () => {
    expect(isValidDate('2028-02-29')).toBe(true)
    expect(isValidDate('2026-02-29')).toBe(false)
    expect(isValidDate('10/05/2026')).toBe(false)
  })
})
