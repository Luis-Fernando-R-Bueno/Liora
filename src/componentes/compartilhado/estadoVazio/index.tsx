import type { CSSProperties } from 'react'
import Camaleao from './camaleao'
import './styles.css'

function ordem(valor: number) {
  return { '--ordem': valor } as CSSProperties
}

function Brilhos({ pontos }: { pontos: number[][] }) {
  return pontos.map(([cx, cy, r], indice) => (
    <circle
      key={`${cx}-${cy}`}
      className="estado-vazio__brilho"
      style={ordem(indice)}
      cx={cx}
      cy={cy}
      r={r}
      fill="#e9d5ff"
    />
  ))
}

function Moeda({ x, y, r, cor }: { x: number; y: number; r: number; cor: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={cor} />
      <circle r={r * 0.68} fill="none" stroke="#4b2354" strokeWidth="2.5" opacity="0.55" />
      <path d={`M0${-r * 0.32}V${r * 0.32}`} stroke="#4b2354" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

// Cada pilha: posição e o quanto cada moeda está fora do prumo, de baixo para cima.
const PILHAS = [
  { x: 222, desvios: [0, 3, -2, 2, -1] },
  { x: 341, desvios: [0, -3, 2, -1] },
  { x: 281, desvios: [0, 2, -3, 1, 3, -1, 2] },
]

function PilhaDeMoedas({ x, desvios, indice }: { x: number; desvios: number[]; indice: number }) {
  return (
    <g transform={`translate(${x} 272)`}>
      <g className="estado-vazio__vibra" style={ordem(indice)}>
        {desvios.map((desvio, nivel) => (
          <g key={nivel} transform={`translate(${desvio} ${-12 * (nivel + 1)})`}>
            <g
              className={nivel === desvios.length - 1 ? 'estado-vazio__salta' : undefined}
              style={ordem(indice)}
            >
              <path d="M-32 0V11A32 9 0 0 0 32 11V0Z" fill={nivel % 2 ? '#7e3fc0' : '#6d35a8'} />
              <ellipse rx="32" ry="9" fill={nivel % 2 ? '#c084fc' : '#a855f7'} />
              <ellipse rx="22" ry="5.5" fill="none" stroke="#6d35a8" strokeWidth="2" opacity="0.7" />
            </g>
          </g>
        ))}
      </g>
    </g>
  )
}

// Painel sem gastos: carteira com uma pilha de moedas que vibra de tempos em
// tempos. O camaleão fica atrás da pilha.
function CenaCarteira() {
  return (
    <>
      <Brilhos pontos={[[92, 92, 2.2], [150, 40, 2.6], [398, 28, 2], [500, 176, 2.4], [60, 168, 1.8]]} />

      <g className="estado-vazio__espia" style={ordem(0)}>
        <g transform="rotate(-7 230 100)">
          <path d="M182 22H270V150H182Z" fill="#e9d5ff" />
          <path d="M198 44H254M198 60H254M198 76H232" stroke="#b79bd3" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      <g className="estado-vazio__espia" style={ordem(2)}>
        <g transform="rotate(8 344 100)">
          <rect x="292" y="48" width="104" height="100" rx="10" fill="#a855f7" />
          <path d="M292 74H396" stroke="#7e3fc0" strokeWidth="14" />
        </g>
      </g>

      <rect x="118" y="92" width="324" height="176" rx="26" fill="#432d57" />
      <rect
        x="130"
        y="104"
        width="300"
        height="152"
        rx="17"
        fill="none"
        stroke="#6b4a8a"
        strokeWidth="2.5"
        strokeDasharray="8 8"
      />
      <rect x="396" y="158" width="68" height="44" rx="22" fill="#6b4a8a" />
      <circle cx="418" cy="180" r="9" fill="#d8b4fe" />

      <Camaleao id="carteira" pose="perfil" x={166} y={116} />
      {PILHAS.map((pilha, indice) => (
        <PilhaDeMoedas key={pilha.x} {...pilha} indice={indice} />
      ))}

      <Moeda x={76} y={250} r={22} cor="#a855f7" />
      <g className="estado-vazio__flutua">
        <Moeda x={496} y={104} r={19} cor="#c084fc" />
      </g>
      <Moeda x={490} y={254} r={18} cor="#a855f7" />
    </>
  )
}

// Lista sem resultado: uma lupa procurando sobre folhas em branco. O camaleão
// fica dentro da lente e faz um joia.
function CenaLupa() {
  return (
    <>
      <Brilhos pontos={[[56, 70, 2.4], [70, 200, 1.8], [512, 60, 2.6], [500, 190, 2]]} />

      <g transform="rotate(-9 190 160)">
        <rect x="98" y="52" width="170" height="212" rx="16" fill="#432d57" />
        <path d="M120 84H212M120 108H190M120 212H204M120 236H176" stroke="#6b4a8a" strokeWidth="8" strokeLinecap="round" />
      </g>
      <g transform="rotate(8 380 150)">
        <rect x="312" y="44" width="158" height="204" rx="16" fill="#4f3766" />
        <path d="M414 78H448M422 102H448M414 214H446" stroke="#7a589c" strokeWidth="8" strokeLinecap="round" />
      </g>

      <clipPath id="estado-vazio-lente">
        <circle r="103" />
      </clipPath>
      <g transform="translate(276 142)">
        <g className="estado-vazio__procura">
          <path d="M80 82 134 130" stroke="#4b2354" strokeWidth="26" strokeLinecap="round" />
          <path d="M96 96 134 130" stroke="#7e3fc0" strokeWidth="26" strokeLinecap="round" />
          <circle r="109" fill="#33263f" stroke="#a855f7" strokeWidth="13" />
          <g clipPath="url(#estado-vazio-lente)">
            <Camaleao id="lupa" pose="joia" x={-3} y={4} />
          </g>
          <path
            d="M-84-32A90 90 0 0 1-32-84"
            fill="none"
            stroke="#e9d5ff"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>
      </g>
    </>
  )
}

const DIAS = [0, 1, 2].flatMap((linha) =>
  [0, 1, 2, 3, 4, 5].map((coluna) => [150 + coluna * 46, 162 + linha * 34]),
)

function FolhaDoMes({ cor }: { cor: string }) {
  return (
    <>
      <path d="M130 140H430V250Q430 270 410 270H150Q130 270 130 250Z" fill={cor} />
      {DIAS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="30" height="24" rx="7" fill="#6b4a8a" opacity="0.55" />
      ))}
    </>
  )
}

