import { MODULOS_SIDEBAR } from '../constants/modules'
import {
  BellAlertIcon,
  BoxIcon,
  BuildingIcon,
  ClipboardCheckIcon,
  DownloadIcon,
  LayoutGridIcon,
  MoonIcon,
  NetworkFlowIcon,
  PlusIcon,
  RefreshIcon,
  ShieldCheckIcon,
  SunIcon,
  TruckIcon,
} from './Icons'
import { UideIsotipo } from './UideBrand'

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

export default function Header({
  seccionActiva,
  onSeleccionarSeccion,
  cantidadAlertas,
  apiStatus,
  modoVistaPrevia,
  darkMode,
  onToggleDarkMode,
  cargando,
  totalDispositivos,
  onRefresh,
  onExportCsv,
  onOpenModal,
}) {
  const moduloActivo =
    MODULOS_SIDEBAR.find((m) => m.id === seccionActiva) || MODULOS_SIDEBAR[0]

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0b1426]/95">
      {/* Franja superior institucional UIDE */}
      <div className="flex h-1 w-full">
        <div className="w-1/2 bg-[#910048]" />
        <div className="w-1/6 bg-[#EAAA00]" />
        <div className="w-1/3 bg-[#002d72]" />
      </div>

      {/* Fila superior: Marca EcoRAEE Cloud + Estado API + Acciones */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fdf2f7] ring-1 ring-[#910048]/15 dark:bg-[#101c33] dark:ring-[#EAAA00]/25">
            <UideIsotipo
              variant={darkMode ? 'negative' : 'positive'}
              className="h-6 w-auto"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-base font-extrabold tracking-tight text-[#002d72] sm:text-lg dark:text-white">
                EcoRAEE
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                  modoVistaPrevia
                    ? 'bg-[#fef9e7] text-[#8f6600] ring-[#EAAA00]/45 dark:bg-[#EAAA00]/15 dark:text-[#fde68a] dark:ring-[#EAAA00]/35'
                    : apiStatus === 'online'
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30'
                    : apiStatus === 'offline'
                    ? 'bg-amber-50 text-amber-800 ring-amber-600/25 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30'
                    : 'bg-slate-100 text-slate-600 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    modoVistaPrevia
                      ? 'bg-[#EAAA00]'
                      : apiStatus === 'online'
                      ? 'bg-emerald-500'
                      : apiStatus === 'offline'
                      ? 'bg-amber-500'
                      : 'animate-pulse bg-slate-400'
                  }`}
                />
                {modoVistaPrevia
                  ? 'Modo Demo / Fallback'
                  : apiStatus === 'online'
                  ? 'API Activa'
                  : apiStatus === 'offline'
                  ? 'Offline (Fallback)'
                  : 'Conectando'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              UIDE · {moduloActivo.subtitulo}
            </p>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#002d72] shadow-2xs transition hover:border-[#002d72]/35 hover:bg-[#eef3fa]/60 active:scale-[0.98] dark:border-slate-700 dark:bg-[#101c33] dark:text-[#EAAA00] dark:hover:border-[#EAAA00]/45 dark:hover:bg-[#172642]"
          >
            {darkMode ? (
              <>
                <SunIcon className="h-4 w-4 text-[#EAAA00]" />
                <span className="hidden md:inline">Claro</span>
              </>
            ) : (
              <>
                <MoonIcon className="h-4 w-4 text-[#002d72]" />
                <span className="hidden md:inline">Oscuro</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={cargando}
            title="Actualizar datos desde AWS"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#002d72] shadow-2xs transition hover:border-[#002d72]/30 hover:bg-[#eef3fa]/60 active:scale-[0.98] disabled:opacity-50 dark:border-slate-700 dark:bg-[#101c33] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-[#172642]"
          >
            <RefreshIcon
              className={`h-3.5 w-3.5 ${
                cargando
                  ? 'animate-spin text-[#910048] dark:text-[#EAAA00]'
                  : 'text-[#002d72] dark:text-slate-300'
              }`}
            />
            <span className="hidden sm:inline">Actualizar</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={totalDispositivos === 0}
            title="Exportar dispositivos a CSV"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#002d72] shadow-2xs transition hover:border-[#002d72]/30 hover:bg-[#eef3fa]/60 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-[#101c33] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-[#172642]"
          >
            <DownloadIcon className="h-3.5 w-3.5 text-[#002d72] dark:text-slate-300" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#910048] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-[#910048]/25 transition hover:bg-[#740039] focus:ring-4 focus:ring-[#EAAA00]/35 focus:outline-none active:scale-[0.98] sm:text-sm dark:hover:bg-[#ab0055]"
          >
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Registrar Dispositivo</span>
            <span className="sm:hidden">Registrar</span>
          </button>
        </div>
      </div>

      {/* Barra horizontal de los 8 módulos EcoRAEE Cloud */}
      <div className="border-t border-slate-200/80 bg-slate-50/75 dark:border-slate-800/90 dark:bg-[#081224]/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Módulos EcoRAEE Cloud"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-2 whitespace-nowrap"
          >
            {MODULOS_SIDEBAR.map(({ id, titulo }) => {
              const Icon = ICONOS_MODULOS[id] || LayoutGridIcon
              const activo = seccionActiva === id
              const mostrarBadgeAlertas = id === 'alertas' && cantidadAlertas > 0

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSeleccionarSeccion(id)}
                  aria-current={activo ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border-b-2 px-3 py-2 text-xs font-bold transition ${
                    activo
                      ? 'border-[#EAAA00] bg-[#910048] text-white shadow-sm shadow-[#910048]/25'
                      : 'border-transparent text-[#002d72]/80 hover:bg-[#eef3fa] hover:text-[#002d72] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activo
                        ? 'text-[#EAAA00]'
                        : 'text-[#002d72]/70 dark:text-slate-400'
                    }`}
                  />
                  <span>{titulo}</span>
                  {mostrarBadgeAlertas && (
                    <span
                      aria-label={`${cantidadAlertas} alertas activas`}
                      className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#EAAA00] px-1.5 py-0.5 font-mono text-[10px] font-extrabold leading-none text-[#002d72] shadow-xs"
                    >
                      {cantidadAlertas}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>
      </div>
    </header>
  )
}
