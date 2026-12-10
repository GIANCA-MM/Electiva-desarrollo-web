<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { taskService } from '../services/taskService'
import { projectService } from '../services/projectService'
import { puedeCambiarEstado } from '../utils/permissions'
import { ESTADOS, ETIQUETAS_ESTADO } from '../constants'
import EstadoVista from '../components/EstadoVista.vue'
import TareaItem from '../components/TareaItem.vue'

const u = useAuthStore().usuario
const tareas = ref([]), proyectos = ref([])
const cargando = ref(true), error = ref(''), msg = ref(''), msgErr = ref(''), estado = ref('')

async function cargar() {
  try {
    ;[tareas.value, proyectos.value] = await Promise.all([taskService.listar({ responsable_id: u.id }), projectService.listar()])
  } catch (e) { error.value = e.message } finally { cargando.value = false }
}
onMounted(cargar)
const proyecto = (id) => proyectos.value.find((p) => p.id === id)
const lista = computed(() => tareas.value.filter((t) => !estado.value || t.estado === estado.value))
async function mover(t, e) {
  msg.value = msgErr.value = ''
  try { await taskService.cambiarEstado(t.id, e); msg.value = 'Estado actualizado'; await cargar() } catch (err) { msgErr.value = err.message }
}
</script>

<template>
  <div class="page">
    <div class="page-head"><h1>🗂️ Mis tareas</h1></div>
    <p v-if="msg" class="alert ok">✅ {{ msg }}</p><p v-if="msgErr" class="alert err">⚠️ {{ msgErr }}</p>
    <div class="filters"><select v-model="estado"><option value="">Todos los estados</option><option v-for="e in ESTADOS" :key="e" :value="e">{{ ETIQUETAS_ESTADO[e] }}</option></select></div>
    <EstadoVista :cargando="cargando" :error="error" :vacio="!lista.length" texto-vacio="No tienes tareas asignadas.">
      <TareaItem v-for="t in lista" :key="t.id" :tarea="t" :responsable="u.nombre" :proyecto="proyecto(t.project_id)?.nombre"
        :puede-estado="puedeCambiarEstado(u, proyecto(t.project_id) || {}, t)" @estado="mover(t, $event)" />
    </EstadoVista>
  </div>
</template>
