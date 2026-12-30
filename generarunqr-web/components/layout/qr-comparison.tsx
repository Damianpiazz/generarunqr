import { Badge } from '@/components/ui/badge'
import { ArrowRightIcon } from 'lucide-react'

/** Data modules of the simplified 9x9 QR glyph (finder zones are drawn separately). */
const QR_DATA_CELLS: ReadonlyArray<readonly [col: number, row: number]> = [
  [3, 0],
  [5, 0],
  [4, 1],
  [3, 2],
  [4, 2],
  [5, 2],
  [0, 3],
  [2, 3],
  [3, 3],
  [5, 3],
  [6, 3],
  [8, 3],
  [1, 4],
  [2, 4],
  [4, 4],
  [5, 4],
  [7, 4],
  [8, 4],
  [0, 5],
  [1, 5],
  [3, 5],
  [4, 5],
  [6, 5],
  [7, 5],
  [3, 6],
  [5, 6],
  [6, 6],
  [7, 6],
  [8, 6],
  [4, 7],
  [5, 7],
  [6, 7],
  [8, 7],
  [3, 8],
  [4, 8],
  [6, 8],
  [7, 8],
]

const QR_FINDERS: ReadonlyArray<readonly [col: number, row: number]> = [
  [0, 0],
  [6, 0],
  [0, 6],
]

function QrMark({ x, y, size }: { x: number; y: number; size: number }) {
  const moduleSize = size / 9
  const finderSize = moduleSize * 3
  const holeSize = moduleSize

  return (
    <g transform={`translate(${x} ${y})`} className="text-foreground" fill="currentColor">
      {QR_FINDERS.map(([col, row]) => {
        const fx = col * moduleSize
        const fy = row * moduleSize
        return (
          <path
            key={`${col}-${row}`}
            d={`M${fx} ${fy}h${finderSize}v${finderSize}h${-finderSize}z M${fx + moduleSize} ${fy + moduleSize}h${holeSize}v${holeSize}h${-holeSize}z`}
            fillRule="evenodd"
          />
        )
      })}
      {QR_DATA_CELLS.map(([col, row]) => (
        <rect
          key={`${col}-${row}`}
          x={col * moduleSize}
          y={row * moduleSize}
          width={moduleSize}
          height={moduleSize}
        />
      ))}
    </g>
  )
}

function StaticQrDiagram() {
  return (
    <svg
      viewBox="0 0 460 200"
      aria-hidden="true"
      focusable="false"
      className="h-auto w-full max-w-[460px]"
    >
      {/* QR code */}
      <rect
        x="24"
        y="64"
        width="72"
        height="72"
        rx="12"
        className="fill-background stroke-border-strong"
        strokeWidth="1.5"
      />
      <QrMark x={36} y={76} size={48} />

      {/* Straight arrow into a sealed destination */}
      <g
        className="text-muted-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M108 100H176" />
        <path d="M186 100l-10-5v10z" fill="currentColor" stroke="none" />
      </g>

      {/* Fixed destination box */}
      <rect
        x="196"
        y="48"
        width="236"
        height="104"
        rx="14"
        className="fill-background stroke-border-strong"
        strokeWidth="1.5"
      />
      <g className="text-muted-foreground" fill="currentColor">
        <rect x="216" y="79" width="116" height="7" rx="3.5" opacity="0.45" />
        <rect x="216" y="96" width="82" height="7" rx="3.5" opacity="0.3" />
        <rect x="216" y="113" width="58" height="7" rx="3.5" opacity="0.45" />
      </g>

      {/* Lock */}
      <circle
        cx="392"
        cy="100"
        r="28"
        className="fill-secondary stroke-border-strong"
        strokeWidth="1"
      />
      <path
        d="M384 93v-7a8.5 8.5 0 0 1 17 0v7"
        className="stroke-primary"
        fill="none"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
      <rect x="375" y="93" width="34" height="26" rx="7" className="fill-primary" />
      <circle cx="392" cy="103" r="2.5" className="fill-background" />
      <rect x="390.75" y="103" width="2.5" height="7" rx="1.25" className="fill-background" />
    </svg>
  )
}

