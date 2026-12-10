<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { projectService } from '../services/projectService'
import { userService } from '../services/userService'
import { validarProyecto } from '../utils/validators'
import { puedeEditarProyecto } from '../utils/permissions'
import EstadoVista from '../components/EstadoVista.vue'

const route = useRoute(), router = useRouter()
const u = useAuthStore().usuario
const id = route.params.id
const editando = !!id
const p = reactive({ nombre: '', descripcion: '', fecha_inicio: '', fecha_fin: '', estado: 'activo', lider_id: u.rol === 'lider' ? u.id : '' })
const errores = ref({}), cargando = ref(true), guardando = ref(false)
const errorCarga = ref(''), errorGuardar = ref('')
const usuarios = ref([])

onMounted(async () => {
  try {
    usuarios.value = await userService.listar()
    if (editando) {
      Object.assign(p, await projectService.obtener(id))
      if (!puedeEditarProyecto(u, p)) router.replace({ name: 'sin-permiso' })
    }
  } catch (e) { errorCarga.value = e.message } finally { cargando.value = false }
})
const lideres = computed(() => usuarios.value.filter((x) => x.rol !== 'integrante'))

async function guardar() {
  errorGuardar.value = ''
  errores.value = validarProyecto(p)
  if (Object.keys(errores.value).length) return
  guardando.value = true
  try {
    const datos = { ...p, lider_id: Number(p.lider_id) }
    const r = editando ? await projectService.actualizar(id, datos) : await projectService.crear(datos)
    router.push(`/proyectos/${r.id}`)
  } catch (e) {
    errores.value = e.errores || {}
    errorGuardar.value = e.errores ? '' : e.message
  } finally { guardando.value = false }
}
</script>

<template>
  <div class="page">
    <EstadoVista :cargando="cargando" :error="errorCarga">
      <form class="card form" @submit.prevent="guardar">
        <h1>{{ editando ? 'Editar proyecto' : 'Nuevo proyecto' }}</h1>
        <p v-if="errorGuardar" class="alert err">⚠️ {{ errorGuardar }}</p>
        <div class="field" :class="{ invalid: errores.nombre }"><label>Nombre *</label><input v-model="p.nombre" /><div class="error-text">{{ errores.nombre }}</div></div>
        <div class="field"><label>Descripción</label><textarea v-model="p.descripcion" rows="3"></textarea></div>
        <div class="row">
          <div class="field" :class="{ invalid: errores.fecha_inicio }"><label>Inicio *</label><input v-model="p.fecha_inicio" type="date" /><div class="error-text">{{ errores.fecha_inicio }}</div></div>
          <div class="field" :class="{ invalid: errores.fecha_fin }"><label>Fin *</label><input v-model="p.fecha_fin" type="date" /><div class="error-text">{{ errores.fecha_fin }}</div></div>
        </div>
        <div class="row">
          <div class="field"><label>Estado</label><select v-model="p.estado"><option value="activo">Activo</option><option value="finalizado">Finalizado</option></select></div>
          <div class="field" :class="{ invalid: errores.lider_id }"><label>Líder *</label>
            <select v-model="p.lider_id" :disabled="u.rol === 'lider'"><option value="">Selecciona…</option><option v-for="l in lideres" :key="l.id" :value="l.id">{{ l.nombre }}</option></select>
            <div class="error-text">{{ errores.lider_id }}</div></div>
        </div>
        <div style="display:flex;gap:.5rem;justify-content:flex-end">
          <RouterLink class="btn ghost" to="/proyectos">Cancelar</RouterLink>
          <button class="btn" :disabled="guardando">{{ guardando ? 'Guardando…' : 'Guardar' }}</button>
        </div>
      </form>
    </EstadoVista>
  </div>
</template>
