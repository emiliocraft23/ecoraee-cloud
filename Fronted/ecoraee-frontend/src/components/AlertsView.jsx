import { AlertTriangleIcon, ArrowRightIcon, BellAlertIcon, CheckIcon } from './Icons'

const SEVERIDAD_STYLES = {
  Alta: {
    border: 'border-l-4 border-l-[#910048] border-slate-200/80 dark:border-slate-800',
    badge:
      'bg-[#fdf2f7] text-[#910048] ring-[#910048]/25 dark:bg-[#910048]/30 dark:text-pink-200 dark:ring-pink-400/30',
  },
  Media: {
    border: 'border-l-4 border-l-[#EAAA00] border-slate-200/80 dark:border-slate-800',
    badge:
      'bg-[#fef9e7] text-[#8f6600] ring-[#EAAA00]/45 dark:bg-[#EAAA00]/20 dark:text-[#fde68a] dark:ring-[#EAAA00]/35',
  },
  Informativa: {
    border: 'border-l-4 border-l-[#002d72] border-slate-200/80 dark:border-slate-800',
    badge:
      'bg-[#eef3fa] text-[#002d72] ring-[#002d72]/25 dark:bg-[#002d72]/45 dark:text-sky-200 dark:ring-sky-400/30',
  },
}

export default function AlertsView({ alertas, dispositivos, onIrAInventarioFiltrado }) {
  const altas = alertas.filter((a) => a.severidad === 'Alta').length
  const medias = alertas.filter((a) => a.severidad === 'Media').length
  const info = alertas.filter((a) => a.severidad === 'Informativa').length

  return (
    <div className="space-y-6">
      {/* Resumen de alertas */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fef9e7] text-[#a87800] ring-1 ring-[#EAAA00]/35 dark:bg-[#EAAA00]/20 dark:text-[#EAAA00]">
            <BellAlertIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Centro de Alertas Operativas de Inventario
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calculadas automáticamente sobre los {dispositivos.length} equipos actuales y
              sincronizadas con el contador del menú lateral.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-[#fdf2f7] px-3 py-1 text-[#910048] dark:bg-[#910048]/30 dark:text-pink-200">
            Alta: {altas}
          </span>
          <span className="rounded-full bg-[#fef9e7] px-3 py-1 text-[#8f6600] dark:bg-[#EAAA00]/20 dark:text-[#fde68a]">
            Media: {medias}
          </span>
          <span className="rounded-full bg-[#eef3fa] px-3 py-1 text-[#002d72] dark:bg-[#002d72]/45 dark:text-sky-200">
            Informativa: {info}
          </span>
        </div>
      </div>

      {/* Lista de alertas */}
      {alertas.length === 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-10 text-center shadow-2xs dark:border-emerald-500/30 dark:bg-[#101c33]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
            <CheckIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
            Sin alertas operativas pendientes
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Todos los dispositivos registrados han sido evaluados y procesados adecuadamente.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {alertas.map((alerta) => {
            const st = SEVERIDAD_STYLES[alerta.severidad] || SEVERIDAD_STYLES.Informativa
            return (
              <article
                key={alerta.id}
                className={`rounded-2xl border bg-white p-5 shadow-2xs dark:bg-[#101c33] ${st.border}`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${st.badge}`}
                      >
                        <AlertTriangleIcon className="h-3 w-3" />
                        Severidad {alerta.severidad}
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {alerta.cantidad}{' '}
                        {alerta.cantidad === 1 ? 'equipo afectado' : 'equipos afectados'}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {alerta.titulo}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                      {alerta.descripcion}
                    </p>
                    <p className="text-xs font-semibold text-[#002d72] dark:text-[#EAAA00]">
                      Acción recomendada: {alerta.accion}
                    </p>

                    {/* Chips de equipos involucrados */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {alerta.equipos.slice(0, 6).map((eq) => (
                        <span
                          key={`${eq.id_lote}-${eq.secuencia_dispositivo}`}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300"
                        >
                          L-{eq.id_lote}·S-{eq.secuencia_dispositivo} ({eq.num_serie})
                        </span>
                      ))}
                      {alerta.equipos.length > 6 && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          +{alerta.equipos.length - 6} más
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onIrAInventarioFiltrado?.(alerta.estadoFiltro)}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[#002d72] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#001f52] dark:bg-[#910048] dark:hover:bg-[#740039]"
                  >
                    <span>Ver en Dispositivos RAEE</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
