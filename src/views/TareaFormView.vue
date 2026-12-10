<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { taskService } from '../services/taskService'
import { projectService } from '../services/projectService'
import { userService } from '../services/userService'
import { validarTarea } from '../utils/validators'
import { PRIORIDADES } from '../constants'
import EstadoVista from '../components/EstadoVista.vue'

const route = useRoute(), router = useRouter()
const editando = route.name === 'tarea-editar'
const t = reactive({ project_id: editando ? null : Number(route.params.id), titulo: '', descripcion: '', prioridad: 'media', responsable_id: '', fecha_limite: '' })
const errores = ref({}), cargando = ref(true), guardando = ref(false)
const errorCarga = ref(''), errorGuardar = ref('')
const usuarios = ref([]), miembros = ref([])

onMounted(async () => {
  try {
    usuarios.value = await userService.listar()
    if (editando) {
      const existente = await taskService.obtener(route.params.id)
      Object.assign(t, existente, { responsable_id: existente.responsable_id ?? '' })
    }
    miembros.value = await projectService.listarMiembros(t.project_id)
  } catch (e) { errorCarga.value = e.message } finally { cargando.value = false }
})

const equipo = computed(() => usuarios.value.filter((x) => miembros.value.includes(x.id)))

async function guardar() {
  errorGuardar.value = ''
  const datos = { ...t, responsable_id: t.responsable_id ? Number(t.responsable_id) : null }
  errores.value = validarTarea(datos, { miembros: miembros.value }) // validación de cliente
  if (Object.keys(errores.value).length) return
  guardando.value = true
  try {
    editando ? await taskService.actualizar(t.id, datos) : await taskService.crear(datos)
    router.push(`/proyectos/${t.project_id}`)
  } catch (e) {
    // 422 del servidor: errores por campo; otros errores (403, 409…): mensaje general sin perder el formulario
    errores.value = e.errores || {}
    errorGuardar.value = e.errores ? '' : e.message
  } finally { guardando.value = false }
}
</script>

<template>
  <div class="page">
    <EstadoVista :cargando="cargando" :error="errorCarga">
      <form class="card form" @submit.prevent="guardar">
        <h1>{{ editando ? 'Editar tarea' : 'Nueva tarea' }}</h1>
        <p v-if="errorGuardar" class="alert err">⚠️ {{ errorGuardar }}</p>
        <div class="field" :class="{ invalid: errores.titulo }"><label>Título *</label><input v-model="t.titulo" /><div class="error-text">{{ errores.titulo }}</div></div>
        <div class="field"><label>Descripción</label><textarea v-model="t.descripcion" rows="3"></textarea></div>
        <div class="row">
          <div class="field" :class="{ invalid: errores.prioridad }"><label>Prioridad *</label><select v-model="t.prioridad"><option v-for="p in PRIORIDADES" :key="p" :value="p">{{ p }}</option></select><div class="error-text">{{ errores.prioridad }}</div></div>
          <div class="field" :class="{ invalid: errores.fecha_limite }"><label>Fecha límite *</label><input v-model="t.fecha_limite" type="date" /><div class="error-text">{{ errores.fecha_limite }}</div></div>
        </div>
        <div class="field" :class="{ invalid: errores.responsable_id }"><label>Responsable</label>
          <select v-model="t.responsable_id"><option value="">Sin asignar</option><option v-for="m in equipo" :key="m.id" :value="m.id">{{ m.nombre }}</option></select>
          <div class="error-text">{{ errores.responsable_id }}</div></div>
        <div style="display:flex;gap:.5rem;justify-content:flex-end">
          <RouterLink class="btn ghost" :to="`/proyectos/${t.project_id}`">Cancelar</RouterLink>
          <button class="btn" :disabled="guardando">{{ guardando ? 'Guardando…' : 'Guardar' }}</button>
        </div>
      </form>
    </EstadoVista>
  </div>
</template>
