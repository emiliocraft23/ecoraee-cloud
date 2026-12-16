import { useEffect } from 'react'
import { AlertTriangleIcon, CloseIcon, TrashIcon } from './Icons'

export default function ConfirmDeleteModal({
  dispositivo,
  eliminando,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!dispositivo) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !eliminando) onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispositivo, eliminando, onCancel])

  if (!dispositivo) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#002d72]/55 p-4 backdrop-blur-xs dark:bg-black/70"
      onClick={() => !eliminando && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-eliminar-titulo"
    >
      <div
        className="animate-modal-in w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#101c33]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fdf2f7] text-[#910048] ring-1 ring-[#910048]/20 dark:bg-[#910048]/25 dark:text-pink-300">
            <AlertTriangleIcon className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={eliminando}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <h3
          id="modal-eliminar-titulo"
          className="mt-4 font-display text-base font-bold text-[#002d72] dark:text-white"
        >
          ¿Eliminar este dispositivo?
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Esta acción eliminará permanentemente el registro del inventario y no se puede deshacer.
        </p>

        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-[#0b1426]">
          <div className="flex items-center justify-between py-1">
            <span className="text-slate-500 dark:text-slate-400">Identificador</span>
            <span className="font-mono font-semibold text-[#002d72] dark:text-[#EAAA00]">
              L-{dispositivo.id_lote} · S-{dispositivo.secuencia_dispositivo}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200/60 py-1 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Número de serie</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {dispositivo.num_serie}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200/60 py-1 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Peso registrado</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {Number(dispositivo.peso_kg).toFixed(2)} kg
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={eliminando}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={eliminando}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#910048] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#910048]/25 transition hover:bg-[#740039] active:scale-[0.98] disabled:opacity-60 dark:hover:bg-[#ab0055]"
          >
            {eliminando ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Eliminando...
              </>
            ) : (
              <>
                <TrashIcon className="h-3.5 w-3.5" />
                Sí, eliminar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
