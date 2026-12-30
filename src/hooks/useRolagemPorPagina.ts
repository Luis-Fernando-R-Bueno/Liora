import { useCallback, useLayoutEffect, useRef } from 'react'

// Cada página reabre onde a pessoa parou nela; na primeira visita, no topo.
// As posições duram enquanto o app estiver aberto.
export function useRolagemPorPagina(pagina: string) {
  const posicoes = useRef(new Map<string, number>())

  // Quem cuida da posição é este hook; o navegador também tentaria ao voltar.
  useLayoutEffect(() => {
    const anterior = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = anterior
    }
  }, [])

  useLayoutEffect(() => {
    const salvas = posicoes.current
    window.scrollTo(0, salvas.get(pagina) ?? 0)

    // Guarda durante a rolagem: na hora da troca, a página antiga já saiu da tela.
    const guardar = () => salvas.set(pagina, window.scrollY)
    window.addEventListener('scroll', guardar, { passive: true })
    return () => window.removeEventListener('scroll', guardar)
  }, [pagina])

  return useCallback((paginaEsquecida: string) => {
    posicoes.current.delete(paginaEsquecida)
  }, [])
}
