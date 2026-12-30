import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { formatCurrency, fromCents, toCents } from '../../../utils/formatCurrency'
import Icone from '../icone'
import './styles.css'

// Bolinhas por bloco (uma por gasto, na cor da categoria), no máximo.
const MAXIMO_PONTOS = 3

export type Gasto = {
  id: string
  date: string
  value: number
  category: { cor: string }
}

type ModalProps = {
  titulo: string
  // "mês" ou "ano": o que está aberto e o que as setas trocam.
  periodo: string
  gastosDoPeriodo: Gasto[]
  // Bloco que recebe o foco, e quantos blocos cada linha tem.
  focado: string
  colunas: number
  aoAndar: (passo: number) => void
  aoTrocarPeriodo: (passo: number) => void
  aoFechar: () => void
  children: ReactNode
}

type BlocoProps = {
  chave: string
  texto: string | number
  descricao: string
  gastos: Gasto[]
  atual: boolean
  escolhido: boolean
  focado: boolean
  aoEscolher: () => void
}

function somarGastos(gastos: Gasto[]) {
  return formatCurrency(fromCents(gastos.reduce((soma, gasto) => soma + toCents(gasto.value), 0)))
}

function contarGastos(quantidade: number) {
  return `${quantidade} ${quantidade === 1 ? 'gasto' : 'gastos'}`
}

/** Um dia ou um mês, com as bolinhas e o total dos gastos dele. */
export function BlocoCalendario({
  chave,
  texto,
  descricao,
  gastos,
  atual,
  escolhido,
  focado,
  aoEscolher,
}: BlocoProps) {
  const temGastos = gastos.length > 0
  const total = somarGastos(gastos)
  const alemDosPontos = gastos.length - MAXIMO_PONTOS

  return (
    <button
      className={[
        'modal-calendario__bloco',
        temGastos ? 'modal-calendario__bloco--com-gastos' : '',
        atual ? 'modal-calendario__bloco--atual' : '',
        escolhido ? 'modal-calendario__bloco--escolhido' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      type="button"
      data-bloco={chave}
      tabIndex={focado ? 0 : -1}
      aria-pressed={escolhido}
      aria-current={atual ? 'date' : undefined}
      aria-label={temGastos ? `${descricao}: ${contarGastos(gastos.length)}, ${total}` : descricao}
      onClick={(event) => {
        aoEscolher()
        event.currentTarget.closest('dialog')?.close()
      }}
    >
      <span className="modal-calendario__linha">
        <span className="modal-calendario__texto">{texto}</span>
        <span className="modal-calendario__pontos">
          {gastos.slice(0, MAXIMO_PONTOS).map((gasto) => (
            <span
              key={gasto.id}
              className="modal-calendario__ponto"
              style={{ background: gasto.category.cor }}
            />
          ))}
          {alemDosPontos > 0 ? (
            <span className="modal-calendario__mais">+{alemDosPontos}</span>
          ) : null}
        </span>
      </span>
      {temGastos ? <span className="modal-calendario__total">{total}</span> : null}
    </button>
  )
}

/** Base dos calendários de dias e de meses. Monte só enquanto estiver aberto. */
function ModalCalendario({
  titulo,
  periodo,
  gastosDoPeriodo,
  focado,
  colunas,
  aoAndar,
  aoTrocarPeriodo,
  aoFechar,
  children,
}: ModalProps) {
  const idTitulo = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const levarFoco = useRef(true)

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal()
    }
  }, [])

  // Só ao abrir e ao andar pelo teclado; as setas de período mantêm o próprio foco.
  useEffect(() => {
    if (levarFoco.current) {
      levarFoco.current = false
      dialogRef.current?.querySelector<HTMLElement>(`[data-bloco="${focado}"]`)?.focus()
    }
  }, [focado])

  function handleKeyDown(event: KeyboardEvent) {
    const passos: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -colunas,
      ArrowDown: colunas,
    }

    if (event.key in passos) {
      event.preventDefault()
      levarFoco.current = true
      aoAndar(passos[event.key])
    }
  }

  function handleClick(event: MouseEvent) {
    // O cartão cobre todo o dialog: clique direto nele é clique no fundo.
    if (event.target === event.currentTarget) {
      dialogRef.current?.close()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-calendario"
      aria-labelledby={idTitulo}
      onClose={aoFechar}
      onClick={handleClick}
    >
      <div className="modal-calendario__cartao">
        <div className="modal-calendario__topo">
          <h2 className="modal-calendario__titulo" id={idTitulo} aria-live="polite">
            {titulo}
          </h2>
          <button
            className="modal-calendario__seta"
            type="button"
            aria-label={`Voltar um ${periodo}`}
            onClick={() => aoTrocarPeriodo(-1)}
          >
            <Icone nome="voltar" />
          </button>
          <button
            className="modal-calendario__seta"
            type="button"
            aria-label={`Avançar um ${periodo}`}
            onClick={() => aoTrocarPeriodo(1)}
          >
            <Icone nome="avancar" />
          </button>
          <button
            className="modal-calendario__seta modal-calendario__fechar"
            type="button"
            aria-label="Fechar calendário"
            onClick={() => dialogRef.current?.close()}
          >
            <Icone nome="fechar" />
          </button>
        </div>

        <div onKeyDown={handleKeyDown}>{children}</div>

        <div className="modal-calendario__rodape">
          <span>
            {contarGastos(gastosDoPeriodo.length)} no {periodo}
          </span>
          <strong>{somarGastos(gastosDoPeriodo)}</strong>
        </div>
      </div>
    </dialog>
  )
}

export default ModalCalendario
