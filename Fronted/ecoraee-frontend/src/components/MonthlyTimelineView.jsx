import { useMemo, useState } from 'react'
import { CATEGORIAS } from '../constants/catalogs'
import { CalendarIcon, CategoryIcon, ChartBarIcon, TrendingUpIcon } from './Icons'
import { UideIsotipo } from './UideBrand'

const DATOS_MENSUALES_BASE = [
  {
    id: '2026-01',
    mesCorto: 'Ene',
    mesNombre: 'Enero 2026',
    trimestre: 'T1',
    dispositivos: 18,
    pesoKg: 26.4,
    tasaRecuperacion: 56,
    hito: 'Inicio del piloto EcoRAEE en laboratorios de sistemas',
    categorias: { 1: 6, 2: 5, 3: 3, 4: 4 },
  },
  {
    id: '2026-02',
    mesCorto: 'Feb',
    mesNombre: 'Febrero 2026',
    trimestre: 'T1',
    dispositivos: 24,
    pesoKg: 35.8,
    tasaRecuperacion: 60,
    hito: 'Habilitación del primer punto de acopio estudiantil',
    categorias: { 1: 8, 2: 6, 3: 4, 4: 6 },
  },
  {
    id: '2026-03',
    mesCorto: 'Mar',
    mesNombre: 'Marzo 2026',
    trimestre: 'T1',
    dispositivos: 33,
    pesoKg: 51.2,
    tasaRecuperacion: 64,
    hito: 'Primera campaña de recolección interfacultades',
    categorias: { 1: 11, 2: 9, 3: 6, 4: 7 },
  },
  {
    id: '2026-04',
    mesCorto: 'Abr',
    mesNombre: 'Abril 2026',
    trimestre: 'T2',
    dispositivos: 30,
    pesoKg: 46.9,
    tasaRecuperacion: 67,
    hito: 'Clasificación técnica y baja de monitores antiguos',
    categorias: { 1: 9, 2: 8, 3: 7, 4: 6 },
  },
  {
    id: '2026-05',
    mesCorto: 'May',
    mesNombre: 'Mayo 2026',
    trimestre: 'T2',
    dispositivos: 44,
    pesoKg: 68.5,
    tasaRecuperacion: 70,
    hito: 'Renovación de equipos administrativos del campus',
    categorias: { 1: 13, 2: 14, 3: 9, 4: 8 },
  },
  {
    id: '2026-06',
    mesCorto: 'Jun',
    mesNombre: 'Junio 2026',
    trimestre: 'T2',
    dispositivos: 53,
    pesoKg: 82.1,
    tasaRecuperacion: 72,
    hito: 'Jornada Día Mundial del Medio Ambiente UIDE',
    categorias: { 1: 17, 2: 15, 3: 10, 4: 11 },
  },
  {
    id: '2026-07',
    mesCorto: 'Jul',
    mesNombre: 'Julio 2026',
    trimestre: 'T3',
    dispositivos: 49,
    pesoKg: 74.6,
    tasaRecuperacion: 74,
    hito: 'Consolidación de inventario de medio año',
    categorias: { 1: 15, 2: 14, 3: 9, 4: 11 },
  },
  {
    id: '2026-08',
    mesCorto: 'Ago',
    mesNombre: 'Agosto 2026',
    trimestre: 'T3',
    dispositivos: 66,
    pesoKg: 101.4,
    tasaRecuperacion: 76,
    hito: 'Convenio con gestor autorizado de reciclaje RAEE',
    categorias: { 1: 21, 2: 19, 3: 12, 4: 14 },
  },
  {
    id: '2026-09',
    mesCorto: 'Sep',
    mesNombre: 'Septiembre 2026',
    trimestre: 'T3',
    dispositivos: 81,
    pesoKg: 124.8,
    tasaRecuperacion: 79,
    hito: 'Inicio de periodo académico con registro digital por lotes',
    categorias: { 1: 26, 2: 23, 3: 15, 4: 17 },
  },
  {
    id: '2026-10',
    mesCorto: 'Oct',
    mesNombre: 'Octubre 2026',
    trimestre: 'T4',
    dispositivos: 96,
    pesoKg: 149.2,
    tasaRecuperacion: 81,
    hito: 'Semana de la Innovación y Sostenibilidad UIDE',
    categorias: { 1: 31, 2: 27, 3: 18, 4: 20 },
  },
  {
    id: '2026-11',
    mesCorto: 'Nov',
    mesNombre: 'Noviembre 2026',
    trimestre: 'T4',
    dispositivos: 114,
    pesoKg: 176.5,
    tasaRecuperacion: 84,
    hito: 'Despliegue de microservicios EcoRAEE en AWS',
    categorias: { 1: 36, 2: 33, 3: 21, 4: 24 },
  },
  {
    id: '2026-12',
    mesCorto: 'Dic',
    mesNombre: 'Diciembre 2026',
    trimestre: 'T4',
    dispositivos: 132,
    pesoKg: 204.3,
    tasaRecuperacion: 87,
    hito: 'Cierre anual de trazabilidad y entrega de equipos reacondicionados',
    categorias: { 1: 42, 2: 38, 3: 24, 4: 28 },
  },
]

