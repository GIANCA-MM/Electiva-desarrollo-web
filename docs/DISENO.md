# Diseño de la solución – TaskFlow (Entrega 2)

## 1. Diagrama entidad-relación
```mermaid
erDiagram
  users ||--o{ projects : "lidera"
  users ||--o{ project_members : "participa"
  projects ||--o{ project_members : "tiene"
  projects ||--o{ tasks : "contiene"
  users ||--o{ tasks : "es responsable"
  tasks ||--o{ task_history : "registra"
  users ||--o{ task_history : "realiza"

  users {
    int id PK
    string nombre
    string email UK
    string password_hash
    enum rol "admin | lider | integrante"
    timestamp created_at
  }
  projects {
    int id PK
    string nombre
    string descripcion
    date fecha_inicio
    date fecha_fin "CHECK >= fecha_inicio"
    enum estado "activo | finalizado"
    int lider_id FK
  }
  project_members {
    int project_id PK,FK
    int user_id PK,FK
  }
  tasks {
    int id PK
    int project_id FK
    string titulo "CHECK min 3 caracteres"
    string descripcion
    enum estado "pendiente | en_progreso | en_revision | completada"
    enum prioridad "baja | media | alta"
    int responsable_id FK "nullable"
    date fecha_creacion
    date fecha_limite "CHECK >= fecha_creacion"
  }
  task_history {
    int id PK
    int task_id FK
    int user_id FK
    enum estado_anterior
    enum estado_nuevo
    timestamp fecha
  }
```

**Integridad:** claves foráneas con `ON DELETE` definido (CASCADE en miembros y tareas de un proyecto; SET NULL en el responsable de una tarea; RESTRICT en el líder de un proyecto), `email` único, restricciones CHECK de fechas y título, e índices en claves foráneas, estado y fecha límite.

## 2. Endpoints
Prefijo `/api`. Todos requieren `Authorization: Bearer <token>` salvo el login.

| Método | Ruta | Descripción | Roles |
|---|---|---|---|
| POST | /auth/login | Inicia sesión; devuelve `access_token` y `usuario` | público |
| GET | /auth/me | Usuario autenticado | todos |
| GET | /users | Lista de usuarios (para selectores) | todos |
| GET | /projects | Proyectos visibles para el usuario | todos |
| POST | /projects | Crea un proyecto | admin |
| GET | /projects/:id | Detalle de un proyecto | miembros, líder, admin |
| PUT | /projects/:id | Edita un proyecto | admin, líder del proyecto |
| DELETE | /projects/:id | Elimina un proyecto | admin |
| GET | /projects/:id/members | Integrantes (devuelve usuarios) | miembros, líder, admin |
| POST | /projects/:id/members | Añade un integrante `{ user_id }` | admin, líder del proyecto |
| DELETE | /projects/:id/members/:userId | Retira un integrante | admin, líder del proyecto |
| GET | /tasks | Tareas visibles; filtros `project_id, estado, prioridad, responsable_id, vence_antes, texto, vencidas` | todos |
| GET | /projects/:id/tasks | Tareas de un proyecto | miembros, líder, admin |
| POST | /projects/:id/tasks | Crea una tarea | admin, líder del proyecto |
| GET | /tasks/:id | Detalle de una tarea | quien vea el proyecto |
| PUT | /tasks/:id | Edita una tarea | admin, líder del proyecto |
| PATCH | /tasks/:id/status | Cambia el estado `{ estado }` | admin, líder; integrante solo si es el responsable |
| DELETE | /tasks/:id | Elimina una tarea | admin, líder del proyecto |
| GET | /tasks/:id/history | Historial de cambios de estado | quien vea el proyecto |

## 3. Reglas de negocio (se validan en el servidor)
1. Una tarea pertenece a un proyecto.
2. El responsable de una tarea debe ser integrante del proyecto → 422.
3. `fecha_limite` no puede ser anterior a `fecha_creacion`; `fecha_fin` no puede ser anterior a `fecha_inicio` → 422 (y CHECK en la base).
4. Transiciones de estado válidas: pendiente → en_progreso ⇄ en_revision → completada. Cualquier otra → 409.
5. Cada cambio de estado se registra en `task_history` (usuario, estado anterior y nuevo, fecha).
6. No se puede retirar al líder de su proyecto ni a un integrante con tareas asignadas → 409.
7. Un integrante solo cambia el estado de sus propias tareas; solo el admin crea proyectos → 403.

## 4. Códigos HTTP
| Código | Uso |
|---|---|
| 200 / 201 / 204 | Éxito / creado / eliminado sin cuerpo |
| 401 | Sin token, token inválido o credenciales incorrectas |
| 403 | Sin permiso para el recurso o la acción |
| 404 | Recurso inexistente |
| 409 | Conflicto de negocio (transición inválida, miembro duplicado) |
| 422 | Datos inválidos; cuerpo `{ statusCode, message, errores: { campo: "mensaje" } }` |

## 5. Contrato con el frontend
- Los nombres de campo de la API coinciden con los de los JSON simulados (`project_id`, `fecha_limite`, `responsable_id`…).
- Las fechas se devuelven como `YYYY-MM-DD`.
- `GET /projects/:id/members` devuelve usuarios; el servicio del frontend los convierte a ids con `.map(u => u.id)`.
- Los errores 422 incluyen `errores` por campo, igual que las validaciones del cliente.
