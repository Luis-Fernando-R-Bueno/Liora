import { useState } from 'react'
import './styles.css'

type Pose = 'perfil' | 'joia' | 'espiando'

type Props = {
  id: string
  pose: Pose
  x: number
  y: number
  escala?: number
}

const ESCURO = '#15803d'
const MEDIO = '#22c55e'
const CLARO = '#bbf7d0'

// Área de cada pose: onde o mouse a encontra e por onde passam as pinceladas.
const AREAS: Record<Pose, { x: number; y: number; largura: number; altura: number }> = {
  perfil: { x: 0, y: 0, largura: 226, altura: 140 },
  joia: { x: -92, y: -82, largura: 184, altura: 186 },
  espiando: { x: -74, y: -82, largura: 148, altura: 142 },
}

function desenharPinceladas({ x, y, largura, altura }: (typeof AREAS)[Pose]) {
  const passos = Math.ceil((largura + 40) / 24)

  return Array.from({ length: passos + 1 }, (_, indice) => {
    const pontoY = indice % 2 ? y + altura + 14 : y - 14
    return `${indice ? 'L' : 'M'}${x - 40 + indice * 24} ${pontoY}`
  }).join('')
}

// Cauda enrolada que vai afinando até a ponta.
const CAUDA = (() => {
  const centro = { x: 38, y: 70 }
  const total = 60
  const deFora = ['86 86', '62 93']
  const deDentro = ['86 112', '62 109']

  for (let indice = 0; indice <= total; indice += 1) {
    const avanco = indice / total
    const angulo = Math.PI / 2 + avanco * Math.PI * 3.3
    const raio = 32 - avanco * 26
    const metade = 7.5 - avanco * 4.5
    const ponto = (distancia: number) =>
      `${(centro.x + Math.cos(angulo) * distancia).toFixed(1)} ${(centro.y + Math.sin(angulo) * distancia).toFixed(1)}`

    deFora.push(ponto(raio - metade))
    deDentro.push(ponto(raio + metade))
  }

  return `M${[...deFora, ...deDentro.reverse()].join('L')}Z`
})()

function Olho({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={ESCURO} />
      <circle r={r * 0.84} fill="#86efac" />
      <circle r={r * 0.62} fill="#f7fee7" />
      <g className="camaleao__olhar">
        <circle r={r * 0.4} fill="#052e16" />
        <circle cx={r * 0.14} cy={r * -0.14} r={r * 0.14} fill="#ffffff" />
      </g>
    </g>
  )
}

function Perna({ x, y, cor }: { x: number; y: number; cor: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-28C-12-16 4-10-2 4" fill="none" stroke={cor} strokeWidth="13" strokeLinecap="round" />
      <path d="M-4 0C-16 0-18 12-8 12-2 12 0 8 0 8S3 12 8 12C18 12 14 0 4 0Z" fill={cor} />
    </g>
  )
}

function Perfil({ pele }: { pele: string }) {
  return (
    <>
      <Perna x={104} y={122} cor={ESCURO} />
      <Perna x={164} y={118} cor={ESCURO} />

      <path d={CAUDA} fill={MEDIO} strokeLinejoin="round" />
      <path
        d="M66 62 68 46 79 49 84 34 94 40 101 26 110 35 119 23 127 34 137 25 143 38 153 31 158 48Z"
        fill={ESCURO}
      />
      <path
        d="M58 92C52 58 84 30 124 32 138 33 148 38 156 42 153 26 160 12 172 6 182 18 200 32 214 48 225 58 222 69 210 73 198 77 184 79 174 86 162 102 138 110 108 110 82 110 62 106 58 92Z"
        fill={pele}
      />
      <path d="M72 100C96 90 140 92 168 84 156 102 134 110 108 110 92 110 78 107 72 100Z" fill={CLARO} opacity="0.75" />

      <g fill="none" stroke={ESCURO} strokeLinecap="round" opacity="0.55">
        <path d="M84 50q-9 18 0 34M104 41q-9 22 0 44M126 40q-8 22 0 42" strokeWidth="6" />
        <path d="M160 34C166 28 168 22 171 14M170 42C178 36 178 30 178 22" strokeWidth="3" />
      </g>
      <g fill={CLARO} opacity="0.85">
        <circle cx="94" cy="56" r="3.5" />
        <circle cx="115" cy="52" r="4" />
        <circle cx="116" cy="70" r="3" />
        <circle cx="138" cy="60" r="3.5" />
        <circle cx="74" cy="76" r="3" />
      </g>

      <path d="M217 63C206 70 194 70 184 64" fill="none" stroke={ESCURO} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="211" cy="53" r="2" fill={ESCURO} />
      <circle cx="184" cy="70" r="5" fill="#fb7185" opacity="0.5" />
      <Olho x={186} y={47} r={15} />

      <Perna x={82} y={126} cor={MEDIO} />
      <Perna x={144} y={124} cor={MEDIO} />
    </>
  )
}

