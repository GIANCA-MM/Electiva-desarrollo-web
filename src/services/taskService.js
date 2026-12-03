import tasksData from '../data/tasks.json'
import { simular, clonar, errorNegocio } from './api'
import { projectService } from './projectService'
import { validarTarea, transicionValida } from '../utils/validators'

let tasks = clonar(tasksData)

export const taskService = {
  // filtros: { project_id, estado, prioridad, responsable_id, vence_antes, texto }
  listar(filtros = {}) {
    const t = (filtros.texto || '').toLowerCase()
    const r = tasks.filter(
      (x) =>
        (!filtros.project_id || x.project_id === Number(filtros.project_id)) &&
        (!filtros.estado || x.estado === filtros.estado) &&
        (!filtros.prioridad || x.prioridad === filtros.prioridad) &&
        (!filtros.responsable_id || x.responsable_id === Number(filtros.responsable_id)) &&
        (!filtros.vence_antes || x.fecha_limite <= filtros.vence_antes) &&
        (!t || x.titulo.toLowerCase().includes(t)),
    )
    return simular(r)
  },

  async crear(datos) {
    const miembros = await projectService.listarMiembros(datos.project_id)
    const errores = validarTarea(datos, { miembros })
    if (Object.keys(errores).length) throw Object.assign(errorNegocio('Datos inválidos', 422), { errores })
    const nueva = {
      ...datos,
      id: Math.max(0, ...tasks.map((x) => x.id)) + 1,
      estado: 'pendiente',
      fecha_creacion: new Date().toISOString().slice(0, 10),
    }
    tasks.push(nueva)
    return simular(nueva)
  },

  async actualizar(id, datos) {
    const i = tasks.findIndex((x) => x.id === Number(id))
    if (i < 0) throw errorNegocio('Tarea no encontrada', 404)
    const miembros = await projectService.listarMiembros(tasks[i].project_id)
    const fusion = { ...tasks[i], ...datos }
    const errores = validarTarea(fusion, { miembros })
    if (Object.keys(errores).length) throw Object.assign(errorNegocio('Datos inválidos', 422), { errores })
    tasks[i] = fusion
    return simular(fusion)
  },

  cambiarEstado(id, nuevoEstado) {
    const i = tasks.findIndex((x) => x.id === Number(id))
    if (i < 0) return Promise.reject(errorNegocio('Tarea no encontrada', 404))
    if (!transicionValida(tasks[i].estado, nuevoEstado))
      return Promise.reject(errorNegocio(`No se puede pasar de ${tasks[i].estado} a ${nuevoEstado}`, 409))
    tasks[i] = { ...tasks[i], estado: nuevoEstado }
    return simular(tasks[i])
  },

  eliminar(id) {
    tasks = tasks.filter((x) => x.id !== Number(id))
    return simular({ ok: true })
  },
}
