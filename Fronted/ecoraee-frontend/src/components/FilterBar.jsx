import { CATEGORIAS, ESTADOS, getEstadoStyle } from '../constants/catalogs'
import {
  CloseIcon,
  LayoutGridIcon,
  SearchIcon,
  SortIcon,
  TableListIcon,
} from './Icons'

export default function FilterBar({
  busqueda,
  onBusquedaChange,
  filtroCondicion,
  onFiltroCondicionChange,
  filtroCategoria,
  onFiltroCategoriaChange,
  orden,
  onOrdenChange,
  vista = 'tarjetas',
  onVistaChange,
  dispositivos,
}) {
  const getCount = (estado) => {
    if (estado === 'Todos') return dispositivos.length
    return dispositivos.filter((d) => d.condicion_actual === estado).length
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
      {/* Fila 1: Búsqueda, Categoría, Orden y Selector de Vista */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por N° de serie, lote (L-1) o secuencia (S-1)..."
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#910048] focus:bg-white focus:ring-4 focus:ring-[#910048]/10 focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#EAAA00] dark:focus:bg-[#0b1426] dark:focus:ring-[#EAAA00]/15"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onBusquedaChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filtroCategoria}
            onChange={(e) => onFiltroCategoriaChange(e.target.value)}
            aria-label="Filtrar por categoría"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition focus:border-[#910048] focus:bg-white focus:ring-4 focus:ring-[#910048]/10 focus:outline-none sm:flex-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-200 dark:focus:border-[#EAAA00] dark:focus:bg-[#0b1426] dark:focus:ring-[#EAAA00]/15"
          >
            <option value="Todas">Todas las categorías</option>
            {CATEGORIAS.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.nombre}
              </option>
            ))}
          </select>

          <div className="relative flex flex-1 items-center sm:flex-none">
            <SortIcon className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <select
              value={orden}
              onChange={(e) => onOrdenChange(e.target.value)}
              aria-label="Ordenar dispositivos"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-3.5 pl-9 text-sm font-medium text-slate-700 transition focus:border-[#910048] focus:bg-white focus:ring-4 focus:ring-[#910048]/10 focus:outline-none sm:w-auto dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-200 dark:focus:border-[#EAAA00] dark:focus:bg-[#0b1426] dark:focus:ring-[#EAAA00]/15"
            >
              <option value="secuencia_asc">Secuencia (asc)</option>
              <option value="secuencia_desc">Secuencia (desc)</option>
              <option value="peso_desc">Mayor peso</option>
              <option value="peso_asc">Menor peso</option>
              <option value="serie_asc">Serie (A-Z)</option>
            </select>
          </div>

          {/* Toggle Vista Tarjetas / Vista Tabla */}
          {onVistaChange && (
            <div
              role="group"
              aria-label="Modo de visualización"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-[#0b1426]"
            >
              <button
                type="button"
                onClick={() => onVistaChange('tarjetas')}
                aria-pressed={vista === 'tarjetas'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  vista === 'tarjetas'
                    ? 'bg-[#910048] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#002d72] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <LayoutGridIcon className="h-3.5 w-3.5" />
                <span>Vista Tarjetas</span>
              </button>
              <button
                type="button"
                onClick={() => onVistaChange('tabla')}
                aria-pressed={vista === 'tabla'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  vista === 'tabla'
                    ? 'bg-[#002d72] text-white shadow-xs dark:bg-[#EAAA00] dark:text-[#081020]'
                    : 'text-slate-600 hover:text-[#002d72] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <TableListIcon className="h-3.5 w-3.5" />
                <span>Vista Tabla</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Fila 2: Pills de filtro por los 6 estados */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
        {ESTADOS.map((estado) => {
          const active = filtroCondicion === estado
          const count = getCount(estado)
          const style = estado !== 'Todos' ? getEstadoStyle(estado) : null

          return (
            <button
              key={estado}
              type="button"
              onClick={() => onFiltroCondicionChange(estado)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#002d72] text-white shadow-xs dark:bg-[#910048] dark:text-white'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-[#eef3fa] hover:text-[#002d72] dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700/90 dark:hover:text-white'
              }`}
            >
              {style && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#EAAA00]' : style.dot}`}
                />
              )}
              <span>{estado}</span>
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[11px] tabular-nums ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-slate-500 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
