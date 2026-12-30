// No Windows, o Vitest não encontra os testes quando o terminal abre a pasta
// com a letra do disco minúscula (c:\), como o do VS Code costuma fazer.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'

const { status } = spawnSync(
  process.execPath,
  ['node_modules/vitest/vitest.mjs', 'run', ...process.argv.slice(2)],
  { cwd: realpathSync.native('.'), stdio: 'inherit' },
)

process.exit(status ?? 1)
