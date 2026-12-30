import BotaoSeta from '../../../../../componentes/compartilhado/botaoSeta'
import Icone from '../../../../../componentes/compartilhado/icone'
import { calcularPosicao, useCarrossel } from '../../../../../hooks/useCarrossel'
import type { Dashboard } from '../../../../../types/gastos'
import { formatCurrency } from '../../../../../utils/formatCurrency'
import './styles.css'

const INTERVALO_MS = 5000

type Props = {
  dashboard: Dashboard & { salaryRemaining: number }
}

type CardProps = {
  label: string
  value: string
  category?: string
}

function Card({ label, value, category }: CardProps) {
  return (
    <div className="dashboard-card">
      <span className="dashboard-card__label">{label}</span>
      <div className="dashboard-card__line">
        {category ? (
          <>
            <strong className="dashboard-card__value">{category}</strong>
            <span className="dashboard-card__dot" aria-hidden="true" />
          </>
        ) : null}
        <strong className="dashboard-card__value dashboard-card__value--amount">{value}</strong>
      </div>
    </div>
  )
}

// Ocupa a tela abaixo do menu. O primeiro quadro reúne os quatro resumos (2x2)
// e os seguintes mostram um por vez.
function DashboardCards({ dashboard }: Props) {
  const { topCategory } = dashboard
  const cards: (CardProps & { id: string })[] = [
    { id: 'total', label: 'Total do mês', value: formatCurrency(dashboard.totalMonth) },
    { id: 'remaining', label: 'Sobra do salário', value: formatCurrency(dashboard.salaryRemaining) },
    {
      id: 'top',
      label: 'Maior categoria',
      value: topCategory ? formatCurrency(topCategory.total) : 'Sem dados',
      category: topCategory?.label,
    },
    { id: 'average', label: 'Média mensal', value: formatCurrency(dashboard.averageMonthlyTotal) },
  ]
  const slides = [
    { id: 'overview', label: 'Todos os resumos', cards },
    ...cards.map((card) => ({ id: card.id, label: card.label, cards: [card] })),
  ]
  const { ativo, arraste, arrastando, pausado, alternarPausa, irPara, refMarcador, eventosTrilho } =
    useCarrossel(slides.length, INTERVALO_MS)

  return (
    <>
      {/* O carrossel fica preso na tela enquanto é coberto. Este marcador ocupa o
          mesmo lugar, mas rola com a página, e mostra quanto dele já foi coberto. */}
      <div className="dashboard-cards__marker" ref={refMarcador} aria-hidden="true" />

      <section className="dashboard-cards" aria-label="Resumo financeiro">
        <div className="dashboard-cards__stage">
          <BotaoSeta
            className="dashboard-cards__arrow dashboard-cards__arrow--previous"
            direcao="voltar"
            rotulo="Resumo anterior"
            onClick={() => irPara(ativo - 1)}
          />

          {/* tabIndex permite girar pelas setas do teclado. */}
          <ul
            className={
              arrastando
                ? 'dashboard-cards__track dashboard-cards__track--dragging'
                : 'dashboard-cards__track'
            }
            aria-label="Resumo do mês"
            tabIndex={0}
            {...eventosTrilho}
          >
            {slides.map((slide, index) => {
              const position = calcularPosicao(index, ativo, arraste, slides.length)

              return (
                <li
                  className={
                    slide.cards.length > 1
                      ? 'dashboard-cards__slide dashboard-cards__slide--grid'
                      : 'dashboard-cards__slide'
                  }
                  key={slide.id}
                  style={{ '--posicao': position, zIndex: Math.round(10 - Math.abs(position)) }}
                >
                  {slide.cards.map(({ id, ...card }) => (
                    <Card key={id} {...card} />
                  ))}
                </li>
              )
            })}
          </ul>

          <BotaoSeta
            className="dashboard-cards__arrow dashboard-cards__arrow--next"
            direcao="avancar"
            rotulo="Próximo resumo"
            onClick={() => irPara(ativo + 1)}
          />
        </div>

        <div className="dashboard-cards__controls">
          <div className="dashboard-cards__dots" role="group" aria-label="Escolher resumo">
            {slides.map(({ id, label }, index) => (
              <button
                className="dashboard-cards__dot"
                key={id}
                type="button"
                aria-label={label}
                aria-current={index === ativo ? 'true' : undefined}
                onClick={() => irPara(index)}
              />
            ))}
          </div>

          <button className="dashboard-cards__pause" type="button" onClick={alternarPausa}>
            <Icone nome={pausado ? 'continuar' : 'pausar'} tamanho={16} />
            {pausado ? 'Continuar' : 'Pausar'}
          </button>
        </div>
      </section>
    </>
  )
}

export default DashboardCards
