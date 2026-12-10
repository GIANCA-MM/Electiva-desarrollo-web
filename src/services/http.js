import { modo } from './api'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

let alNoAutorizado = null
// Se llama cuando el servidor responde 401 (token vencido o inválido).
export const setOnUnauthorized = (fn) => (alNoAutorizado = fn)

const errorHttp = (mensaje, status, errores) => Object.assign(new Error(mensaje), { status, errores })

function mensajeDe(data, status) {
  const m = data?.message
  if (Array.isArray(m)) return m.join('. ')
  if (m) return m
  return { 401: 'Sesión no válida', 403: 'No tienes permiso para esta acción', 404: 'Recurso no encontrado' }[status] ?? `Error ${status}`
}

// Parámetros de consulta: omite los vacíos.
export const qs = (params = {}) => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== '' && v !== null && v !== undefined) p.append(k, v)
  const s = p.toString()
  return s ? `?${s}` : ''
}

export async function http(method, path, body) {
  if (modo.fallar && !path.startsWith('/auth')) throw errorHttp('Error simulado del servidor', 500)

  const token = sessionStorage.getItem('token')
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw errorHttp('No se pudo conectar con el servidor. ¿Está el backend en ejecución?', 0)
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) alNoAutorizado?.()
    throw errorHttp(mensajeDe(data, res.status), res.status, data?.errores)
  }
  return data
}
