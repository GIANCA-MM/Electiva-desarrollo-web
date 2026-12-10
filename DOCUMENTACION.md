# TaskFlow – Plataforma de gestión de tareas y proyectos
## Documentación de la Entrega 1 (Frontend)

## 1. Descripción del proyecto
Aplicación web para organizar proyectos, asignar tareas a integrantes, hacer seguimiento de su avance y consultar responsabilidades. En esta entrega se construye solo el cliente (frontend) con datos simulados; el backend (API REST) y PostgreSQL se integran en la Entrega 2.

## 2. Tecnologías y justificación
| Capa | Elección | Justificación |
|---|---|---|
| Frontend | Vue 3 + Vite | Reactividad simple, componentes de un solo archivo y arranque rápido. |
| Navegación | Vue Router 4 | Rutas por vista y guardas de acceso por rol. |
| Estado | Pinia | Estado global mínimo (usuario en sesión). |
| Estilos | CSS propio con variables | Sin dependencias; diseño consistente, responsive y con modo oscuro. |
| Backend (Entrega 2) | _por definir_ | — |
| Base de datos (Entrega 2) | PostgreSQL | Requisito de la asignatura. |

## 3. Perfiles de usuario
| Perfil | Puede |
|---|---|
| Administrador | Ver todos los proyectos; crear/editar proyectos; crear, editar y eliminar tareas; gestionar integrantes; cambiar estados. |
| Líder de proyecto | Ver y editar sus proyectos; gestionar tareas e integrantes de sus proyectos; cambiar estados. |
| Integrante | Ver los proyectos donde participa; ver sus tareas; cambiar el estado de las tareas que tiene asignadas. |

## 4. Vistas implementadas
| Ruta | Vista | Descripción |
|---|---|---|
| /login | Login simulado | Acceso por correo o con botones de usuarios de prueba. |
| / | Panel | Estadísticas (proyectos activos, pendientes, vencidas, completadas) y próximos vencimientos. |
| /proyectos | Proyectos | Tarjetas con avance, búsqueda y filtro por estado. |
| /proyectos/:id | Detalle de proyecto | Avance, integrantes (añadir/quitar), tareas con filtros y cambio de estado. |
| /proyectos/nuevo, /proyectos/:id/editar | Formulario de proyecto | Crear y editar con validaciones. |
| /proyectos/:id/tareas/nueva, /tareas/:id/editar | Formulario de tarea | Crear y editar con validaciones. |
| /mis-tareas | Mis tareas | Tareas asignadas al usuario, con filtro por estado. |
| /sin-permiso, 404 | Páginas de error | Acceso denegado y ruta inexistente. |

## 5. Funcionalidades
- Navegación entre vistas con control de acceso por rol (visual).
- Formularios con validación de campos y mensajes junto a cada campo.
- Búsqueda y filtros de tareas por texto, estado, prioridad, responsable y fecha límite.
- Asignación de integrantes a un proyecto y de responsable a una tarea.
- Cambio de estado con transiciones válidas.
- Estados de interfaz: carga, sin resultados, confirmación (eliminar) y mensajes de éxito/error.
- Diseño adaptable a escritorio y móvil.

## 6. Validaciones y reglas
- Título de tarea: obligatorio, 3–100 caracteres.
- Fecha límite obligatoria y no anterior a la fecha de creación.
- Responsable de una tarea: solo integrantes del proyecto.
- Proyecto: nombre mínimo 3 caracteres; fecha de fin no anterior a la de inicio; líder obligatorio.
- Transiciones de estado: Pendiente → En progreso ⇄ En revisión → Completada (Completada es final; Pendiente solo avanza a En progreso).

## 7. Arquitectura del frontend
```
src/
├── assets/style.css      estilos globales
├── components/           Badge, EstadoVista, TareaItem
├── constants.js          roles, estados, prioridades, transiciones
├── data/                 JSON simulados (misma forma que las tablas previstas)
├── router/               rutas y guardas por rol
├── services/             capa de acceso a datos (simulada)
├── stores/               estado global (usuario)
├── utils/                validaciones, permisos, utilidades
└── views/                una vista por pantalla
```
Las vistas **nunca leen los JSON directamente**: usan los servicios (`userService`, `projectService`, `taskService`), que devuelven promesas con retardo simulado. En la Entrega 2 solo se reemplaza la implementación de los servicios por llamadas HTTP a la API.

## 8. Datos simulados
Archivos en `src/data/`, con la estructura prevista del modelo relacional:
- **users** (6): 1 administrador, 2 líderes, 3 integrantes.
- **projects** (3): 2 activos y 1 finalizado.
- **project_members** (8 relaciones).
- **tasks** (10): en los cuatro estados, con prioridades variadas, algunas vencidas, una sin responsable y otras próximas a vencer.

Usuarios de prueba (sin contraseña): admin@demo.com, luis@demo.com, laura@demo.com, pedro@demo.com, marta@demo.com, juan@demo.com.

## 9. Supuestos
- No hay backend ni persistencia real: los cambios se guardan en memoria y se pierden al recargar. Solo la sesión se conserva (sessionStorage).
- El login es simulado (solo correo, sin contraseña); la autorización real se implementará en el backend.
- Los permisos de la interfaz son visuales; el servidor los hará cumplir en la Entrega 2.
- Los nombres de campos coinciden con las columnas previstas de PostgreSQL para facilitar la integración.
- Historial de cambios y comentarios de tareas (opcionales) quedan para la Entrega 2.

## 10. Modelo de datos previsto (para la Entrega 2)
users(id, nombre, email, rol) · projects(id, nombre, descripcion, fecha_inicio, fecha_fin, estado, lider_id) · project_members(project_id, user_id) · tasks(id, project_id, titulo, descripcion, estado, prioridad, responsable_id, fecha_creacion, fecha_limite) · task_history y task_comments (opcionales).
