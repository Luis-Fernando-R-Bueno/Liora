import { useEffect, useId, useRef, useState } from 'react'
import Icone from '../../../../../componentes/compartilhado/icone'
import { formatMonthLabel, getCurrentMonthKey } from '../../../../../utils/dateUtils'
import './styles.css'

type Props = {
  categorias: { id: string; nome: string; cor: string }[]
  // 'todos' e '' significam sem filtro.
  categoria: string
  mes: string
  aoMudarCategoria: (id: string) => void
  aoMudarMes: (mes: string) => void
  aoLimpar: () => void
  aoFechar: () => void
}

/** Categorias e meses lado a lado. Monte só enquanto estiver aberto. */
function ModalFiltro({
  categorias,
  categoria,
  mes,
  aoMudarCategoria,
  aoMudarMes,
  aoLimpar,
  aoFechar,
}: Props) {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const mesAtual = getCurrentMonthKey()
  const [ano, setAno] = useState(() => Number((mes || mesAtual).slice(0, 4)))
  const semFiltro = categoria === 'todos' && !mes

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog || dialog.open) {
      return
    }

    dialog.showModal()

    // Cada lista abre mostrando o que está escolhido (ou o mês atual).
    dialog.querySelectorAll('.modal-filtro__lista').forEach((lista) => {
      const item =
        lista.querySelector('[aria-pressed="true"]') ?? lista.querySelector('[aria-current]')
      item?.scrollIntoView({ block: 'center' })
    })
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="modal-filtro"
      aria-labelledby={`${id}-titulo`}
      onClose={aoFechar}
      onClick={(event) => {
        // O cartão cobre todo o dialog: clique direto nele é clique no fundo.
        if (event.target === event.currentTarget) {
          dialogRef.current?.close()
        }
      }}
    >
      <div className="modal-filtro__cartao">
        <div className="modal-filtro__topo">
          <h2 className="modal-filtro__titulo" id={`${id}-titulo`}>
            Filtro
          </h2>
          <button
            className="modal-filtro__seta"
            type="button"
            aria-label="Fechar filtro"
            onClick={() => dialogRef.current?.close()}
          >
            <Icone nome="fechar" />
          </button>
        </div>

        <div className="modal-filtro__colunas">
          <section className="modal-filtro__coluna" aria-labelledby={`${id}-categorias`}>
            <h3 className="modal-filtro__cabecalho" id={`${id}-categorias`}>
              Categorias
            </h3>
            <div className="modal-filtro__lista">
              {categorias.map(({ id: valor, nome, cor }) => (
                <button
                  key={valor}
                  className="modal-filtro__item"
                  type="button"
                  aria-pressed={valor === categoria}
                  onClick={() => aoMudarCategoria(valor === categoria ? 'todos' : valor)}
                >
                  <span className="modal-filtro__cor" style={{ background: cor }} />
                  {/* Espaço invisível: nomes com barra quebram a linha depois dela. */}
                  <span>{nome.replaceAll('/', '/\u200B')}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="modal-filtro__coluna" aria-label={`Meses de ${ano}`}>
            <div className="modal-filtro__cabecalho">
              <button
                className="modal-filtro__seta"
                type="button"
                aria-label="Ano anterior"
                onClick={() => setAno(ano - 1)}
              >
                <Icone nome="voltar" tamanho={20} />
              </button>
              <h3 aria-live="polite">{ano}</h3>
              <button
                className="modal-filtro__seta"
                type="button"
                aria-label="Próximo ano"
                onClick={() => setAno(ano + 1)}
              >
                <Icone nome="avancar" tamanho={20} />
              </button>
            </div>
            <div className="modal-filtro__lista modal-filtro__lista--meses">
              {Array.from({ length: 12 }, (_, indice) => {
                const valor = `${ano}-${String(indice + 1).padStart(2, '0')}`

                return (
                  <button
                    key={indice}
                    className="modal-filtro__item"
                    type="button"
                    aria-pressed={valor === mes}
                    aria-current={valor === mesAtual ? 'date' : undefined}
                    onClick={() => aoMudarMes(valor === mes ? '' : valor)}
                  >
                    {formatMonthLabel(valor).split(' ')[0]}
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <button
          className="action-button action-button--danger modal-filtro__limpar"
          type="button"
          disabled={semFiltro}
          onClick={aoLimpar}
        >
          Limpar
        </button>
      </div>
    </dialog>
  )
}

export default ModalFiltro
