# Proyecto 1: Reservas para salas de escape (nombre a definir)

## En una frase

Aplicación web donde un local de salas de escape publica sus salas y turnos, y los grupos reservan un horario indicando cuántos jugadores van, sin que se pisen entre sí.

## Roles

- Cliente: ver salas y disponibilidad, reservar para su grupo, cancelar sus reservas y ver su historial.
- Admin (dueño o encargado): gestionar salas, horarios y precios, ver y cancelar cualquier reserva, bloquear franjas por mantenimiento.

## Modelo de dominio (v1, de los schemas de Zod)

### Usuario

- id, nombre, email, rol (admin | cliente)

### Sala

- id, nombre, tematica, dificultad (1 a 5)
- duracionMin, reseteoMin
- minJugadores, maxJugadores (regla: min no puede superar a max)
- precioPorJugador

### Reserva

- id, salaId, usuarioId
- inicio, fin (UTC; regla: inicio anterior a fin)
- jugadores, precioTotal
- estado (confirmada | cancelada)

### Lo que manda el cliente al crear una reserva

- salaId, jugadores, inicio
- El servidor calcula: fin, precioTotal y estado

## Pendiente de modelar (semanas 3 y 4, con la base de datos)

- Horarios de atención de cada sala
- Bloqueos por mantenimiento
- Restricción para que dos reservas de la misma sala no se solapen, incluyendo el tiempo de reseteo

## MVP

1. Registro e inicio de sesión con roles.
2. El admin crea y edita salas, sus turnos y sus precios.
3. El cliente ve las salas y los turnos libres por fecha.
4. El cliente reserva un turno indicando la cantidad de jugadores, validando el mínimo y el máximo de la sala.
5. El cliente cancela su reserva (hasta X horas antes del turno).
6. Historial del cliente y agenda del admin, con filtros por fecha y sala.

## Lógica de negocio destacada

- Una sala solo puede tener un grupo a la vez, y cada turno incluye el tiempo de reseteo antes del siguiente. Evitar solapamientos aun con dos reservas simultáneas, resuelto en la base de datos.
- Validar que la cantidad de jugadores esté entre el mínimo y el máximo de la sala, y calcular el precio total.
- Manejo de zonas horarias: guardar en UTC y mostrar en hora local.
- Reglas de cancelación y bloqueos por mantenimiento.

## No por ahora

- Pagos reales
- Emails o notificaciones push
- App móvil
- Varios locales en la misma instancia (multi-tenant)
- Reservas recurrentes
- Retener un turno unos minutos mientras el cliente completa la reserva (extensión interesante para más adelante)
- Integración con calendarios externos

## Idea de IA para la semana 8

Asistente en lenguaje natural que recomiende una sala según el grupo (cantidad de jugadores, experiencia, dificultad deseada) y consulte la disponibilidad real mediante tool use. También puede responder preguntas frecuentes del local con RAG y pgvector.
