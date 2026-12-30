/** Texto sem acentos e em minúsculas, para comparar e pesquisar. */
export function normalizeText(value: unknown) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}
