import { useEffect, useMemo, useState } from 'react'
import {
  API_EVIDENCIAS_URL,
  API_TRAZABILIDAD_URL,
  getEstadoStyle,
} from '../constants/catalogs'
import { DEMO_EVALUACIONES, DEMO_EVIDENCIAS } from '../constants/mockData'
import {
  ClipboardCheckIcon,
  ExternalLinkIcon,
  RefreshIcon,
  UploadCloudIcon,
} from './Icons'

export default function EvaluationsView({ dispositivos, onMostrarToast }) {
  const [selectedKey, setSelectedKey] = useState(() => {
    const first = dispositivos[0]
    return first ? `${first.id_lote}-${first.secuencia_dispositivo}` : '1-1'
  })
  const [evidencias, setEvidencias] = useState(DEMO_EVIDENCIAS)
  const [usandoFallbackS3, setUsandoFallbackS3] = useState(true)
  const [cargandoEv, setCargandoEv] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [archivo, setArchivo] = useState(null)
  const [tipoEvidencia, setTipoEvidencia] = useState('fotografica')
  const [subidoPor, setSubidoPor] = useState('Tec. Evaluador UIDE')
  const [presignedInfo, setPresignedInfo] = useState(null)
  const [trazabilidadActiva, setTrazabilidadActiva] = useState(false)

  const [selectedLote, selectedSeq] = useMemo(() => {
    const parts = selectedKey.split('-')
    return [parseInt(parts[0], 10) || 1, parseInt(parts[1], 10) || 1]
  }, [selectedKey])

  // Evaluaciones tecnicas derivadas de dispositivos reales + fallback enriquecido
  const evaluaciones = useMemo(() => {
    const relevantes = dispositivos.filter((d) =>
      ['En Evaluación', 'Reacondicionado', 'Reciclado', 'Descartado'].includes(
        d.condicion_actual
      )
    )
    if (relevantes.length === 0) return DEMO_EVALUACIONES

    return relevantes.map((d, idx) => {
      const refDemo = DEMO_EVALUACIONES.find(
        (e) =>
          e.id_lote === d.id_lote && e.secuencia_dispositivo === d.secuencia_dispositivo
      )
      return {
        id_evaluacion: refDemo?.id_evaluacion || `EV-2026-0${idx + 1}`,
        id_lote: d.id_lote,
        secuencia_dispositivo: d.secuencia_dispositivo,
        num_serie: d.num_serie,
        peso_kg: d.peso_kg,
        tecnico: refDemo?.tecnico || 'Equipo Técnico UIDE',
        resultado: d.condicion_actual,
        diagnostico:
          refDemo?.diagnostico ||
          (d.condicion_actual === 'Reacondicionado'
            ? 'Equipo verificado funcionalmente; apto para reasignación circular.'
            : d.condicion_actual === 'Reciclado'
            ? 'Clasificado para recuperación de componentes y valorización con gestor.'
            : d.condicion_actual === 'Descartado'
            ? 'No recuperable (RN-04); asignado a disposición controlada.'
            : 'Inspección técnica de hardware y componentes en progreso.'),
        fecha: refDemo?.fecha || new Date().toISOString().slice(0, 10),
      }
    })
  }, [dispositivos])

  useEffect(() => {
    let cancelado = false
    fetch(`${API_TRAZABILIDAD_URL}/health`)
      .then((r) => {
        if (!cancelado) setTrazabilidadActiva(r.ok)
      })
      .catch(() => {
        if (!cancelado) setTrazabilidadActiva(false)
      })
    return () => {
      cancelado = true
    }
  }, [])

  useEffect(() => {
    let cancelado = false
    fetch(`${API_EVIDENCIAS_URL}/evidencias/${selectedLote}/${selectedSeq}`)
      .then((resp) => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        return resp.json()
      })
      .then((data) => {
        if (cancelado) return
        if (Array.isArray(data) && data.length > 0) {
          setEvidencias(data)
          setUsandoFallbackS3(false)
        } else {
          const demoFiltrado = DEMO_EVIDENCIAS.filter(
            (e) => e.id_lote === selectedLote && e.secuencia_dispositivo === selectedSeq
          )
          setEvidencias(demoFiltrado.length > 0 ? demoFiltrado : DEMO_EVIDENCIAS)
          setUsandoFallbackS3(true)
        }
      })
      .catch(() => {
        if (cancelado) return
        setEvidencias(DEMO_EVIDENCIAS)
        setUsandoFallbackS3(true)
      })
      .finally(() => {
        if (!cancelado) setCargandoEv(false)
      })
    return () => {
      cancelado = true
    }
  }, [selectedLote, selectedSeq])

  const recargarEvidencias = async () => {
    setCargandoEv(true)
    try {
      const resp = await fetch(
        `${API_EVIDENCIAS_URL}/evidencias/${selectedLote}/${selectedSeq}`
      )
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
      const data = await resp.json()
      if (Array.isArray(data) && data.length > 0) {
        setEvidencias(data)
        setUsandoFallbackS3(false)
      } else {
        setEvidencias(DEMO_EVIDENCIAS)
        setUsandoFallbackS3(true)
      }
    } catch {
      setEvidencias(DEMO_EVIDENCIAS)
      setUsandoFallbackS3(true)
    } finally {
      setCargandoEv(false)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!archivo) {
      onMostrarToast?.('Selecciona un archivo de imagen o PDF para subir.', 'error')
      return
    }

    setSubiendo(true)
    setPresignedInfo(null)
    try {
      const formData = new FormData()
      formData.append('id_lote', String(selectedLote))
      formData.append('secuencia_dispositivo', String(selectedSeq))
      formData.append('tipo_evidencia', tipoEvidencia)
      formData.append('subido_por', subidoPor.trim() || 'Tec. Evaluador UIDE')
      formData.append('archivo', archivo)

      const resp = await fetch(`${API_EVIDENCIAS_URL}/evidencias/upload`, {
        method: 'POST',
        body: formData,
      })
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
      const creada = await resp.json()
      setEvidencias((prev) => [creada, ...prev])
      setUsandoFallbackS3(false)
      setArchivo(null)
      onMostrarToast?.(
        `Evidencia ${creada.nombre_archivo} subida a S3 (${creada.s3_bucket}).`
      )
    } catch {
      // Fallback limpio: intentar presigned URL o registrar vista previa local
      const previewUrl = URL.createObjectURL(archivo)
      const localEv = {
        id_evidencia: Date.now(),
        id_lote: selectedLote,
        secuencia_dispositivo: selectedSeq,
        tipo_evidencia: tipoEvidencia,
        nombre_archivo: archivo.name,
        content_type: archivo.type || 'application/octet-stream',
        tamano_bytes: archivo.size,
        s3_bucket: 'ecoraee-evidencias-emilio-2026',
        s3_key: `evidencias/lote-${selectedLote}/seq-${selectedSeq}/${archivo.name}`,
        subido_por: subidoPor.trim() || 'Tec. Evaluador UIDE',
        fecha_subida: new Date().toISOString(),
        download_url: previewUrl,
      }
      setEvidencias((prev) => [localEv, ...prev])
      setArchivo(null)
      onMostrarToast?.(
        `Evidencia ${localEv.nombre_archivo} previsualizada en modo fallback local.`
      )
    } finally {
      setSubiendo(false)
    }
  }

  const handleGenerarPresigned = async () => {
    setPresignedInfo(null)
    try {
      const resp = await fetch(`${API_EVIDENCIAS_URL}/evidencias/presigned-upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_lote: selectedLote,
          secuencia_dispositivo: selectedSeq,
          nombre_archivo: archivo?.name || `evidencia_l${selectedLote}_s${selectedSeq}.jpg`,
          content_type: archivo?.type || 'image/jpeg',
          tipo_evidencia: tipoEvidencia,
          subido_por: subidoPor.trim() || 'Tec. Evaluador UIDE',
        }),
      })
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
      const data = await resp.json()
      setPresignedInfo(data)
      onMostrarToast?.('URL prefirmada PUT generada correctamente desde S3.')
    } catch {
      setPresignedInfo({
        s3_bucket: 'ecoraee-evidencias-emilio-2026',
        s3_key: `evidencias/lote-${selectedLote}/seq-${selectedSeq}/evidencia_demo.jpg`,
        upload_url:
          'https://ecoraee-evidencias-emilio-2026.s3.us-east-1.amazonaws.com/evidencias/demo?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=3600',
        expires_in: 3600,
        simulado: true,
      })
      onMostrarToast?.('URL prefirmada generada en modo simulación (ms-evidencias sin datos).')
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabecera de conectividad */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf2f7] text-[#910048] dark:bg-[#910048]/30 dark:text-[#EAAA00]">
            <ClipboardCheckIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Evaluaciones Técnicas (`Evaluacion_Tecnica`) y Evidencias S3
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trazabilidad ({trazabilidadActiva ? 'Activa' : 'Fallback'}) + Evidencias S3{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] dark:bg-slate-800">
                {API_EVIDENCIAS_URL}
              </code>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={recargarEvidencias}
          disabled={cargandoEv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#002d72] transition hover:bg-[#eef3fa] dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-200"
        >
          <RefreshIcon className={`h-3.5 w-3.5 ${cargandoEv ? 'animate-spin' : ''}`} />
          Actualizar evidencias
        </button>
      </div>

      {/* Tabla de Evaluaciones Técnicas */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
            Dictámenes Técnicos por Dispositivo
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Haz clic en cualquier equipo para consultar o subir sus evidencias técnicas a Amazon S3.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-[#eef3fa]/75 text-[11px] font-bold text-[#002d72] uppercase dark:border-slate-800 dark:bg-[#0b1426] dark:text-[#EAAA00]">
                <th className="py-3 pr-4 pl-5">Evaluación / Equipo</th>
                <th className="px-4 py-3">N° de Serie</th>
                <th className="px-4 py-3">Resultado</th>
                <th className="px-4 py-3">Diagnóstico Técnico</th>
                <th className="px-4 py-3">Técnico</th>
                <th className="py-3 pr-5 pl-4 text-right">Evidencias</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {evaluaciones.map((ev) => {
                const key = `${ev.id_lote}-${ev.secuencia_dispositivo}`
                const isSelected = selectedKey === key
                const st = getEstadoStyle(ev.resultado)
                return (
                  <tr
                    key={`${ev.id_evaluacion}-${key}`}
                    onClick={() => setSelectedKey(key)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-[#fdf2f7]/80 dark:bg-[#910048]/20'
                        : 'hover:bg-slate-50 dark:hover:bg-[#172642]/60'
                    }`}
                  >
                    <td className="py-3 pr-4 pl-5 whitespace-nowrap">
                      <p className="font-mono text-xs font-bold text-[#910048] dark:text-[#EAAA00]">
                        {ev.id_evaluacion}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        L-{ev.id_lote} · S-{ev.secuencia_dispositivo}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap dark:text-slate-100">
                      {ev.num_serie}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${st.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {ev.resultado}
                      </span>
                    </td>
                    <td className="max-w-sm px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {ev.diagnostico}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap dark:text-slate-200">
                      {ev.tecnico}
                    </td>
                    <td className="py-3 pr-5 pl-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedKey(key)
                        }}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-[#910048] text-white'
                            : 'bg-[#eef3fa] text-[#002d72] hover:bg-[#002d72] hover:text-white dark:bg-slate-800 dark:text-[#EAAA00]'
                        }`}
                      >
                        {isSelected ? 'Seleccionado' : 'Gestionar S3'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Panel de Carga y Previsualización S3 con URLs Prefirmadas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <UploadCloudIcon className="h-5 w-5 text-[#910048] dark:text-[#EAAA00]" />
            <div>
              <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
                Subir Evidencia a S3 (L-{selectedLote} · S-{selectedSeq})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bucket privado <code className="font-mono">ecoraee-evidencias-emilio-2026</code>
              </p>
            </div>
          </div>

          <form onSubmit={handleUpload} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tipo de Evidencia
                </label>
                <select
                  value={tipoEvidencia}
                  onChange={(e) => setTipoEvidencia(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
                >
                  <option value="fotografica">Fotográfica</option>
                  <option value="informe_tecnico">Informe Técnico (PDF)</option>
                  <option value="acta_entrega">Acta de Entrega / Cierre</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Subido por
                </label>
                <input
                  type="text"
                  value={subidoPor}
                  onChange={(e) => setSubidoPor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#910048] focus:outline-none dark:border-slate-700 dark:bg-[#0b1426] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Archivo (Imagen o PDF)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#910048] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#740039] dark:border-slate-700 dark:bg-[#0b1426] dark:text-slate-300"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="submit"
                disabled={subiendo}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#910048] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#740039] disabled:opacity-60"
              >
                <UploadCloudIcon className="h-4 w-4" />
                {subiendo ? 'Subiendo a S3...' : 'Subir archivo vía API'}
              </button>

              <button
                type="button"
                onClick={handleGenerarPresigned}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#002d72]/30 bg-[#eef3fa] px-3.5 py-2.5 text-xs font-bold text-[#002d72] transition hover:bg-[#002d72] hover:text-white dark:border-[#EAAA00]/40 dark:bg-[#002d72]/40 dark:text-[#EAAA00]"
              >
                Generar URL Prefirmada PUT
              </button>
            </div>

            {presignedInfo && (
              <div className="rounded-xl border border-[#EAAA00]/40 bg-[#fef9e7]/70 p-3 text-[11px] dark:bg-[#EAAA00]/10">
                <p className="font-bold text-[#8f6600] dark:text-[#EAAA00]">
                  URL Prefirmada generada ({presignedInfo.expires_in}s)
                  {presignedInfo.simulado ? ' · Simulación' : ' · Live S3'}
                </p>
                <p className="mt-1 truncate font-mono text-slate-700 dark:text-slate-300">
                  Key: {presignedInfo.s3_key}
                </p>
              </div>
            )}
          </form>
        </section>

        {/* Listado de evidencias con URL prefirmada GET */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div>
              <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
                Evidencias Registradas (L-{selectedLote} · S-{selectedSeq})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {usandoFallbackS3
                  ? 'Registros de ejemplo (sube un archivo para almacenar en S3)'
                  : 'Objetos verificados en Amazon S3 con URL prefirmada GET'}
              </p>
            </div>
            <span className="rounded-full bg-[#eef3fa] px-2.5 py-0.5 font-mono text-xs font-bold text-[#002d72] dark:bg-slate-800 dark:text-[#EAAA00]">
              {evidencias.length}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {evidencias.map((ev) => (
              <div
                key={ev.id_evidencia}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0b1426]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {ev.nombre_archivo}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {ev.tipo_evidencia} · {ev.subido_por} ·{' '}
                    {ev.tamano_bytes ? `${(ev.tamano_bytes / 1024).toFixed(1)} KB` : 'S3 Object'}
                  </p>
                </div>

                {ev.download_url ? (
                  <a
                    href={ev.download_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#002d72] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#001f52] dark:bg-[#EAAA00] dark:text-[#081020]"
                  >
                    <span>Ver S3</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    Demo S3
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
