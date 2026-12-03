<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { projectService } from '../services/projectService'
import { taskService } from '../services/taskService'
import { userService } from '../services/userService'
import { puedeVerProyecto, puedeEditarProyecto, puedeGestionarTareas, puedeCambiarEstado } from '../utils/permissions'
import { ESTADOS, PRIORIDADES, ETIQUETAS_ESTADO } from '../constants'
import EstadoVista from '../components/EstadoVista.vue'
import TareaItem from '../components/TareaItem.vue'

const route = useRoute(), router = useRouter()
const u = useAuthStore().usuario
const id = Number(route.params.id)
const proyecto = ref(null), tareas = ref([]), usuarios = ref([]), miembros = ref([])
const cargando = ref(true), error = ref(''), msg = ref(''), msgErr = ref('')
const nuevoMiembro = ref('')
const f = reactive({ texto: '', estado: '', prioridad: '', responsable_id: '', vence_antes: '' })

async function cargar() {
  try {
    ;[proyecto.value, usuarios.value, miembros.value, tareas.value] = await Promise.all([
      projectService.obtener(id), userService.listar(), projectService.listarMiembros(id), taskService.listar({ project_id: id }),
    ])
    if (!puedeVerProyecto(u, proyecto.value, miembros.value)) router.replace({ name: 'sin-permiso' })
  } catch (e) { error.value = e.message } finally { cargando.value = false }
}
onMounted(cargar)

const nombre = (uid) => usuarios.value.find((x) => x.id === uid)?.nombre
const equipo = computed(() => usuarios.value.filter((x) => miembros.value.includes(x.id)))
const candidatos = computed(() => usuarios.value.filter((x) => !miembros.value.includes(x.id)))
const lista = computed(() =>
  tareas.value.filter((t) =>
    t.titulo.toLowerCase().includes(f.texto.toLowerCase()) && (!f.estado || t.estado === f.estado) &&
    (!f.prioridad || t.prioridad === f.prioridad) && (!f.responsable_id || t.responsable_id === Number(f.responsable_id)) &&
    (!f.vence_antes || t.fecha_limite <= f.vence_antes)),
)
const avance = computed(() => tareas.value.length ? Math.round((tareas.value.filter((t) => t.estado === 'completada').length / tareas.value.length) * 100) : 0)

async function accion(fn, ok) {
  msg.value = msgErr.value = ''
  try { await fn(); msg.value = ok; await cargar() } catch (e) { msgErr.value = e.message }
}
const mover = (t, e) => accion(() => taskService.cambiarEstado(t.id, e), 'Estado actualizado')
const eliminar = (t) => confirm(`¿Eliminar la tarea "${t.titulo}"?`) && accion(() => taskService.eliminar(t.id), 'Tarea eliminada')
const agregar = () => nuevoMiembro.value && accion(() => projectService.agregarMiembro(id, Number(nuevoMiembro.value)), 'Integrante añadido').then(() => (nuevoMiembro.value = ''))
const quitar = (uid) => accion(() => projectService.quitarMiembro(id, uid), 'Integrante retirado')
</script>

<template>
  <div class="page">
    <EstadoVista :cargando="cargando" :error="error">
      <template v-if="proyecto">
        <div class="page-head">
          <div><RouterLink to="/proyectos" class="muted">← Proyectos</RouterLink><h1>{{ proyecto.nombre }}</h1><span class="muted">{{ proyecto.descripcion }}</span></div>
          <div class="acts" style="display:flex;gap:.5rem">
            <RouterLink v-if="puedeGestionarTareas(u, proyecto)" class="btn" :to="`/proyectos/${id}/tareas/nueva`">+ Nueva tarea</RouterLink>
            <RouterLink v-if="puedeEditarProyecto(u, proyecto)" class="btn ghost" :to="`/proyectos/${id}/editar`">Editar proyecto</RouterLink>
          </div>
        </div>
        <p v-if="msg" class="alert ok">✅ {{ msg }}</p><p v-if="msgErr" class="alert err">⚠️ {{ msgErr }}</p>

        <div class="grid" style="margin-bottom:1.25rem">
          <div class="card"><h2>Avance</h2><div class="progress"><span :style="{ width: avance + '%' }"></span></div><div class="muted">{{ avance }}% · {{ proyecto.fecha_inicio }} → {{ proyecto.fecha_fin }}</div><div class="muted">Líder: {{ nombre(proyecto.lider_id) }}</div></div>
          <div class="card"><h2>Integrantes</h2>
            <div class="chips"><span v-for="m in equipo" :key="m.id" class="chip">{{ m.nombre }}<button v-if="puedeGestionarTareas(u, proyecto) && m.id !== proyecto.lider_id" title="Quitar" @click="quitar(m.id)">×</button></span></div>
            <div v-if="puedeGestionarTareas(u, proyecto)" style="display:flex;gap:.5rem;margin-top:.75rem">
              <select v-model="nuevoMiembro"><option value="">Añadir integrante…</option><option v-for="c in candidatos" :key="c.id" :value="c.id">{{ c.nombre }}</option></select>
              <button class="btn sm" @click="agregar">Añadir</button>
            </div>
          </div>
        </div>

        <h2>Tareas ({{ lista.length }})</h2>
        <div class="filters">
          <input v-model="f.texto" placeholder="Buscar tarea…" />
          <select v-model="f.estado"><option value="">Estado</option><option v-for="e in ESTADOS" :key="e" :value="e">{{ ETIQUETAS_ESTADO[e] }}</option></select>
          <select v-model="f.prioridad"><option value="">Prioridad</option><option v-for="p in PRIORIDADES" :key="p" :value="p">{{ p }}</option></select>
          <select v-model="f.responsable_id"><option value="">Responsable</option><option v-for="m in equipo" :key="m.id" :value="m.id">{{ m.nombre }}</option></select>
          <input v-model="f.vence_antes" type="date" title="Vence antes de" />
        </div>
        <EstadoVista :vacio="!lista.length" texto-vacio="No hay tareas que coincidan con los filtros.">
          <TareaItem v-for="t in lista" :key="t.id" :tarea="t" :responsable="nombre(t.responsable_id)"
            :puede-estado="puedeCambiarEstado(u, proyecto, t)" :puede-editar="puedeGestionarTareas(u, proyecto)"
            @estado="mover(t, $event)" @eliminar="eliminar(t)" />
        </EstadoVista>
      </template>
    </EstadoVista>
  </div>
</template>
