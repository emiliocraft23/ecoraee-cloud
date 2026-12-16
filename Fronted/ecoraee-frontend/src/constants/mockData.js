export const DEMO_DISPOSITIVOS = [
  {
    id_lote: 1,
    secuencia_dispositivo: 1,
    num_serie: 'SN-UIDE-2026-001',
    peso_kg: 1.85,
    id_estado: 4,
    nombre_estado: 'Reacondicionado',
    condicion_actual: 'Reacondicionado',
    id_categoria: 2,
    id_marca: 1,
  },
  {
    id_lote: 1,
    secuencia_dispositivo: 2,
    num_serie: 'SN-UIDE-2026-002',
    peso_kg: 0.21,
    id_estado: 5,
    nombre_estado: 'Reciclado',
    condicion_actual: 'Reciclado',
    id_categoria: 1,
    id_marca: 1,
  },
  {
    id_lote: 1,
    secuencia_dispositivo: 3,
    num_serie: 'SN-UIDE-2026-003',
    peso_kg: 4.3,
    id_estado: 3,
    nombre_estado: 'En Evaluación',
    condicion_actual: 'En Evaluación',
    id_categoria: 3,
    id_marca: 1,
  },
  {
    id_lote: 1,
    secuencia_dispositivo: 4,
    num_serie: 'SN-UIDE-2026-004',
    peso_kg: 0.65,
    id_estado: 1,
    nombre_estado: 'Registrado',
    condicion_actual: 'Registrado',
    id_categoria: 4,
    id_marca: 1,
  },
  {
    id_lote: 2,
    secuencia_dispositivo: 1,
    num_serie: 'SN-UIDE-2026-005',
    peso_kg: 2.15,
    id_estado: 2,
    nombre_estado: 'En Tránsito',
    condicion_actual: 'En Tránsito',
    id_categoria: 2,
    id_marca: 1,
  },
  {
    id_lote: 2,
    secuencia_dispositivo: 2,
    num_serie: 'SN-UIDE-2026-006',
    peso_kg: 0.19,
    id_estado: 6,
    nombre_estado: 'Descartado',
    condicion_actual: 'Descartado',
    id_categoria: 1,
    id_marca: 1,
  },
]

export const DEMO_RUTAS = [
  {
    id_ruta: 'RUT-001',
    codigo_lote: 'Lote #1',
    origen: 'Centro Acopio Campus Quito (CTR-ACO-01)',
    destino: 'Lab. Reacondicionamiento UIDE (CTR-REA-01)',
    capacidad_kg: 45,
    carga_actual_kg: 18.5,
    estado_ruta: 'Activa',
    frecuencia: 'Martes y Jueves',
  },
  {
    id_ruta: 'RUT-002',
    codigo_lote: 'Lote #2',
    origen: 'Centro Acopio Campus Quito (CTR-ACO-01)',
    destino: 'Gestor Reciclaje Vertmonde (CTR-REC-01)',
    capacidad_kg: 120,
    carga_actual_kg: 64.0,
    estado_ruta: 'En Tránsito',
    frecuencia: 'Semanal (Viernes)',
  },
  {
    id_ruta: 'RUT-003',
    codigo_lote: 'Lote #3',
    origen: 'Punto Acopio Facultad Ingeniería (CTR-ACO-02)',
    destino: 'Centro Acopio Campus Quito (CTR-ACO-01)',
    capacidad_kg: 30,
    carga_actual_kg: 11.2,
    estado_ruta: 'Programada',
    frecuencia: 'Diaria interna',
  },
  {
    id_ruta: 'RUT-004',
    codigo_lote: 'Lote #2',
    origen: 'Lab. Reacondicionamiento UIDE (CTR-REA-01)',
    destino: 'Planta Disposición Controlada (CTR-REC-02)',
    capacidad_kg: 60,
    carga_actual_kg: 14.8,
    estado_ruta: 'Activa',
    frecuencia: 'Quincenal',
  },
]

