import { useRef, useState } from 'react'
import CategoryManager from './componentes/categoryManager'
import {
  formatCurrency,
  formatCurrencyInput,
  formatCurrencyTyping,
  parseLocalizedCurrencyInput,
} from '../../utils/formatCurrency'
import './styles.css'

function Configuracoes({
  categories,
  monthlySalary = 0,
  onAddCategory,
  onRemoveCategory,
  onToggleCategory,
  onUpdateCategory,
  onUpdateMonthlySalary,
}) {
  const [salaryInput, setSalaryInput] = useState('')
  const [salaryFeedback, setSalaryFeedback] = useState('')
  const [isEditingSalary, setIsEditingSalary] = useState(false)
  const salaryInputRef = useRef(null)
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
      onUpdateMonthlySalary(nextSalary)
      setSalaryFeedback(nextSalary > 0 ? 'Salário salvo.' : 'Salário removido.')
    }
  }

  function handleSalaryKeyDown(event) {
    if (event.key === 'Escape') {
      isCancelingRef.current = true
      salaryInputRef.current.blur()
    }
  }

  return (
    <section className="configuracoes" aria-label="Configurações">
      <form
        className="salario-config"
        onSubmit={(event) => {
          event.preventDefault()
          salaryInputRef.current.blur()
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
    </section>
  )
}

export default Configuracoes
