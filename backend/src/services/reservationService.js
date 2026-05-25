const prisma = require('../config/database');
const { checkTableAvailability } = require('./availabilityService');

async function createReservation({ clientName, clientEmail, clientPhone, reservationDate, numberOfPeople, notes, userId }) {
  if (new Date(reservationDate) <= new Date()) {
    const err = new Error('La fecha debe ser en el futuro');
    err.statusCode = 400;
    throw err;
  }

  const tables = await checkTableAvailability({ numberOfPeople, reservationDate, duration: 90 });
  if (tables.length === 0) {
    const err = new Error('No hay mesas disponibles para esa fecha y número de personas');
    err.statusCode = 409;
    throw err;
  }

  // Asignar la mesa más pequeña que cumpla la capacidad
  const bestTable = tables.sort((a, b) => a.capacity - b.capacity)[0];

  const reservation = await prisma.reservation.create({
    data: {
      clientName,
      clientEmail,
      clientPhone,
      reservationDate: new Date(reservationDate),
      numberOfPeople,
      notes: notes || null,
      status: 'pending',
      tableId: bestTable.id,
      userId: userId || null,
    },
    include: { table: true, user: { select: { id: true, name: true, email: true } } },
  });

  await prisma.auditLog.create({
    data: {
      action: 'create_reservation',
      entity: 'Reservation',
      entityId: reservation.id,
      userId: userId || null,
      changes: JSON.stringify({ clientEmail, numberOfPeople, reservationDate }),
    },
  });

  return reservation;
}

async function getReservations({ userId, isAdmin, status, dateFrom, dateTo, page = 1, limit = 10 }) {
  const where = {};

  if (!isAdmin && userId) {
    where.userId = userId;
  }
  if (status) where.status = status;
  if (dateFrom || dateTo) {
    where.reservationDate = {};
    if (dateFrom) where.reservationDate.gte = new Date(dateFrom);
    if (dateTo) where.reservationDate.lte = new Date(dateTo);
  }

  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    prisma.reservation.findMany({
      where,
      include: { table: true, user: { select: { id: true, name: true, email: true } } },
      orderBy: { reservationDate: 'asc' },
      skip,
      take: limit,
    }),
    prisma.reservation.count({ where }),
  ]);

  return { data, pagination: { page, limit, total, hasMore: skip + data.length < total } };
}

async function getReservationById(id, userId, isAdmin = false) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: parseInt(id) },
    include: { table: true, user: { select: { id: true, name: true, email: true } } },
  });

  if (!reservation) {
    const err = new Error('Reserva no encontrada');
    err.statusCode = 404;
    throw err;
  }

  if (!isAdmin && reservation.userId && reservation.userId !== userId) {
    const err = new Error('No autorizado para ver esta reserva');
    err.statusCode = 403;
    throw err;
  }

  return reservation;
}

async function updateReservation({ id, userId, isAdmin, updates }) {
  const reservation = await getReservationById(id, userId, isAdmin);

  if (!isAdmin && reservation.userId !== userId) {
    const err = new Error('No autorizado');
    err.statusCode = 403;
    throw err;
  }

  // Solo admin puede cambiar status a confirmed/completed
  if (updates.status && ['confirmed', 'completed'].includes(updates.status) && !isAdmin) {
    const err = new Error('Solo admin puede confirmar o completar reservas');
    err.statusCode = 403;
    throw err;
  }

  const data = { ...updates };

  // Si cambia fecha o personas, re-verificar disponibilidad y re-asignar mesa
  if (updates.reservationDate || updates.numberOfPeople) {
    const newDate = updates.reservationDate || reservation.reservationDate;
    const newPeople = updates.numberOfPeople || reservation.numberOfPeople;

    if (new Date(newDate) <= new Date()) {
      const err = new Error('La fecha debe ser en el futuro');
      err.statusCode = 400;
      throw err;
    }

    const tables = await checkTableAvailability({
      numberOfPeople: newPeople,
      reservationDate: newDate,
      duration: 90,
      excludeReservationId: id,
    });

    if (tables.length === 0) {
      const err = new Error('No hay mesas disponibles para la nueva fecha/personas');
      err.statusCode = 409;
      throw err;
    }

    const bestTable = tables.sort((a, b) => a.capacity - b.capacity)[0];
    data.tableId = bestTable.id;

    if (updates.reservationDate) data.reservationDate = new Date(updates.reservationDate);
  }

  const updated = await prisma.reservation.update({
    where: { id: parseInt(id) },
    data,
    include: { table: true },
  });

  await prisma.auditLog.create({
    data: {
      action: 'update_reservation',
      entity: 'Reservation',
      entityId: updated.id,
      userId: userId || null,
      changes: JSON.stringify(updates),
    },
  });

  return updated;
}

async function cancelReservation(id, userId, isAdmin = false) {
  const reservation = await getReservationById(id, userId, isAdmin);

  if (!isAdmin && reservation.userId !== userId) {
    const err = new Error('No autorizado para cancelar esta reserva');
    err.statusCode = 403;
    throw err;
  }

  await prisma.reservation.update({
    where: { id: parseInt(id) },
    data: { status: 'cancelled' },
  });

  await prisma.auditLog.create({
    data: {
      action: 'cancel_reservation',
      entity: 'Reservation',
      entityId: parseInt(id),
      userId: userId || null,
      changes: JSON.stringify({ previousStatus: reservation.status }),
    },
  });

  return { success: true, message: 'Reserva cancelada exitosamente' };
}

module.exports = { createReservation, getReservations, getReservationById, updateReservation, cancelReservation };
