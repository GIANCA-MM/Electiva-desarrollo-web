import { defineStore } from 'pinia'
import { userService } from '../services/userService'

export const useAuthStore = defineStore('auth', {
  state: () => ({ usuario: null }),
  getters: { autenticado: (s) => !!s.usuario },
  actions: {
    async login(email) {
      this.usuario = await userService.login(email)
    },
    logout() {
      this.usuario = null
    },
  },
})
