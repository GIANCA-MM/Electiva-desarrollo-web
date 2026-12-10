<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

// Cuentas de prueba del seed del backend (contraseña de demostración, no real).
const CLAVE_DEMO = 'Demo1234'
const demo = [
  { nombre: 'Ana Admin', email: 'admin@demo.com', rol: 'admin' },
  { nombre: 'Luis Líder', email: 'luis@demo.com', rol: 'lider' },
  { nombre: 'Laura Líder', email: 'laura@demo.com', rol: 'lider' },
  { nombre: 'Pedro Pérez', email: 'pedro@demo.com', rol: 'integrante' },
  { nombre: 'Marta Gómez', email: 'marta@demo.com', rol: 'integrante' },
  { nombre: 'Juan Ruiz', email: 'juan@demo.com', rol: 'integrante' },
]

const email = ref('')
const password = ref('')
const error = ref('')
const cargando = ref(false)

async function entrar(correo = email.value, clave = password.value) {
  error.value = ''
  cargando.value = true
  try {
    await auth.login(correo, clave)
    router.push({ name: 'dashboard' })
  } catch (e) {
    error.value = e.errores?.email || e.errores?.password || e.message
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="login">
    <div class="card">
      <h1>✅ TaskFlow</h1>
      <p class="muted">Gestión de proyectos y tareas</p>
      <div class="field"><label>Correo</label><input v-model="email" type="email" placeholder="admin@demo.com" /></div>
      <div class="field"><label>Contraseña</label><input v-model="password" type="password" placeholder="••••••••" @keyup.enter="entrar()" /></div>
      <p v-if="error" class="alert err">{{ error }}</p>
      <button class="btn" :disabled="cargando" style="width:100%" @click="entrar()">{{ cargando ? 'Entrando…' : 'Entrar' }}</button>
      <p class="muted" style="margin-top:1.25rem">Cuentas de prueba (clic para entrar):</p>
      <button v-for="u in demo" :key="u.email" class="demo-user" :disabled="cargando" @click="entrar(u.email, CLAVE_DEMO)">
        <span>{{ u.nombre }}</span><span class="badge">{{ u.rol }}</span>
      </button>
    </div>
  </div>
</template>
