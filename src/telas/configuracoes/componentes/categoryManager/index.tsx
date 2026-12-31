import { useMemo, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import BotaoExcluir from '../../../../componentes/compartilhado/botaoExcluir'
import EstadoVazio from '../../../../componentes/compartilhado/estadoVazio'
import Icone from '../../../../componentes/compartilhado/icone'
import type { Category } from '../../../../types/gastos'
import { sortCategoriesByName } from '../../../../utils/categoryUtils'
import './styles.css'

const INVALID_NAME_MESSAGE = 'Informe um nome único para a categoria.'

type CategoryActions = {
  onRemoveCategory: (id: string) => 'inactive' | 'removed'
  onToggleCategory: (id: string) => void
  onUpdateCategory: (id: string, name: string) => boolean
}

export type CategoryManagerProps = CategoryActions & {
  categories: Category[]
  onAddCategory: (name: string) => boolean
}

function CategoryItem({
  category,
  onRemoveCategory,
  onToggleCategory,
  onUpdateCategory,
}: CategoryActions & { category: Category }) {
  const [nameInput, setNameInput] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [feedback, setFeedback] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const isCancelingRef = useRef(false)
  const shownName = isEditing ? nameInput : category.nome

  function handleStartEdit() {
    // Depois de um nome inválido, volta ao campo sem apagar o que foi digitado.
    if (isEditing) {
      return
    }

    setNameInput(category.nome)
    setFeedback('')
    setIsEditing(true)
  }

  function handleSave() {
    const isUnchanged = nameInput.trim() === category.nome

    if (isCancelingRef.current || isUnchanged || onUpdateCategory(category.id, nameInput)) {
      isCancelingRef.current = false
      setFeedback('')
      setIsEditing(false)
      return
    }

    setFeedback(INVALID_NAME_MESSAGE)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      isCancelingRef.current = true
    }

    if (event.key === 'Escape' || event.key === 'Enter') {
      inputRef.current?.blur()
    }
  }

  function handleRemove() {
    if (onRemoveCategory(category.id) === 'inactive') {
      setFeedback('Há gastos nesta categoria, por isso ela foi apenas inativada.')
    }
  }

  return (
    <article className="category-manager__item">
      <span
        className="category-manager__color"
        style={{ '--category-color': category.cor }}
        aria-hidden="true"
      />

      <div className="category-manager__main">
        <span className="category-manager__name" data-nome={shownName}>
          <input
            ref={inputRef}
            type="text"
            size={1}
            aria-label={`Nome da categoria ${category.nome}`}
            enterKeyHint="done"
            value={shownName}
            onFocus={handleStartEdit}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            onChange={(event) => {
              setNameInput(event.target.value)
              setFeedback('')
            }}
          />
        </span>
        <span
          className={
            category.ativa
              ? 'category-manager__status category-manager__status--ativa'
              : 'category-manager__status'
          }
        >
          {category.ativa ? 'Ativa' : 'Inativa'}
        </span>
      </div>

      <div className="category-manager__actions">
        <button
          className="action-button category-manager__toggle"
          type="button"
          title={category.ativa ? 'Inativar categoria' : 'Ativar categoria'}
          aria-label={category.ativa ? 'Inativar categoria' : 'Ativar categoria'}
          onClick={() => {
            onToggleCategory(category.id)
            setFeedback('')
          }}
        >
          <span className="action-button__texto">{category.ativa ? 'Inativar' : 'Ativar'}</span>
          <Icone
            className="action-button__icone"
            nome={category.ativa ? 'inativar' : 'ativar'}
            tamanho={20}
          />
        </button>
        <BotaoExcluir rotulo="Remover" descricao="Remover categoria" onExcluir={handleRemove} />
      </div>

      {feedback ? (
        <p className="category-manager__feedback" role="status">
          {feedback}
        </p>
      ) : null}
    </article>
  )
}

function CategoryManager({
  categories,
  onAddCategory,
  onRemoveCategory,
  onToggleCategory,
  onUpdateCategory,
}: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('')
  const [feedback, setFeedback] = useState('')
  const sortedCategories = useMemo(() => sortCategoriesByName(categories), [categories])

  function handleAddCategory(event: FormEvent) {
    event.preventDefault()
    const created = onAddCategory(newCategoryName)

    if (created) {
      setNewCategoryName('')
      setFeedback('')
      return
    }

    setFeedback(INVALID_NAME_MESSAGE)
  }

  return (
    <>
      <section className="category-manager__intro">
        <h2>Categorias</h2>

        <form className="category-manager__form" onSubmit={handleAddCategory}>
          <input
            type="text"
            aria-label="Nome da nova categoria"
            value={newCategoryName}
            onChange={(event) => setNewCategoryName(event.target.value)}
            placeholder="Ex.: Saúde"
          />
          <button
            className="category-manager__enviar"
            type="submit"
            title="Adicionar categoria"
            aria-label="Adicionar categoria"
          >
            <Icone nome="enviar" cor="#fafafa" />
          </button>
        </form>

        {feedback ? (
          <p className="category-manager__feedback" role="status">
            {feedback}
          </p>
        ) : null}
      </section>

      <section className="category-manager__list" aria-label="Lista de categorias">
        {sortedCategories.length === 0 ? <EstadoVazio tipo="categorias" /> : null}

        {sortedCategories.map((category) => (
          <CategoryItem
            key={category.id}
            category={category}
            onRemoveCategory={onRemoveCategory}
            onToggleCategory={onToggleCategory}
            onUpdateCategory={onUpdateCategory}
          />
        ))}
      </section>
    </>
  )
}

export default CategoryManager
