import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { userService } from './services/userService'
import { setOnUnauthorized } from './services/http'
import './assets/style.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)

const auth = useAuthStore()
// Si el servidor responde 401 (token vencido), se cierra la sesión y se vuelve al login.
setOnUnauthorized(() => {
  auth.logout()
  router.push({ name: 'login' })
})
// Al recargar con una sesión guardada, se valida el token y se refresca el usuario.
if (auth.token) userService.me().then((u) => auth.setUsuario(u)).catch(() => {})

app.mount('#app')
