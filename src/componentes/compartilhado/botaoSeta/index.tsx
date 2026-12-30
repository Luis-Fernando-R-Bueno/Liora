import Icone from '../icone'
import './styles.css'

type Props = {
  direcao: 'voltar' | 'avancar'
  rotulo: string
  className?: string
  onClick: () => void
}

/** Seta redonda sem borda, com uma fumaça roxa em volta ao passar o mouse. */
function BotaoSeta({ direcao, rotulo, className = '', onClick }: Props) {
  return (
    <button
      className={`botao-seta ${className}`.trim()}
      type="button"
      aria-label={rotulo}
      title={rotulo}
      onClick={onClick}
    >
      <Icone nome={direcao} />
    </button>
  )
}

export default BotaoSeta
