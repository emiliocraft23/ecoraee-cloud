import { useEffect, useState } from 'react'
import { CATEGORIAS } from '../constants/catalogs'
import { CategoryIcon, CloseIcon } from './Icons'
import { UideIsotipo } from './UideBrand'

export default function DeviceModal({
  onClose,
  onSubmit,
  enviando,
  errorMensaje,
  siguienteSecuencia,
}) {
  const [form, setForm] = useState(() => ({
    id_lote: 1,
    secuencia_dispositivo: siguienteSecuencia ? String(siguienteSecuencia) : '',
    num_serie: '',
    peso_kg: '',
    id_categoria: 1,
    id_marca: 1,
  }))
  const [mostrarAvanzado, setMostrarAvanzado] = useState(false)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !enviando) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enviando, onClose])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      id_lote: parseInt(form.id_lote, 10) || 1,
      secuencia_dispositivo: parseInt(form.secuencia_dispositivo, 10),
      num_serie: form.num_serie.trim(),
      peso_kg: parseFloat(form.peso_kg),
      id_categoria: parseInt(form.id_categoria, 10),
      id_marca: parseInt(form.id_marca, 10) || 1,
      condicion_actual: 'Registrado',
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#002d72]/55 p-4 backdrop-blur-xs dark:bg-black/70"
      onClick={() => !enviando && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-registrar-titulo"
    >
      <div
        className="animate-modal-in w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#101c33]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado oficial UIDE Vino (#910048) con isotipo negativo */}
        <div className="relative flex items-center justify-between border-b-2 border-[#EAAA00] bg-[#910048] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
              <UideIsotipo variant="negative" className="h-7 w-auto" />
            </div>
            <div>
              <h2
                id="modal-registrar-titulo"
                className="font-display text-base font-bold text-white"
              >
                Registrar nuevo dispositivo
              </h2>
              <p className="text-xs text-white/80">
                Ingresará con estado inicial{' '}
                <span className="font-semibold text-[#EAAA00]">Registrado</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={enviando}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Cuerpo del formulario */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {errorMensaje && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
              {errorMensaje}
            </div>
          )}

          {/* Selector visual de categoría */}
          <div>
            <label className="mb-2 block text-xs font-semibold tracking-wide text-[#002d72] uppercase dark:text-[#EAAA00]">
              Categoría del equipo
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CATEGORIAS.map((cat) => {
                const selected = Number(form.id_categoria) === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, id_categoria: cat.id }))}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                      selected
                        ? 'border-[#910048] bg-[#fdf2f7] text-[#910048] ring-2 ring-[#910048]/20 dark:border-[#EAAA00] dark:bg-[#910048]/35 dark:text-white dark:ring-[#EAAA00]/25'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#002d72]/35 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                    }`}
                  >
                    <CategoryIcon
                      id={cat.id}
                      className={`h-5 w-5 ${
                        selected ? 'text-[#910048] dark:text-[#EAAA00]' : 'text-slate-400'
                      }`}
                    />
                    <span>{cat.nombre}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Secuencia */}
            <div>
              <label
                htmlFor="secuencia_dispositivo"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                N° de Secuencia <span className="text-[#910048] dark:text-[#EAAA00]">*</span>
              </label>
              <input
                id="secuencia_dispositivo"
                type="number"
                min="1"
                name="secuencia_dispositivo"
                required
                placeholder="Ej. 101"
                value={form.secuencia_dispositivo}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 font-mono text-sm text-slate-900 transition focus:border-[#910048] focus:bg-white focus:ring-4 focus:ring-[#910048]/10 focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-100 dark:focus:border-[#EAAA00] dark:focus:bg-[#0b1426] dark:focus:ring-[#EAAA00]/15"
              />
            </div>

            {/* Peso */}
            <div>
              <label
                htmlFor="peso_kg"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Peso (kg) <span className="text-[#910048] dark:text-[#EAAA00]">*</span>
              </label>
              <div className="relative">
                <input
                  id="peso_kg"
                  type="number"
                  step="0.01"
                  min="0.01"
                  name="peso_kg"
                  required
                  placeholder="Ej. 1.45"
                  value={form.peso_kg}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-11 pl-3.5 font-mono text-sm text-slate-900 transition focus:border-[#910048] focus:bg-white focus:ring-4 focus:ring-[#910048]/10 focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-100 dark:focus:border-[#EAAA00] dark:focus:bg-[#0b1426] dark:focus:ring-[#EAAA00]/15"
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  kg
                </span>
              </div>
            </div>
          </div>

          {/* Número de Serie */}
          <div>
            <label
              htmlFor="num_serie"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Número de Serie <span className="text-[#910048] dark:text-[#EAAA00]">*</span>
            </label>
            <input
              id="num_serie"
              type="text"
              name="num_serie"
              required
              autoFocus
              placeholder="Ej. SN-UIDE-2026-001"
              value={form.num_serie}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 font-mono text-sm text-slate-900 transition focus:border-[#910048] focus:bg-white focus:ring-4 focus:ring-[#910048]/10 focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-100 dark:focus:border-[#EAAA00] dark:focus:bg-[#0b1426] dark:focus:ring-[#EAAA00]/15"
            />
          </div>

          {/* Opciones de Lote y Marca */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 dark:border-slate-700 dark:bg-[#0b1426]/80">
            <button
              type="button"
              onClick={() => setMostrarAvanzado((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-semibold text-slate-600 hover:text-[#002d72] dark:text-slate-300 dark:hover:text-white"
            >
              <span>
                Asignación: Lote #{form.id_lote} · Marca #{form.id_marca}
              </span>
              <span className="text-[#910048] dark:text-[#EAAA00]">
                {mostrarAvanzado ? 'Ocultar' : 'Cambiar'}
              </span>
            </button>

            {mostrarAvanzado && (
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-3 dark:border-slate-700">
                <div>
                  <label
                    htmlFor="id_lote"
                    className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    ID Lote
                  </label>
                  <input
                    id="id_lote"
                    type="number"
                    min="1"
                    name="id_lote"
                    required
                    value={form.id_lote}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-[#EAAA00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="id_marca"
                    className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    ID Marca
                  </label>
                  <input
                    id="id_marca"
                    type="number"
                    min="1"
                    name="id_marca"
                    required
                    value={form.id_marca}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-[#EAAA00]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={enviando}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="inline-flex items-center gap-2 rounded-xl bg-[#910048] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#910048]/25 transition hover:bg-[#740039] active:scale-[0.98] disabled:opacity-60 dark:hover:bg-[#ab0055]"
            >
              {enviando ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Guardando...
                </>
              ) : (
                'Guardar dispositivo'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
