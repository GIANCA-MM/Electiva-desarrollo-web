<script setup>
import { ETIQUETAS_ESTADO } from '../constants'
defineProps({ valor: String })
const texto = (v) => ETIQUETAS_ESTADO[v] ?? v
</script>

<template><span class="badge" :class="valor">{{ texto(valor) }}</span></template>
