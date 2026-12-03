<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { taskService } from '../services/taskService'
import { proyectosVisibles } from '../utils/visibles'
import { puedeCrearProyecto } from '../utils/permissions'
import EstadoVista from '../components/EstadoVista.vue'

const u = useAuthStore().usuario
const proyectos = ref([]), tareas = ref([])
const cargando = ref(true), error = ref('')
const texto = ref(''), estado = ref('')

onMounted(async () => {
  try { [proyectos.value, tareas.value] = await Promise.all([proyectosVisibles(u), taskService.listar()]) }
  catch (e) { error.value = e.message } finally { cargando.value = false }
})

const filtrados = computed(() =>
  proyectos.value.filter((p) => (!estado.value || p.estado === estado.value) && p.nombre.toLowerCase().includes(texto.value.toLowerCase())),
)
function avance(id) {
  const t = tareas.value.filter((x) => x.project_id === id)
  return t.length ? Math.round((t.filter((x) => x.estado === 'completada').length / t.length) * 100) : 0
}
</script>

<template>
  <div class="page">
    <div class="page-head">
      <h1>📁 Proyectos</h1>
      <RouterLink v-if="puedeCrearProyecto(u)" class="btn" to="/proyectos/nuevo">+ Nuevo proyecto</RouterLink>
    </div>
    <div class="filters">
      <input v-model="texto" placeholder="Buscar proyecto…" />
      <select v-model="estado"><option value="">Todos los estados</option><option value="activo">Activo</option><option value="finalizado">Finalizado</option></select>
    </div>
    <EstadoVista :cargando="cargando" :error="error" :vacio="!filtrados.length" texto-vacio="No hay proyectos que coincidan.">
      <div class="grid">
        <RouterLink v-for="p in filtrados" :key="p.id" class="card link" :to="`/proyectos/${p.id}`">
          <div style="display:flex;justify-content:space-between"><h3>{{ p.nombre }}</h3><span class="badge" :class="p.estado === 'activo' ? 'en_progreso' : 'completada'">{{ p.estado }}</span></div>
          <p class="muted">{{ p.descripcion }}</p>
          <div class="progress"><span :style="{ width: avance(p.id) + '%' }"></span></div>
          <div class="muted">{{ avance(p.id) }}% completado · vence {{ p.fecha_fin }}</div>
        </RouterLink>
      </div>
    </EstadoVista>
  </div>
</template>