function Cabeca({ pele }: { pele: string }) {
  return (
    <>
      <path
        d="M0-76C12-60 32-52 45-32 60-8 55 21 32 35 15 45-15 45-32 35-55 21-60-8-45-32-32-52-12-60 0-76Z"
        fill={pele}
      />
      <path d="M0-76C8-65 19-58 28-50 16-42 8-36 0-24-8-36-16-42-28-50-19-58-8-65 0-76Z" fill={ESCURO} opacity="0.4" />
      <g fill={CLARO} opacity="0.85">
        <circle cy="-46" r="3.5" />
        <circle cx="-10" cy="-50" r="2.5" />
        <circle cx="10" cy="-50" r="2.5" />
      </g>
      <path d="M-34 14C-20 2 20 2 34 14 32 34 16 40 0 40S-32 34-34 14Z" fill={CLARO} opacity="0.5" />
      <path d="M-6 5v1M6 5v1" stroke={ESCURO} strokeWidth="4" strokeLinecap="round" />
      <path d="M-25 17Q0 38 25 17" fill="none" stroke={ESCURO} strokeWidth="4" strokeLinecap="round" />
      <circle cx="-34" cy="17" r="6" fill="#fb7185" opacity="0.5" />
      <circle cx="34" cy="17" r="6" fill="#fb7185" opacity="0.5" />
      <Olho x={-39} y={-15} r={21} />
      <Olho x={39} y={-15} r={21} />
    </>
  )
}

function Joia({ pele }: { pele: string }) {
  return (
    <>
      <path d={CAUDA} fill={MEDIO} transform="translate(-104 4) scale(0.8)" />
      <path d="M-44 112C-58 64-38 28 0 28S58 64 44 112Z" fill={pele} />
      <path d="M-24 112C-30 74-20 48 0 48S30 74 24 112Z" fill={CLARO} opacity="0.8" />
      <path d="M-20 70H20M-23 86H23" stroke={MEDIO} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <Cabeca pele={pele} />

      {/* O braço vem para a frente, por isso a mão é maior. */}
      <g className="camaleao__joia">
        <path d="M34 84C48 92 58 86 62 72" fill="none" stroke={ESCURO} strokeWidth="19" strokeLinecap="round" />
        <path d="M34 84C48 92 58 86 62 72" fill="none" stroke={MEDIO} strokeWidth="14" strokeLinecap="round" />
        <g fill="#6ee7a0" stroke={ESCURO} strokeWidth="3" strokeLinejoin="round">
          <path d="M50 50C54 42 53 32 53 26 53 16 67 15 69 26 70 34 68 42 67 48L80 48C90 48 90 58 85 60 91 62 90 71 84 72 88 75 86 83 79 83H58C46 83 42 60 50 50Z" />
          <path d="M85 60H73M84 72H73" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </>
  )
}

function Espiando({ id, pele }: { id: string; pele: string }) {
  return (
    <>
      <clipPath id={`${id}-borda`}>
        <rect x="-80" y="-90" width="160" height="122" />
      </clipPath>
      <g clipPath={`url(#${id}-borda)`}>
        <Cabeca pele={pele} />
      </g>
      {[-52, 52].map((x) => (
        <g key={x} transform={`translate(${x} 28)`} fill="#6ee7a0" stroke={ESCURO} strokeWidth="2.5">
          <rect x="-15" y="-7" width="11" height="25" rx="5.5" />
          <rect x="-5" y="-8" width="11" height="29" rx="5.5" />
          <rect x="5" y="-7" width="11" height="25" rx="5.5" />
        </g>
      ))}
    </>
  )
}

// Não aparece na cena. Ao passar o mouse (ou tocar) onde ele está, pinceladas o
// revelam de verde aos poucos; depois a tinta desbota e ele some por completo.
function Camaleao({ id, pose, x, y, escala = 1 }: Props) {
  const [pintando, setPintando] = useState(false)
  const base = `camaleao-${id}`
  const area = AREAS[pose]
  const pele = `url(#${base}-pele)`

  return (
    <g
      className={pintando ? 'camaleao camaleao--pintando' : 'camaleao'}
      transform={`translate(${x} ${y}) scale(${escala})`}
      onPointerEnter={() => setPintando(true)}
    >
      <linearGradient id={`${base}-pele`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={MEDIO} />
        <stop offset="1" stopColor="#6ee7a0" />
      </linearGradient>
      <mask
        id={`${base}-mascara`}
        maskUnits="userSpaceOnUse"
        x={area.x - 40}
        y={area.y - 40}
        width={area.largura + 80}
        height={area.altura + 80}
      >
        <path
          className="camaleao__pincel"
          d={desenharPinceladas(area)}
          pathLength="1"
          fill="none"
          stroke="#ffffff"
          strokeWidth="54"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>

      <rect className="camaleao__alvo" x={area.x} y={area.y} width={area.largura} height={area.altura} fill="none" />
      <g
        className="camaleao__tinta"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) {
            setPintando(false)
          }
        }}
      >
        <g mask={`url(#${base}-mascara)`}>
          {pose === 'perfil' ? <Perfil pele={pele} /> : null}
          {pose === 'joia' ? <Joia pele={pele} /> : null}
          {pose === 'espiando' ? <Espiando id={base} pele={pele} /> : null}
        </g>
      </g>
    </g>
  )
}

export default Camaleao
