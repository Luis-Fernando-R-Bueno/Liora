import { useRef } from 'react'
import Icone from '../../../../../componentes/compartilhado/icone'
import './styles.css'

type Props = {
  value: string
  onChange: (value: string) => void
}

function SearchBar({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="search-bar">
      <input
        ref={inputRef}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        aria-label="Pesquisar gastos"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onChange('')
          }
        }}
        placeholder="Categoria ou valor"
      />
      {value ? (
        <button
          className="search-bar__clear"
          type="button"
          aria-label="Limpar pesquisa"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
        >
          <Icone nome="fechar" tamanho={18} />
        </button>
      ) : null}
    </div>
  )
}

export default SearchBar
