import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Icone from '../../../../../componentes/compartilhado/icone'
import SeletorDobravel from '../../../../../componentes/compartilhado/seletorDobravel'
import type { Category, Expense, ExpenseInput, ExpenseWithCategory } from '../../../../../types/gastos'
import { isCreditCardCategory, sortCategoriesByName } from '../../../../../utils/categoryUtils'
import { toInputDate } from '../../../../../utils/dateUtils'
import {
  formatCurrency,
  formatCurrencyInput,
  formatCurrencyTyping,
  parseLocalizedCurrencyInput,
} from '../../../../../utils/formatCurrency'
import CalendarioGastos from '../calendarioGastos'
import './styles.css'

type FormData = {
  date: string
  categoryId: string
  value: string
}

type Props = {
  categories: Category[]
  // null = novo gasto.
  editingExpense: Expense | null
  expenses: ExpenseWithCategory[]
  onAddExpense: (expense: ExpenseInput) => boolean
  onClose: () => void
  onUpdateExpense: (id: string, expense: ExpenseInput) => boolean
}

function getInitialFormData(
  editingExpense: Expense | null,
  initialCategoryId: string,
  categories: Category[],
): FormData {
  if (editingExpense) {
    // Se a categoria do gasto não existe mais (ex.: categoria excluída),
    // cair no id original deixaria o <select> sem nenhuma opção
    // correspondente e o gasto "preso" em uma categoria fantasma — usa a
    // mesma categoria padrão de um gasto novo nesse caso.
    const hasValidCategory = categories.some(
      (category) => category.id === editingExpense.categoryId,
    )

    return {
      date: editingExpense.date,
      categoryId: hasValidCategory ? editingExpense.categoryId : initialCategoryId,
      value: formatCurrencyInput(editingExpense.value),
    }
  }

  return {
    date: toInputDate(),
    categoryId: initialCategoryId,
    value: '',
  }
}

// Modal de novo gasto e de edição. Monte só enquanto estiver aberto.
function ExpenseForm({
  categories,
  editingExpense,
  expenses,
  onAddExpense,
  onClose,
  onUpdateExpense,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const firstInputRef = useRef<HTMLButtonElement>(null)
  const initialCategoryId = useMemo(() => {
    const activeCategories = categories.filter((category) => category.ativa)
    const creditCardCategory = activeCategories.find(isCreditCardCategory)

    return creditCardCategory?.id ?? activeCategories[0]?.id ?? categories[0]?.id ?? ''
  }, [categories])
  const [formData, setFormData] = useState(() =>
    getInitialFormData(editingExpense, initialCategoryId, categories),
  )
  const valueInputRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState('')
  const [isError, setIsError] = useState(false)

  const availableCategories = useMemo(
    () =>
      sortCategoriesByName(
        categories.filter(
          (category) => category.ativa || category.id === formData.categoryId,
        ),
      ),
    [categories, formData.categoryId],
  )
  const isEditing = editingExpense !== null

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal()
      firstInputRef.current?.focus()
    }
  }, [])

  function updateField(field: keyof FormData, value: string) {
    setFormData((currentData) => ({
      ...currentData,
      [field]: value,
    }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const expenseData = { ...formData, value: parseLocalizedCurrencyInput(formData.value) }
    const success = editingExpense
      ? onUpdateExpense(editingExpense.id, expenseData)
      : onAddExpense(expenseData)

    if (!success) {
      setFeedback('Preencha data, categoria e um valor maior que zero.')
      setIsError(true)
      return
    }

    if (isEditing) {
      dialogRef.current?.close()
      return
    }

    // Continua aberto para cadastrar vários seguidos, com a mesma data e categoria.
    updateField('value', '')
    setFeedback(`Gasto de ${formatCurrency(expenseData.value)} cadastrado.`)
    setIsError(false)
    valueInputRef.current?.focus()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-gasto"
      aria-labelledby="modal-gasto-titulo"
      onClose={(event) => {
        // No React, o fechamento do calendário (que fica dentro deste modal) chega até aqui.
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      onClick={(event) => {
        // O formulário cobre todo o dialog: clique direto nele é clique no fundo.
        if (event.target === event.currentTarget) {
          dialogRef.current?.close()
        }
      }}
    >
      <form className="expense-form" onSubmit={handleSubmit}>
        <div className="modal-gasto__topo">
          <h2 id="modal-gasto-titulo">{isEditing ? 'Editar gasto' : 'Novo gasto'}</h2>
          <button
            className="modal-gasto__fechar"
            type="button"
            aria-label="Fechar formulário"
            onClick={() => dialogRef.current?.close()}
          >
            <Icone nome="fechar" />
          </button>
        </div>

        <div className="expense-form__grid">
          <CalendarioGastos
            buttonRef={firstInputRef}
            gastos={expenses}
            label="Data"
            value={formData.date}
            onChange={(value) => updateField('date', value)}
          />

          <SeletorDobravel
            rotulo="Categoria"
            vazio="Nenhuma categoria"
            opcoes={availableCategories.map(({ id, nome, cor }) => ({ valor: id, nome, cor }))}
            valor={formData.categoryId}
            onChange={(value) => updateField('categoryId', value)}
          />

          <label>
            <span>Valor</span>
            <span className="expense-form__value" data-valor={formData.value || '0,00'}>
              <input
                ref={valueInputRef}
                required
                type="text"
                inputMode="decimal"
                size={1}
                value={formData.value}
                onChange={(event) => {
                  updateField('value', formatCurrencyTyping(event.target.value))
                  setFeedback('')
                }}
                onBlur={() =>
                  updateField('value', formatCurrencyInput(parseLocalizedCurrencyInput(formData.value)))
                }
                placeholder="0,00"
              />
            </span>
          </label>

          <div className="expense-form__actions">
            {isEditing ? (
              <button className="button button--ghost" type="button" onClick={() => dialogRef.current?.close()}>
                Cancelar
              </button>
            ) : null}
            <button className="button button--primary" type="submit">
              {isEditing ? 'Salvar alterações' : 'Cadastrar gasto'}
            </button>
          </div>
        </div>

        {feedback ? (
          <p
            className={
              isError
                ? 'expense-form__feedback expense-form__feedback--error'
                : 'expense-form__feedback'
            }
            role="status"
          >
            {feedback}
          </p>
        ) : null}
      </form>
    </dialog>
  )
}

export default ExpenseForm
