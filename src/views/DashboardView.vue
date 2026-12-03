<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { taskService } from '../services/taskService'
import { proyectosVisibles, hoyISO, enDias } from '../utils/visibles'
import { esVencida } from '../utils/validators'
import EstadoVista from '../components/EstadoVista.vue'
import Badge from '../components/Badge.vue'

const u = useAuthStore().usuario
const proyectos = ref([]), tareas = ref([])
const cargando = ref(true), error = ref('')

onMounted(async () => {
  try {
    proyectos.value = await proyectosVisibles(u)
    const ids = proyectos.value.map((p) => p.id)
    const todas = await taskService.listar()
    // el integrante solo ve sus tareas; los demás ven las de sus proyectos
    tareas.value = todas.filter((t) => ids.includes(t.project_id) && (u.rol !== 'integrante' || t.responsable_id === u.id))
  } catch (e) { error.value = e.message } finally { cargando.value = false }
})

const stats = computed(() => [
  { t: 'Proyectos activos', n: proyectos.value.filter((p) => p.estado === 'activo').length, c: '#5b5bd6' },
  { t: 'Tareas pendientes', n: tareas.value.filter((t) => t.estado !== 'completada').length, c: '#d97706' },
  { t: 'Tareas vencidas', n: tareas.value.filter((t) => esVencida(t)).length, c: '#dc2626' },
  { t: 'Completadas', n: tareas.value.filter((t) => t.estado === 'completada').length, c: '#16a34a' },
])
const proximas = computed(() =>
  tareas.value.filter((t) => t.estado !== 'completada' && t.fecha_limite >= hoyISO() && t.fecha_limite <= enDias(14))
    .sort((a, b) => a.fecha_limite.localeCompare(b.fecha_limite)),
)
const nombreProyecto = (id) => proyectos.value.find((p) => p.id === id)?.nombre
</script>

<template>
  <div class="page">
    <div class="page-head"><div><h1>Hola, {{ u.nombre.split(' ')[0] }} 👋</h1><span class="muted">Resumen de tu trabajo</span></div></div>
    <EstadoVista :cargando="cargando" :error="error">
      <div class="stats">
        <div v-for="s in stats" :key="s.t" class="card stat" :style="{ '--c': s.c }"><b>{{ s.n }}</b><span class="muted">{{ s.t }}</span></div>
      </div>
      <div class="card">
        <h2>⏰ Próximos vencimientos (14 días)</h2>
        <div v-if="!proximas.length" class="empty">Nada por vencer pronto 🎉</div>
        <div v-for="t in proximas" :key="t.id" class="task" style="padding:.5rem 0;border-top:1px solid var(--border)">
          <div><b>{{ t.titulo }}</b><div class="muted">{{ nombreProyecto(t.project_id) }} · {{ t.fecha_limite }}</div></div>
          <div class="acts"><Badge :valor="t.estado" /><Badge :valor="t.prioridad" />
            <RouterLink class="btn sm ghost" :to="`/proyectos/${t.project_id}`">Ver</RouterLink></div>
        </div>
      </div>
    </EstadoVista>
  </div>
</template>
