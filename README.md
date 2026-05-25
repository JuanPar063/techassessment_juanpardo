# 🏖️ Surfer Grill — Booking System

Sistema de gestión de reservas para el restaurante Surfer Grill, Pradomar, Puerto Colombia.

**Proyecto:** Ejercicio técnico Ballast Lane  
**Desarrollador:** Isaías Sánchez (Antigravity AI / FourG Solutions)

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Backend | Node.js 18 + Express + Prisma ORM |
| Base de Datos | PostgreSQL 15 |
| Autenticación | JWT + bcryptjs |
| Frontend | React 18 + Vite + TailwindCSS |
| Tests | Jest + Supertest |
| DevOps | Docker Compose + GitHub Actions |

---

## Setup Local (sin Docker)

### Prerrequisitos
- Node.js 18+
- PostgreSQL 15+ corriendo en localhost:5432

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tu DATABASE_URL
npx prisma migrate dev --name init
node prisma/seed.js         # (opcional) crea admin + mesas de ejemplo
npm run dev
```

API disponible en: `http://localhost:3000`

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App disponible en: `http://localhost:5173`

---

## Setup con Docker

```bash
docker-compose up -d
```

Servicios:
- PostgreSQL: `localhost:5432`
- Backend API: `http://localhost:3000`

Luego inicia el frontend manualmente (ver arriba).

---

## Correr Tests

```bash
cd backend

# Crear BD de test primero
createdb surfer_grill_test  # o via psql

# Migrar
DATABASE_URL=postgresql://postgres:password@localhost:5432/surfer_grill_test npx prisma migrate deploy

# Correr tests
npm test

# Con cobertura
npm test -- --coverage
```

---

## Endpoints Principales

### Auth
```
POST /api/auth/register   { email, password, name, phone }
POST /api/auth/login      { email, password }
GET  /api/auth/me         [requiere token]
```

### Reservas
```
GET  /api/reservations/availability?date=YYYY-MM-DD&people=4
POST /api/reservations    { clientName, clientEmail, clientPhone, reservationDate, numberOfPeople }
GET  /api/reservations    [requiere token]
PATCH /api/reservations/:id  [requiere token]
DELETE /api/reservations/:id [requiere token]
```

### Admin
```
GET /api/tables           [admin]
POST /api/tables          [admin]
GET /api/availability     [público]
PATCH /api/availability/:dayOfWeek [admin]
GET /health
```

---

## Credenciales de Demo

Crear usuario admin ejecutando:

```bash
cd backend
node -e "
const {PrismaClient} = require('@prisma/client');
const bcrypt = require('bcryptjs');
const p = new PrismaClient();
bcrypt.hash('admin123', 10).then(h => p.user.create({data:{email:'admin@surfer.local',password:h,name:'Admin Surfer',phone:'3001234567',role:'admin'}})).then(u => {console.log('Admin creado:', u.email); p.\$disconnect()});
"
```

**Email:** `admin@surfer.local`  
**Password:** `admin123`

---

## Arquitectura

```
Cliente (React SPA)
    ↓ HTTP/REST via Axios
Express API (Node.js)
    ├── Routes → Controllers → Services → Prisma ORM
    └── Middlewares: JWT auth, Joi validation, error handler
        ↓
PostgreSQL (5 tablas: users, reservations, tables, availability, audit_logs)
```

---

## Variables de Entorno

```
DATABASE_URL          URL de conexión PostgreSQL
DATABASE_TEST_URL     URL BD de test (opcional)
JWT_SECRET            Secreto para firmar tokens (mín 32 chars)
JWT_EXPIRY            Expiración del token (default: 7d)
NODE_ENV              development | test | production
PORT                  Puerto del servidor (default: 3000)
CORS_ORIGIN           Origin permitido por CORS
```
