import type { Backup } from '../../../types/gastos'
import { toInputDate } from '../../../utils/dateUtils'

function getExportFileName() {
  return `liora-backup-${toInputDate()}.json`
}

export function downloadRecordsFile(payload: Backup) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = getExportFileName()
  link.click()
  URL.revokeObjectURL(url)
}
