# 🏄‍♂️ Manual de Desarrollo y Uso — Surfer Grill Booking

¡Hola! Este manual ha sido redactado con el propósito de guiar a los desarrolladores y colaboradores (como tu compañero) en el entendimiento, ejecución, extensión y pruebas del sistema de reservas de **Surfer Grill**.

Este repositorio ha sido inicializado desde cero (`git init`) con un historial de commits limpio, secuencial y descriptivo, que cuenta la historia completa del desarrollo del sistema de manera profesional y ergonómica.

---

## 📋 1. Estructura e Historial de Commits

El repositorio cuenta con 11 commits organizados lógicamente bajo la convención de **Conventional Commits**. A continuación se detalla la secuencia de cambios y el propósito de cada uno:

1. **`chore: project scaffold — monorepo structure with backend and frontend folders`**
   - Inicializa el directorio de trabajo con la estructura base monorepo.
   - Crea archivos de configuración globales (`docker-compose.yml`, `.gitignore`, `README.md`).

2. **`feat(backend): Prisma schema with User, Reservation, Table and Availability models`**
   - Define el modelado relacional de datos usando Prisma ORM.
   - Tablas principales: `users`, `reservations`, `tables`, `availability`, y `audit_logs` (historial).
   - Genera los índices de base de datos adecuados para consultas óptimas por fecha, email y rol.

3. **`feat(backend): auth middleware, error handler and input validators`**
   - Implementa middlewares core de Express: `authMiddleware` (validación JWT), `requireAdmin`, y `optionalAuth` (permite lecturas/creaciones mixtas).
   - Desarrolla el middleware ergonómico de manejo de errores global (captura errores de BD Prisma y los formatea a respuestas JSON limpias).
   - Añade validaciones robustas con Joi para registros, inicio de sesión y reservas.

4. **`feat(backend): business logic layer — auth, availability, reservation and table services`**
   - Implementa la capa de servicios desacoplada para mantener limpia la lógica de Express.
   - `availabilityService.js`: Motor inteligente de disponibilidad (genera slots cada 30 min y valida capacidad de mesas respetando solapamientos de 90 minutos y un buffer de 30 minutos).
   - **✨ Fix de Autoconflicto:** Incluye soporte para ignorar el ID de la propia reserva en actualizaciones (`excludeReservationId`), permitiendo a clientes modificar la cantidad de personas o su horario sin que el sistema bloquee la petición al colisionar con su propio registro anterior.
   - `authService.js`, `reservationService.js`, `tableService.js`: Servicios para operaciones de usuarios, reservas y mesas respectivamente.

5. **`feat(backend): REST API — controllers and routes for all resources`**
   - Implementa los controladores HTTP correspondientes mapeados a las rutas `/api/auth`, `/api/reservations`, `/api/tables` y `/api/availability`.
   - Incorpora políticas de acceso basadas en roles para operaciones sensibles.

6. **`test(backend): 28 integration and unit tests covering core business rules`**
   - Incorpora una suite completa de pruebas unitarias y de integración usando **Jest** y **Supertest**.
   - Cubre autenticación, validación de inputs, flujos de reserva (con y sin auth), control de disponibilidad, autoconflicto de modificación, y borrado lógico.

7. **`feat(frontend): React 18 + Vite foundation — store, API client and hooks`**
   - Configura la base SPA en React 18 con Vite, TailwindCSS, React Router v6 y Zustand.
   - Desarrolla el cliente de API con Axios pre-configurado para adjuntar cabeceras JWT de forma automática.
   - Define los hooks de estado global `useAuth` y `useReservations`.

8. **`feat(frontend): stitch-style styling and core shared UI components`**
   - Configura una estética premium llamada **"Stitch style"** en `index.css` basada en HSL, tipografías personalizadas (Google Fonts: Outfit y Playfair Display), sombras premium y bordes finos de costura.
   - Componentes comunes: `Navbar` (vidrio esmerilado translúcido con enlaces activos dinámicos), `LoadingSpinner` y `SunLogo` interactivo.

