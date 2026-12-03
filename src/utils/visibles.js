import { projectService } from '../services/projectService'
import { puedeVerProyecto } from './permissions'

// Proyectos que el usuario puede ver según su rol, con la lista de miembros.
export async function proyectosVisibles(usuario) {
  const todos = await projectService.listar()
  const conMiembros = await Promise.all(
    todos.map(async (p) => ({ ...p, miembros: await projectService.listarMiembros(p.id) })),
  )
  return conMiembros.filter((p) => puedeVerProyecto(usuario, p, p.miembros))
}

export const hoyISO = () => new Date().toISOString().slice(0, 10)
export const enDias = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
