import { PRIORIDADES, TRANSICIONES } from '../constants'
import { hoyLocal } from './fechas'

export const transicionValida = (desde, hacia) => (TRANSICIONES[desde] || []).includes(hacia)

// Validación de cliente (feedback inmediato). El servidor repite estas reglas y es quien manda.
// Devuelve { campo: 'mensaje' }. Vacío = sin errores.
export function validarTarea(t, { miembros = [], hoy = hoyLocal() } = {}) {
  const e = {}
  if (!t.titulo || t.titulo.trim().length < 3) e.titulo = 'El título debe tener al menos 3 caracteres'
  else if (t.titulo.length > 100) e.titulo = 'El título no puede superar 100 caracteres'
  if (!PRIORIDADES.includes(t.prioridad)) e.prioridad = 'Selecciona una prioridad'
  if (!t.fecha_limite) e.fecha_limite = 'La fecha límite es obligatoria'
  else {
    const creacion = t.fecha_creacion || hoy
    if (t.fecha_limite < creacion) e.fecha_limite = 'La fecha límite no puede ser anterior a la de creación'
  }
  if (t.responsable_id && !miembros.includes(Number(t.responsable_id)))
    e.responsable_id = 'El responsable debe ser integrante del proyecto'
  return e
}

export function validarProyecto(p) {
  const e = {}
  if (!p.nombre || p.nombre.trim().length < 3) e.nombre = 'El nombre debe tener al menos 3 caracteres'
  if (!p.fecha_inicio) e.fecha_inicio = 'La fecha de inicio es obligatoria'
  if (!p.fecha_fin) e.fecha_fin = 'La fecha de fin es obligatoria'
  else if (p.fecha_inicio && p.fecha_fin < p.fecha_inicio) e.fecha_fin = 'La fecha de fin no puede ser anterior a la de inicio'
  if (!p.lider_id) e.lider_id = 'Selecciona un líder'
  return e
}

export const esVencida = (t, hoy = hoyLocal()) => t.estado !== 'completada' && t.fecha_limite < hoy
