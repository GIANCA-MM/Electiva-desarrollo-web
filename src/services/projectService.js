import projectsData from '../data/projects.json'
import membersData from '../data/project_members.json'
import { simular, clonar, errorNegocio } from './api'

let projects = clonar(projectsData)
let members = clonar(membersData)

export const projectService = {
  listar: () => simular(projects),

  obtener(id) {
    const p = projects.find((x) => x.id === Number(id))
    return p ? simular(p) : Promise.reject(errorNegocio('Proyecto no encontrado', 404))
  },

  crear(datos) {
    const nuevo = { ...datos, id: Math.max(0, ...projects.map((p) => p.id)) + 1 }
    projects.push(nuevo)
    members.push({ project_id: nuevo.id, user_id: nuevo.lider_id })
    return simular(nuevo)
  },

  actualizar(id, datos) {
    const i = projects.findIndex((p) => p.id === Number(id))
    if (i < 0) return Promise.reject(errorNegocio('Proyecto no encontrado', 404))
    projects[i] = { ...projects[i], ...datos }
    return simular(projects[i])
  },

  eliminar(id) {
    projects = projects.filter((p) => p.id !== Number(id))
    members = members.filter((m) => m.project_id !== Number(id))
    return simular({ ok: true })
  },

  // --- Integrantes ---
  listarMiembros: (projectId) =>
    simular(members.filter((m) => m.project_id === Number(projectId)).map((m) => m.user_id)),

  agregarMiembro(projectId, userId) {
    const ya = members.some((m) => m.project_id === Number(projectId) && m.user_id === userId)
    if (ya) return Promise.reject(errorNegocio('El usuario ya es integrante', 409))
    members.push({ project_id: Number(projectId), user_id: userId })
    return simular({ ok: true })
  },

  quitarMiembro(projectId, userId) {
    members = members.filter((m) => !(m.project_id === Number(projectId) && m.user_id === userId))
    return simular({ ok: true })
  },
}
