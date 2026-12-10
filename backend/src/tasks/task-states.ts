import { EstadoTarea } from '@prisma/client';

export const ESTADOS: EstadoTarea[] = ['pendiente', 'en_progreso', 'en_revision', 'completada'];

// Transiciones válidas: pendiente → en_progreso ⇄ en_revision → completada
export const TRANSICIONES: Record<EstadoTarea, EstadoTarea[]> = {
  pendiente: ['en_progreso'],
  en_progreso: ['pendiente', 'en_revision'],
  en_revision: ['en_progreso', 'completada'],
  completada: [],
};
