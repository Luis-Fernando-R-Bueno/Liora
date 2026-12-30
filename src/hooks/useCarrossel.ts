import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

// Arraste curto e rápido: a partir disso já troca, mesmo sem chegar na metade da largura.
const LIMIAR_PASSO_PX = 40

/**
 * Distância de um item até o centro (0 = centro, 1 = um à direita, -1 = um à
 * esquerda). A lista é circular: depois do último vem o primeiro.
 */
export function calcularPosicao(indice: number, ativo: number, arraste: number, total: number) {
  const posicao = (((indice - ativo + arraste) % total) + total) % total

  return posicao > total / 2 ? posicao - total : posicao
}

/**
 * Carrossel circular, com a dinâmica do "Hoje" do Divulga Tupã: anda sozinho e
 * gira por arraste, setas do teclado ou `irPara`. Pausado, só não anda sozinho.
 */
export function useCarrossel(total: number, intervaloMs: number) {
  const [ativo, setAtivo] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [arrastando, setArrastando] = useState(false)
  // Medido em itens: 1 = uma largura inteira para a direita.
  const [arraste, setArraste] = useState(0)
  const [marcador, setMarcador] = useState<HTMLElement | null>(null)
  const [visivel, setVisivel] = useState(true)
  const inicioX = useRef(0)

  // Com metade ou mais fora de vista o carrossel não anda, para a pessoa não
  // voltar e achar outro item.
  useEffect(() => {
    if (!marcador) {
      return undefined
    }

    const observador = new IntersectionObserver(
      ([entrada]) => setVisivel(entrada.intersectionRatio >= 0.5),
      { threshold: 0.5 },
    )
    observador.observe(marcador)
    return () => observador.disconnect()
  }, [marcador])

  // O prazo recomeça a cada troca, inclusive as feitas pela pessoa.
  useEffect(() => {
    if (pausado || arrastando || !visivel) {
      return undefined
    }

    const espera = window.setTimeout(() => setAtivo((ativo + 1) % total), intervaloMs)
    return () => window.clearTimeout(espera)
  }, [ativo, pausado, arrastando, visivel, total, intervaloMs])

  function irPara(indice: number) {
    setAtivo(((indice % total) + total) % total)
  }

  function encerrarArraste() {
    setArrastando(false)
    setArraste(0)
  }

  return {
    ativo,
    arraste,
    arrastando,
    pausado,
    alternarPausa: () => setPausado(!pausado),
    irPara,
    // Vai no elemento que diz se o carrossel está à vista.
    refMarcador: setMarcador,
    eventosTrilho: {
      onPointerDown(evento: PointerEvent<HTMLElement>) {
        if (evento.button !== 0) {
          return
        }

        // Continua recebendo o movimento mesmo se o ponteiro sair do trilho.
        evento.currentTarget.setPointerCapture(evento.pointerId)
        inicioX.current = evento.clientX
        setArrastando(true)
      },
      onPointerMove(evento: PointerEvent<HTMLElement>) {
        if (arrastando) {
          setArraste((evento.clientX - inicioX.current) / evento.currentTarget.offsetWidth)
        }
      },
      onPointerUp(evento: PointerEvent<HTMLElement>) {
        if (!arrastando) {
          return
        }

        const distancia = evento.clientX - inicioX.current

        if (Math.abs(distancia) >= LIMIAR_PASSO_PX) {
          irPara(ativo - Math.sign(distancia))
        }

        encerrarArraste()
      },
      // O navegador cancela o arraste quando o dedo rola a página na vertical.
      onPointerCancel: encerrarArraste,
      onKeyDown(evento: KeyboardEvent<HTMLElement>) {
        if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
          evento.preventDefault()
          irPara(ativo + (evento.key === 'ArrowRight' ? 1 : -1))
        }
      },
    },
  }
}
