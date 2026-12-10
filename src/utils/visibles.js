import { projectService } from '../services/projectService'
import { formatoISO, hoyLocal } from './fechas'

// El servidor ya devuelve solo los proyectos que el usuario puede ver (según su rol).
export const proyectosVisibles = () => projectService.listar()

export const hoyISO = hoyLocal
export const enDias = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return formatoISO(d)
}
