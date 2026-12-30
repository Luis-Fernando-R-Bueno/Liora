import { expect, it } from 'vitest'
import { calcularPosicao } from './useCarrossel'

it('posiciona os itens em volta do ativo, de forma circular', () => {
  const posicoes = (ativo: number, arraste = 0) =>
    [0, 1, 2, 3].map((indice) => calcularPosicao(indice, ativo, arraste, 4))

  expect(posicoes(0)).toEqual([0, 1, 2, -1])
  expect(posicoes(3)).toEqual([1, 2, -1, 0])
  expect(posicoes(0, 0.5)).toEqual([0.5, 1.5, -1.5, -0.5])
})
