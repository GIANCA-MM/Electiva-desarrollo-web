# TaskFlow – Gestión de tareas y proyectos

Aplicación web full stack para organizar proyectos, asignar tareas a integrantes, hacer seguimiento de su avance y consultar responsabilidades. Proyecto final de **Desarrollo de Aplicaciones Web**.

**Autor:** _Nombre Apellido_ · **Curso:** _Desarrollo de Aplicaciones Web_ · **Universidad:** _Universidad del Cauca_

## Tecnologías

| Capa | Tecnología | Motivo |
|---|---|---|
| Frontend | Vue 3 + Vite, Vue Router, Pinia | Componentes reutilizables, reactividad simple, navegación con guardas por rol |
| Backend | NestJS 10 (TypeScript) | Arquitectura modular, validación por DTO, Swagger integrado |
| ORM | Prisma 5 | Esquema legible, migraciones versionadas y cliente tipado |
| Base de datos | PostgreSQL 16 (Docker) | Modelo relacional con integridad referencial; entorno reproducible |
| Autenticación | JWT + bcrypt | Sesión sin estado y contraseñas almacenadas con hash |

## Estructura del repositorio

```
├── backend/     API REST (NestJS + Prisma) y docker-compose.yml de PostgreSQL
├── frontend/    Aplicación cliente (Vue 3)
├── docs/        Diseño: diagrama entidad-relación, endpoints y reglas de negocio
└── README.md
```

## Requisitos

- Node.js 18 o superior y npm
- Docker con `docker compose`
- Git
- Puertos libres: **5432** (PostgreSQL), **3000** (API) y **5173** (frontend)

## Instalación y ejecución

### 1. Clonar

```bash
git clone <URL_DEL_REPOSITORIO>
cd <carpeta_del_repositorio>
```

### 2. Base de datos y backend

```bash
cd backend
cp .env.example .env          # variables de entorno (ver tabla más abajo)
docker compose up -d          # levanta PostgreSQL
npm install
npm run db:deploy             # migraciones + restricciones CHECK + datos iniciales
npm run start:dev             # API en http://localhost:3000/api
```

> Si PostgreSQL acaba de arrancar y `db:deploy` falla por conexión, espera unos segundos y repite.

### 3. Frontend (en otra terminal)

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

### 4. Verificar

- Aplicación: <http://localhost:5173>
- Documentación de la API (Swagger): <http://localhost:3000/api/docs>

## Cuentas de prueba

La contraseña de todas las cuentas es **`Demo1234`** (es solo para pruebas locales).

| Rol | Nombre | Correo |
|---|---|---|
| Administrador | Ana Admin | admin@demo.com |
| Líder de proyecto | Luis Líder | luis@demo.com |
| Líder de proyecto | Laura Líder | laura@demo.com |
| Integrante | Pedro Pérez | pedro@demo.com |
| Integrante | Marta Gómez | marta@demo.com |
| Integrante | Juan Ruiz | juan@demo.com |

## Variables de entorno

**Backend** (`backend/.env`, copiado de `.env.example`; este archivo no se sube al repositorio):

| Variable | Descripción | Ejemplo |
|---|---|---|
| `POSTGRES_USER` | Usuario de PostgreSQL | `taskflow` |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL | `cambia_esta_clave` |
| `POSTGRES_DB` | Nombre de la base de datos | `taskflow` |
| `DATABASE_URL` | Cadena de conexión de Prisma (debe coincidir con las tres anteriores) | `postgresql://taskflow:cambia_esta_clave@localhost:5432/taskflow?schema=public` |
| `JWT_SECRET` | Secreto con el que se firman los tokens | _cadena larga y aleatoria_ |
| `JWT_EXPIRES_IN` | Duración del token | `8h` |
| `PORT` | Puerto de la API | `3000` |
| `FRONTEND_URL` | Origen permitido por CORS | `http://localhost:5173` |

