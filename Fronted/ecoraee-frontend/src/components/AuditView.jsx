import { useCallback, useEffect, useState } from 'react'
import {
  API_BASE_URL,
  API_EVIDENCIAS_URL,
  API_TRAZABILIDAD_URL,
  getEstadoStyle,
} from '../constants/catalogs'
import { DEMO_MOVIMIENTOS } from '../constants/mockData'
import { ArrowRightIcon, CheckIcon, RefreshIcon, ShieldCheckIcon } from './Icons'

const SERVICIOS_CONFIG = [
  {
    id: 'ms-dispositivos',
    nombre: 'ms-dispositivos',
    puerto: 8000,
    url: API_BASE_URL,
    rol: 'CRUD Dispositivos y Estado_Dispositivo (EcoRAEEDB)',
  },
  {
    id: 'ms-trazabilidad',
    nombre: 'ms-trazabilidad',
    puerto: 8001,
    url: API_TRAZABILIDAD_URL,
    rol: 'Transiciones atómicas e Historial_Movimiento',
  },
  {
    id: 'ms-evidencias',
    nombre: 'ms-evidencias',
    puerto: 8002,
    url: API_EVIDENCIAS_URL,
    rol: 'Carga S3 privada y URLs prefirmadas',
  },
]

const CONTROLES_CUMPLIMIENTO = [
  {
    titulo: 'IAM Mínimo Privilegio (RF-CL-04)',
    estado: 'Activo',
    detalle:
      'Grupos EcoRAEE-Admins, EcoRAEE-Devs (Customer Managed EcoRAEE-Dev-LeastPrivilege) y EcoRAEE-Monitoreo. Task Role acotado a s3:PutObject, GetObject y ListBucket.',
  },
  {
    titulo: 'SSM Parameter Store SecureString',
    estado: 'Cifrado',
    detalle:
      'Cadena DATABASE_URL almacenada cifrada en /ecoraee/database-url e inyectada vía secrets en ECS Fargate (cero credenciales en código).',
  },
  {
    titulo: 'CloudWatch Logs y Alarma RDS (RF-CL-06)',
    estado: 'Monitoreado',
    detalle:
      'Log Groups /ecs/ms-dispositivos, /ecs/ms-trazabilidad y /ecs/ms-evidencias (14 días) + alarma EcoRAEE-RDS-HighCPU (>= 80% en 2 periodos).',
  },
  {
    titulo: 'S3 Lifecycle de Evidencias (RNF-08)',
    estado: 'Optimizado',
    detalle:
      'Regla EcoRAEE-Evidencias-Lifecycle en ecoraee-evidencias-emilio-2026: transición automática a STANDARD_IA (30 días) y GLACIER_IR (90 días).',
  },
]

async function verificarUnServicio(svc) {
  const inicio = performance.now()
  try {
    const resp = await fetch(`${svc.url}/health`)
    const latenciaMs = Math.round(performance.now() - inicio)
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data = await resp.json()
    return {
      ...svc,
      online: true,
      statusCode: resp.status,
      latenciaMs,
      detalle: data,
    }
  } catch {
    return {
      ...svc,
      online: false,
      statusCode: null,
      latenciaMs: null,
      detalle: null,
    }
  }
}

