import { useEffect } from 'react'
import {
  CATEGORIA_MAP,
  getCategoriaImagen,
  getEstadoStyle,
} from '../constants/catalogs'
import { CategoryIcon, CloseIcon, ExternalLinkIcon } from './Icons'

export default function DeviceImageModal({
  item,
  onClose,
}) {
  useEffect(() => {
    if (!item) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [item, onClose])

  if (!item) return null

  const { dispositivo, imagenUrl, esEvidenciaReal, nombreArchivo } = item
  const categoria = CATEGORIA_MAP[dispositivo.id_categoria] || {
    nombre: `Cat. #${dispositivo.id_categoria}`,
    color:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  }
  const estadoStyle = getEstadoStyle(dispositivo.condicion_actual)
  const fallbackSrc = getCategoriaImagen(
    dispositivo.id_categoria,
    dispositivo.secuencia_dispositivo
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#002d72]/65 p-4 backdrop-blur-xs dark:bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-lightbox-titulo"
    >
      <div
        className="animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#101c33]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera UIDE */}
        <div className="flex items-center justify-between border-b-2 border-[#EAAA00] bg-[#002d72] px-5 py-3.5 text-white dark:bg-[#071124]">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-[#EAAA00]">
              L-{dispositivo.id_lote} · S-{dispositivo.secuencia_dispositivo}
            </span>
            <div>
              <h3
                id="modal-lightbox-titulo"
                className="font-display text-sm font-bold text-white sm:text-base"
              >
                {dispositivo.num_serie}
              </h3>
              <p className="text-[11px] text-white/75">
                {esEvidenciaReal
                  ? `Evidencia fotográfica real (Amazon S3)${nombreArchivo ? ` · ${nombreArchivo}` : ''}`
                  : `Imagen de referencia · ${categoria.nombre}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista ampliada"
            className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Imagen ampliada */}
        <div className="relative flex items-center justify-center bg-slate-100/90 p-6 dark:bg-[#081020]">
          <img
            src={imagenUrl || fallbackSrc}
            alt={`Referencia de ${dispositivo.num_serie} (${categoria.nombre})`}
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = fallbackSrc
            }}
            className="max-h-72 w-auto rounded-2xl object-contain shadow-lg ring-1 ring-slate-200/80 dark:ring-slate-700"
          />

          <span
            className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs ${
              esEvidenciaReal
                ? 'bg-emerald-600 text-white'
                : 'bg-[#002d72]/90 text-[#EAAA00]'
            }`}
          >
            {esEvidenciaReal ? 'Evidencia S3' : 'Referencia'}
          </span>
        </div>

        {/* Detalles del dispositivo */}
        <div className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0b1426]">
              <span className="block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                Identificador
              </span>
              <span className="mt-1 block font-mono font-bold text-[#002d72] dark:text-[#EAAA00]">
                L-{dispositivo.id_lote} · S-{dispositivo.secuencia_dispositivo}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0b1426]">
              <span className="block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                Categoría
              </span>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoria.color}`}
              >
                <CategoryIcon id={dispositivo.id_categoria} className="h-3 w-3" />
                {categoria.nombre}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0b1426]">
              <span className="block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                Peso
              </span>
              <span className="mt-1 block font-mono font-bold text-slate-900 tabular-nums dark:text-white">
                {Number(dispositivo.peso_kg).toFixed(2)} kg
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0b1426]">
              <span className="block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                Estado actual
              </span>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${estadoStyle.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${estadoStyle.dot}`} />
                {dispositivo.condicion_actual}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
            {esEvidenciaReal && imagenUrl ? (
              <a
                href={imagenUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#910048] hover:underline dark:text-[#EAAA00]"
              >
                <span>Abrir imagen original en S3</span>
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="text-[11px] text-slate-400">
                Sube una foto en Evaluaciones Técnicas para reemplazar esta referencia.
              </span>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#910048] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#740039] active:scale-[0.98]"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
