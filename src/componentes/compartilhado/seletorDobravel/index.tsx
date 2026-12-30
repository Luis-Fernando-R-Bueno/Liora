import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import Icone from '../icone'
import './styles.css'

type Opcao = {
  valor: string
  nome: string
  cor?: string
}

type Props = {
  rotulo: string
  opcoes: Opcao[]
  valor: string
  vazio?: string
  onChange: (valor: string) => void
}

/** Lista dobrável no lugar do <select>, que não aceita estilo nas opções. */
function SeletorDobravel({ rotulo, opcoes, valor, vazio = 'Nenhuma opção', onChange }: Props) {
  const id = useId()
  const campoRef = useRef<HTMLDivElement>(null)
  const listaRef = useRef<HTMLUListElement>(null)
  const [aberto, setAberto] = useState(false)
  const [ativo, setAtivo] = useState(0)
  const escolhida = opcoes.find((opcao) => opcao.valor === valor)

  useEffect(() => {
    if (!aberto) {
      return undefined
    }

    function handleCliqueFora(event: PointerEvent) {
      if (!campoRef.current?.contains(event.target as Node)) {
        setAberto(false)
      }
    }

    document.addEventListener('pointerdown', handleCliqueFora)
    return () => document.removeEventListener('pointerdown', handleCliqueFora)
  }, [aberto])

  // Mantém a opção ativa visível, rolando só a lista (e não a página).
  useEffect(() => {
    const lista = listaRef.current
    const opcao = lista?.children[ativo] as HTMLElement | undefined

    if (!aberto || !lista || !opcao) {
      return
    }

    if (opcao.offsetTop < lista.scrollTop) {
      lista.scrollTop = opcao.offsetTop
    } else if (opcao.offsetTop + opcao.offsetHeight > lista.scrollTop + lista.clientHeight) {
      lista.scrollTop = opcao.offsetTop + opcao.offsetHeight - lista.clientHeight
    }
  }, [aberto, ativo])

  function abrir() {
    setAtivo(Math.max(0, opcoes.findIndex((opcao) => opcao.valor === valor)))
    setAberto(opcoes.length > 0)
  }

  function escolher(indice: number) {
    onChange(opcoes[indice].valor)
    setAberto(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event

    if (key === 'Tab' || key === 'Escape') {
      // Com a lista aberta, o Esc fecha só ela, e não o modal em volta.
      if (key === 'Escape' && aberto) {
        event.preventDefault()
      }

      setAberto(false)
      return
    }

    const destinos: Record<string, number> = {
      ArrowDown: Math.min(ativo + 1, opcoes.length - 1),
      ArrowUp: Math.max(ativo - 1, 0),
      Home: 0,
      End: opcoes.length - 1,
    }

    if (key === 'Enter' || key === ' ' || key in destinos) {
      event.preventDefault()

      if (!aberto) {
        abrir()
      } else if (key in destinos) {
        setAtivo(destinos[key])
      } else {
        escolher(ativo)
      }
      return
    }

    // Uma letra leva à próxima opção que começa com ela.
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const comeca = (opcao: Opcao) =>
        opcao.nome.localeCompare(key, 'pt-BR', { sensitivity: 'base' }) === 0 ||
        opcao.nome.slice(0, 1).localeCompare(key, 'pt-BR', { sensitivity: 'base' }) === 0
      const depois = opcoes.findIndex((opcao, indice) => indice > ativo && comeca(opcao))
      const destino = depois >= 0 ? depois : opcoes.findIndex(comeca)

      if (destino >= 0) {
        setAtivo(destino)
        setAberto(true)
      }
    }
  }

  return (
    <div className={aberto ? 'seletor seletor--aberto' : 'seletor'} ref={campoRef}>
      <span className="seletor__rotulo" id={`${id}-rotulo`}>
        {rotulo}
      </span>

      <button
        className="seletor__botao"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-labelledby={`${id}-rotulo ${id}-valor`}
        aria-activedescendant={aberto ? `${id}-${ativo}` : undefined}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={handleKeyDown}
      >
        {escolhida?.cor ? (
          <span className="seletor__cor" style={{ background: escolhida.cor }} />
        ) : null}
        <span className="seletor__valor" id={`${id}-valor`}>
          {escolhida?.nome ?? vazio}
        </span>
        <Icone className="seletor__seta" nome="dobrar" tamanho={18} />
      </button>

      <div className="seletor__dobra" inert={!aberto}>
        <div className="seletor__dobra-interna">
          <ul
            className="seletor__lista"
            id={`${id}-lista`}
            ref={listaRef}
            role="listbox"
            aria-labelledby={`${id}-rotulo`}
          >
            {opcoes.map((opcao, indice) => (
              <li
                key={opcao.valor}
                className={[
                  'seletor__opcao',
                  indice === ativo ? 'seletor__opcao--ativa' : '',
                  opcao.valor === valor ? 'seletor__opcao--escolhida' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                id={`${id}-${indice}`}
                role="option"
                aria-selected={opcao.valor === valor}
                onPointerMove={() => setAtivo(indice)}
                // Sem isto, o clique tiraria o foco do botão.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => escolher(indice)}
              >
                {opcao.cor ? (
                  <span className="seletor__cor" style={{ background: opcao.cor }} />
                ) : null}
                <span className="seletor__valor">{opcao.nome}</span>
                {opcao.valor === valor ? <Icone nome="confirmar" tamanho={16} /> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default SeletorDobravel
