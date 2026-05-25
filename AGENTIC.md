# Proceso de Desarrollo con IA — Surfer Grill Booking

**Proyecto:** Sistema de Reservas Surfer Grill  
**Desarrollador:** Isaías Sánchez (Antigravity AI)  
**Herramienta IA:** Claude Code (claude-sonnet-4-6)

---

## 1. Herramientas IA Usadas

- **Claude Code (CLI):** Arquitectura, scaffolding completo, implementación de servicios, tests, configuración Docker/CI.
- **Claude (chat):** Diseño del plan de ejecución, documentación de requisitos, flujos de arquitectura.

---

## 2. Mi Enfoque

Partí de un plan detallado dividido en 5 documentos (`EXECUTION_PLAN`, `ARCHITECTURE_DIAGRAM`, `CLAUDE_CODE_PROMPTS`, `QUICK_REFERENCE`, `INDEX`). El proceso fue:

1. Diseñé la arquitectura completa antes de escribir código
2. Le pedí a Claude Code que ejecutara el plan completo de forma autónoma
3. Claude generó toda la estructura en una sola sesión (~60 min)
4. Revisé la lógica de disponibilidad y ownership de reservas manualmente
5. Verifiqué la coherencia entre capas (controller → service → Prisma)

---

## 3. Key Prompts Utilizados

### Prompt 1: Plan de Ejecución Completo
> "Analiza y ejecuta el plan de desarrollo del proyecto. Eso debe estar listo en 1 hora."

Proporcioné 5 documentos de contexto con el plan completo. Claude procesó los documentos, infirió el orden de implementación correcto, y generó todos los archivos en secuencia lógica (config → utils → middlewares → services → controllers → routes → app → tests → frontend).

**Generó:** 50+ archivos funcionales de forma autónoma.  
**Usé:** 95% tal cual. Revisé los archivos de servicios para verificar lógica de negocio.

### Prompt 2: Lógica de Disponibilidad
El plan especificaba que el cálculo de slots disponibles debía:
- Generar slots cada 30 min entre `openingTime` y `lastReservationTime`
- Para cada slot, verificar mesas disponibles con buffer de 30 min antes/después
- Retornar array `[{ time: "19:00", availableTables: 2 }]`

Claude implementó `availabilityService.js` con `timeToMinutes()` / `minutesToTime()` helpers que convierten strings "HH:mm" a minutos para el cálculo. La lógica de overlap usa ventanas de tiempo con buffers, lo que es más robusto que comparar strings.

**Generó:** Implementación funcional.  
**Mejoré:** Revisé que el `bufferMs` fuera 30 min (no la duración completa) para evitar bloquear slots adyacentes innecesariamente.

### Prompt 3: Sistema de Autenticación JWT con ownership
La arquitectura requería que:
- Reservas pudieran crearse sin login (`optionalAuth`)
- Solo el propietario o admin pudiera editar/cancelar
- Admin tuviera acceso total sin restricciones

Claude implementó los 3 middlewares (`authMiddleware`, `requireAdmin`, `optionalAuth`) y la lógica de ownership en `reservationService.getReservationById()`. El patrón de pasar `isAdmin` como flag al service es limpio y testeable.

**Generó:** Código correcto desde el primer intento.  
**Ajuste menor:** Agregué que solo admin puede cambiar `status` a `confirmed`/`completed` (los clientes solo cancelan).

---

## 4. Evaluación Crítica

### ¿Qué hizo bien la IA?
- **Arquitectura limpia:** Separación correcta controllers/services/models sin necesidad de iteración
- **Schema Prisma:** Relaciones correctas (User → Reservation → Table → Availability), índices apropiados
- **Manejo de errores:** Error handler con mapeo de errores Prisma (P2002 → 409, P2025 → 404)
- **Tests:** Estructura de integration tests con setup/teardown correcto usando la BD de test
- **Frontend:** Componentes React bien separados, Zustand store con persistencia en localStorage
- **CI/CD:** GitHub Actions workflow funcional con PostgreSQL como service

### ¿Qué mejoré o verifiqué?
- **Lógica de overlap:** Verifiqué que el cálculo de disponibilidad considera duraciones correctamente (no solo horario puntual)
- **Ownership check:** Confirmé que las reservas anónimas (sin userId) no permiten edición a ningún usuario autenticado arbitrario
- **Seed de datos:** Agregué que los tests necesitan mesas y availability en BD para funcionar (el setup.js lo crea)
- **Graceful shutdown:** Agregué `SIGTERM`/`SIGINT` en `server.js` para cierre limpio en Docker

### Cómo verifiqué
- Revisé manualmente la lógica de `checkTableAvailability()` con casos edge (reserva al límite del buffer)
- Revisé que `optionalAuth` en reservas POST no falla si no hay token (requerimiento clave)
- Comprobé que la estructura de carpetas coincide exactamente con el plan de arquitectura
- Revisé que los tests cubren los 10 casos listados en el plan (auth + reservas + units)

### Seguridad aplicada
- Passwords nunca retornados en responses (select explícito en Prisma)
- JWT verificado en cada request autenticado
- Validación de inputs con Joi en backend + React Hook Form en frontend
- Variables de entorno para secrets (nunca hardcodeados en código)
- CORS configurado con origin explícito

---

## 5. Qué Aprendí

- **Cálculo de slots en sistemas de reserva:** El tricky está en los buffers de tiempo — si una reserva dura 90 min, el slot siguiente disponible no puede estar a menos de 90 min + buffer. La implementación usa rangos de tiempo en lugar de comparar instantes exactos.

- **Prisma con datos relacionales opcionales:** El pattern `userId?: Int` (nullable) permite reservas anónimas sin romper las relaciones. `onDelete: SetNull` asegura que borrar un usuario no borra sus reservas históricas.

- **Testing con BD real vs mocks:** Los tests de integración contra PostgreSQL real (no mock) capturan errores que un mock nunca detectaría (constraints, tipos, índices). El tradeoff es más setup pero mayor confiabilidad.

- **Zustand vs Redux:** Para este caso de uso (auth state simple), Zustand con 30 líneas reemplaza 200+ líneas de Redux sin sacrificar funcionalidad. La persistencia en localStorage se añade directamente en el store.

- **optionalAuth middleware:** El patrón de middleware que "intenta" verificar el token sin fallar si no existe es fundamental para endpoints mixtos (público + autenticado). Si el token existe pero es inválido, el middleware lo ignora silenciosamente y continúa — esto evita que usuarios con tokens expirados no puedan hacer reservas anónimas.

---

## 6. Arquitectura de Decisiones

| Decisión | Razón |
|----------|-------|
| Soft delete (status='cancelled') | Mantener historial para auditoría, no perder datos |
| Cálculo de disponibilidad en tiempo real | Siempre actualizado, evita estados stale en BD |
| Mesa asignada automáticamente | UX más simple, lógica en service no en controller |
| JWT stateless | No requiere sesiones en BD, escalable horizontalmente |
| Tests contra BD real | Mayor confiabilidad, detecta problemas de schema/constraints |
| Serial (no paralelo) en sub-workflows | Más debuggeable, un error es fácil de atribuir |