// Histórico vazio: as folhas do calendário vão caindo, como se o tempo
// passasse. O camaleão fica em cima dele.
function CenaCalendario() {
  return (
    <>
      <mask id="estado-vazio-lua">
        <circle cx="482" cy="66" r="28" fill="#ffffff" />
        <circle cx="495" cy="57" r="25" fill="#000000" />
      </mask>
      <rect x="446" y="30" width="72" height="72" fill="#d8b4fe" mask="url(#estado-vazio-lua)" />
      <Brilhos
        pontos={[[60, 122, 2.4], [96, 48, 2], [170, 74, 1.8], [84, 200, 1.8], [390, 52, 2.2], [488, 152, 2.2], [512, 210, 1.8]]}
      />

      <Camaleao id="calendario" pose="perfil" x={190} y={2} escala={0.8} />

      <FolhaDoMes cor="#432d57" />
      {[0, 1, 2].map((indice) => (
        <g
          key={indice}
          className="estado-vazio__folha"
          style={{ ...ordem(indice), '--lado': indice % 2 ? 1 : -1 } as CSSProperties}
        >
          <FolhaDoMes cor="#4b3361" />
        </g>
      ))}

      <path d="M130 150V130Q130 110 150 110H410Q430 110 430 130V150Z" fill="#a855f7" />
      <path d="M236 131H324" stroke="#f3e8ff" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
      {[166, 394].map((x) => (
        <rect key={x} x={x - 6} y="98" width="12" height="30" rx="6" fill="#e9d5ff" />
      ))}
    </>
  )
}

function Etiqueta({ x, y, cor, giro }: { x: number; y: number; cor: string; giro: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="estado-vazio__balanca" style={ordem(giro)}>
        <path d="M0 0V34" stroke="#6b4a8a" strokeWidth="3" />
        <path d="M-12 26H12L34 48V112Q34 120 26 120H-26Q-34 120-34 112V48Z" fill={cor} />
        <circle cy="42" r="6" fill="#303030" />
        <path d="M-16 76H16M-16 94H4" stroke="#4b2354" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      </g>
    </g>
  )
}

// Sem categorias: etiquetas em branco balançando em um varal. O camaleão espia
// por trás da maior.
function CenaEtiquetas() {
  return (
    <>
      <Brilhos pontos={[[136, 206, 2.2], [44, 218, 1.8], [428, 212, 2], [520, 226, 2.4], [150, 20, 2], [410, 22, 2.2]]} />

      <path d="M28 24Q280 64 532 24" fill="none" stroke="#6b4a8a" strokeWidth="4" strokeLinecap="round" />
      <Etiqueta x={84} y={32} cor="#c084fc" giro={1} />
      <Etiqueta x={476} y={32} cor="#a855f7" giro={3} />

      <g transform="translate(280 44)">
        <g className="estado-vazio__balanca estado-vazio__balanca--leve">
          <path d="M-86-2V112M86-2V112" stroke="#6b4a8a" strokeWidth="4" />
          <path
            d="M-90 92H90Q98 92 104 98L112 106Q118 112 118 120V200Q118 216 102 216H-102Q-118 216-118 200V120Q-118 112-112 106L-104 98Q-98 92-90 92Z"
            fill="#432d57"
          />
          {[-86, 86].map((x) => (
            <circle key={x} cx={x} cy="114" r="8" fill="#303030" stroke="#d8b4fe" strokeWidth="4" />
          ))}
          <path d="M-60 150H60M-60 178H16" stroke="#6b4a8a" strokeWidth="9" strokeLinecap="round" />
          <Camaleao id="etiquetas" pose="espiando" x={0} y={62} />
        </g>
      </g>
    </>
  )
}

const ESTADOS = {
  gastosRecentes: { Cena: CenaCarteira, titulo: 'Seus gastos vão aparecer aqui' },
  semGastos: { Cena: CenaCarteira, titulo: 'Cadastre seu primeiro gasto' },
  busca: { Cena: CenaLupa, titulo: 'Nada por aqui' },
  historico: { Cena: CenaCalendario, titulo: 'Os meses anteriores vão aparecer aqui' },
  categorias: { Cena: CenaEtiquetas, titulo: 'Crie sua primeira categoria' },
}

function EstadoVazio({ tipo }: { tipo: keyof typeof ESTADOS }) {
  const { Cena, titulo } = ESTADOS[tipo]

  return (
    <div className="estado-vazio">
      <svg className="estado-vazio__desenho" viewBox="0 0 560 300" aria-hidden="true">
        <ellipse cx="280" cy="276" rx="250" ry="16" fill="#3a2f45" />
        <Cena />
      </svg>

      <strong className="estado-vazio__titulo">{titulo}</strong>
    </div>
  )
}

export default EstadoVazio
