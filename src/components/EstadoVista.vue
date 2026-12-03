<script setup>
// Muestra carga, error o "sin resultados"; si no, el contenido.
defineProps({ cargando: Boolean, error: String, vacio: Boolean, textoVacio: { type: String, default: 'No hay resultados.' } })
</script>

<template>
  <div v-if="cargando" class="loading"><div class="spinner"></div>Cargando…</div>
  <div v-else-if="error" class="alert err">⚠️ {{ error }}</div>
  <div v-else-if="vacio" class="empty">📭 {{ textoVacio }}</div>
  <slot v-else />
</template>