function DynamicQrDiagram() {
  return (
    <svg
      viewBox="0 0 460 200"
      aria-hidden="true"
      focusable="false"
      className="h-auto w-full max-w-[460px]"
    >
      {/* QR code */}
      <rect
        x="24"
        y="64"
        width="72"
        height="72"
        rx="12"
        className="fill-background stroke-border-strong"
        strokeWidth="1.5"
      />
      <QrMark x={36} y={76} size={48} />

      {/* Arrow into the redirect node */}
      <g
        className="text-muted-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M108 100H134" />
        <path d="M144 100l-10-5v10z" fill="currentColor" stroke="none" />
      </g>

      {/* Redirect node */}
      <circle
        cx="168"
        cy="100"
        r="24"
        className="fill-secondary stroke-border-strong"
        strokeWidth="1.5"
      />
      <g
        className="text-primary"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M156 100h10m0 0c7 0 5-11 14-11m-14 11c7 0 5 11 14 11" />
        <circle cx="156" cy="100" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="180" cy="89" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="180" cy="111" r="2.2" fill="currentColor" stroke="none" />
      </g>

      {/* Branches to the two outputs */}
      <g
        className="text-muted-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M192 100h12c16 0 15-40 34-40h16" />
        <path d="M192 100h12c16 0 15 40 34 40h16" />
        <circle cx="204" cy="100" r="2" fill="currentColor" stroke="none" />
        <path d="M264 60l-10-5v10z" fill="currentColor" stroke="none" />
        <path d="M264 140l-10-5v10z" fill="currentColor" stroke="none" />
      </g>

      {/* Editable destination */}
      <rect
        x="264"
        y="28"
        width="172"
        height="64"
        rx="12"
        className="fill-background stroke-border-strong"
        strokeWidth="1.5"
      />
      <g className="text-muted-foreground" fill="currentColor">
        <rect x="282" y="49" width="88" height="7" rx="3.5" opacity="0.45" />
        <rect x="282" y="64" width="58" height="7" rx="3.5" opacity="0.3" />
      </g>
      <circle
        cx="402"
        cy="60"
        r="16"
        className="fill-secondary stroke-border-strong"
        strokeWidth="1"
      />
      <g
        className="text-primary"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M395 67l2-6.5 9.5-9.5 4.5 4.5-9.5 9.5-6.5 2z" />
        <path d="M404.5 53.5l4.5 4.5" />
      </g>

      {/* Scan activity */}
      <rect
        x="264"
        y="108"
        width="172"
        height="64"
        rx="12"
        className="fill-background stroke-border-strong"
        strokeWidth="1.5"
      />
      <path
        d="M298 157H402"
        className="stroke-border-strong"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <g className="text-muted-foreground" fill="currentColor" opacity="0.45">
        <rect x="309" y="142" width="10" height="15" rx="2.5" />
        <rect x="327" y="133" width="10" height="24" rx="2.5" />
        <rect x="345" y="138" width="10" height="19" rx="2.5" />
        <rect x="363" y="127" width="10" height="30" rx="2.5" />
      </g>
      <rect x="381" y="132" width="10" height="25" rx="2.5" className="fill-primary" />
    </svg>
  )
}

export function QrComparison() {
  return (
    <section
      id="estatico-vs-dinamico"
      aria-labelledby="qr-comparison-heading"
      className="bg-background px-4 py-9 md:px-10 md:py-24 xl:px-20"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-8 md:gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="text-overline text-muted-foreground">Estático vs dinámico</p>
          <h2
            id="qr-comparison-heading"
            className="text-foreground xl:text-display-md text-[24px] leading-7 font-semibold tracking-[-0.24px] md:text-[30px] md:leading-[34px] md:tracking-[-0.3px] xl:tracking-[-0.6px]"
          >
            Parecen iguales. No lo son.
          </h2>
          <p className="text-body-sm md:text-body-lg text-muted-foreground max-w-[620px]">
            La diferencia no está en el patrón, sino en lo que pasa cuando alguien lo escanea.
          </p>
        </header>

        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          <article className="border-border bg-card flex flex-col overflow-hidden rounded-xl border">
            <div className="border-border bg-secondary/40 flex items-center justify-center border-b px-4 py-5 md:px-6 md:py-7">
              <StaticQrDiagram />
            </div>
            <div className="flex flex-1 flex-col items-start gap-3 p-5 md:p-6">
              <h3 className="text-foreground text-heading-sm">QR estático</h3>
              <p className="text-body-md text-muted-foreground">
                La información se codifica directamente en el patrón. Una vez generado, no se puede
                modificar. Ideal para WiFi, datos de contacto o texto simple.
              </p>
              <a
                href="#generador"
                className="text-foreground hover:text-muted-foreground focus-visible:ring-ring group mt-auto inline-flex items-center gap-1.5 rounded-sm pt-1 text-sm font-medium underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Crear un QR estático
                <ArrowRightIcon
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </article>

          <article className="border-border bg-card flex flex-col overflow-hidden rounded-xl border">
            <div className="border-border bg-secondary/40 flex items-center justify-center border-b px-4 py-5 md:px-6 md:py-7">
              <DynamicQrDiagram />
            </div>
            <div className="flex flex-1 flex-col items-start gap-3 p-5 md:p-6">
              <h3 className="text-foreground text-heading-sm">QR dinámico</h3>
              <p className="text-body-md text-muted-foreground">
                Cambiá el destino sin reimprimir el código y medí cuántas personas lo escanearon,
                cuándo y desde dónde. Ideal para campañas, tarjetas de presentación y packaging.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
