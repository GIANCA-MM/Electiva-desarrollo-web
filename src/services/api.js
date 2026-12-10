import { reactive } from 'vue'

// Interruptor de demostración (casilla "Simular error" de la barra superior):
// con fallar = true, toda petición salvo el login falla como si el servidor estuviera caído.
export const modo = reactive({ fallar: false })
