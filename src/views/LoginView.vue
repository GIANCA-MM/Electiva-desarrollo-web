<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { userService } from '../services/userService'

const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const error = ref('')
const cargando = ref(false)
const demo = ref([])
onMounted(async () => (demo.value = await userService.listar()))

async function entrar(correo) {
  error.value = ''
  cargando.value = true
  try {
    await auth.login(correo)
    router.push({ name: 'dashboard' })
  } catch (e) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="login">
    <div class="card">
      <h1>✅ TaskFlow</h1>
      <p class="muted">Gestión de proyectos y tareas · acceso simulado</p>
      <div class="field">
        <label>Correo</label>
        <input v-model="email" placeholder="admin@demo.com" @keyup.enter="entrar(email)" />
      </div>
      <p v-if="error" class="alert err">{{ error }}</p>
      <button class="btn" :disabled="cargando" style="width:100%" @click="entrar(email)">{{ cargando ? 'Entrando…' : 'Entrar' }}</button>
      <p class="muted" style="margin-top:1.25rem">O entra como usuario de prueba:</p>
      <button v-for="u in demo" :key="u.id" class="demo-user" :disabled="cargando" @click="entrar(u.email)">
        <span>{{ u.nombre }}</span><span class="badge">{{ u.rol }}</span>
      </button>
    </div>
  </div>
</template>