function formatDeltaPct(baseVal, compVal) {
  if (baseVal === 0) return compVal > 0 ? '+100.0%' : '0.0%'
  const pct = ((compVal - baseVal) / baseVal) * 100
  const sign = pct > 0 ? '+' : ''
  return `${sign}${pct.toFixed(1)}%`
}

export default function MonthlyTimelineView({
  dispositivosActuales = [],
  embedded = false,
}) {
  const [metrica, setMetrica] = useState('dispositivos') // 'dispositivos' | 'pesoKg'
  const [mesAId, setMesAId] = useState('2026-08')
  const [mesBId, setMesBId] = useState('2026-12')
  const [mesHoverId, setMesHoverId] = useState(null)
  const [filtroTrimestre, setFiltroTrimestre] = useState('Todos')

  // Enriquecer cada mes con variacion mensual respecto al mes anterior
  const serieMensual = useMemo(() => {
    const extraDispositivos = dispositivosActuales.length
    const extraPeso = dispositivosActuales.reduce(
      (acc, d) => acc + (Number(d.peso_kg) || 0),
      0
    )

    return DATOS_MENSUALES_BASE.map((item, idx) => {
      const esUltimo = idx === DATOS_MENSUALES_BASE.length - 1
      const dispositivos = esUltimo
        ? item.dispositivos + extraDispositivos
        : item.dispositivos
      const pesoKg = esUltimo ? Number((item.pesoKg + extraPeso).toFixed(2)) : item.pesoKg

      return {
        ...item,
        dispositivos,
        pesoKg,
      }
    }).map((item, idx, arr) => {
      if (idx === 0) {
        return { ...item, variacionDispositivosPct: null, variacionDispositivosDiff: 0 }
      }
      const prev = arr[idx - 1]
      const diff = item.dispositivos - prev.dispositivos
      const pct = prev.dispositivos > 0 ? (diff / prev.dispositivos) * 100 : 0
      return {
        ...item,
        variacionDispositivosDiff: diff,
        variacionDispositivosPct: pct,
      }
    })
  }, [dispositivosActuales])

  const mesA = useMemo(
    () => serieMensual.find((m) => m.id === mesAId) || serieMensual[0],
    [serieMensual, mesAId]
  )
  const mesB = useMemo(
    () => serieMensual.find((m) => m.id === mesBId) || serieMensual[serieMensual.length - 1],
    [serieMensual, mesBId]
  )
  const mesActivo = useMemo(
    () => serieMensual.find((m) => m.id === mesHoverId) || mesB,
    [serieMensual, mesHoverId, mesB]
  )

  const totalAnualEquipos = useMemo(
    () => serieMensual.reduce((acc, m) => acc + m.dispositivos, 0),
    [serieMensual]
  )
  const totalAnualPeso = useMemo(
    () => serieMensual.reduce((acc, m) => acc + m.pesoKg, 0),
    [serieMensual]
  )
  const crecimientoAnual = formatDeltaPct(
    serieMensual[0].dispositivos,
    serieMensual[serieMensual.length - 1].dispositivos
  )

  // Geometria del diagrama SVG
  const chartWidth = 860
  const chartHeight = 290
  const pad = { top: 28, right: 24, bottom: 42, left: 54 }
  const innerW = chartWidth - pad.left - pad.right
  const innerH = chartHeight - pad.top - pad.bottom

  const maxValor = useMemo(() => {
    const rawMax = Math.max(...serieMensual.map((m) => m[metrica]))
    return Math.ceil((rawMax * 1.15) / 10) * 10
  }, [serieMensual, metrica])

  const stepX = innerW / serieMensual.length
  const barWidth = Math.min(34, stepX * 0.52)

  const puntos = serieMensual.map((m, i) => {
    const val = m[metrica]
    const cx = pad.left + stepX * i + stepX / 2
    const barH = (val / maxValor) * innerH
    const cy = pad.top + innerH - barH
    return { ...m, cx, cy, barH, val }
  })

  const linePath = puntos
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`)
    .join(' ')

  const areaPath = `${linePath} L ${puntos[puntos.length - 1].cx.toFixed(1)} ${(
    pad.top + innerH
  ).toFixed(1)} L ${puntos[0].cx.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    val: Math.round(maxValor * ratio),
    y: pad.top + innerH - innerH * ratio,
  }))

  const timelineFiltrada =
    filtroTrimestre === 'Todos'
      ? serieMensual
      : serieMensual.filter((m) => m.trimestre === filtroTrimestre)

  const diffEquipos = mesB.dispositivos - mesA.dispositivos
  const diffPeso = mesB.pesoKg - mesA.pesoKg
  const diffRecup = mesB.tasaRecuperacion - mesA.tasaRecuperacion

  return (
    <div className="space-y-6">
      {/* Banner Institucional de Evolución (oculto cuando se embebe en Dashboard General) */}
      {!embedded && (
        <section className="relative overflow-hidden rounded-3xl bg-[#002d72] px-6 py-6 text-white shadow-lg shadow-[#002d72]/15 sm:px-8 sm:py-7">
          <div
            className="pointer-events-none absolute -top-12 -right-12 h-64 w-64 rounded-full bg-[#910048] opacity-90 sm:h-72 sm:w-80 sm:rounded-[4rem]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-3 rounded-2xl border border-[#EAAA00]/45"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-xs sm:flex">
                <UideIsotipo variant="negative" className="h-9 w-auto" />
              </div>
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#EAAA00] uppercase">
                  <span>Analítica y Simulación Histórica</span>
                  <span className="h-1 w-1 rounded-full bg-[#EAAA00]" />
                  <span>Periodo 2026</span>
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Línea de Tiempo y Comparativa Mensual
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
                  Visualiza el crecimiento mensual de dispositivos RAEE registrados en UIDE y compara
                  el desempeño entre dos meses seleccionados.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[10px] font-semibold tracking-wide text-white/75 uppercase">
                  Total 2026
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-white tabular-nums">
                  {totalAnualEquipos}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[10px] font-semibold tracking-wide text-white/75 uppercase">
                  Masa Anual
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
                  {totalAnualPeso.toFixed(0)} kg
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAAA00]/45 bg-[#EAAA00]/15 px-3.5 py-2.5 backdrop-blur-xs">
                <p className="text-[10px] font-semibold tracking-wide text-[#fef3c7] uppercase">
                  Ene vs Dic
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-[#EAAA00] tabular-nums">
                  {crecimientoAnual}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sección 1: Diagrama de Evolución Mensual */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <ChartBarIcon className="h-5 w-5 text-[#910048] dark:text-[#EAAA00]" />
              <h3 className="font-display text-lg font-bold text-[#002d72] dark:text-white">
                Diagrama de Crecimiento Mensual (Ene – Dic 2026)
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Pasa el cursor sobre cualquier mes para inspeccionar su detalle o haz clic para
              compararlo como <strong>Mes B</strong>.
            </p>
          </div>

          {/* Selector de métrica */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-[#0b1426]">
            <button
              type="button"
              onClick={() => setMetrica('dispositivos')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                metrica === 'dispositivos'
                  ? 'bg-[#910048] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Dispositivos (u)
            </button>
            <button
              type="button"
              onClick={() => setMetrica('pesoKg')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                metrica === 'pesoKg'
                  ? 'bg-[#002d72] text-white shadow-xs dark:bg-[#EAAA00] dark:text-[#081020]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Peso (kg)
            </button>
          </div>
        </div>

        {/* Barra de lectura activa (Tooltip fijo accesible) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#0b1426]/90">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-[#910048] px-2.5 py-1 font-display text-xs font-bold text-white">
              {mesActivo.mesNombre}
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              Registrados:{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {mesActivo.dispositivos} equipos
              </strong>
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              Peso:{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {mesActivo.pesoKg.toFixed(1)} kg
              </strong>
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              Recuperación:{' '}
              <strong className="font-mono text-[#910048] dark:text-[#EAAA00]">
                {mesActivo.tasaRecuperacion}%
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#910048]" />
              Mes A ({mesA.mesCorto})
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#002d72] ring-1 ring-[#EAAA00] dark:bg-[#EAAA00]" />
              Mes B ({mesB.mesCorto})
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-0.5 w-4 rounded-full bg-[#EAAA00]" />
              Tendencia
            </span>
          </div>
        </div>

        {/* Diagrama SVG Responsivo */}
        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-auto w-full min-w-[640px] select-none"
            role="img"
            aria-label="Diagrama de crecimiento mensual de dispositivos RAEE"
          >
            <defs>
              <linearGradient id="uideAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EAAA00" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#EAAA00" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="uideBarDefault" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#910048" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#002d72" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {/* Lineas horizontales de guia */}
            {yTicks.map((t) => (
              <g key={t.val}>
                <line
                  x1={pad.left}
                  y1={t.y}
                  x2={chartWidth - pad.right}
                  y2={t.y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray={t.val === 0 ? undefined : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={t.y + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[11px] dark:fill-slate-500"
                >
                  {t.val}
                </text>
              </g>
            ))}

            {/* Area suave bajo la linea de tendencia */}
            <path d={areaPath} fill="url(#uideAreaFill)" />

            {/* Barras por mes */}
            {puntos.map((p) => {
              const esA = p.id === mesA.id
              const esB = p.id === mesB.id
              const esHover = p.id === mesHoverId

              let fill = 'url(#uideBarDefault)'
              if (esA) fill = '#910048'
              if (esB) fill = '#002d72'

              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setMesHoverId(p.id)}
                  onMouseLeave={() => setMesHoverId(null)}
                  onClick={() => setMesBId(p.id)}
                >
                  <rect
                    x={p.cx - barWidth / 2}
                    y={p.cy}
                    width={barWidth}
                    height={Math.max(p.barH, 2)}
                    rx="7"
                    fill={fill}
                    stroke={esB ? '#EAAA00' : esHover ? '#910048' : 'none'}
                    strokeWidth={esB ? 2.2 : esHover ? 1.5 : 0}
                    opacity={esA || esB || esHover ? 1 : 0.85}
                  />

                  {/* Etiqueta numerica sobre la barra */}
                  <text
                    x={p.cx}
                    y={p.cy - 9}
                    textAnchor="middle"
                    className={`font-mono text-[11px] font-semibold ${
                      esA || esB || esHover
                        ? 'fill-[#910048] dark:fill-[#EAAA00]'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {metrica === 'pesoKg' ? p.val.toFixed(0) : p.val}
                  </text>

                  {/* Etiqueta de mes en eje X */}
                  <text
                    x={p.cx}
                    y={chartHeight - 14}
                    textAnchor="middle"
                    className={`text-[12px] font-semibold ${
                      esA
                        ? 'fill-[#910048] dark:fill-pink-300'
                        : esB
                        ? 'fill-[#002d72] dark:fill-[#EAAA00]'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {p.mesCorto}
                  </text>
                </g>
              )
            })}

            {/* Linea de tendencia */}
            <path
              d={linePath}
              fill="none"
              stroke="#EAAA00"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none"
            />

            {/* Nodos de la linea de tendencia */}
            {puntos.map((p) => (
              <circle
                key={`dot-${p.id}`}
                cx={p.cx}
                cy={p.cy}
                r={p.id === mesA.id || p.id === mesB.id || p.id === mesHoverId ? 5.2 : 3.5}
                fill={p.id === mesA.id ? '#910048' : p.id === mesB.id ? '#002d72' : '#EAAA00'}
                stroke="#FFFFFF"
                strokeWidth="2"
                className="pointer-events-none"
              />
            ))}
          </svg>
        </div>
      </section>

      {/* Sección 2: Comparador interactivo de meses */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUpIcon className="h-5 w-5 text-[#910048] dark:text-[#EAAA00]" />
              <h3 className="font-display text-lg font-bold text-[#002d72] dark:text-white">
                Comparador de Meses
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Selecciona dos meses para comparar crecimiento de dispositivos, peso y recuperación por
              categoría.
            </p>
          </div>

          {/* Presets rápidos de comparación */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMesAId('2026-11')
                setMesBId('2026-12')
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#910048]/40 hover:bg-[#fdf2f7] hover:text-[#910048] dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300 dark:hover:border-[#EAAA00]/50 dark:hover:text-[#EAAA00]"
            >
              Último mes vs anterior
            </button>
            <button
              type="button"
              onClick={() => {
                setMesAId('2026-01')
                setMesBId('2026-12')
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#910048]/40 hover:bg-[#fdf2f7] hover:text-[#910048] dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300 dark:hover:border-[#EAAA00]/50 dark:hover:text-[#EAAA00]"
            >
              Enero vs Diciembre
            </button>
            <button
              type="button"
              onClick={() => {
                setMesAId('2026-06')
                setMesBId('2026-12')
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#910048]/40 hover:bg-[#fdf2f7] hover:text-[#910048] dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300 dark:hover:border-[#EAAA00]/50 dark:hover:text-[#EAAA00]"
            >
              Mitad vs Cierre de año
            </button>
          </div>
        </div>

        {/* Selectores Mes A y Mes B */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border-2 border-[#910048]/30 bg-[#fdf2f7]/50 p-4 dark:border-[#910048]/60 dark:bg-[#910048]/15">
            <label
              htmlFor="select-mes-a"
              className="block text-[11px] font-bold tracking-wider text-[#910048] uppercase dark:text-pink-300"
            >
              Mes base (A)
            </label>
            <select
              id="select-mes-a"
              value={mesAId}
              onChange={(e) => setMesAId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#910048]/30 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
            >
              {serieMensual.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.mesNombre} ({m.dispositivos} equipos)
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{mesA.hito}</p>
          </div>

          <div className="rounded-xl border-2 border-[#002d72]/30 bg-[#eef3fa]/60 p-4 dark:border-[#EAAA00]/50 dark:bg-[#002d72]/30">
            <label
              htmlFor="select-mes-b"
              className="block text-[11px] font-bold tracking-wider text-[#002d72] uppercase dark:text-[#EAAA00]"
            >
              Mes a comparar (B)
            </label>
            <select
              id="select-mes-b"
              value={mesBId}
              onChange={(e) => setMesBId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#002d72]/30 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#002d72] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
            >
              {serieMensual.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.mesNombre} ({m.dispositivos} equipos)
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{mesB.hito}</p>
          </div>
        </div>

        {/* Tarjetas de resultado comparativo */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Dispositivos */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Dispositivos registrados
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                  diffEquipos >= 0
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {formatDeltaPct(mesA.dispositivos, mesB.dispositivos)}
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[#910048] dark:text-pink-300">
                  {mesA.mesCorto}
                </p>
                <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {mesA.dispositivos}
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-400">vs</span>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-[#002d72] dark:text-[#EAAA00]">
                  {mesB.mesCorto}
                </p>
                <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {mesB.dispositivos}
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Diferencia:{' '}
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {diffEquipos >= 0 ? `+${diffEquipos}` : diffEquipos} equipos
              </strong>
            </p>
          </div>

          {/* Peso */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Peso gestionado (kg)
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                  diffPeso >= 0
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {formatDeltaPct(mesA.pesoKg, mesB.pesoKg)}
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[#910048] dark:text-pink-300">
                  {mesA.mesCorto}
                </p>
                <p className="font-mono text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {mesA.pesoKg.toFixed(1)} kg
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-400">vs</span>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-[#002d72] dark:text-[#EAAA00]">
                  {mesB.mesCorto}
                </p>
                <p className="font-mono text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {mesB.pesoKg.toFixed(1)} kg
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Diferencia:{' '}
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {diffPeso >= 0 ? `+${diffPeso.toFixed(1)}` : diffPeso.toFixed(1)} kg
              </strong>
            </p>
          </div>

          {/* Recuperación */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tasa de recuperación
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                  diffRecup >= 0
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {diffRecup >= 0 ? `+${diffRecup}` : diffRecup} pts
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[#910048] dark:text-pink-300">
                  {mesA.mesCorto}
                </p>
                <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {mesA.tasaRecuperacion}%
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-400">vs</span>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-[#002d72] dark:text-[#EAAA00]">
                  {mesB.mesCorto}
                </p>
                <p className="font-display text-2xl font-extrabold text-[#910048] tabular-nums dark:text-[#EAAA00]">
                  {mesB.tasaRecuperacion}%
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Avance en economía circular entre periodos
            </p>
          </div>
        </div>

        {/* Comparativa por categoría */}
        <div className="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#0b1426]/60">
          <p className="text-xs font-bold tracking-wider text-[#002d72] uppercase dark:text-[#EAAA00]">
            Comparativa por categoría ({mesA.mesCorto} vs {mesB.mesCorto})
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {CATEGORIAS.map((cat) => {
              const valA = mesA.categorias[cat.id] || 0
              const valB = mesB.categorias[cat.id] || 0
              const maxCat = Math.max(valA, valB, 1)
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-[#101c33]"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                      <CategoryIcon id={cat.id} className="h-4 w-4 text-[#910048] dark:text-[#EAAA00]" />
                      {cat.nombre}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDeltaPct(valA, valB)}
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-8 font-semibold text-[#910048] dark:text-pink-300">
                        {mesA.mesCorto}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#910048] transition-all duration-500"
                          style={{ width: `${(valA / maxCat) * 100}%` }}
                        />
                      </div>
                      <span className="w-7 text-right font-mono font-semibold text-slate-700 dark:text-slate-200">
                        {valA}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-8 font-semibold text-[#002d72] dark:text-[#EAAA00]">
                        {mesB.mesCorto}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#002d72] transition-all duration-500 dark:bg-[#EAAA00]"
                          style={{ width: `${(valB / maxCat) * 100}%` }}
                        />
                      </div>
                      <span className="w-7 text-right font-mono font-semibold text-slate-700 dark:text-slate-200">
                        {valB}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Sección 3: Línea de Tiempo de Hitos Mensuales */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#910048] dark:text-[#EAAA00]" />
              <h3 className="font-display text-lg font-bold text-[#002d72] dark:text-white">
                Línea de Tiempo por Mes
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Recorrido cronológico del incremento mensual y los hitos de EcoRAEE en la universidad.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['Todos', 'T1', 'T2', 'T3', 'T4'].map((tri) => (
              <button
                key={tri}
                type="button"
                onClick={() => setFiltroTrimestre(tri)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filtroTrimestre === tri
                    ? 'bg-[#002d72] text-white dark:bg-[#EAAA00] dark:text-[#081020]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tri === 'Todos' ? 'Todo el año' : tri}
              </button>
            ))}
          </div>
        </div>

        <ol className="relative mt-6 ml-3 space-y-5 border-l-2 border-[#910048]/25 pl-6 dark:border-[#EAAA00]/30">
          {timelineFiltrada.map((m) => {
            const esA = m.id === mesA.id
            const esB = m.id === mesB.id
            const crecio = (m.variacionDispositivosDiff || 0) >= 0

            return (
              <li key={m.id} className="relative">
                <span
                  className={`absolute top-1.5 -left-[33px] flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white dark:ring-[#101c33] ${
                    esA
                      ? 'bg-[#910048]'
                      : esB
                      ? 'bg-[#002d72] dark:bg-[#EAAA00]'
                      : 'bg-[#EAAA00]/80 dark:bg-slate-600'
                  }`}
                />
                <div
                  className={`rounded-2xl border p-4 transition ${
                    esA || esB
                      ? 'border-[#910048]/40 bg-[#fdf2f7]/45 dark:border-[#EAAA00]/45 dark:bg-[#0b1426]'
                      : 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1426]/65 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-extrabold text-[#002d72] dark:text-white">
                        {m.mesNombre}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                        {m.trimestre}
                      </span>
                      {esA && (
                        <span className="rounded-full bg-[#910048] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                          Mes A
                        </span>
                      )}
                      {esB && (
                        <span className="rounded-full bg-[#002d72] px-2 py-0.5 text-[10px] font-bold text-white uppercase dark:bg-[#EAAA00] dark:text-[#081020]">
                          Mes B
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {m.variacionDispositivosPct !== null && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                            crecio
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                          }`}
                        >
                          {crecio ? '+' : ''}
                          {m.variacionDispositivosPct.toFixed(1)}% vs mes ant.
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setMesAId(m.id)}
                        className="rounded-lg border border-[#910048]/25 bg-white px-2 py-1 text-[11px] font-semibold text-[#910048] transition hover:bg-[#910048] hover:text-white dark:border-pink-400/30 dark:bg-slate-900 dark:text-pink-300 dark:hover:bg-[#910048] dark:hover:text-white"
                      >
                        Fijar A
                      </button>
                      <button
                        type="button"
                        onClick={() => setMesBId(m.id)}
                        className="rounded-lg border border-[#002d72]/25 bg-white px-2 py-1 text-[11px] font-semibold text-[#002d72] transition hover:bg-[#002d72] hover:text-white dark:border-[#EAAA00]/35 dark:bg-slate-900 dark:text-[#EAAA00] dark:hover:bg-[#EAAA00] dark:hover:text-[#081020]"
                      >
                        Fijar B
                      </button>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{m.hito}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Dispositivos:{' '}
                      <strong className="font-mono text-slate-900 dark:text-white">
                        {m.dispositivos}
                      </strong>
                    </span>
                    <span>
                      Peso:{' '}
                      <strong className="font-mono text-slate-900 dark:text-white">
                        {m.pesoKg.toFixed(1)} kg
                      </strong>
                    </span>
                    <span>
                      Recuperación:{' '}
                      <strong className="font-mono text-[#910048] dark:text-[#EAAA00]">
                        {m.tasaRecuperacion}%
                      </strong>
                    </span>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
