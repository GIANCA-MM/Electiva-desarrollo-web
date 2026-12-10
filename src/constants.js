export const ROLES = { ADMIN: 'admin', LIDER: 'lider', INTEGRANTE: 'integrante' }

export const ESTADOS = ['pendiente', 'en_progreso', 'en_revision', 'completada']
export const PRIORIDADES = ['baja', 'media', 'alta']

// Transiciones válidas de estado (regla de negocio; el backend la repetirá en la Entrega 2)
export const TRANSICIONES = {
  pendiente: ['en_progreso'],
  en_progreso: ['pendiente', 'en_revision'],
  en_revision: ['en_progreso', 'completada'],
  completada: [],
}

export const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  en_revision: 'En revisión',
  completada: 'Completada',
}
