# TaskFlow – Backend (NestJS + Prisma + PostgreSQL)

## Requisitos
Node.js 18+, npm y Docker (con `docker compose`).

## Puesta en marcha
```bash
cd backend
cp .env.example .env            # ajusta las claves si quieres
docker compose up -d            # PostgreSQL en el puerto 5432
npm install
npx prisma migrate dev --name init   # PRIMERA VEZ: crea las tablas y la carpeta prisma/migrations
npm run db:checks               # restricciones CHECK (fechas coherentes, título mínimo)
npm run db:seed                 # datos iniciales
npm run start:dev               # API en http://localhost:3000/api
```
Swagger: http://localhost:3000/api/docs

Quien clone el repositorio (con `prisma/migrations` ya incluida) solo necesita:
```bash
docker compose up -d && npm install && npm run db:deploy && npm run start:dev
```

## Cuentas de prueba (contraseña de todas: `Demo1234`)
| Rol | Correo |
|---|---|
| Administrador | admin@demo.com |
| Líder | luis@demo.com, laura@demo.com |
| Integrante | pedro@demo.com, marta@demo.com, juan@demo.com |

## Comandos útiles
| Comando | Acción |
|---|---|
| `npm run db:studio` | Interfaz web para ver las tablas |
| `npx prisma migrate reset --force && npm run db:checks` | Reinicia la base (borra todo y vuelve a sembrar) |
| `docker compose down -v` | Elimina el contenedor y los datos |
