import { useEffect, useRef, useState } from 'react'
import Icone from '../icone'
import './styles.css'

type Props = {
  rotulo?: string
  descricao: string
  onExcluir: () => void
}

/** Pede um segundo clique antes de excluir; clicar fora ou sair do botão cancela. */
function BotaoExcluir({ rotulo = 'Excluir', descricao, onExcluir }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  const botaoRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!confirmando) {
      return undefined
    }

    function handleCliqueFora(event: PointerEvent) {
      if (!botaoRef.current?.contains(event.target as Node)) {
        setConfirmando(false)
      }
    }

    document.addEventListener('pointerdown', handleCliqueFora)
    return () => document.removeEventListener('pointerdown', handleCliqueFora)
  }, [confirmando])

  function handleClick() {
    setConfirmando(!confirmando)

    if (confirmando) {
      onExcluir()
    }
  }

  return (
    <button
      ref={botaoRef}
      className={`action-button action-button--danger botao-excluir${
        confirmando ? ' botao-excluir--confirmando' : ''
      }`}
      type="button"
      aria-label={confirmando ? `Confirmar: ${descricao}` : descricao}
      onClick={handleClick}
      onBlur={() => setConfirmando(false)}
    >
      <span className="action-button__texto">{confirmando ? 'Confirmar' : rotulo}</span>
      <Icone
        className="action-button__icone"
        nome={confirmando ? 'confirmar' : 'remover'}
        tamanho={20}
      />
    </button>
  )
}

export default BotaoExcluir