9. **`feat(frontend): high-fidelity views — home, booking, reservations, admin and auth`**
   - `HomePage`: Hero inmersivo con video de fondo de olas de Pradomar, Bento Grid con ventajas clave del restaurante.
   - `BookPage`: Flujo interactivo de reserva que consulta horarios en tiempo real basándose en la fecha seleccionada y genera un boleto físico ("Ticket style") en pantalla al confirmar.
   - `MyReservationsPage`: Tablero de reservas del usuario con tarjetas de colores según estado y un modal interactivo para modificar fecha, hora o personas directamente.
   - `AdminPage`: **Panel Bento de Administración ergonómico** para camareros y administradores. Muestra contadores de reservas totales/hoy/pendientes, listado completo con acciones inmediatas, panel lateral con el estado en vivo de todas las mesas (Interior y Terraza), formulario para agregar mesas nuevas e interfaz para actualizar horarios de disponibilidad semanal.
   - `LoginPage`: Vista de autenticación premium.

10. **`chore(ops): docker container and GitHub Actions CI configuration`**
    - Crea la infraestructura de empaquetado Docker con `Dockerfile` en el backend.
    - Configura GitHub Actions para ejecutar la suite de pruebas del backend en cada push, levantando PostgreSQL dinámicamente como servicio en la nube.

11. **`docs(agentic): add AI-developer collaboration workflow report`**
    - Añade `AGENTIC.md` reportando prompts claves, enfoque, y la justificación técnica de la arquitectura bajo criterios de la pasantía.

---

## 🚀 2. Guía de Ejecución Local (Paso a Paso)

El sistema monorepo está diseñado para ser levantado de forma muy simple y veloz.

### Prerrequisitos
- Node.js versión 18 o superior.
- Una base de datos PostgreSQL activa.

### Paso 1: Configurar Variables de Entorno del Backend
1. Entra a la carpeta del servidor:
   ```bash
   cd backend
   ```
2. Copia el archivo de ejemplo a tu archivo activo:
   ```bash
   cp .env.example .env
   ```
3. Edita el `.env` y configura tu variable `DATABASE_URL` y tu `JWT_SECRET`. Por ejemplo:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/surfer_grill"
   JWT_SECRET="un_secreto_super_seguro_de_32_caracteres_minimo"
   PORT=3000
   ```

### Paso 2: Ejecutar Migraciones e Inicializar la Base de Datos
Prisma construirá la estructura exacta de las tablas. Ejecuta en la terminal del backend:
```bash
# 1. Aplicar las migraciones
npx prisma migrate dev --name init

# 2. (Opcional pero Recomendado) Sembrar la base de datos
# Esto creará las 10 mesas iniciales (Interior/Terraza) y el usuario Administrador por defecto
node prisma/seed.js
```

### Paso 3: Encender el Servidor del Backend
Levanta el servidor Express:
```bash
npm run dev
```
El servidor backend se ejecutará en: `http://localhost:3000`

---

### Paso 4: Levantar el Servidor del Frontend
Abre otra pestaña de tu terminal y sigue los siguientes pasos:
```bash
cd frontend
npm install
cp .env.example .env
```
Para permitir probar el sitio en **dispositivos móviles** conectados a la misma red WiFi, debemos exponer el servidor de Vite usando la bandera `--host`:
```bash
npm run dev -- --host
```
Vite te mostrará en la terminal dos direcciones:
- **Local:** `http://localhost:5173` (Para tu navegador en la computadora)
- **Network:** `http://192.168.X.X:5173` (Abre esta URL en el navegador de tu **celular** para validar que el diseño responsivo se ve perfecto)

---

## 🔑 3. Credenciales de Prueba

Para ingresar al **Panel de Administración** (`/admin`), puedes usar la cuenta de administrador que se genera por defecto en el comando de semillas (`node prisma/seed.js`):

- **Email:** `admin@surfer.local`
- **Contraseña:** `admin123`

---

## 🧪 4. Ejecución de la Suite de Pruebas

Para validar que las reglas de negocio (incluyendo el sistema de solapamientos y la prevención de autoconflicto en modificaciones) funcionan perfectamente:

1. Asegúrate de tener una base de datos de test creada en tu PostgreSQL local llamada `surfer_grill_test`.
2. En la terminal de la carpeta `backend`, ejecuta:
   ```bash
   # Configura DATABASE_URL apuntando a la BD de pruebas y ejecuta las migraciones
   DATABASE_URL="postgresql://postgres:password@localhost:5432/surfer_grill_test" npx prisma migrate deploy

   # Ejecuta Jest
   npm test
   ```
Verás que los **28 tests pasan al 100%**, lo cual garantiza la máxima estabilidad operativa antes de desplegar.

---

¡Disfruta desarrollando en **Surfer Grill Booking**! Si tienes cualquier duda sobre la lógica de solapamientos o la base de datos relacional, todo está modularizado limpiamente bajo `backend/src/services/` y `frontend/src/pages/`. 🌊🏖️
