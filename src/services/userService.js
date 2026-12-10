import { http } from './http'

export const userService = {
  listar: () => http('GET', '/users'),
  login: (email, password) => http('POST', '/auth/login', { email, password }),
  me: () => http('GET', '/auth/me'),
}
