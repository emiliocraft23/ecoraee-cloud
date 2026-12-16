export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://3.80.95.155:8000'

export const API_TRAZABILIDAD_URL =
  import.meta.env.VITE_API_TRAZABILIDAD_URL || 'http://32.202.238.190:8001'

export const API_EVIDENCIAS_URL =
  import.meta.env.VITE_API_EVIDENCIAS_URL || 'http://98.94.80.72:8002'

export const CATEGORIAS = [
  {
    id: 1,
    nombre: 'Smartphones',
    imagenes: [
      '/images/devices/smartphone-1.jpg',
      '/images/devices/smartphone-2.jpg',
      '/images/devices/smartphone-3.jpg',
    ],
    color:
      'bg-[#eef3fa] text-[#002d72] border-[#c5d6ee] dark:bg-[#002d72]/40 dark:text-sky-200 dark:border-sky-400/25',
  },
  {
    id: 2,
    nombre: 'Laptops',
    imagenes: [
      '/images/devices/laptop-1.jpg',
      '/images/devices/laptop-2.jpg',
      '/images/devices/laptop-3.jpg',
    ],
    color:
      'bg-[#fdf2f7] text-[#910048] border-[#f2c6db] dark:bg-[#910048]/30 dark:text-pink-200 dark:border-pink-400/25',
  },
  {
    id: 3,
    nombre: 'Monitores',
    imagenes: [
      '/images/devices/monitor-1.jpg',
      '/images/devices/monitor-2.jpg',
      '/images/devices/monitor-3.jpg',
    ],
    color:
      'bg-[#fef9e7] text-[#8f6600] border-[#f4dc8c] dark:bg-[#EAAA00]/20 dark:text-[#fde68a] dark:border-[#EAAA00]/30',
  },
  {
    id: 4,
    nombre: 'Periféricos',
    imagenes: [
      '/images/devices/periferico-1.jpg',
      '/images/devices/periferico-2.jpg',
      '/images/devices/periferico-3.jpg',
    ],
    color:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/90 dark:text-slate-200 dark:border-slate-700',
  },
]

export const CATEGORIA_MAP = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c]))

export const getCategoriaImagen = (idCategoria, secuencia = 1) => {
  const lista = CATEGORIA_MAP[Number(idCategoria)]?.imagenes || [
    '/images/devices/periferico-1.jpg',
  ]
  const idx = Math.abs((Number(secuencia) || 1) - 1) % lista.length
  return lista[idx]
}

export const ESTADOS = [
  'Todos',
  'Registrado',
  'En Tránsito',
  'En Evaluación',
  'Reacondicionado',
  'Reciclado',
  'Descartado',
]

export const ESTADO_STYLES = {
  Registrado: {
    badge:
      'bg-[#eef3fa] text-[#002d72] ring-[#002d72]/20 dark:bg-[#002d72]/45 dark:text-sky-200 dark:ring-sky-400/30',
    dot: 'bg-[#002d72] dark:bg-sky-400',
    bar: 'bg-[#002d72] dark:bg-sky-500',
  },
  'En Tránsito': {
    badge:
      'bg-cyan-50 text-cyan-800 ring-cyan-600/20 dark:bg-cyan-500/15 dark:text-cyan-200 dark:ring-cyan-400/30',
    dot: 'bg-cyan-600 dark:bg-cyan-400',
    bar: 'bg-cyan-600 dark:bg-cyan-500',
  },
  'En Evaluación': {
    badge:
      'bg-[#fef9e7] text-[#8f6600] ring-[#EAAA00]/40 dark:bg-[#EAAA00]/20 dark:text-[#fde68a] dark:ring-[#EAAA00]/40',
    dot: 'bg-[#EAAA00]',
    bar: 'bg-[#EAAA00]',
  },
  Reacondicionado: {
    badge:
      'bg-[#fdf2f7] text-[#910048] ring-[#910048]/20 dark:bg-[#910048]/35 dark:text-pink-200 dark:ring-pink-400/30',
    dot: 'bg-[#910048] dark:bg-pink-400',
    bar: 'bg-[#910048] dark:bg-pink-500',
  },
  Reciclado: {
    badge:
      'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    bar: 'bg-emerald-600 dark:bg-emerald-500',
  },
  Descartado: {
    badge:
      'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30',
    dot: 'bg-rose-600 dark:bg-rose-400',
    bar: 'bg-rose-600 dark:bg-rose-500',
  },
}

export const getEstadoStyle = (estado) =>
  ESTADO_STYLES[estado] || {
    badge:
      'bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40',
    dot: 'bg-slate-400',
    bar: 'bg-slate-400',
  }
