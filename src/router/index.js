import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { publica: true } },
  { path: '/', name: 'dashboard', component: () => import('../views/DashboardView.vue') },
  { path: '/proyectos', name: 'proyectos', component: () => import('../views/ProyectosView.vue') },
  { path: '/proyectos/nuevo', name: 'proyecto-nuevo', component: () => import('../views/ProyectoFormView.vue'), meta: { roles: ['admin'] } },
  { path: '/proyectos/:id', name: 'proyecto-detalle', component: () => import('../views/ProyectoDetalleView.vue') },
  { path: '/proyectos/:id/editar', name: 'proyecto-editar', component: () => import('../views/ProyectoFormView.vue'), meta: { roles: ['admin', 'lider'] } },
  { path: '/proyectos/:id/tareas/nueva', name: 'tarea-nueva', component: () => import('../views/TareaFormView.vue'), meta: { roles: ['admin', 'lider'] } },
  { path: '/tareas/:id/editar', name: 'tarea-editar', component: () => import('../views/TareaFormView.vue'), meta: { roles: ['admin', 'lider'] } },
  { path: '/mis-tareas', name: 'mis-tareas', component: () => import('../views/MisTareasView.vue') },
  { path: '/sin-permiso', name: 'sin-permiso', component: () => import('../views/SinPermisoView.vue') },
  { path: '/:pathMatch(.*)*', name: 'no-encontrada', component: () => import('../views/NoEncontradaView.vue'), meta: { publica: true } },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.publica && !auth.autenticado) return { name: 'login' }
  if (to.meta.roles && !to.meta.roles.includes(auth.usuario.rol)) return { name: 'sin-permiso' }
})

export default router
