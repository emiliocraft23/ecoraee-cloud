import { AlertTriangleIcon, CheckIcon, CloseIcon } from './Icons'

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null

  const isError = toast.tipo === 'error'

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm sm:right-6 sm:bottom-6">
      <div
        role="status"
        className={`animate-toast-in pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
          isError
            ? 'border-[#910048]/30 bg-white/95 text-[#910048] dark:border-rose-500/40 dark:bg-[#190d1a]/95 dark:text-rose-200'
            : 'border-[#EAAA00]/40 bg-[#002d72]/95 text-white dark:border-[#EAAA00]/50 dark:bg-[#0b1426]/95'
        }`}
      >
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
            isError
              ? 'bg-[#fdf2f7] text-[#910048] dark:bg-rose-500/20 dark:text-rose-300'
              : 'bg-[#EAAA00]/20 text-[#EAAA00]'
          }`}
        >
          {isError ? (
            <AlertTriangleIcon className="h-4 w-4" />
          ) : (
            <CheckIcon className="h-4 w-4" />
          )}
        </span>
        <span className="text-xs leading-snug sm:text-sm">{toast.mensaje}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar notificación"
          className={`ml-1 rounded-lg p-1 transition ${
            isError
              ? 'text-[#910048]/60 hover:bg-[#fdf2f7] hover:text-[#910048] dark:text-rose-300/70 dark:hover:bg-rose-500/20'
              : 'text-white/60 hover:bg-white/10 hover:text-white'
          }`}
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
