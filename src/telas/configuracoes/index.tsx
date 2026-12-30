import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import CategoryManager from './componentes/categoryManager'
import type { CategoryManagerProps } from './componentes/categoryManager'
import ExpenseDataActions from './componentes/expenseDataActions'
import type { ExpenseDataActionsProps } from './componentes/expenseDataActions'
import {
  formatCurrency,
  formatCurrencyInput,
  formatCurrencyTyping,
  parseLocalizedCurrencyInput,
} from '../../utils/formatCurrency'
import './styles.css'

type Props = CategoryManagerProps &
  ExpenseDataActionsProps & {
    monthlySalary: number
    // Devolve se conseguiu salvar.
    onUpdateMonthlySalary: (value: number) => boolean
  }

function Configuracoes({
  categories,
  monthlySalary,
  onAddCategory,
  onExportRecords,
  onImportRecords,
  onRemoveCategory,
  onToggleCategory,
  onUpdateCategory,
  onUpdateMonthlySalary,
}: Props) {
  const [salaryInput, setSalaryInput] = useState('')
  const [salaryFeedback, setSalaryFeedback] = useState('')
  const [isEditingSalary, setIsEditingSalary] = useState(false)
  const salaryInputRef = useRef<HTMLInputElement>(null)
  const isCancelingRef = useRef(false)

  function handleStartEditSalary() {
    // Depois de um valor inválido, volta ao campo sem apagar o que foi digitado.
    if (isEditingSalary) {
      return
    }

    setSalaryInput(formatCurrencyInput(monthlySalary))
    setSalaryFeedback('')
    setIsEditingSalary(true)
  }

  function handleSaveSalary() {
    if (isCancelingRef.current) {
      isCancelingRef.current = false
      setSalaryFeedback('')
      setIsEditingSalary(false)
      return
    }

    const nextSalary = salaryInput.trim() ? parseLocalizedCurrencyInput(salaryInput) : 0

    if (!Number.isFinite(nextSalary) || nextSalary < 0) {
      setSalaryFeedback('Informe um salário válido.')
      return
    }

    setIsEditingSalary(false)

    if (nextSalary !== monthlySalary) {
      const saved = onUpdateMonthlySalary(nextSalary)
      const successMessage = nextSalary > 0 ? 'Salário salvo.' : 'Salário removido.'
      setSalaryFeedback(saved ? successMessage : 'Não foi possível salvar o salário.')
    }
  }

  function handleSalaryKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      isCancelingRef.current = true
      salaryInputRef.current?.blur()
    }
  }

  return (
    <section className="configuracoes" aria-label="Configurações">
      <form
        className="salario-config"
        onSubmit={(event) => {
          event.preventDefault()
          salaryInputRef.current?.blur()
        }}
      >
        <label>
          <span>Salário mensal</span>
          <input
            ref={salaryInputRef}
            type="text"
            inputMode="decimal"
            enterKeyHint="done"
            value={isEditingSalary ? salaryInput : formatCurrency(monthlySalary)}
            onFocus={handleStartEditSalary}
            onBlur={handleSaveSalary}
            onKeyDown={handleSalaryKeyDown}
            onChange={(event) => {
              setSalaryInput(formatCurrencyTyping(event.target.value))
              setSalaryFeedback('')
            }}
            placeholder="0,00"
          />
        </label>

        {salaryFeedback ? (
          <small className="salario-config__feedback" role="status">
            {salaryFeedback}
          </small>
        ) : null}
      </form>

      <CategoryManager
        categories={categories}
        onAddCategory={onAddCategory}
        onRemoveCategory={onRemoveCategory}
        onToggleCategory={onToggleCategory}
        onUpdateCategory={onUpdateCategory}
      />

      <ExpenseDataActions onExportRecords={onExportRecords} onImportRecords={onImportRecords} />
    </section>
  )
}

export default Configuracoes