export const DEMO_MOVIMIENTOS = [
  {
    id_movimiento: 101,
    id_lote: 1,
    secuencia_dispositivo: 1,
    id_estado_anterior: 3,
    estado_anterior: 'En Evaluación',
    id_estado_nuevo: 4,
    estado_nuevo: 'Reacondicionado',
    ubicacion_origen: 'Taller Diagnóstico UIDE',
    ubicacion_destino: 'Lab. Reacondicionamiento UIDE',
    responsable: 'Ing. C. Paredes',
    observaciones: 'Cambio de batería y SSD aprobado para donación estudiantil.',
    fecha_movimiento: '2026-12-14T14:20:00Z',
  },
  {
    id_movimiento: 102,
    id_lote: 2,
    secuencia_dispositivo: 1,
    id_estado_anterior: 1,
    estado_anterior: 'Registrado',
    id_estado_nuevo: 2,
    estado_nuevo: 'En Tránsito',
    ubicacion_origen: 'Punto Acopio Facultad Ingeniería',
    ubicacion_destino: 'Centro Acopio Campus Quito',
    responsable: 'Op. M. Salazar',
    observaciones: 'Guía de traslado interno RUT-003 verificada con sello.',
    fecha_movimiento: '2026-12-14T16:05:00Z',
  },
  {
    id_movimiento: 103,
    id_lote: 1,
    secuencia_dispositivo: 2,
    id_estado_anterior: 3,
    estado_anterior: 'En Evaluación',
    id_estado_nuevo: 5,
    estado_nuevo: 'Reciclado',
    ubicacion_origen: 'Taller Diagnóstico UIDE',
    ubicacion_destino: 'Gestor Reciclaje Vertmonde',
    responsable: 'Tec. L. Andrade',
    observaciones: 'Recuperación de metales preciosos y placa base certificada.',
    fecha_movimiento: '2026-12-13T18:40:00Z',
  },
  {
    id_movimiento: 104,
    id_lote: 1,
    secuencia_dispositivo: 3,
    id_estado_anterior: 2,
    estado_anterior: 'En Tránsito',
    id_estado_nuevo: 3,
    estado_nuevo: 'En Evaluación',
    ubicacion_origen: 'Centro Acopio Campus Quito',
    ubicacion_destino: 'Taller Diagnóstico UIDE',
    responsable: 'Tec. A. Cevallos',
    observaciones: 'Revisión de fuente de poder y panel LCD en curso.',
    fecha_movimiento: '2026-12-13T11:15:00Z',
  },
]

export const DEMO_EVALUACIONES = [
  {
    id_evaluacion: 'EV-2026-01',
    id_lote: 1,
    secuencia_dispositivo: 1,
    num_serie: 'SN-UIDE-2026-001',
    tecnico: 'Ing. Carlos Paredes',
    resultado: 'Reacondicionado',
    diagnostico: 'Placa madre 100% operativa. Se reemplazó SSD y pasta térmica.',
    fecha: '2026-12-14',
    evidencias_count: 2,
  },
  {
    id_evaluacion: 'EV-2026-02',
    id_lote: 1,
    secuencia_dispositivo: 2,
    num_serie: 'SN-UIDE-2026-002',
    tecnico: 'Tec. Lucía Andrade',
    resultado: 'Reciclado',
    diagnostico: 'Pantalla fracturada y batería hinchada. Apto para valorización de componentes.',
    fecha: '2026-12-13',
    evidencias_count: 1,
  },
  {
    id_evaluacion: 'EV-2026-03',
    id_lote: 1,
    secuencia_dispositivo: 3,
    num_serie: 'SN-UIDE-2026-003',
    tecnico: 'Tec. Andrés Cevallos',
    resultado: 'En Evaluación',
    diagnostico: 'Pruebas de retroiluminación y capacitores de fuente en progreso.',
    fecha: '2026-12-14',
    evidencias_count: 1,
  },
  {
    id_evaluacion: 'EV-2026-04',
    id_lote: 2,
    secuencia_dispositivo: 2,
    num_serie: 'SN-UIDE-2026-006',
    tecnico: 'Ing. Carlos Paredes',
    resultado: 'Descartado',
    diagnostico: 'Sulfatación severa en circuito principal; requiere disposición controlada.',
    fecha: '2026-12-12',
    evidencias_count: 1,
  },
]

