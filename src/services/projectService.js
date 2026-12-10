import { http } from './http'

// Solo se envían los campos que la API acepta.
const campos = (d) => ({
  nombre: d.nombre,
  descripcion: d.descripcion,
  fecha_inicio: d.fecha_inicio,
  fecha_fin: d.fecha_fin,
  estado: d.estado,
  lider_id: d.lider_id === '' ? undefined : Number(d.lider_id),
})

export const projectService = {
  listar: () => http('GET', '/projects'),
  obtener: (id) => http('GET', `/projects/${id}`),
  crear: (datos) => http('POST', '/projects', campos(datos)),
  actualizar: (id, datos) => http('PUT', `/projects/${id}`, campos(datos)),
  eliminar: (id) => http('DELETE', `/projects/${id}`),

  // La API devuelve usuarios; las vistas trabajan con ids.
  listarMiembros: async (id) => (await http('GET', `/projects/${id}/members`)).map((u) => u.id),
  agregarMiembro: (id, userId) => http('POST', `/projects/${id}/members`, { user_id: userId }),
  quitarMiembro: (id, userId) => http('DELETE', `/projects/${id}/members/${userId}`),
}
