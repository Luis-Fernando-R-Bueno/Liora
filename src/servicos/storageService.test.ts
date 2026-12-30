import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadMonthlySalary, saveMonthlySalary } from './storageService'

afterEach(() => vi.unstubAllGlobals())

describe('salário', () => {
  it('lê o valor gravado pelas versões anteriores', () => {
    vi.stubGlobal('localStorage', { getItem: () => '3500.5' })
    expect(loadMonthlySalary()).toBe(3500.5)
  })

  it('avisa quando não consegue salvar', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    expect(saveMonthlySalary(100)).toBe(false)
  })
})
