import { http, qs } from './http'

const campos = (d) => ({
  titulo: d.titulo,
  descripcion: d.descripcion,
  prioridad: d.prioridad,
  responsable_id: d.responsable_id ? Number(d.responsable_id) : null,
  fecha_limite: d.fecha_limite,
})

export const taskService = {
  // filtros: project_id, estado, prioridad, responsable_id, vence_antes, texto, vencidas
  listar: (filtros = {}) => http('GET', `/tasks${qs(filtros)}`),
  obtener: (id) => http('GET', `/tasks/${id}`),
  crear: (datos) => http('POST', `/projects/${datos.project_id}/tasks`, campos(datos)),
  actualizar: (id, datos) => http('PUT', `/tasks/${id}`, campos(datos)),
  cambiarEstado: (id, estado) => http('PATCH', `/tasks/${id}/status`, { estado }),
  eliminar: (id) => http('DELETE', `/tasks/${id}`),
  historial: (id) => http('GET', `/tasks/${id}/history`),
}
