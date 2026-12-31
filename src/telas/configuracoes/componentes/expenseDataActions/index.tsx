import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { Backup, ImportResult } from '../../../../types/gastos'
import { downloadRecordsFile } from '../../utils/recordsFile'
import './styles.css'

export type ExpenseDataActionsProps = {
  onExportRecords: () => Backup
  onImportRecords: (data: unknown) => ImportResult
}

function describeResult(result: ImportResult) {
  const parts = [
    `${result.importedCount} ${result.importedCount === 1 ? 'gasto importado' : 'gastos importados'}`,
  ]

  if (result.skippedCount > 0) {
    parts.push(`${result.skippedCount} já ${result.skippedCount === 1 ? 'existia' : 'existiam'}`)
  }

  if (result.invalidCount > 0) {
    parts.push(
      `${result.invalidCount} ${result.invalidCount === 1 ? 'inválido ignorado' : 'inválidos ignorados'}`,
    )
  }

  if (result.categoriesChanged) {
    parts.push('categorias atualizadas')
  }

  if (result.salaryRestored) {
    parts.push('salário restaurado')
  }

  return `${parts.join(', ')}.`
}

function ExpenseDataActions({ onExportRecords, onImportRecords }: ExpenseDataActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState('')
  const [isError, setIsError] = useState(false)

  function showFeedback(message: string, error = false) {
    setFeedback(message)
    setIsError(error)
  }

  function handleExport() {
    downloadRecordsFile(onExportRecords())
    showFeedback('Backup exportado.')
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]

    if (!file) {
      return
    }

    try {
      const result = onImportRecords(JSON.parse(await file.text()))
      const foundNothing =
        result.totalCount === 0 && !result.categoriesChanged && !result.salaryRestored

      if (foundNothing) {
        showFeedback('Nada novo para importar nesse arquivo.', true)
      } else {
        showFeedback(describeResult(result))
      }
    } catch {
      showFeedback('Não foi possível ler o arquivo. Verifique se é um backup válido.', true)
    } finally {
      // Permite escolher o mesmo arquivo de novo.
      input.value = ''
    }
  }

  return (
    <section className="expense-data-actions" aria-labelledby="backup-titulo">
      <div className="expense-data-actions__intro">
        <h2 id="backup-titulo">Backup</h2>
        <p>
          Seus dados ficam só neste navegador. Exporte um arquivo com os gastos, as categorias e o
          salário para não perdê-los.
        </p>
      </div>

      <div className="expense-data-actions__buttons">
        <button className="action-button" type="button" onClick={handleExport}>
          Exportar
        </button>
        <button
          className="action-button expense-data-actions__importar"
          type="button"
          onClick={() => fileInputRef.current?.click()}
        >
          Importar
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          aria-label="Arquivo de backup"
          hidden
          onChange={handleImportFile}
        />
      </div>

      {feedback ? (
        <p
          className={
            isError
              ? 'expense-data-actions__feedback expense-data-actions__feedback--error'
              : 'expense-data-actions__feedback'
          }
          role="status"
        >
          {feedback}
        </p>
      ) : null}
    </section>
  )
}

export default ExpenseDataActions
