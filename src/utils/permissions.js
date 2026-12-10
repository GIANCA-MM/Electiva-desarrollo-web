import { ROLES } from '../constants'

// Permisos visibles en la interfaz (en la Entrega 2 el backend los hará cumplir de verdad).
export const puedeCrearProyecto = (u) => u.rol === ROLES.ADMIN
export const puedeEditarProyecto = (u, p) => u.rol === ROLES.ADMIN || (u.rol === ROLES.LIDER && p.lider_id === u.id)
export const puedeGestionarTareas = (u, p) => puedeEditarProyecto(u, p)
export const puedeCambiarEstado = (u, p, t) => puedeEditarProyecto(u, p) || t.responsable_id === u.id
export const puedeVerProyecto = (u, p, miembros) =>
  u.rol === ROLES.ADMIN || p.lider_id === u.id || miembros.includes(u.id)
