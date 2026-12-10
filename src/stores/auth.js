import { defineStore } from 'pinia'
import { userService } from '../services/userService'

const leerUsuario = () => {
  try { return JSON.parse(sessionStorage.getItem('usuario') || 'null') } catch { return null }
}

// Token y usuario viven en sessionStorage: F5 no cierra la sesión, cerrar la pestaña sí.
export const useAuthStore = defineStore('auth', {
  state: () => ({ usuario: leerUsuario(), token: sessionStorage.getItem('token') }),
  getters: { autenticado: (s) => !!s.usuario && !!s.token },
  actions: {
    async login(email, password) {
      const r = await userService.login(email, password)
      this.token = r.access_token
      this.setUsuario(r.usuario)
      sessionStorage.setItem('token', r.access_token)
    },
    setUsuario(u) {
      this.usuario = u
      sessionStorage.setItem('usuario', JSON.stringify(u))
    },
    logout() {
      this.usuario = null
      this.token = null
      sessionStorage.removeItem('usuario')
      sessionStorage.removeItem('token')
    },
  },
})
