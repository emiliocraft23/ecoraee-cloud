import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AlertsView from './components/AlertsView'
import AuditView from './components/AuditView'
import CentersView from './components/CentersView'
import ConfirmDeleteModal from './components/ConfirmDeleteModal'
import DeviceModal from './components/DeviceModal'
import DeviceTable from './components/DeviceTable'
import EvaluationsView from './components/EvaluationsView'
import FilterBar from './components/FilterBar'
import FlowSimulationView from './components/FlowSimulationView'
import Header from './components/Header'
import LogisticsView from './components/LogisticsView'
import MonthlyTimelineView from './components/MonthlyTimelineView'
import StatsCards from './components/StatsCards'
import Toast from './components/Toast'
import { UideIsotipo, UideLogoHorizontal } from './components/UideBrand'
import { API_BASE_URL, CATEGORIA_MAP } from './constants/catalogs'
import { calcularAlertasOperativas, DEMO_DISPOSITIVOS } from './constants/mockData'

function App() {
  const [dispositivos, setDispositivos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorApi, setErrorApi] = useState(false)
  const [apiStatus, setApiStatus] = useState('connecting') // 'connecting' | 'online' | 'offline'
  const [modoVistaPrevia, setModoVistaPrevia] = useState(false)

  // Navegación principal en el Header (8 módulos)
  const [seccionActiva, setSeccionActiva] = useState('dashboard')

  // Tema Claro / Oscuro persistente
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = window.localStorage.getItem('uide-theme')
      if (saved) return saved === 'dark'
    } catch {
      // localStorage no disponible
    }
    return false
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    try {
      window.localStorage.setItem('uide-theme', darkMode ? 'dark' : 'light')
    } catch {
      // localStorage no disponible
    }
  }, [darkMode])

  // Modales y acciones CRUD
  const [modalAbierto, setModalAbierto] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorModal, setErrorModal] = useState('')

  const [dispositivoAEliminar, setDispositivoAEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // Filtros, orden y modo de vista de Dispositivos RAEE
  const [busqueda, setBusqueda] = useState('')
  const [filtroCondicion, setFiltroCondicion] = useState('Todos')
  const [filtroCategoria, setFiltroCategoria] = useState('Todas')
  const [orden, setOrden] = useState('secuencia_asc')
  const [modoVistaDispositivos, setModoVistaDispositivos] = useState('tarjetas')

  // Toast
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const mostrarToast = useCallback((mensaje, tipo = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ mensaje, tipo })
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, 3400)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const cargarDispositivos = useCallback(async ({ silencioso = false } = {}) => {
    if (!silencioso) setCargando(true)
    try {
      const response = await fetch(`${API_BASE_URL}/dispositivos/`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      setDispositivos(Array.isArray(data) ? data : [])
      setErrorApi(false)
      setModoVistaPrevia(false)
      setApiStatus('online')
    } catch {
      // Fallback limpio con datos de ejemplo para evitar pantallas vacias o errores en consola
      setDispositivos((prev) => (prev.length > 0 ? prev : DEMO_DISPOSITIVOS))
      setErrorApi(false)
      setModoVistaPrevia(true)
      setApiStatus('offline')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    let cancelado = false
    const params = new URLSearchParams(window.location.search)
    if (params.get('preview') === '1') {
      Promise.resolve().then(() => {
        if (cancelado) return
        setDispositivos(DEMO_DISPOSITIVOS)
        setErrorApi(false)
        setModoVistaPrevia(true)
        setApiStatus('offline')
        setCargando(false)
      })
      return () => {
        cancelado = true
      }
    }

    fetch(`${API_BASE_URL}/dispositivos/`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (cancelado) return
        setDispositivos(Array.isArray(data) ? data : [])
        setErrorApi(false)
        setModoVistaPrevia(false)
        setApiStatus('online')
      })
      .catch(() => {
        if (cancelado) return
        setDispositivos(DEMO_DISPOSITIVOS)
        setErrorApi(false)
        setModoVistaPrevia(true)
        setApiStatus('offline')
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => {
      cancelado = true
    }
  }, [])

  const activarVistaPrevia = () => {
    setDispositivos(DEMO_DISPOSITIVOS)
    setErrorApi(false)
    setModoVistaPrevia(true)
    mostrarToast('Vista previa local activada con datos de ejemplo UIDE.')
  }

  // Alertas operativas dinámicas (alimentan el badge amarillo del Sidebar y la vista Alertas)
  const alertasOperativas = useMemo(
    () => calcularAlertasOperativas(dispositivos),
    [dispositivos]
  )

  // Sugerir siguiente secuencia disponible en el Lote 1
  const siguienteSecuencia = useMemo(() => {
    const delLoteUno = dispositivos.filter((d) => Number(d.id_lote) === 1)
    if (delLoteUno.length === 0) return 1
    const maxSec = Math.max(...delLoteUno.map((d) => Number(d.secuencia_dispositivo) || 0))
    return maxSec + 1
  }, [dispositivos])

  // Crear dispositivo
  const handleCreateDevice = async (payload) => {
    if (modoVistaPrevia) {
      setDispositivos((prev) => [...prev, payload])
      setModalAbierto(false)
      mostrarToast(`Dispositivo ${payload.num_serie} agregado (modo fallback).`)
      return
    }

    setEnviando(true)
    setErrorModal('')
    try {
      const response = await fetch(`${API_BASE_URL}/dispositivos/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        setModalAbierto(false)
        await cargarDispositivos({ silencioso: true })
        mostrarToast(`Dispositivo ${payload.num_serie} registrado correctamente.`)
      } else {
        let detalle = 'No se pudo registrar el dispositivo. Verifica que la secuencia no esté duplicada.'
        try {
          const errData = await response.json()
          if (errData?.detail) {
            detalle = typeof errData.detail === 'string' ? errData.detail : detalle
          }
        } catch {
          // respuesta sin JSON
        }
        setErrorModal(detalle)
      }
    } catch {
      setErrorModal('Sin conexión con el servidor. Verifica que el backend esté activo.')
    } finally {
      setEnviando(false)
    }
  }

  // Confirmar eliminación
  const handleConfirmDelete = async () => {
    if (!dispositivoAEliminar) return
    const { id_lote, secuencia_dispositivo, num_serie } = dispositivoAEliminar

    if (modoVistaPrevia) {
      setDispositivos((prev) =>
        prev.filter(
          (d) =>
            !(d.id_lote === id_lote && d.secuencia_dispositivo === secuencia_dispositivo)
        )
      )
      setDispositivoAEliminar(null)
      mostrarToast(`Dispositivo ${num_serie} eliminado (modo fallback).`)
      return
    }

    setEliminando(true)
    try {
      const response = await fetch(
        `${API_BASE_URL}/dispositivos/${id_lote}/${secuencia_dispositivo}`,
        { method: 'DELETE' }
      )

      if (response.ok) {
        setDispositivoAEliminar(null)
        await cargarDispositivos({ silencioso: true })
        mostrarToast(`Dispositivo ${num_serie} (S-${secuencia_dispositivo}) eliminado.`)
      } else {
        mostrarToast('No se pudo eliminar el dispositivo.', 'error')
      }
    } catch {
      mostrarToast('Error de red al intentar eliminar el dispositivo.', 'error')
    } finally {
      setEliminando(false)
    }
  }

  // Filtrado y ordenamiento en tiempo real
  const dispositivosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()

    const filtrados = dispositivos.filter((disp) => {
      const serie = (disp.num_serie || '').toLowerCase()
      const codigo = `l-${disp.id_lote} s-${disp.secuencia_dispositivo}`
      const coincideBusqueda =
        !termino ||
        serie.includes(termino) ||
        codigo.includes(termino) ||
        String(disp.secuencia_dispositivo).includes(termino)

      const coincideEstado =
        filtroCondicion === 'Todos' || disp.condicion_actual === filtroCondicion

      const coincideCategoria =
        filtroCategoria === 'Todas' || String(disp.id_categoria) === filtroCategoria

      return coincideBusqueda && coincideEstado && coincideCategoria
    })

    return [...filtrados].sort((a, b) => {
      switch (orden) {
        case 'secuencia_desc':
          return (
            b.id_lote - a.id_lote ||
            b.secuencia_dispositivo - a.secuencia_dispositivo
          )
        case 'peso_desc':
          return Number(b.peso_kg) - Number(a.peso_kg)
        case 'peso_asc':
          return Number(a.peso_kg) - Number(b.peso_kg)
        case 'serie_asc':
          return (a.num_serie || '').localeCompare(b.num_serie || '')
        case 'secuencia_asc':
        default:
          return (
            a.id_lote - b.id_lote ||
            a.secuencia_dispositivo - b.secuencia_dispositivo
          )
      }
    })
  }, [dispositivos, busqueda, filtroCondicion, filtroCategoria, orden])

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroCondicion !== 'Todos' ||
    filtroCategoria !== 'Todas'

  const limpiarFiltros = () => {
    setBusqueda('')
    setFiltroCondicion('Todos')
    setFiltroCategoria('Todas')
  }

  const irADispositivosFiltrado = (estado) => {
    setFiltroCondicion(estado || 'Todos')
    setSeccionActiva('dispositivos')
    mostrarToast(
      estado && estado !== 'Todos'
        ? `Mostrando dispositivos con estado: ${estado}.`
        : 'Mostrando inventario completo de Dispositivos RAEE.'
    )
  }

  // Exportar vista actual a CSV
  const handleExportCsv = () => {
    const fuente =
      seccionActiva === 'dispositivos' ? dispositivosFiltrados : dispositivos
    if (fuente.length === 0) return
    const headers = ['ID Lote', 'Secuencia', 'Numero de Serie', 'Categoria', 'Peso (kg)', 'Estado']
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

    const rows = fuente.map((d) => [
      d.id_lote,
      d.secuencia_dispositivo,
      d.num_serie,
      CATEGORIA_MAP[d.id_categoria]?.nombre || `Cat. ${d.id_categoria}`,
      Number(d.peso_kg).toFixed(2),
      d.condicion_actual,
    ])

    const csvContent =
      '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `uide-ecoraee-inventario-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    mostrarToast(`Exportados ${fuente.length} registros en CSV.`)
  }

  return (
    <div className="bg-uide-mesh flex min-h-screen flex-col">
      <Header
        seccionActiva={seccionActiva}
        onSeleccionarSeccion={setSeccionActiva}
        cantidadAlertas={alertasOperativas.length}
        apiStatus={apiStatus}
        modoVistaPrevia={modoVistaPrevia}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        cargando={cargando}
        totalDispositivos={
          seccionActiva === 'dispositivos'
            ? dispositivosFiltrados.length
            : dispositivos.length
        }
        onRefresh={() => cargarDispositivos()}
        onExportCsv={handleExportCsv}
        onOpenModal={() => {
          setErrorModal('')
          setModalAbierto(true)
        }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* 1. DASHBOARD GENERAL */}
          {seccionActiva === 'dashboard' && (
            <>
              <section className="relative overflow-hidden rounded-3xl bg-[#910048] px-6 py-6 text-white shadow-lg shadow-[#910048]/15 sm:px-8 sm:py-7">
                <div
                  className="pointer-events-none absolute -top-10 -right-12 h-64 w-64 rounded-full bg-[#002d72] opacity-95 sm:h-72 sm:w-80 sm:rounded-[4rem]"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-3 rounded-2xl border border-[#EAAA00]/45"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div className="flex items-start gap-4">
                    <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-xs sm:flex">
                      <UideIsotipo variant="negative" className="h-9 w-auto" />
                    </div>
                    <div>
                      <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#EAAA00] uppercase">
                        <span>Escuela de Ciencias de la Computación</span>
                        <span className="h-1 w-1 rounded-full bg-[#EAAA00]" />
                        <span>Proyecto Integrador</span>
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        EcoRAEE Cloud · Panel Institucional UIDE
                      </h2>
                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
                        Resumen ejecutivo de indicadores de recuperación circular, distribución por
                        los 6 estados normalizados y evolución mensual de residuos electrónicos.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                      Economía Circular
                    </span>
                    <span className="rounded-full border border-[#EAAA00]/50 bg-[#EAAA00]/15 px-3 py-1 text-xs font-semibold text-[#fef3c7]">
                      UIDE Cloud
                    </span>
                  </div>
                </div>
              </section>

              <StatsCards
                dispositivos={dispositivos}
                cargando={cargando}
                onAplicarFiltroEstado={irADispositivosFiltrado}
              />

              <MonthlyTimelineView dispositivosActuales={dispositivos} embedded />
            </>
          )}

          {/* 2. DISPOSITIVOS RAEE */}
          {seccionActiva === 'dispositivos' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-[#101c33]">
                <div>
                  <h2 className="font-display text-base font-bold text-[#002d72] dark:text-white">
                    Inventario Completo de Dispositivos RAEE
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Búsqueda por serie o lote, filtros por categoría y los 6 estados de EcoRAEEDB.
                  </p>
                </div>
                {hayFiltrosActivos && (
                  <button
                    type="button"
                    onClick={limpiarFiltros}
                    className="rounded-xl border border-[#910048]/30 bg-[#fdf2f7] px-3 py-1.5 text-xs font-bold text-[#910048] transition hover:bg-[#910048] hover:text-white dark:border-[#EAAA00]/40 dark:bg-[#EAAA00]/15 dark:text-[#EAAA00]"
                  >
                    Restablecer filtros
                  </button>
                )}
              </div>

              <FilterBar
                busqueda={busqueda}
                onBusquedaChange={setBusqueda}
                filtroCondicion={filtroCondicion}
                onFiltroCondicionChange={setFiltroCondicion}
                filtroCategoria={filtroCategoria}
                onFiltroCategoriaChange={setFiltroCategoria}
                orden={orden}
                onOrdenChange={setOrden}
                vista={modoVistaDispositivos}
                onVistaChange={setModoVistaDispositivos}
                dispositivos={dispositivos}
              />

              <DeviceTable
                dispositivos={dispositivosFiltrados}
                totalSinFiltrar={dispositivos.length}
                cargando={cargando}
                errorApi={errorApi}
                hayFiltrosActivos={hayFiltrosActivos}
                vista={modoVistaDispositivos}
                onLimpiarFiltros={limpiarFiltros}
                onReintentar={() => cargarDispositivos()}
                onActivarVistaPrevia={activarVistaPrevia}
                onOpenModal={() => {
                  setErrorModal('')
                  setModalAbierto(true)
                }}
                onRequestDelete={(disp) => setDispositivoAEliminar(disp)}
                onCopySerie={(serie) => mostrarToast(`Serie ${serie} copiada al portapapeles.`)}
              />
            </>
          )}

          {/* 3. SOLICITUDES Y LOGÍSTICA */}
          {seccionActiva === 'logistica' && (
            <LogisticsView
              dispositivos={dispositivos}
              onMovimientoRegistrado={() => cargarDispositivos({ silencioso: true })}
              onMostrarToast={mostrarToast}
            />
          )}

          {/* 4. EVALUACIONES TÉCNICAS */}
          {seccionActiva === 'evaluaciones' && (
            <EvaluationsView
              dispositivos={dispositivos}
              onMostrarToast={mostrarToast}
            />
          )}

          {/* 5. CENTROS DE ACOPIO */}
          {seccionActiva === 'centros' && <CentersView dispositivos={dispositivos} />}

          {/* 6. INVENTARIO & ALERTAS */}
          {seccionActiva === 'alertas' && (
            <AlertsView
              alertas={alertasOperativas}
              dispositivos={dispositivos}
              onIrAInventarioFiltrado={irADispositivosFiltrado}
            />
          )}

          {/* 7. RED Y SIMULACIÓN FLUJO */}
          {seccionActiva === 'flujo' && <FlowSimulationView dispositivos={dispositivos} />}

          {/* 8. AUDITORÍA DEL SISTEMA */}
          {seccionActiva === 'auditoria' && <AuditView />}
        </main>

      {/* Pie de página institucional UIDE Azul (#002d72) + filete Dorado (#EAAA00) */}
      <footer className="mt-10 border-t-4 border-[#EAAA00] bg-[#002d72] text-white dark:bg-[#071124]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
          <UideLogoHorizontal variant="negative" compact />
          <div className="text-center sm:text-right">
            <p className="text-xs font-semibold text-white/95">
              EcoRAEE Cloud · Ingeniería en Sistemas de Información
            </p>
            <p className="mt-0.5 text-[11px] tracking-wide text-[#EAAA00] uppercase">
              Reinventemos el futuro
            </p>
          </div>
        </div>
      </footer>

      {/* Modal de Registro */}
      {modalAbierto && (
        <DeviceModal
          onClose={() => setModalAbierto(false)}
          onSubmit={handleCreateDevice}
          enviando={enviando}
          errorMensaje={errorModal}
          siguienteSecuencia={siguienteSecuencia}
        />
      )}

      {/* Modal de Confirmación de Eliminación */}
      <ConfirmDeleteModal
        dispositivo={dispositivoAEliminar}
        eliminando={eliminando}
        onCancel={() => setDispositivoAEliminar(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Notificaciones Toast */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

export default App