export const DEMO_EVIDENCIAS = [
  {
    id_evidencia: 1,
    id_lote: 1,
    secuencia_dispositivo: 1,
    tipo_evidencia: 'fotografica',
    nombre_archivo: 'diagnostico_lote1_seq1.jpg',
    content_type: 'image/jpeg',
    tamano_bytes: 248320,
    s3_bucket: 'ecoraee-evidencias-emilio-2026',
    s3_key: 'evidencias/lote-1/seq-1/diagnostico_lote1_seq1.jpg',
    subido_por: 'Ing. Carlos Paredes',
    fecha_subida: '2026-12-14T14:15:00Z',
    download_url: null,
  },
  {
    id_evidencia: 2,
    id_lote: 1,
    secuencia_dispositivo: 2,
    tipo_evidencia: 'informe_tecnico',
    nombre_archivo: 'acta_valorizacion_seq2.pdf',
    content_type: 'application/pdf',
    tamano_bytes: 142890,
    s3_bucket: 'ecoraee-evidencias-emilio-2026',
    s3_key: 'evidencias/lote-1/seq-2/acta_valorizacion_seq2.pdf',
    subido_por: 'Tec. Lucía Andrade',
    fecha_subida: '2026-12-13T18:35:00Z',
    download_url: null,
  },
]

export const CENTROS_DESTINO = [
  {
    codigo: 'CTR-ACO-01',
    nombre: 'Centro de Acopio Principal UIDE',
    tipo_centro: 'Acopio',
    ubicacion: 'Campus Matriz Quito · Edificio Marcelo Fernández',
    capacidad_kg: 250,
    responsable: 'Coordinación Ambiental UIDE',
    estados_asociados: ['Registrado', 'En Tránsito'],
    estado_operativo: 'Operativo',
  },
  {
    codigo: 'CTR-ACO-02',
    nombre: 'Punto Satélite Facultad de Ingeniería',
    tipo_centro: 'Acopio',
    ubicacion: 'Campus Quito · Laboratorios de Sistemas',
    capacidad_kg: 80,
    responsable: 'Escuela de Ciencias de la Computación',
    estados_asociados: ['Registrado'],
    estado_operativo: 'Operativo',
  },
  {
    codigo: 'CTR-REA-01',
    nombre: 'Laboratorio de Reacondicionamiento UIDE',
    tipo_centro: 'Reacondicionamiento',
    ubicacion: 'Campus Quito · Taller de Hardware Circular',
    capacidad_kg: 120,
    responsable: 'Ing. Carlos Paredes',
    estados_asociados: ['En Evaluación', 'Reacondicionado'],
    estado_operativo: 'Operativo',
  },
  {
    codigo: 'CTR-REA-02',
    nombre: 'Red de Donación Comunitaria',
    tipo_centro: 'Reacondicionamiento',
    ubicacion: 'Quito Norte · Convenio Escuelas Fiscales',
    capacidad_kg: 90,
    responsable: 'Vinculación con la Sociedad UIDE',
    estados_asociados: ['Reacondicionado'],
    estado_operativo: 'Operativo',
  },
  {
    codigo: 'CTR-REC-01',
    nombre: 'Gestor Autorizado de Reciclaje RAEE',
    tipo_centro: 'Reciclaje',
    ubicacion: 'Parque Industrial Sur · Licencia MAE-RAEE',
    capacidad_kg: 500,
    responsable: 'Gestor Certificado Vertmonde',
    estados_asociados: ['Reciclado'],
    estado_operativo: 'Operativo',
  },
  {
    codigo: 'CTR-REC-02',
    nombre: 'Planta de Disposición Controlada',
    tipo_centro: 'Reciclaje',
    ubicacion: 'Zona Industrial Pichincha · Celda de Seguridad',
    capacidad_kg: 300,
    responsable: 'Operador Ambiental Calificado',
    estados_asociados: ['Descartado'],
    estado_operativo: 'Operativo',
  },
]

