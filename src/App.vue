<script setup>
import { computed } from 'vue'
import { RouterView, RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const inicial = computed(() => auth.usuario?.nombre?.[0] ?? '')
function salir() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header v-if="auth.autenticado" class="topbar">
    <span class="brand">✅ TaskFlow</span>
    <nav>
      <RouterLink to="/">Panel</RouterLink>
      <RouterLink to="/proyectos">Proyectos</RouterLink>
      <RouterLink to="/mis-tareas">Mis tareas</RouterLink>
    </nav>
    <div class="user">
      <span class="avatar">{{ inicial }}</span>
      <span>{{ auth.usuario.nombre }} · {{ auth.usuario.rol }}</span>
      <button class="btn sm ghost" @click="salir">Salir</button>
    </div>
  </header>
  <RouterView />
</template>
