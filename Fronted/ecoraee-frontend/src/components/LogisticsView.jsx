import { useEffect, useMemo, useState } from 'react'
import {
  API_TRAZABILIDAD_URL,
  ESTADOS,
  getEstadoStyle,
} from '../constants/catalogs'
import { DEMO_MOVIMIENTOS, DEMO_RUTAS } from '../constants/mockData'
import { ArrowRightIcon, BoxIcon, PlusIcon, RefreshIcon, TruckIcon } from './Icons'

export default function LogisticsView({
  dispositivos,
  onMovimientoRegistrado,
  onMostrarToast,
}) {
  const [movimientos, setMovimientos] = useState(DEMO_MOVIMIENTOS)
  const [usandoFallback, setUsandoFallback] = useState(true)
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [soloTransito, setSoloTransito] = useState(false)

  const primerDispositivo = dispositivos[0] || { id_lote: 1, secuencia_dispositivo: 1 }
  const [form, setForm] = useState({
    id_lote: String(primerDispositivo.id_lote),
    secuencia_dispositivo: String(primerDispositivo.secuencia_dispositivo),
    estado_nuevo: 'En Tránsito',
    ubicacion_origen: 'Centro Acopio Campus Quito (CTR-ACO-01)',
    ubicacion_destino: 'Lab. Reacondicionamiento UIDE (CTR-REA-01)',
    responsable: 'Op. Logística UIDE',
    observaciones: '',
  })

  const cargarMovimientos = async () => {
    setCargando(true)
    try {
      const resp = await fetch(`${API_TRAZABILIDAD_URL}/trazabilidad/`)
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
      const data = await resp.json()
      if (Array.isArray(data) && data.length > 0) {
        setMovimientos(data)
        setUsandoFallback(false)
      } else {
        setMovimientos(DEMO_MOVIMIENTOS)
        setUsandoFallback(true)
      }
    } catch {
      setMovimientos(DEMO_MOVIMIENTOS)
      setUsandoFallback(true)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let cancelado = false
    fetch(`${API_TRAZABILIDAD_URL}/trazabilidad/`)
      .then((resp) => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        return resp.json()
      })
      .then((data) => {
        if (cancelado) return
        if (Array.isArray(data) && data.length > 0) {
          setMovimientos(data)
          setUsandoFallback(false)
        } else {
          setMovimientos(DEMO_MOVIMIENTOS)
          setUsandoFallback(true)
        }
      })
      .catch(() => {
        if (cancelado) return
        setMovimientos(DEMO_MOVIMIENTOS)
        setUsandoFallback(true)
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  const lotesResumen = useMemo(() => {
    const mapa = {}
    dispositivos.forEach((d) => {
      if (!mapa[d.id_lote]) {
        mapa[d.id_lote] = { id_lote: d.id_lote, equipos: 0, peso: 0, enTransito: 0 }
      }
      mapa[d.id_lote].equipos += 1
      mapa[d.id_lote].peso += Number(d.peso_kg) || 0
      if (d.condicion_actual === 'En Tránsito') mapa[d.id_lote].enTransito += 1
    })
    return Object.values(mapa).sort((a, b) => a.id_lote - b.id_lote)
  }, [dispositivos])

  const equiposEnTransito = useMemo(
    () => dispositivos.filter((d) => d.condicion_actual === 'En Tránsito'),
    [dispositivos]
  )

  const movimientosVisibles = useMemo(() => {
    if (!soloTransito) return movimientos
    return movimientos.filter((m) => m.estado_nuevo === 'En Tránsito')
  }, [movimientos, soloTransito])

  const handleSelectDevice = (e) => {
    const [lote, seq] = e.target.value.split('-')
    if (lote && seq) {
      setForm((prev) => ({
        ...prev,
        id_lote: lote,
        secuencia_dispositivo: seq,
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setEnviando(true)
    const payload = {
      id_lote: parseInt(form.id_lote, 10) || 1,
      secuencia_dispositivo: parseInt(form.secuencia_dispositivo, 10) || 1,
      estado_nuevo: form.estado_nuevo,
      ubicacion_origen: form.ubicacion_origen.trim() || null,
      ubicacion_destino: form.ubicacion_destino.trim() || null,
      responsable: form.responsable.trim() || 'Operador UIDE',
      observaciones: form.observaciones.trim() || null,
    }

    try {
      const resp = await fetch(`${API_TRAZABILIDAD_URL}/trazabilidad/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!resp.ok) {
        let detail = `Error HTTP ${resp.status}`
        try {
          const err = await resp.json()
          if (err?.detail) detail = err.detail
        } catch {
          // respuesta sin JSON
        }
        throw new Error(detail)
      }
      const creado = await resp.json()
      setMovimientos((prev) => [creado, ...prev])
      setUsandoFallback(false)
      setForm((prev) => ({ ...prev, observaciones: '' }))
      onMostrarToast?.(
        `Movimiento registrado en ms-trazabilidad: L-${payload.id_lote} · S-${payload.secuencia_dispositivo} -> ${payload.estado_nuevo}.`
      )
      onMovimientoRegistrado?.()
    } catch {
      // Fallback limpio local si ms-trazabilidad no tiene el registro o esta en modo demo
      const localMov = {
        id_movimiento: Date.now(),
        id_lote: payload.id_lote,
        secuencia_dispositivo: payload.secuencia_dispositivo,
        id_estado_anterior: null,
        estado_anterior: 'Actual',
        id_estado_nuevo: 2,
        estado_nuevo: payload.estado_nuevo,
        ubicacion_origen: payload.ubicacion_origen,
        ubicacion_destino: payload.ubicacion_destino,
        responsable: payload.responsable,
        observaciones: payload.observaciones || 'Movimiento simulado (fallback local).',
        fecha_movimiento: new Date().toISOString(),
      }
      setMovimientos((prev) => [localMov, ...prev])
      setForm((prev) => ({ ...prev, observaciones: '' }))
      onMostrarToast?.(
        `Movimiento guardado en modo vista previa: L-${payload.id_lote} · S-${payload.secuencia_dispositivo} -> ${payload.estado_nuevo}.`
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabecera de conexión ms-trazabilidad */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3fa] text-[#002d72] dark:bg-[#002d72]/45 dark:text-[#EAAA00]">
            <TruckIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Solicitudes, Rutas de Transferencia y Movimientos
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Conectado a{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] dark:bg-slate-800">
                {API_TRAZABILIDAD_URL}
              </code>{' '}
              · {usandoFallback ? 'Mostrando datos de ejemplo (fallback)' : 'Sincronizado con EcoRAEEDB'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={cargarMovimientos}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#002d72] transition hover:bg-[#eef3fa] disabled:opacity-50 dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshIcon className={`h-3.5 w-3.5 ${cargando ? 'animate-spin' : ''}`} />
          Refrescar trazabilidad
        </button>
      </div>

      {/* KPIs logísticos */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Lotes Activos
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#002d72] tabular-nums dark:text-white">
            {lotesResumen.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Agrupaciones de recolección RAEE
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Equipos En Tránsito
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-cyan-700 tabular-nums dark:text-cyan-300">
            {equiposEnTransito.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Traslados internos o hacia gestores
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Rutas Transferencia_Ruta
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#910048] tabular-nums dark:text-[#EAAA00]">
            {DEMO_RUTAS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Aristas logísticas con capacidad
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Movimientos Trazados
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
            {movimientos.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Eventos en Historial_Movimiento
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Formulario rápido para registrar movimiento o cambio de estado */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs xl:col-span-1 dark:border-slate-800 dark:bg-[#101c33]">
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Registrar Movimiento / Cambio de Estado
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Actualiza <code className="font-mono">Dispositivo.id_estado</code> y guarda la traza en{' '}
              <code className="font-mono">Historial_Movimiento</code>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {dispositivos.length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Seleccionar dispositivo rápido
                </label>
                <select
                  value={`${form.id_lote}-${form.secuencia_dispositivo}`}
                  onChange={handleSelectDevice}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-100"
                >
                  {dispositivos.map((d) => (
                    <option
                      key={`${d.id_lote}-${d.secuencia_dispositivo}`}
                      value={`${d.id_lote}-${d.secuencia_dispositivo}`}
                    >
                      L-{d.id_lote} · S-{d.secuencia_dispositivo} ({d.num_serie}) — {d.condicion_actual}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  ID Lote
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.id_lote}
                  onChange={(e) => setForm((p) => ({ ...p, id_lote: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Secuencia
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.secuencia_dispositivo}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, secuencia_dispositivo: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nuevo Estado (Estado_Dispositivo)
              </label>
              <select
                value={form.estado_nuevo}
                onChange={(e) => setForm((p) => ({ ...p, estado_nuevo: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
              >
                {ESTADOS.filter((e) => e !== 'Todos').map((estado) => (
                  <option key={estado} value={estado}>
                    {estado}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ubicación Origen
              </label>
              <input
                type="text"
                value={form.ubicacion_origen}
                onChange={(e) => setForm((p) => ({ ...p, ubicacion_origen: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ubicación Destino
              </label>
              <input
                type="text"
                value={form.ubicacion_destino}
                onChange={(e) => setForm((p) => ({ ...p, ubicacion_destino: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Responsable
              </label>
              <input
                type="text"
                required
                value={form.responsable}
                onChange={(e) => setForm((p) => ({ ...p, responsable: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Observaciones / Guía
              </label>
              <textarea
                rows={2}
                placeholder="Ej. Traslado autorizado hacia taller de evaluación..."
                value={form.observaciones}
                onChange={(e) => setForm((p) => ({ ...p, observaciones: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#910048] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#910048]/25 transition hover:bg-[#740039] disabled:opacity-60"
            >
              <PlusIcon className="h-4 w-4" />
              {enviando ? 'Registrando...' : 'Registrar movimiento'}
            </button>
          </form>
        </section>

        {/* Rutas de transferencia + Resumen de Lotes */}
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
                  Rutas de Transferencia (`Transferencia_Ruta`)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aristas autorizadas con control de capacidad máxima en kilogramos (Regla RN-05).
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {DEMO_RUTAS.map((ruta) => {
                const pct = Math.min(100, Math.round((ruta.carga_actual_kg / ruta.capacidad_kg) * 100))
                return (
                  <div
                    key={ruta.id_ruta}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#910048] dark:text-[#EAAA00]">
                        {ruta.id_ruta} · {ruta.codigo_lote}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ruta.estado_ruta === 'En Tránsito'
                            ? 'bg-cyan-50 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200'
                            : ruta.estado_ruta === 'Activa'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-[#fef9e7] text-[#8f6600] dark:bg-[#EAAA00]/20 dark:text-[#fde68a]'
                        }`}
                      >
                        {ruta.estado_ruta}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1 text-xs">
                      <p className="text-slate-600 dark:text-slate-300">
                        <strong className="text-[#002d72] dark:text-sky-300">Origen:</strong>{' '}
                        {ruta.origen}
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">
                        <strong className="text-[#910048] dark:text-pink-300">Destino:</strong>{' '}
                        {ruta.destino}
                      </p>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Uso de capacidad ({ruta.frecuencia})</span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {ruta.carga_actual_kg} / {ruta.capacidad_kg} kg ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#002d72] to-[#910048] dark:from-[#910048] dark:to-[#EAAA00]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Lotes consolidados del inventario */}
          {lotesResumen.length > 0 && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
              <h3 className="font-display text-sm font-bold text-[#002d72] dark:text-white">
                Consolidación por Lote Activo
              </h3>
              <div className="mt-3 flex flex-wrap gap-3">
                {lotesResumen.map((lote) => (
                  <div
                    key={lote.id_lote}
                    className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0b1426]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2f7] text-[#910048] dark:bg-[#910048]/30 dark:text-[#EAAA00]">
                      <BoxIcon className="h-4 w-4" />
                    </span>
                    <div className="text-xs">
                      <p className="font-bold text-slate-900 dark:text-white">
                        Lote #{lote.id_lote}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {lote.equipos} equipos · {lote.peso.toFixed(2)} kg · {lote.enTransito} en tránsito
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Movimientos de transporte registrados */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Movimientos de Transporte y Trazabilidad
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registro cronológico de cambios de estado y traslados.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSoloTransito((v) => !v)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              soloTransito
                ? 'bg-[#002d72] text-white dark:bg-[#EAAA00] dark:text-[#081020]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {soloTransito ? 'Mostrando solo En Tránsito' : 'Filtrar solo En Tránsito'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-[#eef3fa]/75 text-[11px] font-bold text-[#002d72] uppercase dark:border-slate-800 dark:bg-[#0b1426] dark:text-[#EAAA00]">
                <th className="py-3 pr-4 pl-5">Dispositivo</th>
                <th className="px-4 py-3">Transición</th>
                <th className="px-4 py-3">Ruta (Origen / Destino)</th>
                <th className="px-4 py-3">Responsable</th>
                <th className="py-3 pr-5 pl-4 text-right">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {movimientosVisibles.map((mov) => {
                const stNuevo = getEstadoStyle(mov.estado_nuevo)
                return (
                  <tr
                    key={mov.id_movimiento}
                    className="transition hover:bg-[#fdf2f7]/45 dark:hover:bg-[#172642]/70"
                  >
                    <td className="py-3 pr-4 pl-5 font-mono text-xs font-bold text-[#002d72] whitespace-nowrap dark:text-[#EAAA00]">
                      L-{mov.id_lote} · S-{mov.secuencia_dispositivo}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {mov.estado_anterior || 'Inicio'}
                        </span>
                        <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400" />
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${stNuevo.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${stNuevo.dot}`} />
                          {mov.estado_nuevo}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <p className="font-medium">
                        {mov.ubicacion_origen || 'Origen registrado'} {'->'}{' '}
                        {mov.ubicacion_destino || 'Destino asignado'}
                      </p>
                      {mov.observaciones && (
                        <p className="mt-0.5 text-[11px] text-slate-400">{mov.observaciones}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap dark:text-slate-200">
                      {mov.responsable}
                    </td>
                    <td className="py-3 pr-5 pl-4 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap dark:text-slate-400">
                      {mov.fecha_movimiento
                        ? new Date(mov.fecha_movimiento).toLocaleString('es-EC', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        : 'Reciente'}
                    </td>
                  </tr>
                )
              })}
              {movimientosVisibles.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                    No hay movimientos registrados para este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