**Frontend** (opcional, `frontend/.env`):

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:3000/api` |

## Comandos útiles (carpeta `backend/`)

| Comando | Acción |
|---|---|
| `npm run db:deploy` | Aplica migraciones, restricciones CHECK y datos iniciales |
| `npm run db:seed` | Restablece los datos de ejemplo (borra los existentes) |
| `npm run db:studio` | Interfaz web para inspeccionar las tablas |
| `docker compose down -v` | Elimina el contenedor **y los datos** (reinicio total; luego repetir `up -d` y `db:deploy`) |
| `docker compose stop` / `start` | Apaga / enciende la base conservando los datos |

## Funcionalidades

- Autenticación con correo y contraseña; sesión con token JWT.
- **Proyectos:** crear, editar, consultar y eliminar, con líder asignado y barra de avance.
- **Integrantes:** añadir y retirar personas de un proyecto.
- **Tareas:** CRUD completo, prioridad, fecha límite, responsable y cambio de estado.
- **Filtros** por texto, estado, prioridad, responsable y fecha límite.
- **Panel** con proyectos activos, tareas pendientes, vencidas, completadas y próximos vencimientos.
- **Historial** de cambios de estado de cada tarea.
- Interfaz adaptable a escritorio y móvil, con estados de carga, vacío, éxito y error.

## Roles y permisos

| Acción | Administrador | Líder | Integrante |
|---|:-:|:-:|:-:|
| Ver proyectos | Todos | Los suyos | Donde participa |
| Crear / eliminar proyectos | ✅ | ❌ | ❌ |
| Editar proyecto, gestionar integrantes y tareas | ✅ | Solo sus proyectos | ❌ |
| Cambiar estado de una tarea | ✅ | En sus proyectos | Solo las asignadas a él |
| Cambiar el líder de un proyecto | ✅ | ❌ | ❌ |

Los permisos se hacen cumplir **en el servidor** (guardas de NestJS); la interfaz solo oculta lo que no corresponde.

## Reglas de negocio (validadas en el servidor)

1. Una tarea pertenece a un proyecto.
2. El responsable de una tarea debe ser integrante de ese proyecto.
3. La fecha límite no puede ser anterior a la de creación; la fecha de fin de un proyecto no puede ser anterior a la de inicio. Además existen restricciones `CHECK` en la base de datos.
4. Transiciones de estado válidas: `pendiente → en_progreso ⇄ en_revision → completada`.
5. Cada cambio de estado queda registrado en el historial (usuario, estado anterior y nuevo, fecha).
6. No se puede retirar al líder de su proyecto ni a un integrante con tareas asignadas.

## API REST

Prefijo `/api`. Documentación interactiva completa en **Swagger** (`/api/docs`). Detalle de reglas y códigos en [`docs/DISENO.md`](docs/DISENO.md).

| Recurso | Endpoints |
|---|---|
| Autenticación | `POST /auth/login` · `GET /auth/me` |
| Usuarios | `GET /users` |
| Proyectos | `GET /projects` · `POST /projects` · `GET/PUT/DELETE /projects/:id` |
| Integrantes | `GET/POST /projects/:id/members` · `DELETE /projects/:id/members/:userId` |
| Tareas | `GET /tasks` (filtros) · `GET/POST /projects/:id/tasks` · `GET/PUT/DELETE /tasks/:id` |
| Estado e historial | `PATCH /tasks/:id/status` · `GET /tasks/:id/history` |

**Códigos de respuesta:** `200/201/204` éxito · `401` sin sesión o credenciales inválidas · `403` sin permiso · `404` recurso inexistente · `409` conflicto de negocio · `422` datos inválidos (con `errores` por campo).

## Modelo de datos

Cinco tablas: `users`, `projects`, `project_members`, `tasks` y `task_history`, con claves primarias y foráneas, enums, índices y restricciones `CHECK`. Diagrama entidad-relación en [`docs/DISENO.md`](docs/DISENO.md); esquema en `backend/prisma/schema.prisma`; migraciones en `backend/prisma/migrations/`.

## Seguridad

- Contraseñas almacenadas con hash (bcrypt); nunca se devuelven en la API.
- Todos los endpoints requieren token JWT, salvo el login.
- Validación de datos en el servidor (DTO con `class-validator`) y en el cliente.
- Credenciales y secretos fuera del repositorio (`.env`); se incluye `.env.example` con valores de ejemplo.
- Las consultas pasan por Prisma (consultas parametrizadas).

## Solución de problemas

| Problema | Solución |
|---|---|
| `port is already allocated` (5432) | Hay otro PostgreSQL en uso: deténlo, o cambia el puerto en `docker-compose.yml` (`"5433:5432"`) y en `DATABASE_URL` |
| `permission denied ... docker.sock` | `sudo usermod -aG docker $USER` y volver a iniciar sesión |
| `Can't reach database server` | La base aún arranca: espera unos segundos y revisa `docker compose ps` |
| `Authentication failed` / `password authentication failed` | La clave de `DATABASE_URL` no coincide con la del volumen: `docker compose down -v` y repetir la instalación |
| `Environment variable not found: DATABASE_URL` | Falta crear `.env` (`cp .env.example .env`) |
| El frontend muestra "No se pudo conectar con el servidor" | El backend no está en ejecución, o `VITE_API_URL` / `FRONTEND_URL` no coinciden con las URLs reales |
