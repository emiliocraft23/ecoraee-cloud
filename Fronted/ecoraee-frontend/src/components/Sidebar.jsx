import { useEffect } from 'react'
import { MODULOS_SIDEBAR } from '../constants/modules'
import {
  BellAlertIcon,
  BoxIcon,
  BuildingIcon,
  ClipboardCheckIcon,
  CloseIcon,
  LayoutGridIcon,
  NetworkFlowIcon,
  ShieldCheckIcon,
  TruckIcon,
} from './Icons'
import { UideLogoHorizontal } from './UideBrand'

const ICONOS_MODULOS = {
  dashboard: LayoutGridIcon,
  dispositivos: BoxIcon,
  logistica: TruckIcon,
  evaluaciones: ClipboardCheckIcon,
  centros: BuildingIcon,
  alertas: BellAlertIcon,
  flujo: NetworkFlowIcon,
  auditoria: ShieldCheckIcon,
}

export default function Sidebar({
  seccionActiva,
  onSeleccionarSeccion,
  cantidadAlertas,
  abiertoMovil,
  onCerrarMovil,
  apiStatus,
}) {
  useEffect(() => {
    if (!abiertoMovil) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCerrarMovil()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [abiertoMovil, onCerrarMovil])

  const handleSelect = (id) => {
    onSeleccionarSeccion(id)
    onCerrarMovil()
  }

  const contenido = (
    <div className="flex h-full flex-col bg-[#002d72] text-white dark:bg-[#071124]">
      {/* Franja superior tricolor UIDE */}
      <div className="flex h-1 w-full shrink-0">
        <div className="w-1/2 bg-[#910048]" />
        <div className="w-1/4 bg-[#EAAA00]" />
        <div className="w-1/4 bg-[#002d72] dark:bg-sky-500" />
      </div>

      {/* Cabecera del Sidebar con Logo UIDE negativo */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <UideLogoHorizontal variant="negative" compact />
        <button
          type="button"
          onClick={onCerrarMovil}
          aria-label="Cerrar menú lateral"
          className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white lg:hidden"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Título institucional de módulos */}
      <div className="px-5 pt-4 pb-2">
        <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#EAAA00] uppercase">
          MÓDULOS ECORAEE CLOUD
        </p>
      </div>

      {/* Lista de las 8 secciones */}
      <nav
        aria-label="Módulos EcoRAEE Cloud"
        className="flex-1 space-y-1 overflow-y-auto px-3 pb-4"
      >
        {MODULOS_SIDEBAR.map(({ id, titulo, subtitulo }) => {
          const Icon = ICONOS_MODULOS[id] || LayoutGridIcon
          const activo = seccionActiva === id
          const mostrarBadgeAlertas = id === 'alertas' && cantidadAlertas > 0

          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                activo
                  ? 'border-l-4 border-[#EAAA00] bg-[#910048] text-white shadow-md shadow-black/25'
                  : 'border-l-4 border-transparent text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                  activo
                    ? 'bg-white/15 text-[#EAAA00]'
                    : 'bg-white/5 text-white/75 group-hover:bg-white/10 group-hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold leading-tight">{titulo}</p>
                <p
                  className={`truncate text-[10.5px] leading-tight ${
                    activo ? 'text-white/80' : 'text-white/55 group-hover:text-white/75'
                  }`}
                >
                  {subtitulo}
                </p>
              </div>

              {mostrarBadgeAlertas && (
                <span
                  aria-label={`${cantidadAlertas} alertas activas`}
                  className="ml-auto inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#EAAA00] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#002d72] shadow-xs"
                >
                  {cantidadAlertas}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Pie del Sidebar: Resumen de infraestructura cloud */}
      <div className="border-t border-white/10 bg-black/15 px-4 py-3.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-white/85">AWS ECS Fargate</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#EAAA00]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                apiStatus === 'online'
                  ? 'bg-emerald-400'
                  : apiStatus === 'offline'
                  ? 'bg-amber-400'
                  : 'animate-pulse bg-sky-300'
              }`}
            />
            us-east-1
          </span>
        </div>
        <p className="mt-0.5 text-[10px] text-white/55">
          EcoRAEEDB · 3 Microservicios · S3
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* Sidebar fijo en escritorio */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-white/10 shadow-xl lg:block dark:border-slate-800">
        {contenido}
      </aside>

      {/* Drawer colapsable en móvil/tablet */}
      {abiertoMovil && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={onCerrarMovil}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">{contenido}</aside>
        </div>
      )}
    </>
  )
}
