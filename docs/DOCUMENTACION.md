# TaskFlow – Documentación del proyecto

Proyecto final de **Desarrollo de Aplicaciones Web** · Alternativa 1: *Plataforma de gestión de tareas y proyectos*

Este documento describe la solución completa: la **Entrega 1** (frontend con datos simulados) y la **Entrega 2** (solución full stack con API REST y PostgreSQL). Para instalar y ejecutar el proyecto, ver el [README](../README.md); para el diagrama entidad-relación y la tabla completa de endpoints, ver [DISENO.md](DISENO.md).

## Contenido

1. [Descripción y alcance](#1-descripción-y-alcance)
2. [Tecnologías y justificación](#2-tecnologías-y-justificación)
3. [Arquitectura](#3-arquitectura)
4. [Perfiles de usuario y permisos](#4-perfiles-de-usuario-y-permisos)
5. [Funcionalidades y vistas](#5-funcionalidades-y-vistas)
6. [Modelo de datos](#6-modelo-de-datos)
7. [API REST](#7-api-rest)
8. [Reglas de negocio y dónde se validan](#8-reglas-de-negocio-y-dónde-se-validan)
9. [Seguridad](#9-seguridad)
10. [Frontend: organización y manejo de estados](#10-frontend-organización-y-manejo-de-estados)
11. [De la Entrega 1 a la Entrega 2](#11-de-la-entrega-1-a-la-entrega-2)
12. [Pruebas realizadas](#12-pruebas-realizadas)
13. [Decisiones, supuestos y limitaciones](#13-decisiones-supuestos-y-limitaciones)
14. [Trabajo futuro](#14-trabajo-futuro)

---

## 1. Descripción y alcance

TaskFlow permite organizar proyectos, asignar tareas a integrantes, hacer seguimiento de su avance y consultar responsabilidades. Tiene tres perfiles (administrador, líder de proyecto e integrante) con permisos diferenciados.

**Dentro del alcance:** autenticación, gestión de proyectos, integrantes y tareas, filtros, panel de resumen, cambio de estado con transiciones controladas e historial de cambios.

**Fuera del alcance:** notificaciones, comentarios en tareas, tablero Kanban y métricas de productividad (ampliaciones opcionales del enunciado).

## 2. Tecnologías y justificación

| Capa | Tecnología | Justificación |
|---|---|---|
| Frontend | Vue 3, Vite, Vue Router 4, Pinia | Componentes de un solo archivo, reactividad simple, rutas con guardas por rol y estado global mínimo (sesión) |
| Estilos | CSS propio con variables | Sin dependencias; diseño consistente, adaptable y con modo oscuro automático |
| Backend | NestJS 10 (TypeScript) | Arquitectura modular, inyección de dependencias, validación por DTO, guardas y Swagger integrados |
| ORM | Prisma 5 | Esquema declarativo, migraciones versionadas y cliente tipado |
| Base de datos | PostgreSQL 16 en Docker | Modelo relacional con integridad referencial; entorno reproducible con un comando |
| Autenticación | JWT + bcrypt | Sesión sin estado en el servidor; contraseñas almacenadas con hash |
| Documentación de API | Swagger / OpenAPI | Generada desde el código (`/api/docs`), siempre alineada con la implementación |

## 3. Arquitectura

```mermaid
flowchart LR
  U[Navegador<br/>Vue 3] -- "HTTP / JSON<br/>Authorization: Bearer JWT" --> A
  subgraph API [Backend NestJS]
    A[Guardas globales<br/>JWT + Roles] --> P[ValidationPipe<br/>DTO] --> C[Controladores] --> S[Servicios<br/>reglas de negocio] --> PR[Prisma]
    S --> AC[AccessService<br/>ver / gestionar proyecto]
  end
  PR --> DB[(PostgreSQL<br/>Docker)]
```

**Backend** (`backend/src/`), organizado por módulos:

| Módulo | Responsabilidad |
|---|---|
| `auth` | Login, estrategia JWT, guardas (`JwtAuthGuard`, `RolesGuard`) |
| `access` | `AccessService`: decide si un usuario puede ver o gestionar un proyecto (lo usan proyectos y tareas) |
| `users` | Lista de usuarios (sin exponer el hash de contraseña) |
| `projects` | CRUD de proyectos e integrantes |
| `tasks` | CRUD de tareas, cambio de estado, filtros e historial |
| `prisma` | Conexión a la base de datos |
| `common` | Decoradores, mapeo de fechas, errores 422 y filtro de errores de Prisma |

Cada petición pasa por: guarda de autenticación → guarda de roles → validación del cuerpo (DTO) → controlador → servicio (reglas y permisos por proyecto) → Prisma → PostgreSQL.

**Frontend** (`frontend/src/`):

```
assets/       estilos globales
components/   Badge, EstadoVista, TareaItem
router/       rutas y guardas por rol
services/     http.js (capa HTTP) y un servicio por recurso
stores/       estado de sesión (Pinia)
utils/        validaciones, permisos de interfaz y fechas
views/        una vista por pantalla
```

## 4. Perfiles de usuario y permisos

| Acción | Administrador | Líder | Integrante |
|---|:-:|:-:|:-:|
| Ver proyectos | Todos | Los suyos | Donde participa |
| Crear / eliminar proyectos | ✅ | ❌ | ❌ |
| Editar proyecto | ✅ | Sus proyectos | ❌ |
| Cambiar el líder de un proyecto | ✅ | ❌ | ❌ |
| Gestionar integrantes | ✅ | Sus proyectos | ❌ |
| Crear, editar y eliminar tareas | ✅ | Sus proyectos | ❌ |
| Cambiar el estado de una tarea | ✅ | Sus proyectos | Solo las asignadas a él |
| Consultar tareas e historial | Todas | De sus proyectos | De sus proyectos |

Los permisos se **hacen cumplir en el servidor**. La interfaz oculta las acciones no permitidas para mejorar la experiencia, pero no es la barrera de seguridad.

## 5. Funcionalidades y vistas

| Ruta | Vista | Descripción |
|---|---|---|
| `/login` | Inicio de sesión | Correo y contraseña; botones de acceso rápido con las cuentas de prueba |
| `/` | Panel | Proyectos activos, tareas pendientes, vencidas y completadas; próximos vencimientos (14 días) |
| `/proyectos` | Proyectos | Tarjetas con barra de avance, búsqueda y filtro por estado |
| `/proyectos/:id` | Detalle de proyecto | Avance, integrantes (añadir y retirar) y tareas con filtros por texto, estado, prioridad, responsable y fecha; cambio de estado, edición y eliminación |
| `/proyectos/nuevo`, `/proyectos/:id/editar` | Formulario de proyecto | Crear y editar con validaciones |
| `/proyectos/:id/tareas/nueva`, `/tareas/:id/editar` | Formulario de tarea | Crear y editar con validaciones |
| `/mis-tareas` | Mis tareas | Tareas asignadas al usuario, con filtro por estado |
| `/sin-permiso`, 404 | Páginas de error | Acceso denegado y ruta inexistente |

El diseño es adaptable a escritorio y móvil, y contempla los estados de interfaz: carga, sin resultados, confirmación (eliminar), éxito y error.

## 6. Modelo de datos

Cinco tablas (diagrama ER en [DISENO.md](DISENO.md); esquema en `backend/prisma/schema.prisma`):

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `users` | id, nombre, email, password_hash, rol, created_at | `email` único; `rol` ∈ admin, lider, integrante |
| `projects` | id, nombre, descripcion, fecha_inicio, fecha_fin, estado, lider_id | FK a `users` (RESTRICT); `CHECK fecha_fin >= fecha_inicio`; `estado` ∈ activo, finalizado |
| `project_members` | project_id, user_id | PK compuesta; FK a `projects` y `users` (CASCADE) |
| `tasks` | id, project_id, titulo, descripcion, estado, prioridad, responsable_id, fecha_creacion, fecha_limite | FK a `projects` (CASCADE) y `users` (SET NULL); `CHECK fecha_limite >= fecha_creacion`; `CHECK` de título de al menos 3 caracteres |
| `task_history` | id, task_id, user_id, estado_anterior, estado_nuevo, fecha | FK a `tasks` (CASCADE) y `users` (RESTRICT) |

- **Enums:** rol, estado de proyecto, estado de tarea (`pendiente`, `en_progreso`, `en_revision`, `completada`) y prioridad (`baja`, `media`, `alta`).
- **Índices** en claves foráneas, estado y fecha límite de tareas.
- **Migraciones** versionadas en `backend/prisma/migrations/`; las restricciones `CHECK`, que Prisma no puede expresar en su esquema, están en `backend/prisma/checks.sql` (idempotente).
- **Datos iniciales** (`prisma/seed.ts`): 6 usuarios, 3 proyectos, 8 relaciones de integrantes, 10 tareas en los cuatro estados (algunas vencidas, una sin responsable) y 6 entradas de historial.

## 7. API REST

Prefijo `/api`; documentación interactiva en `/api/docs`. Los endpoints están organizados por recursos:

| Recurso | Endpoints |
|---|---|
| Autenticación | `POST /auth/login` · `GET /auth/me` |
| Usuarios | `GET /users` |
| Proyectos | `GET/POST /projects` · `GET/PUT/DELETE /projects/:id` |
| Integrantes | `GET/POST /projects/:id/members` · `DELETE /projects/:id/members/:userId` |
| Tareas | `GET /tasks` · `GET/POST /projects/:id/tasks` · `GET/PUT/DELETE /tasks/:id` |
| Estado e historial | `PATCH /tasks/:id/status` · `GET /tasks/:id/history` |

**Filtros de tareas** (`GET /tasks`): `project_id`, `estado`, `prioridad`, `responsable_id`, `vence_antes`, `texto` y `vencidas`.

**Códigos de respuesta:**

| Código | Uso |
|---|---|
| 200 / 201 / 204 | Éxito / recurso creado / eliminado sin cuerpo |
| 401 | Sin token, token inválido o credenciales incorrectas |
| 403 | Sin permiso para el recurso o la acción |
| 404 | Recurso inexistente |
| 409 | Conflicto de negocio (transición no permitida, integrante duplicado, retirar al líder o a quien tiene tareas) |
| 422 | Datos inválidos, con detalle por campo |

**Ejemplos**

Inicio de sesión:
```http
POST /api/auth/login
{ "email": "admin@demo.com", "password": "Demo1234" }

200 → { "access_token": "<jwt>", "usuario": { "id": 1, "nombre": "Ana Admin", "email": "admin@demo.com", "rol": "admin" } }
```

Datos inválidos (el formulario muestra cada mensaje junto a su campo):
```http
POST /api/projects/1/tasks
{ "titulo": "ab", "prioridad": "media", "fecha_limite": "2026-12-31" }

422 → { "statusCode": 422, "message": "Datos inválidos",
        "errores": { "titulo": "El título debe tener al menos 3 caracteres" } }
```

Transición no permitida:
```http
PATCH /api/tasks/3/status      (la tarea está en "pendiente")
{ "estado": "completada" }

409 → { "statusCode": 409, "message": "Transición no permitida: pendiente → completada" }
```

## 8. Reglas de negocio y dónde se validan

| Regla | Cliente | Servidor | Base de datos |
|---|:-:|:-:|:-:|
| Título de tarea de 3 a 100 caracteres | ✅ | ✅ (DTO) | ✅ (CHECK, mínimo) |
| Fecha límite no anterior a la de creación | ✅ | ✅ (422) | ✅ (CHECK) |
| Fecha de fin no anterior a la de inicio (proyecto) | ✅ | ✅ (422) | ✅ (CHECK) |
| El responsable debe ser integrante del proyecto | ✅ | ✅ (422) | — |
| El líder debe tener rol líder o administrador | ✅ | ✅ (422) | — |
| Transiciones de estado válidas | ✅ | ✅ (409) | — |
| Cada cambio de estado queda en el historial | — | ✅ (transacción) | ✅ (`task_history`) |
| No retirar al líder ni a un integrante con tareas | — | ✅ (409) | — |
| Permisos por rol y por proyecto | ✅ (visual) | ✅ (403) | — |
| Correo de usuario único | — | ✅ | ✅ (UNIQUE) |

Las transiciones válidas son: `pendiente → en_progreso ⇄ en_revision → completada`. El estado de una tarea no se modifica con la edición general, solo mediante `PATCH /tasks/:id/status`, que valida la transición y registra el historial en una misma transacción.

## 9. Seguridad

- **Contraseñas** con hash (bcrypt); el hash nunca se devuelve en la API.
- **Autenticación JWT** con duración configurable (por defecto 8 horas). Todos los endpoints exigen token salvo el login.
- **Autorización** en el servidor: guarda de roles y `AccessService` para los permisos por proyecto. El usuario se consulta en la base en cada petición, de modo que un cambio de rol o la eliminación de una cuenta surten efecto de inmediato.
- **Mensaje único** ante credenciales incorrectas, que no revela si falló el correo o la contraseña.
- **Validación de entrada** con DTO y `class-validator`; los campos no declarados se descartan.
- **Consultas parametrizadas** mediante Prisma.
- **Secretos fuera del repositorio:** `.env` ignorado por git y `.env.example` con valores de ejemplo.
- **CORS** restringido al origen del frontend configurado.

## 10. Frontend: organización y manejo de estados

- **Capa HTTP única (`services/http.js`):** añade el token, interpreta el 204, convierte los errores del servidor en excepciones con `status`, mensaje y `errores` por campo, y ante un 401 cierra la sesión y vuelve al login. Las vistas no usan `fetch` directamente.
- **Servicios por recurso** (`userService`, `projectService`, `taskService`): son el único punto de contacto con la API y envían solo los campos que ésta acepta.
- **Sesión:** el token y el usuario se guardan en `sessionStorage` (se conservan al recargar y se pierden al cerrar la pestaña). Al recargar se valida el token con `GET /auth/me`.
- **Rutas protegidas:** el router redirige al login si no hay sesión y a "Sin permiso" si el rol no corresponde.
- **Componentes reutilizables:** `Badge` (estado y prioridad), `EstadoVista` (carga, error y vacío) y `TareaItem` (tarjeta de tarea con acciones según permisos).
- **Errores en formularios:** el cliente valida primero; si el servidor devuelve 422, muestra cada mensaje en su campo; otros errores (403, 409…) aparecen como aviso dentro del formulario sin perder lo escrito.
- **Interruptor "Simular error":** casilla de la barra superior que hace fallar las peticiones para demostrar el estado de error.

## 11. De la Entrega 1 a la Entrega 2

La Entrega 1 aisló el acceso a datos en servicios con promesas, retardo simulado y códigos de error tipo HTTP, y los JSON tenían la misma estructura que las tablas de PostgreSQL. Por eso la integración consistió en **reemplazar la implementación de los servicios**, sin reescribir las vistas.

| Aspecto | Entrega 1 | Entrega 2 |
|---|---|---|
| Datos | JSON locales en memoria | PostgreSQL, persistentes |
| Acceso a datos | Servicios con datos simulados | Servicios con `fetch` a la API REST |
| Autenticación | Selección de usuario simulada | Login con contraseña y token JWT |
| Permisos | Solo visuales | Aplicados por el servidor (y reflejados en la interfaz) |
| Validaciones | Solo en el cliente | Cliente y servidor, con restricciones en la base |
| Errores | Simulados | Códigos HTTP reales con detalle por campo |
| Historial de estados | No existía | Registrado en `task_history` |

## 12. Pruebas realizadas

**Casos normales:** inicio de sesión con los tres roles; creación y edición de proyectos y tareas; asignación de integrantes; cambio de estado con registro de historial; filtros; persistencia tras recargar la página; creación de la base desde cero con `npm run db:deploy`.

**Casos límite:**

| Caso | Resultado |
|---|---|
| Petición sin token | 401 |
| Credenciales incorrectas | 401, "Credenciales inválidas" |
| Título de 2 caracteres o fecha pasada | 422 con errores por campo |
| Proyecto o tarea inexistente | 404 |
| Integrante intenta crear un proyecto | 403 |
| Integrante consulta un proyecto ajeno | 403 |
| Integrante cambia el estado de una tarea ajena | 403 |
| Pasar una tarea de `pendiente` a `completada` | 409 |
| Asignar una tarea a quien no es integrante del proyecto | 422 |
| Añadir un integrante repetido | 409 |
| Retirar a un integrante con tareas asignadas | 409 |
| Backend apagado | Mensaje de conexión en la interfaz |
| Fecha límite anterior a la de creación directamente en la base | Rechazada por la restricción `CHECK` |

## 13. Decisiones, supuestos y limitaciones

**Decisiones**
- Los campos de la API usan los mismos nombres que las columnas (`project_id`, `fecha_limite`…), lo que simplifica la integración con el frontend.
- Las fechas se manejan como `YYYY-MM-DD` (sin hora), porque el negocio solo requiere fechas.
- La fecha de creación de una tarea la fija el servidor con su hora local, no la base de datos (en UTC), para evitar desfases de día por la noche.
- Eliminar un proyecto elimina en cascada sus integrantes, tareas e historial; solo el administrador puede hacerlo.
- Los filtros del detalle de proyecto se aplican en el cliente sobre las tareas ya cargadas (respuesta inmediata), aunque la API soporta los mismos filtros en el servidor.

**Supuestos y limitaciones**
- Las cuentas de prueba comparten la contraseña de demostración `Demo1234`; es solo para uso local.
- El token se guarda en `sessionStorage`; no hay renovación de token (al expirar se vuelve a iniciar sesión).
- No hay administración de usuarios en la interfaz (alta, baja, cambio de contraseña); los usuarios provienen del seed.
- El historial de estados se registra y puede consultarse en la API, pero no se muestra en la interfaz.
- No hay paginación en los listados; el volumen previsto es pequeño.
- No se incluyen pruebas automatizadas; la verificación fue manual (sección 12).
- `npm run db:seed` borra y recarga los datos de ejemplo, por lo que no debe usarse sobre datos que se quieran conservar.

## 14. Trabajo futuro

Comentarios en tareas, notificaciones internas, tablero Kanban, historial visible en la interfaz, administración de usuarios, paginación, renovación de token, pruebas automatizadas (unitarias y de extremo a extremo) y despliegue completo con Docker Compose (frontend, API y base de datos).
