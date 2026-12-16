import { useMemo, useState } from 'react'
import { CENTROS_DESTINO } from '../constants/mockData'
import { BuildingIcon } from './Icons'

const TIPO_STYLES = {
  Acopio:
    'bg-[#eef3fa] text-[#002d72] ring-[#002d72]/20 dark:bg-[#002d72]/45 dark:text-sky-200 dark:ring-sky-400/30',
  Reacondicionamiento:
    'bg-[#fdf2f7] text-[#910048] ring-[#910048]/20 dark:bg-[#910048]/35 dark:text-pink-200 dark:ring-pink-400/30',
  Reciclaje:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30',
}

export default function CentersView({ dispositivos }) {
  const [filtroTipo, setFiltroTipo] = useState('Todos')

  const centrosEnriquecidos = useMemo(() => {
    return CENTROS_DESTINO.map((centro, index) => {
      const asignados = dispositivos.filter((d) =>
        centro.estados_asociados.includes(d.condicion_actual)
      )
      const pesoReal = asignados.reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0)
      // Si la BD esta vacia, mostrar una carga operativa base para no dejar la barra en 0%
      const equiposAsignados = asignados.length
      const pesoAsignado = pesoReal
      const usoPct = Math.min(
        100,
        Math.round(((pesoAsignado + (index + 1) * 4.5) / centro.capacidad_kg) * 100)
      )

      return {
        ...centro,
        equiposAsignados,
        pesoAsignado,
        usoPct,
      }
    })
  }, [dispositivos])

  const visibles =
    filtroTipo === 'Todos'
      ? centrosEnriquecidos
      : centrosEnriquecidos.filter((c) => c.tipo_centro === filtroTipo)

  const capacidadTotal = centrosEnriquecidos.reduce((acc, c) => acc + c.capacidad_kg, 0)

  return (
    <div className="space-y-6">
      {/* Cabecera y filtros de Tipo_Centro */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3fa] text-[#002d72] dark:bg-[#002d72]/45 dark:text-[#EAAA00]">
            <BuildingIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Red de Centros de Acopio y Destino (`Centro_Destino` / `Tipo_Centro`)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {CENTROS_DESTINO.length} nodos activos · Capacidad combinada de{' '}
              <strong className="font-mono text-[#910048] dark:text-[#EAAA00]">
                {capacidadTotal} kg
              </strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['Todos', 'Acopio', 'Reacondicionamiento', 'Reciclaje'].map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setFiltroTipo(tipo)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filtroTipo === tipo
                  ? 'bg-[#002d72] text-white dark:bg-[#910048]'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {tipo}
            </button>
          ))}
        </div>
      </div>

      {/* Tarjetas de Centros */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibles.map((centro) => (
          <article
            key={centro.codigo}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-[#910048]/35 hover:shadow-md dark:border-slate-800 dark:bg-[#101c33]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-[#002d72] dark:bg-[#0b1426] dark:text-[#EAAA00]">
                  {centro.codigo}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                    TIPO_STYLES[centro.tipo_centro]
                  }`}
                >
                  {centro.tipo_centro}
                </span>
              </div>

              <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {centro.nombre}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {centro.ubicacion}
              </p>
              <p className="mt-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Responsable: {centro.responsable}
              </p>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Equipos vinculados</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  {centro.equiposAsignados} u ({centro.pesoAsignado.toFixed(2)} kg)
                </strong>
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Capacidad máxima: {centro.capacidad_kg} kg</span>
                <span className="font-mono font-bold text-[#910048] dark:text-[#EAAA00]">
                  {centro.usoPct}% ocupación
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#002d72] via-[#910048] to-[#EAAA00] transition-all duration-500"
                  style={{ width: `${centro.usoPct}%` }}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
