import { useState } from 'react'
import { CATEGORIAS, ESTADOS, getEstadoStyle } from '../constants/catalogs'
import {
  BoxIcon,
  CategoryIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  InfoIcon,
  LeafIcon,
  ScaleIcon,
} from './Icons'

export default function StatsCards({ dispositivos, cargando, onAplicarFiltroEstado }) {
  const [pestanaActiva, setPestanaActiva] = useState(null)

  const total = dispositivos.length
  const lotesUnicos = new Set(dispositivos.map((d) => d.id_lote)).size
  const pesoTotal = dispositivos.reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0)
  const pesoPromedio = total > 0 ? pesoTotal / total : 0

  const reacondicionados = dispositivos.filter(
    (d) => d.condicion_actual === 'Reacondicionado'
  ).length
  const reciclados = dispositivos.filter((d) => d.condicion_actual === 'Reciclado').length
  const descartados = dispositivos.filter((d) => d.condicion_actual === 'Descartado').length
  const recuperados = reacondicionados + reciclados
  const tasaRecuperacion = total > 0 ? Math.round((recuperados / total) * 100) : 0
  const pesoRecuperado = dispositivos
    .filter((d) => d.condicion_actual === 'Reciclado' || d.condicion_actual === 'Reacondicionado')
    .reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0)

  const registrados = dispositivos.filter((d) => d.condicion_actual === 'Registrado').length
  const enTransito = dispositivos.filter((d) => d.condicion_actual === 'En Tránsito').length
  const enEvaluacion = dispositivos.filter((d) => d.condicion_actual === 'En Evaluación').length
  const pendientes = registrados + enTransito + enEvaluacion

  const conteoCategorias = CATEGORIAS.map((cat) => {
    const items = dispositivos.filter((d) => Number(d.id_categoria) === cat.id)
    const peso = items.reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0)
    return { ...cat, cantidad: items.length, peso }
  })

  const pesos = dispositivos.map((d) => Number(d.peso_kg) || 0)
  const pesoMax = pesos.length > 0 ? Math.max(...pesos) : 0
  const pesoMin = pesos.length > 0 ? Math.min(...pesos) : 0

  const estadosSinTodos = ESTADOS.filter((e) => e !== 'Todos')
  const conteoPorEstado = estadosSinTodos.map((estado) => ({
    estado,
    cantidad: dispositivos.filter((d) => d.condicion_actual === estado).length,
    style: getEstadoStyle(estado),
  }))

  const togglePestana = (id) => {
    setPestanaActiva((actual) => (actual === id ? null : id))
  }

  const detalles = {
    equipos: {
      titulo: 'Total Equipos',
      etiqueta: 'Control de inventario RAEE',
      acentoBar: 'bg-[#910048]',
      acentoBadge:
        'bg-[#fdf2f7] text-[#910048] ring-[#910048]/20 dark:bg-[#910048]/30 dark:text-pink-200 dark:ring-pink-400/30',
      queEs:
        'Representa la cantidad total de dispositivos eléctricos y electrónicos (RAEE) ingresados en la plataforma, cada uno trazado con un identificador único compuesto por Lote y Secuencia.',
      porQueEstaAhi:
        'Permite dimensionar el volumen real del inventario activo en el ecosistema UIDE, evitar duplicidad de registros y garantizar la trazabilidad individual desde el registro hasta el cierre (Regla RN-01).',
      desglose: (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {conteoCategorias.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <CategoryIcon id={cat.id} className="h-3.5 w-3.5 text-[#910048] dark:text-[#EAAA00]" />
                <span>{cat.nombre}</span>
              </div>
              <p className="mt-1 font-display text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
                {cat.cantidad}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    peso: {
      titulo: 'Peso Gestionado',
      etiqueta: 'Capacidad logística y red',
      acentoBar: 'bg-[#002d72]',
      acentoBadge:
        'bg-[#eef3fa] text-[#002d72] ring-[#002d72]/20 dark:bg-[#002d72]/45 dark:text-sky-200 dark:ring-sky-400/30',
      queEs:
        'Suma total en kilogramos (kg) de todos los aparatos electrónicos registrados en los distintos lotes del inventario, junto con el peso promedio por unidad.',
      porQueEstaAhi:
        'En gestión ambiental de RAEE la capacidad de almacenamiento, traslado y reciclaje se planifica por masa (kg). Este indicador alimenta el control de capacidad de centros y el análisis de flujo máximo.',
      desglose: (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60">
            <span className="text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
              Equipo más liviano
            </span>
            <p className="mt-1 font-mono text-base font-bold text-[#002d72] tabular-nums dark:text-sky-300">
              {pesoMin.toFixed(2)} kg
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60">
            <span className="text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
              Peso promedio
            </span>
            <p className="mt-1 font-mono text-base font-bold text-[#002d72] tabular-nums dark:text-sky-300">
              {pesoPromedio.toFixed(2)} kg
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60">
            <span className="text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
              Equipo más pesado
            </span>
            <p className="mt-1 font-mono text-base font-bold text-[#002d72] tabular-nums dark:text-sky-300">
              {pesoMax.toFixed(2)} kg
            </p>
          </div>
        </div>
      ),
    },
    recuperacion: {
      titulo: 'Tasa de Recuperación',
      etiqueta: 'Impacto de economía circular',
      acentoBar: 'bg-gradient-to-r from-[#910048] to-[#EAAA00]',
      acentoBadge:
        'bg-[#fdf2f7] text-[#910048] ring-[#910048]/20 dark:bg-[#910048]/30 dark:text-pink-200 dark:ring-pink-400/30',
      queEs:
        'Porcentaje de dispositivos que ya alcanzaron un destino circular positivo (Reacondicionado para reutilización o Reciclado para valorización de materiales) respecto al total.',
      porQueEstaAhi:
        'Evalúa la efectividad ambiental y social de EcoRAEE Cloud frente a la disposición final, permitiendo reportar metas de sostenibilidad y aprovechamiento de recursos.',
      desglose: (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid flex-1 grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Reacondicionados
              </span>
              <p className="mt-0.5 font-display text-lg font-extrabold text-[#910048] tabular-nums dark:text-pink-300">
                {reacondicionados}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Reciclados
              </span>
              <p className="mt-0.5 font-display text-lg font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                {reciclados}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Peso recuperado
              </span>
              <p className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums dark:text-white">
                {pesoRecuperado.toFixed(2)} kg
              </p>
            </div>
          </div>
          {descartados > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Equipos descartados: <strong className="text-rose-600 dark:text-rose-400">{descartados}</strong>
            </p>
          )}
        </div>
      ),
    },
    proceso: {
      titulo: 'Equipos En Proceso',
      etiqueta: 'Operación y cuellos de botella',
      acentoBar: 'bg-[#EAAA00]',
      acentoBadge:
        'bg-[#fef9e7] text-[#8f6600] ring-[#EAAA00]/40 dark:bg-[#EAAA00]/20 dark:text-[#fde68a] dark:ring-[#EAAA00]/35',
      queEs:
        'Conteo de dispositivos que aún se encuentran en etapas no finales del ciclo de trazabilidad: Registrado, En Tránsito o En Evaluación técnica.',
      porQueEstaAhi:
        'Sirve como alerta operativa para técnicos y operadores de centro: permite detectar acumulaciones o cuellos de botella antes de que los equipos se estanquen sin destino asignado.',
      desglose: (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Registrados
              </span>
              <p className="font-display text-lg font-extrabold text-[#002d72] tabular-nums dark:text-sky-300">
                {registrados}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                En Tránsito
              </span>
              <p className="font-display text-lg font-extrabold text-cyan-700 tabular-nums dark:text-cyan-300">
                {enTransito}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                En Evaluación
              </span>
              <p className="font-display text-lg font-extrabold text-[#a87800] tabular-nums dark:text-[#EAAA00]">
                {enEvaluacion}
              </p>
            </div>
          </div>

          {onAplicarFiltroEstado && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAplicarFiltroEstado('Registrado')}
                className="rounded-lg border border-[#002d72]/25 bg-[#eef3fa] px-3 py-1.5 text-xs font-semibold text-[#002d72] transition hover:bg-[#002d72] hover:text-white dark:border-sky-400/30 dark:bg-[#002d72]/40 dark:text-sky-200 dark:hover:bg-[#002d72]"
              >
                Filtrar Registrados
              </button>
              <button
                type="button"
                onClick={() => onAplicarFiltroEstado('En Tránsito')}
                className="rounded-lg border border-cyan-600/25 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-700 hover:text-white dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-600"
              >
                Filtrar En Tránsito
              </button>
              <button
                type="button"
                onClick={() => onAplicarFiltroEstado('En Evaluación')}
                className="rounded-lg border border-[#EAAA00]/45 bg-[#fef9e7] px-3 py-1.5 text-xs font-semibold text-[#8f6600] transition hover:bg-[#EAAA00] hover:text-[#002d72] dark:border-[#EAAA00]/35 dark:bg-[#EAAA00]/15 dark:text-[#fde68a] dark:hover:bg-[#EAAA00] dark:hover:text-[#081020]"
              >
                Filtrar En Evaluación
              </button>
            </div>
          )}
        </div>
      ),
    },
  }

  const detalleActual = pestanaActiva ? detalles[pestanaActiva] : null

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Dispositivos (UIDE Vino) */}
        <button
          type="button"
          onClick={() => togglePestana('equipos')}
          aria-expanded={pestanaActiva === 'equipos'}
          className={`group relative overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-2xs transition focus:outline-none dark:bg-[#101c33] ${
            pestanaActiva === 'equipos'
              ? 'border-[#910048] ring-2 ring-[#910048]/25 dark:border-[#EAAA00] dark:ring-[#EAAA00]/25'
              : 'border-slate-200/80 hover:border-[#910048]/40 hover:shadow-md hover:shadow-slate-200/60 dark:border-slate-800 dark:hover:border-[#910048]/70 dark:hover:shadow-black/30'
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-[#910048]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Total Equipos
              </p>
              {cargando ? (
                <div className="mt-2.5 h-8 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ) : (
                <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {total}
                </p>
              )}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf2f7] text-[#910048] ring-1 ring-[#910048]/15 transition group-hover:scale-105 dark:bg-[#910048]/25 dark:text-pink-300 dark:ring-pink-400/25">
              <BoxIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              En{' '}
              <strong className="font-semibold text-[#910048] dark:text-pink-300">
                {lotesUnicos} {lotesUnicos === 1 ? 'lote' : 'lotes'}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#910048] dark:text-[#EAAA00]">
              <InfoIcon className="h-3.5 w-3.5" />
              <span>{pestanaActiva === 'equipos' ? 'Ocultar' : '¿Qué es?'}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform ${
                  pestanaActiva === 'equipos' ? 'rotate-180' : ''
                }`}
              />
            </span>
          </div>
        </button>

        {/* Card 2: Peso Total (UIDE Azul) */}
        <button
          type="button"
          onClick={() => togglePestana('peso')}
          aria-expanded={pestanaActiva === 'peso'}
          className={`group relative overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-2xs transition focus:outline-none dark:bg-[#101c33] ${
            pestanaActiva === 'peso'
              ? 'border-[#002d72] ring-2 ring-[#002d72]/25 dark:border-[#EAAA00] dark:ring-[#EAAA00]/25'
              : 'border-slate-200/80 hover:border-[#002d72]/40 hover:shadow-md hover:shadow-slate-200/60 dark:border-slate-800 dark:hover:border-sky-500/50 dark:hover:shadow-black/30'
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-[#002d72] dark:bg-sky-500" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Peso Gestionado
              </p>
              {cargando ? (
                <div className="mt-2.5 h-8 w-28 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ) : (
                <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {pesoTotal.toFixed(2)}{' '}
                  <span className="text-base font-semibold text-slate-400 dark:text-slate-500">
                    kg
                  </span>
                </p>
              )}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3fa] text-[#002d72] ring-1 ring-[#002d72]/15 transition group-hover:scale-105 dark:bg-[#002d72]/45 dark:text-sky-300 dark:ring-sky-400/25">
              <ScaleIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Prom.{' '}
              <strong className="font-semibold text-[#002d72] tabular-nums dark:text-sky-300">
                {pesoPromedio.toFixed(2)} kg
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#002d72] dark:text-[#EAAA00]">
              <InfoIcon className="h-3.5 w-3.5" />
              <span>{pestanaActiva === 'peso' ? 'Ocultar' : '¿Qué es?'}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform ${
                  pestanaActiva === 'peso' ? 'rotate-180' : ''
                }`}
              />
            </span>
          </div>
        </button>

        {/* Card 3: Tasa de Recuperación (UIDE Vino + Dorado) */}
        <button
          type="button"
          onClick={() => togglePestana('recuperacion')}
          aria-expanded={pestanaActiva === 'recuperacion'}
          className={`group relative overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-2xs transition focus:outline-none dark:bg-[#101c33] ${
            pestanaActiva === 'recuperacion'
              ? 'border-[#910048] ring-2 ring-[#910048]/25 dark:border-[#EAAA00] dark:ring-[#EAAA00]/25'
              : 'border-slate-200/80 hover:border-[#910048]/40 hover:shadow-md hover:shadow-slate-200/60 dark:border-slate-800 dark:hover:border-[#910048]/70 dark:hover:shadow-black/30'
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#910048] to-[#EAAA00]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Recuperación
              </p>
              {cargando ? (
                <div className="mt-2.5 h-8 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ) : (
                <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#910048] tabular-nums dark:text-[#EAAA00]">
                  {tasaRecuperacion}%
                </p>
              )}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf2f7] text-[#910048] ring-1 ring-[#910048]/15 transition group-hover:scale-105 dark:bg-[#910048]/25 dark:text-pink-300 dark:ring-pink-400/25">
              <LeafIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#910048] to-[#EAAA00] transition-all duration-500"
                style={{ width: `${tasaRecuperacion}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                <strong className="font-semibold text-slate-700 dark:text-slate-200">
                  {recuperados}
                </strong>{' '}
                recuperados
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#910048] dark:text-[#EAAA00]">
                <InfoIcon className="h-3.5 w-3.5" />
                <span>{pestanaActiva === 'recuperacion' ? 'Ocultar' : '¿Qué es?'}</span>
                <ChevronDownIcon
                  className={`h-3.5 w-3.5 transition-transform ${
                    pestanaActiva === 'recuperacion' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </div>
          </div>
        </button>

        {/* Card 4: En Proceso (UIDE Dorado) */}
        <button
          type="button"
          onClick={() => togglePestana('proceso')}
          aria-expanded={pestanaActiva === 'proceso'}
          className={`group relative overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-2xs transition focus:outline-none dark:bg-[#101c33] ${
            pestanaActiva === 'proceso'
              ? 'border-[#EAAA00] ring-2 ring-[#EAAA00]/30 dark:border-[#EAAA00] dark:ring-[#EAAA00]/25'
              : 'border-slate-200/80 hover:border-[#EAAA00]/65 hover:shadow-md hover:shadow-slate-200/60 dark:border-slate-800 dark:hover:border-[#EAAA00]/60 dark:hover:shadow-black/30'
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-[#EAAA00]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                En Proceso
              </p>
              {cargando ? (
                <div className="mt-2.5 h-8 w-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ) : (
                <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {pendientes}
                </p>
              )}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fef9e7] text-[#a87800] ring-1 ring-[#EAAA00]/35 transition group-hover:scale-105 dark:bg-[#EAAA00]/15 dark:text-[#EAAA00] dark:ring-[#EAAA00]/30">
              <ClockIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">En curso técnico</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#a87800] dark:text-[#EAAA00]">
              <InfoIcon className="h-3.5 w-3.5" />
              <span>{pestanaActiva === 'proceso' ? 'Ocultar' : '¿Qué es?'}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform ${
                  pestanaActiva === 'proceso' ? 'rotate-180' : ''
                }`}
              />
            </span>
          </div>
        </button>
      </div>

      {/* Mini-pestaña desplegable explicativa del indicador seleccionado */}
      {detalleActual && (
        <div className="animate-panel-in relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md shadow-slate-200/50 dark:border-slate-700/80 dark:bg-[#101c33] dark:shadow-black/30">
          <div className={`absolute inset-x-0 top-0 h-1 ${detalleActual.acentoBar}`} />

          {/* Barra superior de mini-pestañas */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${detalleActual.acentoBadge}`}
              >
                <InfoIcon className="h-3.5 w-3.5" />
                {detalleActual.etiqueta}
              </span>
              <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
                {detalleActual.titulo}
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              {Object.entries(detalles).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPestanaActiva(key)}
                  className={`hidden rounded-lg px-2.5 py-1 text-[11px] font-semibold transition sm:inline-block ${
                    pestanaActiva === key
                      ? 'bg-[#002d72] text-white dark:bg-[#EAAA00] dark:text-[#081020]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.titulo}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPestanaActiva(null)}
                aria-label="Cerrar mini pestaña"
                className="ml-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Qué es y Por qué está aquí */}
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80">
              <p className="text-[11px] font-bold tracking-wider text-[#910048] uppercase dark:text-[#EAAA00]">
                ¿Qué es este indicador?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                {detalleActual.queEs}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80">
              <p className="text-[11px] font-bold tracking-wider text-[#002d72] uppercase dark:text-sky-300">
                ¿Por qué está aquí?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                {detalleActual.porQueEstaAhi}
              </p>
            </div>
          </div>

          {/* Desglose en vivo */}
          <div className="mt-4">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Desglose en tiempo real
            </p>
            {detalleActual.desglose}
          </div>
        </div>
      )}

      {/* Distribución visual por estado */}
      {total > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#002d72] dark:text-slate-200">
              Distribución del inventario por estado
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {conteoPorEstado
                .filter((item) => item.cantidad > 0)
                .map((item) => (
                  <span
                    key={item.estado}
                    className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300"
                  >
                    <span className={`h-2 w-2 rounded-full ${item.style.dot}`} />
                    <span>{item.estado}:</span>
                    <strong className="font-semibold text-slate-900 tabular-nums dark:text-white">
                      {item.cantidad}
                    </strong>
                  </span>
                ))}
            </div>
          </div>
          <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            {conteoPorEstado.map((item) => {
              if (item.cantidad === 0) return null
              const pct = (item.cantidad / total) * 100
              return (
                <div
                  key={item.estado}
                  title={`${item.estado}: ${item.cantidad} (${pct.toFixed(0)}%)`}
                  className={`${item.style.bar} transition-all duration-500 first:rounded-l-full last:rounded-r-full`}
                  style={{ width: `${pct}%` }}
                />
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
