/**
 * Marca da TACO Assessoria de Comunicação.
 *
 * Geometria MEDIDA na logomarca oficial (JPEG 1600x900), não estimada.
 * Amostragem de pixel do arco laranja:
 *
 *   bbox do laranja ....... x[724,1158] y[76,610]  → centro (941,343)
 *   raio externo .......... 267px
 *   abertura do "C" ....... 116°, centrada no leste (lado direito)
 *   espessura do arco ..... 61px = 23% do raio externo
 *   raio médio do arco .... 233px = 87% do raio externo
 *   raio do ponto central . 48px = 18% do raio externo
 *
 * Convertido para viewBox 48×48 (raio externo = 24):
 *   raio médio do arco 20.9 · stroke 5.5 · ponto r=4.3
 *
 * O arco cobre 244° (de 58° a 302°, anti-horário), deixando a abertura
 * de 116° à direita.
 *
 * CORREÇÃO em relação à versão anterior deste componente: os terminais do
 * arco são CORTADOS RETOS (stroke-linecap="butt"), não arredondados. Na
 * logomarca o corte é a 90°, e isso define o caráter da marca — geométrico,
 * de compasso, não orgânico. A versão anterior usava strokeLinecap="round"
 * e strokeDasharray, o que arredondava as pontas e falseava o desenho.
 *
 * O "C" é um ALVO: anel aberto com ponto ao centro. Para um produto de
 * clipagem isso não é ornamento — é a promessa da marca, acertar a menção
 * certa.
 */
export function TacoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Arco do "C": 244° de 58° a 302°, abertura de 116° à direita.
          Terminais retos (butt), como na logomarca. */}
      <path
        d="M 35.13 6.19 A 20.9 20.9 0 1 0 35.13 41.81"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="5.5"
        strokeLinecap="butt"
      />
      {/* Ponto central — o centro do alvo. */}
      <circle cx="24" cy="24" r="4.3" fill="var(--primary)" />
    </svg>
  )
}

/**
 * Assinatura completa: TACO + "ASSESSORIA DE COMUNICAÇÃO".
 * Reproduz a estrutura da logomarca — o "C" substituído pelo alvo,
 * as demais letras em grafite (#323232, medido: NÃO é preto).
 *
 * Uso: cabeçalho de relatório, tela de login, PDF entregue a cliente.
 */
export function TacoWordmark({
  className,
  showTagline = true,
}: {
  className?: string
  showTagline?: boolean
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-[0.06em]">
        <span
          className="font-sans text-[1em] font-extrabold leading-none tracking-[0.08em] text-foreground"
          aria-hidden="true"
        >
          TA
        </span>
        <TacoMark className="size-[0.95em] shrink-0" />
        <span
          className="font-sans text-[1em] font-extrabold leading-none tracking-[0.08em] text-foreground"
          aria-hidden="true"
        >
          O
        </span>
        <span className="sr-only">TACO Assessoria de Comunicação</span>
      </div>
      {showTagline && (
        <p className="mt-[0.35em] font-sans text-[0.235em] font-bold uppercase leading-none tracking-[0.2em] text-muted-foreground">
          Assessoria de Comunicação
        </p>
      )}
    </div>
  )
}
