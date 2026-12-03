<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import Badge from './Badge.vue'
import { TRANSICIONES, ETIQUETAS_ESTADO } from '../constants'
import { esVencida } from '../utils/validators'

const props = defineProps({ tarea: Object, responsable: String, proyecto: String, puedeEstado: Boolean, puedeEditar: Boolean })
const emit = defineEmits(['estado', 'eliminar'])
const vencida = computed(() => esVencida(props.tarea))
const opciones = computed(() => TRANSICIONES[props.tarea.estado])
</script>

<template>
  <div class="card task" :class="{ vencida }">
    <div>
      <h3>{{ tarea.titulo }}</h3>
      <div class="muted">{{ tarea.descripcion }}</div>
      <div class="meta">
        <Badge :valor="tarea.estado" /><Badge :valor="tarea.prioridad" />
        <span v-if="vencida" class="badge vencida">Vencida</span>
        <span class="muted">📅 {{ tarea.fecha_limite }}</span>
        <span class="muted">👤 {{ responsable || 'Sin asignar' }}</span>
        <span v-if="proyecto" class="muted">📁 {{ proyecto }}</span>
      </div>
    </div>
    <div class="acts">
      <select v-if="puedeEstado && opciones.length" @change="emit('estado', $event.target.value); $event.target.value = ''">
        <option value="">Mover a…</option>
        <option v-for="o in opciones" :key="o" :value="o">{{ ETIQUETAS_ESTADO[o] }}</option>
      </select>
      <RouterLink v-if="puedeEditar" class="btn sm ghost" :to="`/tareas/${tarea.id}/editar`">Editar</RouterLink>
      <button v-if="puedeEditar" class="btn sm danger" @click="emit('eliminar')">Eliminar</button>
    </div>
  </div>
</template>
