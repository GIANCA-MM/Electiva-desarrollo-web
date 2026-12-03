import users from '../data/users.json'
import { simular, errorNegocio } from './api'

export const userService = {
  listar: () => simular(users),
  login(email) {
    const u = users.find((x) => x.email === email)
    return u ? simular(u) : Promise.reject(errorNegocio('Usuario no encontrado', 401))
  },
}
