// Ícones do Lucide (https://lucide.dev).
const DESENHOS = {
  enviar: [
    'M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z',
    'M20.7 3.3 9.34 14.66',
  ],
  ativar: ['M12 2v10', 'M18.4 6.6a9 9 0 1 1-12.77.04'],
  inativar: [
    'M18.36 6.64A9 9 0 0 1 20.77 15',
    'M6.16 6.16a9 9 0 1 0 12.68 12.68',
    'M12 2v4',
    'm2 2 20 20',
  ],
  remover: [
    'M3 6h18',
    'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6',
    'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2',
    'M10 11v6',
    'M14 11v6',
  ],
  confirmar: ['M20 6 9 17l-5-5'],
  voltar: ['m15 18-6-6 6-6'],
  avancar: ['m9 18 6-6-6-6'],
  dobrar: ['m6 9 6 6 6-6'],
  adicionar: ['M5 12h14', 'M12 5v14'],
  filtrar: [
    'M10 5H3',
    'M12 19H3',
    'M14 3v4',
    'M16 17v4',
    'M21 12h-9',
    'M21 19h-5',
    'M21 5h-7',
    'M8 10v4',
    'M8 12H3',
  ],
  pausar: ['M7 4v16', 'M17 4v16'],
  continuar: ['m6 3 14 9-14 9z'],
  fechar: ['M18 6 6 18', 'm6 6 12 12'],
}

type Props = {
  nome: keyof typeof DESENHOS
  tamanho?: number
  cor?: string
  className?: string
}

function Icone({ nome, tamanho = 24, cor = 'currentColor', className }: Props) {
  return (
    <svg
      className={className}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke={cor}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {DESENHOS[nome].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

export default Icone
