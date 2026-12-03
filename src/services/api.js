// Utilidades comunes de la capa de datos simulada.
// En la Entrega 2 los servicios dejarán de usar esto y llamarán a la API REST.
const RETARDO_MS = 500

export const clonar = (x) => JSON.parse(JSON.stringify(x))

export function simular(valor, { falla = false, mensaje = 'Error simulado del servidor' } = {}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => (falla ? reject(new Error(mensaje)) : resolve(clonar(valor))), RETARDO_MS)
  })
}

export function errorNegocio(mensaje, codigo = 400) {
  const e = new Error(mensaje)
  e.status = codigo // imita códigos HTTP para que el manejo de errores ya sea coherente
  return e
}
