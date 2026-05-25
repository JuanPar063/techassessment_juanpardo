const reservationService = require('../services/reservationService');
const availabilityService = require('../services/availabilityService');
const { validate, reservationSchema, updateReservationSchema } = require('../utils/validators');

async function create(req, res, next) {
  try {
    const data = validate(reservationSchema, req.body);
    const reservation = await reservationService.createReservation({
      ...data,
      userId: req.user?.id || null,
    });
    res.status(201).json({ reservation, message: 'Reserva creada exitosamente' });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const { status, dateFrom, dateTo, page = 1, limit = 10 } = req.query;
    const isAdmin = req.user?.role === 'admin';

    const result = await reservationService.getReservations({
      userId: req.user?.id,
      isAdmin,
      status,
      dateFrom,
      dateTo,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const isAdmin = req.user?.role === 'admin';
    const reservation = await reservationService.getReservationById(req.params.id, req.user?.id, isAdmin);
    res.status(200).json({ reservation });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updates = validate(updateReservationSchema, req.body);
    const isAdmin = req.user?.role === 'admin';
    const reservation = await reservationService.updateReservation({
      id: req.params.id,
      userId: req.user?.id,
      isAdmin,
      updates,
    });
    res.status(200).json({ reservation, message: 'Reserva actualizada' });
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    const isAdmin = req.user?.role === 'admin';
    const result = await reservationService.cancelReservation(req.params.id, req.user?.id, isAdmin);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function getAvailable(req, res, next) {
  try {
    const { date, people, excludeReservationId } = req.query;
    if (!date || !people) {
      return res.status(400).json({ error: 'Se requieren los parámetros date y people' });
    }

    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ error: 'Fecha inválida' });
    }

    const numberOfPeople = parseInt(people);
    if (isNaN(numberOfPeople) || numberOfPeople < 1 || numberOfPeople > 15) {
      return res.status(400).json({ error: 'Número de personas inválido (1-15)' });
    }

    const availableSlots = await availabilityService.getAvailableSlots({
      date: targetDate,
      numberOfPeople,
      excludeReservationId: excludeReservationId ? parseInt(excludeReservationId) : null,
    });
    res.status(200).json({ availableSlots });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getById, update, cancel, getAvailable };
