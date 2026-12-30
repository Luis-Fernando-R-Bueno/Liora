import { useState } from 'react'
import type { Ref } from 'react'
import ModalCalendario, { BlocoCalendario } from '../../../../../componentes/compartilhado/modalCalendario'
import type { Gasto } from '../../../../../componentes/compartilhado/modalCalendario'
import { formatDate, formatMonthLabel, getMonthKey, shiftMonthKey, toInputDate } from '../../../../../utils/dateUtils'
import '../../../../../componentes/compartilhado/calendarField/styles.css'
import './styles.css'

const DIAS_DA_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

type CalendarioProps = {
  gastos: Gasto[]
  valor: string
  aoEscolher: (data: string) => void
  aoFechar: () => void
}

type CampoProps = {
  buttonRef: Ref<HTMLButtonElement>
  gastos: Gasto[]
  label: string
  onChange: (data: string) => void
  value: string
}

function somarDias(chave: string, dias: number) {
  const [ano, mes, dia] = chave.split('-').map(Number)
  return toInputDate(new Date(ano, mes - 1, dia + dias))
}

// Os dias do mês, com espaços vazios antes do primeiro para alinhar a semana.
function montarCelulas(mes: string) {
  const [ano, numeroMes] = mes.split('-').map(Number)
  const vazios = new Date(ano, numeroMes - 1, 1).getDay()
  const diasNoMes = new Date(ano, numeroMes, 0).getDate()

  return [
    ...Array.from({ length: vazios }, () => null),
    ...Array.from({ length: diasNoMes }, (_, indice) =>
      toInputDate(new Date(ano, numeroMes - 1, indice + 1)),
    ),
  ]
}

function Calendario({ gastos, valor, aoEscolher, aoFechar }: CalendarioProps) {
  const hoje = toInputDate()
  // O dia com o foco também define o mês aberto.
  const [focado, setFocado] = useState(valor || hoje)
  const mes = getMonthKey(focado)
  const gastosDoMes = gastos.filter((gasto) => getMonthKey(gasto.date) === mes)

  function trocarMes(passo: number) {
    const novoMes = shiftMonthKey(mes, passo)
    setFocado(getMonthKey(valor) === novoMes ? valor : `${novoMes}-01`)
  }

  return (
    <ModalCalendario
      titulo={formatMonthLabel(mes)}
      periodo="mês"
      gastosDoPeriodo={gastosDoMes}
      focado={focado}
      colunas={7}
      aoAndar={(passo) => setFocado(somarDias(focado, passo))}
      aoTrocarPeriodo={trocarMes}
      aoFechar={aoFechar}
    >
      <div className="modal-calendario__grade calendario-gastos__semana" aria-hidden="true">
        {DIAS_DA_SEMANA.map((dia) => (
          <span key={dia}>{dia}</span>
        ))}
      </div>

      <div className="modal-calendario__grade">
        {montarCelulas(mes).map((dia, indice) =>
          dia ? (
            <BlocoCalendario
              key={dia}
              chave={dia}
              texto={Number(dia.slice(8))}
              descricao={formatDate(dia)}
              gastos={gastosDoMes.filter((gasto) => gasto.date === dia)}
              atual={dia === hoje}
              escolhido={dia === valor}
              focado={dia === focado}
              aoEscolher={() => aoEscolher(dia)}
            />
          ) : (
            <span key={`vazio-${indice}`} />
          ),
        )}
      </div>
    </ModalCalendario>
  )
}

// Campo de data que abre o calendário do mês, com os gastos já cadastrados.
function CalendarioGastos({ buttonRef, gastos, label, onChange, value }: CampoProps) {
  const [aberto, setAberto] = useState(false)

  return (
    <div className="calendar-field">
      <span className="calendar-field__label">{label}</span>
      <button
        ref={buttonRef}
        className="calendar-field__trigger"
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label}: ${value ? formatDate(value) : 'selecionar data'}`}
        onClick={() => setAberto(true)}
      >
        <span>{value ? formatDate(value) : 'Selecionar data'}</span>
      </button>

      {aberto ? (
        <Calendario
          gastos={gastos}
          valor={value}
          aoEscolher={onChange}
          aoFechar={() => setAberto(false)}
        />
      ) : null}
    </div>
  )
}

export default CalendarioGastos
