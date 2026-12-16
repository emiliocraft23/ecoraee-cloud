import { useMemo, useState } from 'react'
import { ArrowRightIcon, NetworkFlowIcon, RefreshIcon } from './Icons'

export default function FlowSimulationView({ dispositivos }) {
  const conteosReales = useMemo(() => {
    const porEstado = (nombre) =>
      dispositivos.filter((d) => d.condicion_actual === nombre)

    const estados = [
      'Registrado',
      'En Tránsito',
      'En Evaluación',
      'Reacondicionado',
      'Reciclado',
      'Descartado',
    ]

    const mapa = {}
    estados.forEach((st) => {
      const items = porEstado(st)
      mapa[st] = {
        cantidad: items.length,
        peso: items.reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0),
      }
    })
    return mapa
  }, [dispositivos])

  const totalEquipos = dispositivos.length
  const pesoTotal = dispositivos.reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0)
  const pesoPromedio = totalEquipos > 0 ? pesoTotal / totalEquipos : 1.5

  const disponiblesParaMover =
    conteosReales['Registrado'].cantidad +
    conteosReales['En Tránsito'].cantidad +
    conteosReales['En Evaluación'].cantidad

  const [moverAReacondicionado, setMoverAReacondicionado] = useState(0)
  const [moverAReciclado, setMoverAReciclado] = useState(0)
  const [moverADescartado, setMoverADescartado] = useState(0)

  // Ajustar limites para nunca superar los equipos disponibles en etapas no finales
  const movReacClamped = Math.min(moverAReacondicionado, disponiblesParaMover)
  const movRecClamped = Math.min(
    moverAReciclado,
    Math.max(0, disponiblesParaMover - movReacClamped)
  )
  const movDescClamped = Math.min(
    moverADescartado,
    Math.max(0, disponiblesParaMover - movReacClamped - movRecClamped)
  )
  const totalMovidos = movReacClamped + movRecClamped + movDescClamped

  // Calculos actuales vs simulados
  const recuperadosActual =
    conteosReales['Reacondicionado'].cantidad + conteosReales['Reciclado'].cantidad
  const pesoRecuperadoActual =
    conteosReales['Reacondicionado'].peso + conteosReales['Reciclado'].peso
  const tasaActual =
    totalEquipos > 0 ? Math.round((recuperadosActual / totalEquipos) * 100) : 0

  const recuperadosSimulado = recuperadosActual + movReacClamped + movRecClamped
  const pesoRecuperadoSimulado =
    pesoRecuperadoActual + (movReacClamped + movRecClamped) * pesoPromedio
  const tasaSimulada =
    totalEquipos > 0 ? Math.round((recuperadosSimulado / totalEquipos) * 100) : 0

  const deltaTasa = tasaSimulada - tasaActual
  const deltaPeso = pesoRecuperadoSimulado - pesoRecuperadoActual
  const co2EvitadoKg = pesoRecuperadoSimulado * 2.4

  const etapasLineales = [
    {
      nombre: 'Registrado',
      subtitulo: 'Ingreso al campus',
      color: 'border-[#002d72] bg-[#eef3fa]/75 dark:bg-[#002d72]/35',
      text: 'text-[#002d72] dark:text-sky-200',
    },
    {
      nombre: 'En Tránsito',
      subtitulo: 'Traslado logístico',
      color: 'border-cyan-600 bg-cyan-50/80 dark:bg-cyan-500/15',
      text: 'text-cyan-800 dark:text-cyan-200',
    },
    {
      nombre: 'En Evaluación',
      subtitulo: 'Diagnóstico técnico',
      color: 'border-[#EAAA00] bg-[#fef9e7]/80 dark:bg-[#EAAA00]/15',
      text: 'text-[#8f6600] dark:text-[#fde68a]',
    },
  ]

  const destinosFinales = [
    {
      nombre: 'Reacondicionado',
      simExtra: movReacClamped,
      subtitulo: 'Reutilización / Donación',
      color: 'border-[#910048] bg-[#fdf2f7]/80 dark:bg-[#910048]/25',
      text: 'text-[#910048] dark:text-pink-200',
    },
    {
      nombre: 'Reciclado',
      simExtra: movRecClamped,
      subtitulo: 'Valorización de materiales',
      color: 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-500/15',
      text: 'text-emerald-800 dark:text-emerald-200',
    },
    {
      nombre: 'Descartado',
      simExtra: movDescClamped,
      subtitulo: 'Disposición controlada (RN-04)',
      color: 'border-rose-600 bg-rose-50/80 dark:bg-rose-500/15',
      text: 'text-rose-800 dark:text-rose-200',
    },
  ]

  const resetSimulacion = () => {
    setMoverAReacondicionado(0)
    setMoverAReciclado(0)
    setMoverADescartado(0)
  }

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf2f7] text-[#910048] dark:bg-[#910048]/30 dark:text-[#EAAA00]">
            <NetworkFlowIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Red de Economía Circular y Simulación de Flujo RAEE
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Visualiza los dispositivos en cada nodo del ciclo de vida y simula el impacto de
              avanzar equipos pendientes hacia destinos circulares.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetSimulacion}
          disabled={totalMovidos === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#002d72] transition hover:bg-[#eef3fa] disabled:opacity-45 dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-200"
        >
          <RefreshIcon className="h-3.5 w-3.5" />
          Restablecer simulación
        </button>
      </div>

      {/* Diagrama Visual de Flujo Circular */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-[#101c33]">
        <h3 className="font-display text-sm font-bold tracking-wide text-[#002d72] uppercase dark:text-[#EAAA00]">
          Flujo de Estados Normalizados (EcoRAEEDB)
        </h3>

        <div className="mt-5 grid grid-cols-1 items-center gap-4 xl:grid-cols-11">
          {/* Etapas de ingreso y evaluacion */}
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center xl:col-span-6">
            {etapasLineales.map((etapa, idx) => {
              const data = conteosReales[etapa.nombre]
              return (
                <div key={etapa.nombre} className="flex flex-1 items-center gap-2">
                  <div className={`w-full rounded-2xl border-2 p-4 ${etapa.color}`}>
                    <p className={`text-xs font-extrabold uppercase ${etapa.text}`}>
                      {etapa.nombre}
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                      {data.cantidad}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {data.peso.toFixed(2)} kg
                    </p>
                    <p className="mt-1 text-[10.5px] text-slate-500 dark:text-slate-400">
                      {etapa.subtitulo}
                    </p>
                  </div>
                  {idx < etapasLineales.length - 1 && (
                    <ArrowRightIcon className="hidden h-5 w-5 shrink-0 text-slate-400 sm:block" />
                  )}
                </div>
              )
            })}
          </div>

          {/* Conector hacia destinos */}
          <div className="hidden items-center justify-center xl:col-span-1 xl:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#910048] text-[#EAAA00] shadow-sm">
              <ArrowRightIcon className="h-5 w-5" />
            </div>
          </div>

          {/* 3 Destinos finales */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:col-span-4 xl:grid-cols-1">
            {destinosFinales.map((dest) => {
              const data = conteosReales[dest.nombre]
              const totalConSim = data.cantidad + dest.simExtra
              return (
                <div
                  key={dest.nombre}
                  className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 ${dest.color}`}
                >
                  <div>
                    <p className={`text-xs font-extrabold uppercase ${dest.text}`}>
                      {dest.nombre}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {dest.subtitulo}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                      {totalConSim}
                      {dest.simExtra > 0 && (
                        <span className="ml-1 font-mono text-xs font-bold text-[#910048] dark:text-[#EAAA00]">
                          (+{dest.simExtra})
                        </span>
                      )}
                    </p>
                    <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {(data.peso + dest.simExtra * pesoPromedio).toFixed(2)} kg
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Simulador Interactivo de Impacto */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-3 dark:border-slate-800 dark:bg-[#101c33]">
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Simulador de Asignación de Destino
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Equipos disponibles en etapas no finales (Registrado / En Tránsito / En Evaluación):{' '}
              <strong className="font-mono text-[#910048] dark:text-[#EAAA00]">
                {disponiblesParaMover - totalMovidos} libres de {disponiblesParaMover}
              </strong>
            </p>
          </div>

          <div className="mt-4 space-y-5">
            {/* Control 1: Reacondicionado */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#910048] dark:text-pink-300">
                  Mover hacia Reacondicionado
                </span>
                <span className="font-mono text-slate-800 dark:text-white">
                  +{movReacClamped} equipos (~{(movReacClamped * pesoPromedio).toFixed(2)} kg)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={disponiblesParaMover}
                value={movReacClamped}
                onChange={(e) => setMoverAReacondicionado(Number(e.target.value))}
                disabled={disponiblesParaMover === 0}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#910048] dark:bg-slate-800"
              />
            </div>

            {/* Control 2: Reciclado */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-emerald-700 dark:text-emerald-300">
                  Mover hacia Reciclado
                </span>
                <span className="font-mono text-slate-800 dark:text-white">
                  +{movRecClamped} equipos (~{(movRecClamped * pesoPromedio).toFixed(2)} kg)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, disponiblesParaMover - movReacClamped)}
                value={movRecClamped}
                onChange={(e) => setMoverAReciclado(Number(e.target.value))}
                disabled={disponiblesParaMover - movReacClamped <= 0}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600 dark:bg-slate-800"
              />
            </div>

            {/* Control 3: Descartado */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-rose-700 dark:text-rose-300">
                  Mover hacia Descartado (Disposición controlada)
                </span>
                <span className="font-mono text-slate-800 dark:text-white">
                  +{movDescClamped} equipos (~{(movDescClamped * pesoPromedio).toFixed(2)} kg)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, disponiblesParaMover - movReacClamped - movRecClamped)}
                value={movDescClamped}
                onChange={(e) => setMoverADescartado(Number(e.target.value))}
                disabled={disponiblesParaMover - movReacClamped - movRecClamped <= 0}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-rose-600 dark:bg-slate-800"
              />
            </div>
          </div>
        </section>

        {/* Resultados de la Simulación */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#910048]/25 bg-gradient-to-br from-[#002d72] to-[#0b1c40] p-5 text-white shadow-md lg:col-span-2">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#EAAA00] uppercase">
              Impacto Proyectado
            </p>
            <h3 className="mt-1 font-display text-lg font-extrabold">
              Resultado de Recuperación Circular
            </h3>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-white/80">Tasa de Recuperación</span>
                  {deltaTasa > 0 && (
                    <span className="rounded-full bg-[#EAAA00] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#002d72]">
                      +{deltaTasa} pts
                    </span>
                  )}
                </div>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">
                  {tasaSimulada}%
                  <span className="ml-2 text-xs font-normal text-white/65">
                    (actual: {tasaActual}%)
                  </span>
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#EAAA00] to-emerald-400 transition-all duration-300"
                    style={{ width: `${tasaSimulada}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
                  <span className="text-[11px] text-white/75">Kg Recuperados</span>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                    {pesoRecuperadoSimulado.toFixed(2)} kg
                  </p>
                  {deltaPeso > 0 && (
                    <p className="font-mono text-[11px] text-[#EAAA00]">
                      +{deltaPeso.toFixed(2)} kg extra
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
                  <span className="text-[11px] text-white/75">CO2e Evitado (est.)</span>
                  <p className="mt-1 font-mono text-xl font-bold text-emerald-300 tabular-nums">
                    {co2EvitadoKg.toFixed(1)} kg
                  </p>
                  <p className="text-[10px] text-white/65">Factor 2.4 kg CO2e/kg</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-white/70">
            Esta simulación no modifica la base de datos real; permite estimar metas de economía
            circular antes de ejecutar transferencias.
          </p>
        </section>
      </div>
    </div>
  )
}
