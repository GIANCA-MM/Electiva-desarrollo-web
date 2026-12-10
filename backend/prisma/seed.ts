import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const d = (s: string) => new Date(`${s}T00:00:00.000Z`);
const CLAVE_DEMO = 'Demo1234'; // contraseña de las cuentas de prueba (no es una clave real)

async function main() {
  await prisma.taskHistory.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const password_hash = await bcrypt.hash(CLAVE_DEMO, 10);

  await prisma.user.createMany({
    data: [
      { id: 1, nombre: 'Ana Admin', email: 'admin@demo.com', rol: 'admin', password_hash },
      { id: 2, nombre: 'Luis Líder', email: 'luis@demo.com', rol: 'lider', password_hash },
      { id: 3, nombre: 'Laura Líder', email: 'laura@demo.com', rol: 'lider', password_hash },
      { id: 4, nombre: 'Pedro Pérez', email: 'pedro@demo.com', rol: 'integrante', password_hash },
      { id: 5, nombre: 'Marta Gómez', email: 'marta@demo.com', rol: 'integrante', password_hash },
      { id: 6, nombre: 'Juan Ruiz', email: 'juan@demo.com', rol: 'integrante', password_hash },
    ],
  });

  await prisma.project.createMany({
    data: [
      { id: 1, nombre: 'Sitio web institucional', descripcion: 'Rediseño del sitio de la facultad.', fecha_inicio: d('2026-10-01'), fecha_fin: d('2026-12-20'), estado: 'activo', lider_id: 2 },
      { id: 2, nombre: 'App de inventario', descripcion: 'Control de inventario de laboratorio.', fecha_inicio: d('2026-09-15'), fecha_fin: d('2027-01-30'), estado: 'activo', lider_id: 3 },
      { id: 3, nombre: 'Migración de servidores', descripcion: 'Traslado de servicios a la nube.', fecha_inicio: d('2026-06-01'), fecha_fin: d('2026-10-30'), estado: 'finalizado', lider_id: 2 },
    ],
  });

  await prisma.projectMember.createMany({
    data: [
      { project_id: 1, user_id: 2 }, { project_id: 1, user_id: 4 }, { project_id: 1, user_id: 5 },
      { project_id: 2, user_id: 3 }, { project_id: 2, user_id: 5 }, { project_id: 2, user_id: 6 },
      { project_id: 3, user_id: 2 }, { project_id: 3, user_id: 4 },
    ],
  });

  const t = (id: number, project_id: number, titulo: string, descripcion: string, estado: any, prioridad: any, responsable_id: number | null, creada: string, limite: string) =>
    ({ id, project_id, titulo, descripcion, estado, prioridad, responsable_id, fecha_creacion: d(creada), fecha_limite: d(limite) });

  await prisma.task.createMany({
    data: [
      t(1, 1, 'Diseñar maqueta de inicio', 'Wireframes de la página principal.', 'completada', 'alta', 5, '2026-10-02', '2026-10-15'),
      t(2, 1, 'Implementar menú de navegación', 'Menú responsive.', 'en_progreso', 'media', 4, '2026-10-10', '2026-11-18'),
      t(3, 1, 'Redactar contenidos', 'Textos de secciones principales.', 'pendiente', 'baja', 5, '2026-10-12', '2026-12-05'),
      t(4, 1, 'Formulario de contacto', 'Con validaciones.', 'en_revision', 'media', 4, '2026-10-20', '2026-11-25'),
      t(5, 1, 'Optimizar imágenes', 'Reducir peso de assets.', 'pendiente', 'baja', null, '2026-11-01', '2026-12-10'),
      t(6, 2, 'Modelar base de datos', 'Diagrama ER del inventario.', 'completada', 'alta', 6, '2026-09-16', '2026-09-30'),
      t(7, 2, 'Pantalla de ingreso de equipos', 'Formulario de alta de equipos.', 'en_progreso', 'alta', 5, '2026-10-05', '2026-11-15'),
      t(8, 2, 'Reporte de existencias', 'Listado con filtros y exportación.', 'pendiente', 'media', 6, '2026-11-02', '2026-12-15'),
      t(9, 2, 'Pruebas de usabilidad', 'Con 5 usuarios.', 'pendiente', 'baja', 5, '2026-11-10', '2027-01-15'),
      t(10, 3, 'Inventario de servicios', 'Listar servicios a migrar.', 'completada', 'media', 4, '2026-06-02', '2026-06-20'),
    ],
  });

  await prisma.taskHistory.createMany({
    data: [
      { task_id: 1, user_id: 5, estado_anterior: 'pendiente', estado_nuevo: 'en_progreso', fecha: new Date('2026-10-03T10:00:00Z') },
      { task_id: 1, user_id: 2, estado_anterior: 'en_progreso', estado_nuevo: 'en_revision', fecha: new Date('2026-10-12T15:00:00Z') },
      { task_id: 1, user_id: 2, estado_anterior: 'en_revision', estado_nuevo: 'completada', fecha: new Date('2026-10-14T09:30:00Z') },
      { task_id: 2, user_id: 4, estado_anterior: 'pendiente', estado_nuevo: 'en_progreso', fecha: new Date('2026-10-15T11:00:00Z') },
      { task_id: 4, user_id: 4, estado_anterior: 'en_progreso', estado_nuevo: 'en_revision', fecha: new Date('2026-11-20T16:00:00Z') },
      { task_id: 7, user_id: 5, estado_anterior: 'pendiente', estado_nuevo: 'en_progreso', fecha: new Date('2026-10-10T08:00:00Z') },
    ],
  });

  // Como se insertaron ids explícitos, se sincronizan las secuencias.
  for (const tabla of ['users', 'projects', 'tasks']) {
    await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('${tabla}','id'), (SELECT MAX(id) FROM ${tabla}))`);
  }
  console.log('Datos iniciales cargados. Contraseña de las cuentas de prueba:', CLAVE_DEMO);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
