import { useEffect, useState } from 'react'
import {
  API_BASE_URL,
  API_EVIDENCIAS_URL,
  CATEGORIA_MAP,
  getCategoriaImagen,
  getEstadoStyle,
} from '../constants/catalogs'
import DeviceImageModal from './DeviceImageModal'
import {
  AlertTriangleIcon,
  BoxIcon,
  CategoryIcon,
  CheckIcon,
  CopyIcon,
  PlusIcon,
  RefreshIcon,
  TrashIcon,
  ZoomInIcon,
} from './Icons'

export default function DeviceTable({
  dispositivos,
  totalSinFiltrar,
  cargando,
  errorApi,
  hayFiltrosActivos,
  vista = 'tarjetas',
  onLimpiarFiltros,
  onReintentar,
  onActivarVistaPrevia,
  onOpenModal,
  onRequestDelete,
  onCopySerie,
}) {
  const [copiedKey, setCopiedKey] = useState(null)
  const [evidenciasImagen, setEvidenciasImagen] = useState({})
  const [lightboxItem, setLightboxItem] = useState(null)

  // Consulta silenciosa a ms-evidencias (S3) para priorizar la foto real si existe
  useEffect(() => {
    if (!Array.isArray(dispositivos) || dispositivos.length === 0) return

    let cancelado = false
    const claves = dispositivos.slice(0, 30).map((d) => ({
      key: `${d.id_lote}-${d.secuencia_dispositivo}`,
      id_lote: d.id_lote,
      secuencia_dispositivo: d.secuencia_dispositivo,
    }))

    Promise.allSettled(
      claves.map(async (item) => {
        const resp = await fetch(
          `${API_EVIDENCIAS_URL}/evidencias/${item.id_lote}/${item.secuencia_dispositivo}`
        )
        if (!resp.ok) return null
        const lista = await resp.json()
        if (!Array.isArray(lista)) return null
        const foto = lista.find(
          (ev) =>
            ev?.download_url &&
            typeof ev.content_type === 'string' &&
            ev.content_type.toLowerCase().startsWith('image/')
        )
        if (!foto) return null
        return {
          key: item.key,
          url: foto.download_url,
          nombreArchivo: foto.nombre_archivo,
        }
      })
    ).then((resultados) => {
      if (cancelado) return
      const encontradas = {}
      resultados.forEach((res) => {
        if (res.status === 'fulfilled' && res.value) {
          encontradas[res.value.key] = {
            url: res.value.url,
            nombreArchivo: res.value.nombreArchivo,
          }
        }
      })
      if (Object.keys(encontradas).length > 0) {
        setEvidenciasImagen((prev) => ({ ...prev, ...encontradas }))
      }
    })

    return () => {
      cancelado = true
    }
  }, [dispositivos])

  const handleCopy = (key, numSerie) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(numSerie).catch(() => {})
    }
    setCopiedKey(key)
    onCopySerie?.(numSerie)
    setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current))
    }, 1500)
  }

  const pesoFiltrado = dispositivos.reduce((acc, d) => acc + (Number(d.peso_kg) || 0), 0)

  if (errorApi) {
    return (
      <div className="rounded-2xl border border-[#910048]/20 bg-white p-8 text-center shadow-2xs dark:border-[#910048]/40 dark:bg-[#101c33]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fdf2f7] text-[#910048] ring-1 ring-[#910048]/20 dark:bg-[#910048]/25 dark:text-pink-300">
          <AlertTriangleIcon className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-display text-base font-bold text-[#002d72] dark:text-white">
          No se pudo conectar con el servidor de EcoRAEE
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Verifica que el backend en{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {API_BASE_URL}
          </code>{' '}
          esté ejecutándose correctamente.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onReintentar}
            className="inline-flex items-center gap-2 rounded-xl bg-[#002d72] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#001f52] active:scale-[0.98]"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Reintentar conexión
          </button>
          {onActivarVistaPrevia && (
            <button
              type="button"
              onClick={onActivarVistaPrevia}
              className="inline-flex items-center gap-2 rounded-xl border border-[#910048]/30 bg-[#fdf2f7] px-4 py-2.5 text-xs font-semibold text-[#910048] transition hover:bg-[#910048] hover:text-white active:scale-[0.98] dark:border-[#EAAA00]/40 dark:bg-[#EAAA00]/15 dark:text-[#fde68a] dark:hover:bg-[#EAAA00] dark:hover:text-[#081020]"
            >
              Ver vista previa con datos de ejemplo
            </button>
          )}
        </div>
      </div>
    )
  }

  const estadoVacio = (
    <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef3fa] text-[#002d72] dark:bg-slate-800 dark:text-[#EAAA00]">
        <BoxIcon className="h-6 w-6" />
      </div>
      {hayFiltrosActivos ? (
        <>
          <h3 className="mt-3 font-display text-sm font-bold text-[#002d72] dark:text-white">
            Sin resultados para los filtros actuales
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Prueba ajustando la búsqueda, categoría o estado seleccionado.
          </p>
          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#002d72] shadow-2xs transition hover:bg-[#eef3fa] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Limpiar filtros
          </button>
        </>
      ) : (
        <>
          <h3 className="mt-3 font-display text-sm font-bold text-[#002d72] dark:text-white">
            Aún no hay dispositivos registrados
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Comienza agregando tu primer equipo electrónico al inventario de EcoRAEE UIDE.
          </p>
          <button
            type="button"
            onClick={onOpenModal}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#910048] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#740039]"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Registrar primer dispositivo
          </button>
        </>
      )}
    </div>
  )

  return (
    <>
      {vista === 'tarjetas' ? (
        /* ================== VISTA TARJETAS (GALERÍA 16:9 ESTILO YOUTUBE) ================== */
        <div className="space-y-4">
          {cargando ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#101c33]"
                >
                  <div className="aspect-video w-full bg-slate-200/80 dark:bg-slate-800" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 w-28 rounded bg-slate-100 dark:bg-slate-800/80" />
                  </div>
                </div>
              ))}
            </div>
          ) : dispositivos.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {dispositivos.map((disp) => {
                  const rowKey = `${disp.id_lote}-${disp.secuencia_dispositivo}`
                  const categoria = CATEGORIA_MAP[disp.id_categoria] || {
                    nombre: `Cat. #${disp.id_categoria}`,
                    color:
                      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
                  }
                  const estadoStyle = getEstadoStyle(disp.condicion_actual)
                  const isCopied = copiedKey === rowKey
                  const evidenciaReal = evidenciasImagen[rowKey]
                  const fallbackSrc = getCategoriaImagen(
                    disp.id_categoria,
                    disp.secuencia_dispositivo
                  )
                  const photoSrc = evidenciaReal?.url || fallbackSrc
                  const esReal = Boolean(evidenciaReal?.url)

                  const abrirLightbox = () =>
                    setLightboxItem({
                      dispositivo: disp,
                      imagenUrl: photoSrc,
                      esEvidenciaReal: esReal,
                      nombreArchivo: evidenciaReal?.nombreArchivo || null,
                    })

                  return (
                    <article
                      key={rowKey}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-[#910048]/40 hover:shadow-lg hover:shadow-slate-200/70 dark:border-slate-800 dark:bg-[#101c33] dark:hover:border-[#EAAA00]/45 dark:hover:shadow-black/40"
                    >
                      {/* Foto 16:9 con overlays tipo galería/YouTube */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={abrirLightbox}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            abrirLightbox()
                          }
                        }}
                        aria-label={`Ampliar foto de ${disp.num_serie}`}
                        className="relative aspect-video w-full cursor-pointer overflow-hidden bg-slate-900"
                      >
                        <img
                          src={photoSrc}
                          alt={`${categoria.nombre} ${disp.num_serie}`}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = fallbackSrc
                          }}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                        {/* Degradado sutil para legibilidad de overlays */}
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25"
                          aria-hidden="true"
                        />

                        {/* Overlay superior izquierdo: Badge de Estado */}
                        <span
                          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ring-1 ring-inset backdrop-blur-md ${estadoStyle.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${estadoStyle.dot}`} />
                          {disp.condicion_actual}
                        </span>

                        {/* Overlay superior derecho si es foto real en S3 */}
                        {esReal && (
                          <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-xs">
                            Evidencia S3
                          </span>
                        )}

                        {/* Overlay inferior derecho: Píldora oscura con el peso (estilo duración YouTube) */}
                        <span className="absolute right-2.5 bottom-2.5 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-xs font-bold text-white shadow-sm backdrop-blur-xs tabular-nums">
                          {Number(disp.peso_kg).toFixed(2)} kg
                        </span>
                      </div>

                      {/* Pie de tarjeta */}
                      <div className="flex flex-1 items-start justify-between gap-2.5 p-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                              {disp.num_serie}
                            </h3>
                            <button
                              type="button"
                              onClick={() => handleCopy(rowKey, disp.num_serie)}
                              title="Copiar número de serie"
                              className={`shrink-0 rounded-md p-1 transition ${
                                isCopied
                                  ? 'bg-[#fdf2f7] text-[#910048] dark:bg-[#EAAA00]/20 dark:text-[#EAAA00]'
                                  : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:bg-slate-100 hover:text-[#002d72] focus:opacity-100 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-[#EAAA00]'
                              }`}
                            >
                              {isCopied ? (
                                <CheckIcon className="h-3.5 w-3.5" />
                              ) : (
                                <CopyIcon className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#002d72] dark:border-slate-700 dark:bg-[#0b1426] dark:text-[#EAAA00]">
                              L-{disp.id_lote} · S-{disp.secuencia_dispositivo}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoria.color}`}
                            >
                              <CategoryIcon id={disp.id_categoria} className="h-3 w-3" />
                              {categoria.nombre}
                            </span>
                          </div>
                        </div>

                        {/* Botones discretos: Ampliar foto y Eliminar */}
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={abrirLightbox}
                            title="Ampliar fotografía"
                            aria-label={`Ampliar fotografía de ${disp.num_serie}`}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#eef3fa] hover:text-[#002d72] dark:hover:bg-slate-800 dark:hover:text-[#EAAA00]"
                          >
                            <ZoomInIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(disp)}
                            title={`Eliminar dispositivo S-${disp.secuencia_dispositivo}`}
                            aria-label={`Eliminar dispositivo ${disp.num_serie}`}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-[#910048] dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>

              {/* Resumen inferior de galería */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-3 text-xs text-slate-500 shadow-2xs dark:border-slate-800 dark:bg-[#101c33] dark:text-slate-400">
                <span>
                  Mostrando{' '}
                  <strong className="font-semibold text-[#002d72] dark:text-white">
                    {dispositivos.length}
                  </strong>{' '}
                  de{' '}
                  <strong className="font-semibold text-[#002d72] dark:text-white">
                    {totalSinFiltrar}
                  </strong>{' '}
                  dispositivos en Vista Tarjetas
                </span>
                <span>
                  Peso en vista:{' '}
                  <strong className="font-mono font-semibold text-[#910048] tabular-nums dark:text-[#EAAA00]">
                    {pesoFiltrado.toFixed(2)} kg
                  </strong>
                </span>
              </div>
            </>
          ) : (
            estadoVacio
          )}
        </div>
      ) : (
        /* ================== VISTA TABLA (CON MINIATURAS DE FOTOS REALES) ================== */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#002d72]/15 bg-[#eef3fa]/75 text-[11px] font-bold tracking-wider text-[#002d72] uppercase dark:border-slate-800 dark:bg-[#0b1426] dark:text-[#EAAA00]">
                  <th className="w-20 py-3.5 pr-2 pl-6">Referencia</th>
                  <th className="px-4 py-3.5">Identificador</th>
                  <th className="px-4 py-3.5">N° de Serie</th>
                  <th className="px-4 py-3.5">Categoría</th>
                  <th className="px-4 py-3.5 text-right">Peso</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="py-3.5 pr-6 pl-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
                {cargando ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="py-3.5 pr-2 pl-6">
                        <div className="h-11 w-11 rounded-xl bg-slate-100 dark:bg-slate-800" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-6 w-24 rounded-lg bg-slate-100 dark:bg-slate-800" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-5 w-36 rounded-md bg-slate-100 dark:bg-slate-800" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-6 w-28 rounded-full bg-slate-100 dark:bg-slate-800" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="ml-auto h-5 w-16 rounded-md bg-slate-100 dark:bg-slate-800" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-6 w-24 rounded-full bg-slate-100 dark:bg-slate-800" />
                      </td>
                      <td className="py-3.5 pr-6 pl-4">
                        <div className="ml-auto h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800" />
                      </td>
                    </tr>
                  ))
                ) : dispositivos.length > 0 ? (
                  dispositivos.map((disp) => {
                    const rowKey = `${disp.id_lote}-${disp.secuencia_dispositivo}`
                    const categoria = CATEGORIA_MAP[disp.id_categoria] || {
                      nombre: `Cat. #${disp.id_categoria}`,
                      color:
                        'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
                    }
                    const estadoStyle = getEstadoStyle(disp.condicion_actual)
                    const isCopied = copiedKey === rowKey
                    const evidenciaReal = evidenciasImagen[rowKey]
                    const fallbackSrc = getCategoriaImagen(
                      disp.id_categoria,
                      disp.secuencia_dispositivo
                    )
                    const thumbSrc = evidenciaReal?.url || fallbackSrc
                    const esReal = Boolean(evidenciaReal?.url)

                    return (
                      <tr
                        key={rowKey}
                        className="group transition-colors hover:bg-[#fdf2f7]/55 dark:hover:bg-[#172642]/75"
                      >
                        {/* Miniatura cuadrada redondeada (44x44px) con foto real */}
                        <td className="py-2.5 pr-2 pl-6 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxItem({
                                dispositivo: disp,
                                imagenUrl: thumbSrc,
                                esEvidenciaReal: esReal,
                                nombreArchivo: evidenciaReal?.nombreArchivo || null,
                              })
                            }
                            title={
                              esReal
                                ? 'Ampliar evidencia fotográfica real (S3)'
                                : `Ampliar foto de referencia (${categoria.nombre})`
                            }
                            className="relative block h-11 w-11 overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100 shadow-2xs transition duration-200 hover:scale-105 hover:border-[#910048] hover:ring-2 hover:ring-[#910048]/25 focus:ring-2 focus:ring-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:hover:border-[#EAAA00] dark:hover:ring-[#EAAA00]/30"
                          >
                            <img
                              src={thumbSrc}
                              alt={`Miniatura ${categoria.nombre} ${disp.num_serie}`}
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.onerror = null
                                e.currentTarget.src = fallbackSrc
                              }}
                              className="h-full w-full object-cover"
                            />
                            {esReal && (
                              <span
                                title="Evidencia real en Amazon S3"
                                className="absolute right-0.5 bottom-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#101c33]"
                              />
                            )}
                          </button>
                        </td>

                        {/* ID Lote & Secuencia */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300">
                            <span className="text-[#002d72]/70 dark:text-slate-400">
                              L-{disp.id_lote}
                            </span>
                            <span className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="font-semibold text-[#002d72] dark:text-[#EAAA00]">
                              S-{disp.secuencia_dispositivo}
                            </span>
                          </span>
                        </td>

                        {/* Número de Serie */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {disp.num_serie}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(rowKey, disp.num_serie)}
                              title="Copiar número de serie"
                              className={`rounded-md p-1 transition ${
                                isCopied
                                  ? 'bg-[#fdf2f7] text-[#910048] dark:bg-[#EAAA00]/20 dark:text-[#EAAA00]'
                                  : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:bg-slate-100 hover:text-[#002d72] focus:opacity-100 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-[#EAAA00]'
                              }`}
                            >
                              {isCopied ? (
                                <CheckIcon className="h-3.5 w-3.5" />
                              ) : (
                                <CopyIcon className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Categoría */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${categoria.color}`}
                          >
                            <CategoryIcon id={disp.id_categoria} className="h-3.5 w-3.5" />
                            {categoria.nombre}
                          </span>
                        </td>

                        {/* Peso */}
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums dark:text-slate-100">
                            {Number(disp.peso_kg).toFixed(2)}
                          </span>
                          <span className="ml-1 text-xs text-slate-400 dark:text-slate-500">
                            kg
                          </span>
                        </td>

                        {/* Estado */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${estadoStyle.badge}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${estadoStyle.dot}`} />
                            {disp.condicion_actual}
                          </span>
                        </td>

                        {/* Acciones */}
                        <td className="py-3 pr-6 pl-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onRequestDelete(disp)}
                            title={`Eliminar dispositivo S-${disp.secuencia_dispositivo}`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-[#910048] focus:ring-2 focus:ring-[#910048]/30 focus:outline-none dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                          >
                            <TrashIcon className="h-4 w-4" />
                            <span className="hidden sm:inline">Eliminar</span>
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="p-0">
                      {estadoVacio}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pie de tabla */}
          {!cargando && totalSinFiltrar > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0b1426]/80 dark:text-slate-400">
              <span>
                Mostrando{' '}
                <strong className="font-semibold text-[#002d72] dark:text-white">
                  {dispositivos.length}
                </strong>{' '}
                de{' '}
                <strong className="font-semibold text-[#002d72] dark:text-white">
                  {totalSinFiltrar}
                </strong>{' '}
                dispositivos · Haz clic en cualquier miniatura para ampliarla
              </span>
              <span>
                Peso en vista:{' '}
                <strong className="font-mono font-semibold text-[#910048] tabular-nums dark:text-[#EAAA00]">
                  {pesoFiltrado.toFixed(2)} kg
                </strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Modal Lightbox de Vista Ampliada */}
      <DeviceImageModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </>
  )
}