/**
 * Calcula alertas operativas dinamicas a partir del inventario actual.
 * El contador se muestra directamente en el badge amarillo del Sidebar.
 */
export function calcularAlertasOperativas(dispositivos = []) {
  const alertas = []

  const registrados = dispositivos.filter((d) => d.condicion_actual === 'Registrado')
  if (registrados.length > 0) {
    alertas.push({
      id: 'alerta-sin-evaluar',
      severidad: registrados.length >= 3 ? 'Alta' : 'Media',
      titulo: 'Equipos registrados pendientes de evaluación técnica',
      descripcion: `Existen ${registrados.length} ${
        registrados.length === 1 ? 'dispositivo' : 'dispositivos'
      } en estado "Registrado" que aún no ingresan a diagnóstico técnico.`,
      accion: 'Asignar técnico evaluador o registrar traslado hacia el taller.',
      estadoFiltro: 'Registrado',
      cantidad: registrados.length,
      equipos: registrados,
    })
  }

  const descartados = dispositivos.filter((d) => d.condicion_actual === 'Descartado')
  if (descartados.length > 0) {
    alertas.push({
      id: 'alerta-descartados',
      severidad: 'Alta',
      titulo: 'Equipos descartados pendientes de disposición controlada',
      descripcion: `Se detectaron ${descartados.length} ${
        descartados.length === 1 ? 'equipo clasificado' : 'equipos clasificados'
      } como "Descartado". Según RN-04 no pueden asignarse a beneficiarios y requieren cierre ambiental.`,
      accion: 'Programar envío a Planta de Disposición Controlada (CTR-REC-02).',
      estadoFiltro: 'Descartado',
      cantidad: descartados.length,
      equipos: descartados,
    })
  }

  const enTransito = dispositivos.filter((d) => d.condicion_actual === 'En Tránsito')
  if (enTransito.length > 0) {
    alertas.push({
      id: 'alerta-transito',
      severidad: 'Media',
      titulo: 'Dispositivos en tránsito sin confirmación de recepción',
      descripcion: `${enTransito.length} ${
        enTransito.length === 1 ? 'equipo se encuentra' : 'equipos se encuentran'
      } actualmente "En Tránsito" entre centros y requieren cierre de guía de movimiento.`,
      accion: 'Confirmar recepción en Solicitudes y Logística.',
      estadoFiltro: 'En Tránsito',
      cantidad: enTransito.length,
      equipos: enTransito,
    })
  }

  // Agrupar peso por lote para detectar lotes de alto peso (>= 5 kg)
  const pesoPorLote = {}
  dispositivos.forEach((d) => {
    const lote = d.id_lote
    if (!pesoPorLote[lote]) pesoPorLote[lote] = { lote, peso: 0, items: [] }
    pesoPorLote[lote].peso += Number(d.peso_kg) || 0
    pesoPorLote[lote].items.push(d)
  })
  const lotesPesados = Object.values(pesoPorLote).filter((l) => l.peso >= 5)
  if (lotesPesados.length > 0) {
    const mayor = lotesPesados.sort((a, b) => b.peso - a.peso)[0]
    alertas.push({
      id: 'alerta-peso-lote',
      severidad: 'Informativa',
      titulo: `Lote #${mayor.lote} supera el umbral de consolidación logística`,
      descripcion: `El Lote #${mayor.lote} acumula ${mayor.peso.toFixed(2)} kg en ${
        mayor.items.length
      } equipos. Conviene consolidar transporte para optimizar la capacidad de la red.`,
      accion: 'Revisar capacidad disponible en Red y Simulación Flujo.',
      estadoFiltro: 'Todos',
      cantidad: mayor.items.length,
      equipos: mayor.items,
    })
  }

  return alertas
}