export default function AuditView() {
  const [saludServicios, setSaludServicios] = useState(() =>
    SERVICIOS_CONFIG.map((s) => ({
      ...s,
      online: null,
      statusCode: null,
      latenciaMs: null,
      detalle: null,
    }))
  )
  const [verificando, setVerificando] = useState(true)
  const [historial, setHistorial] = useState(DEMO_MOVIMIENTOS)
  const [usandoFallbackHist, setUsandoFallbackHist] = useState(true)

  const ejecutarChequeos = useCallback(async () => {
    setVerificando(true)
    const resultados = await Promise.all(SERVICIOS_CONFIG.map(verificarUnServicio))
    setSaludServicios(resultados)

    try {
      const resp = await fetch(`${API_TRAZABILIDAD_URL}/trazabilidad/`)
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
      const data = await resp.json()
      if (Array.isArray(data) && data.length > 0) {
        setHistorial(data)
        setUsandoFallbackHist(false)
      } else {
        setHistorial(DEMO_MOVIMIENTOS)
        setUsandoFallbackHist(true)
      }
    } catch {
      setHistorial(DEMO_MOVIMIENTOS)
      setUsandoFallbackHist(true)
    } finally {
      setVerificando(false)
    }
  }, [])

  useEffect(() => {
    let cancelado = false
    Promise.all(SERVICIOS_CONFIG.map(verificarUnServicio)).then((resultados) => {
      if (!cancelado) setSaludServicios(resultados)
    })

    fetch(`${API_TRAZABILIDAD_URL}/trazabilidad/`)
      .then((resp) => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        return resp.json()
      })
      .then((data) => {
        if (cancelado) return
        if (Array.isArray(data) && data.length > 0) {
          setHistorial(data)
          setUsandoFallbackHist(false)
        } else {
          setHistorial(DEMO_MOVIMIENTOS)
          setUsandoFallbackHist(true)
        }
      })
      .catch(() => {
        if (cancelado) return
        setHistorial(DEMO_MOVIMIENTOS)
        setUsandoFallbackHist(true)
      })
      .finally(() => {
        if (!cancelado) setVerificando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  const activosCount = saludServicios.filter((s) => s.online === true).length

  return (
    <div className="space-y-6">
      {/* Cabecera de Auditoría */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3fa] text-[#002d72] dark:bg-[#002d72]/45 dark:text-[#EAAA00]">
            <ShieldCheckIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Auditoría del Sistema, Salud de Microservicios y Cumplimiento AWS
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activosCount} de {SERVICIOS_CONFIG.length} microservicios respondiendo 200 OK en
              ECS Fargate (`us-east-1`).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={ejecutarChequeos}
          disabled={verificando}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#002d72] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#001f52] disabled:opacity-50 dark:bg-[#910048] dark:hover:bg-[#740039]"
        >
          <RefreshIcon className={`h-3.5 w-3.5 ${verificando ? 'animate-spin' : ''}`} />
          Re-verificar /health
        </button>
      </div>

      {/* Estado /health en vivo de los 3 microservicios */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {saludServicios.map((svc) => (
          <div
            key={svc.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-bold text-[#002d72] dark:text-white">
                {svc.nombre}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  svc.online === true
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : svc.online === false
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    svc.online === true
                      ? 'bg-emerald-500'
                      : svc.online === false
                      ? 'bg-rose-500'
                      : 'animate-pulse bg-slate-400'
                  }`}
                />
                {svc.online === true
                  ? `HTTP ${svc.statusCode} OK`
                  : svc.online === false
                  ? 'Sin respuesta'
                  : 'Verificando'}
              </span>
            </div>

            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{svc.rol}</p>

            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#0b1426] dark:text-slate-300">
              <p className="truncate">Endpoint: {svc.url}/health</p>
              <p className="mt-1">
                Latencia: {svc.latenciaMs !== null ? `${svc.latenciaMs} ms` : 'N/A'} · BD:{' '}
                {svc.detalle?.database || 'EcoRAEEDB'}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Seguridad y Cumplimiento Cloud */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
          <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
            Resumen de Seguridad, Gobierno y Optimización Cloud
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Controles implementados en AWS para la cuenta `760073506690` (`us-east-1`).
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONTROLES_CUMPLIMIENTO.map((ctrl) => (
            <div
              key={ctrl.titulo}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1426]/80"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {ctrl.titulo}
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <CheckIcon className="h-3 w-3" />
                  {ctrl.estado}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {ctrl.detalle}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Historial de Auditoria (Historial_Movimiento) */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="font-display text-base font-bold text-[#002d72] dark:text-white">
              Bitácora de Auditoría (`Historial_Movimiento`)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {usandoFallbackHist
                ? 'Mostrando registros de ejemplo (fallback) hasta registrar movimientos reales.'
                : 'Registros obtenidos en vivo desde ms-trazabilidad.'}
            </p>
          </div>
          <span className="rounded-full bg-[#eef3fa] px-3 py-1 font-mono text-xs font-bold text-[#002d72] dark:bg-slate-800 dark:text-[#EAAA00]">
            {historial.length} eventos
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-[#eef3fa]/75 text-[11px] font-bold text-[#002d72] uppercase dark:border-slate-800 dark:bg-[#0b1426] dark:text-[#EAAA00]">
                <th className="py-3 pr-4 pl-5">ID</th>
                <th className="px-4 py-3">Equipo</th>
                <th className="px-4 py-3">Cambio de Estado</th>
                <th className="px-4 py-3">Responsable</th>
                <th className="py-3 pr-5 pl-4 text-right">Fecha UTC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {historial.map((mov) => {
                const st = getEstadoStyle(mov.estado_nuevo)
                return (
                  <tr
                    key={mov.id_movimiento}
                    className="transition hover:bg-[#fdf2f7]/45 dark:hover:bg-[#172642]/70"
                  >
                    <td className="py-3 pr-4 pl-5 font-mono text-xs text-slate-500">
                      #{mov.id_movimiento}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#002d72] whitespace-nowrap dark:text-[#EAAA00]">
                      L-{mov.id_lote} · S-{mov.secuencia_dispositivo}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {mov.estado_anterior || 'Registro'}
                      </span>
                      <ArrowRightIcon className="mx-1.5 inline h-3.5 w-3.5 text-slate-400" />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${st.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {mov.estado_nuevo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700 dark:text-slate-200">
                      {mov.responsable}
                    </td>
                    <td className="py-3 pr-5 pl-4 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap dark:text-slate-400">
                      {mov.fecha_movimiento
                        ? new Date(mov.fecha_movimiento).toLocaleString('es-EC', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        : '-'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
