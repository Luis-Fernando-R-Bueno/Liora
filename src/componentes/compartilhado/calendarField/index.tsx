import { useState } from 'react'
import { formatMonthLabel, getCurrentMonthKey, getMonthKey, shiftMonthKey } from '../../../utils/dateUtils'
import ModalCalendario, { BlocoCalendario } from '../modalCalendario'
import type { Gasto } from '../modalCalendario'
import './styles.css'

type MonthCalendarProps = {
  expenses: Gasto[]
  onChange: (monthKey: string) => void
  onClose: () => void
  value: string
}

type MonthFieldProps = Omit<MonthCalendarProps, 'onClose'> & {
  label: string
}

function getMonthName(monthKey: string) {
  return formatMonthLabel(monthKey).split(' ')[0]
}

function getShortMonthLabel(monthKey: string) {
  return `${getMonthName(monthKey).slice(0, 3)}/${monthKey.slice(0, 4)}`
}

function MonthCalendar({ expenses, onChange, onClose, value }: MonthCalendarProps) {
  const currentMonthKey = getCurrentMonthKey()
  // O mês com o foco também define o ano aberto.
  const [focusedMonth, setFocusedMonth] = useState(value)
  const year = focusedMonth.slice(0, 4)
  const yearExpenses = expenses.filter((expense) => expense.date.startsWith(`${year}-`))

  return (
    <ModalCalendario
      titulo={year}
      periodo="ano"
      gastosDoPeriodo={yearExpenses}
      focado={focusedMonth}
      colunas={window.matchMedia('(max-width: 560px)').matches ? 3 : 4}
      aoAndar={(step) => setFocusedMonth(shiftMonthKey(focusedMonth, step))}
      aoTrocarPeriodo={(step) => setFocusedMonth(shiftMonthKey(focusedMonth, step * 12))}
      aoFechar={onClose}
    >
      <div className="modal-calendario__grade modal-calendario__grade--meses">
        {Array.from({ length: 12 }, (_, index) => {
          const monthKey = `${year}-${String(index + 1).padStart(2, '0')}`

          return (
            <BlocoCalendario
              key={monthKey}
              chave={monthKey}
              texto={getMonthName(monthKey).slice(0, 3)}
              descricao={formatMonthLabel(monthKey)}
              gastos={yearExpenses.filter((expense) => getMonthKey(expense.date) === monthKey)}
              atual={monthKey === currentMonthKey}
              escolhido={monthKey === value}
              focado={monthKey === focusedMonth}
              aoEscolher={() => onChange(monthKey)}
            />
          )
        })}
      </div>
    </ModalCalendario>
  )
}

export function MonthField({ expenses, label, onChange, value }: MonthFieldProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="calendar-field month-field">
      {label ? <span className="calendar-field__label">{label}</span> : null}
      <button
        className="calendar-field__trigger calendar-field__trigger--compact"
        type="button"
        aria-haspopup="dialog"
        title={formatMonthLabel(value)}
        onClick={() => setIsOpen(true)}
      >
        <span>{getShortMonthLabel(value)}</span>
      </button>

      {isOpen ? (
        <MonthCalendar
          expenses={expenses}
          value={value}
          onChange={onChange}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </div>
  )
}
